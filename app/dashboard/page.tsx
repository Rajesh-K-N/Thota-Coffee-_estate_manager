import { requireEstateMember } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { createInviteCode, signOut } from "./actions";
import { connection } from "next/server";
import { redirect } from "next/navigation";

type Search = Promise<{ start?: string; end?: string; code?: string }>;

export const instant = false;

type CoffeePriceApi = {
  meta?: { computed_at?: string; dataset_updated?: string };
  gcci?: { value?: number; base_year?: number };
  gccp?: { value_usd?: number; monthly_avg_usd?: number };
  attribution?: string;
};

type ExchangeRateApi = {
  date?: string;
  rates?: { INR?: number };
};

async function fetchCoffeePrices(): Promise<CoffeePriceApi | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    const response = await fetch("https://coffeeconsumerprice.com/public-api/v1/", {
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

async function fetchCoffeeMarketData() {
  const [coffeePrices, exchangeRates] = await Promise.all([fetchCoffeePrices(), fetchUsdToInr()]);
  return { coffeePrices, exchangeRates };
}

async function fetchUsdToInr(): Promise<ExchangeRateApi | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    const response = await fetch("https://api.frankfurter.dev/v1/latest?from=USD&to=INR", {
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export default async function DashboardPage({ searchParams }: { searchParams: Search }) {
  await connection();
  const { supabase, estateId, role } = await requireEstateMember();
  if (role !== "owner") redirect("/daily-entry");
  const params = await searchParams;
  const start = params.start ?? new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const end = params.end ?? new Date().toISOString().slice(0, 10);
  const { coffeePrices, exchangeRates } = await fetchCoffeeMarketData();
  const usdToInr = exchangeRates?.rates?.INR;

  const entriesResult = await supabase.from("entries").select("id,entry_date,block_id,is_picking,work_type_id,kg_picked,quantity,casual_full,casual_half").eq("estate_id", estateId).gte("entry_date", start).lte("entry_date", end);
  const entryIds = (entriesResult.data ?? []).map((entry) => entry.id);
  const [costsResult, attendanceResult, blocksResult, dayRecordsResult, dayCostsResult, expensesResult] = await Promise.all([
    supabase.from("entry_costs").select("entry_id,rate_used").eq("estate_id", estateId).in("entry_id", entryIds),
    supabase.from("attendance").select("entry_id,day_part").eq("estate_id", estateId).in("entry_id", entryIds),
    supabase.from("blocks").select("id,name,acres").eq("estate_id", estateId),
    supabase.from("day_records").select("entry_date,workers_from_afar").eq("estate_id", estateId).gte("entry_date", start).lte("entry_date", end),
    supabase.from("day_costs").select("entry_date,travel,food").eq("estate_id", estateId).gte("entry_date", start).lte("entry_date", end),
    supabase.from("expenses").select("amount").eq("estate_id", estateId).gte("spent_on", start).lte("spent_on", end),
  ]);

  for (const result of [entriesResult, costsResult, attendanceResult, blocksResult, dayRecordsResult, dayCostsResult, expensesResult]) {
    if (result.error) throw result.error;
  }

  const entries = entriesResult.data ?? [];
  const costs = new Map((costsResult.data ?? []).map((cost) => [cost.entry_id, cost.rate_used]));
  const attendance = (attendanceResult.data ?? []).reduce<Record<string, number>>((totals, row) => {
    totals[row.entry_id] = (totals[row.entry_id] ?? 0) + (row.day_part === "half" ? 0.5 : 1);
    return totals;
  }, {});
  const blocks = blocksResult.data ?? [];
  const blockMap = new Map(blocks.map((block) => [block.id, block]));
  const dayRecords = dayRecordsResult.data ?? [];
  const dayCosts = new Map((dayCostsResult.data ?? []).map((cost) => [cost.entry_date, cost]));
  const expenseTotal = (expensesResult.data ?? []).reduce((sum, expense) => sum + Number(expense.amount), 0);

  let totalCost = expenseTotal;
  let pendingCost = false;
  const blockStats = new Map<string, { kg: number; cost: number; acres: number }>();

  for (const entry of entries) {
    const rate = costs.get(entry.id);
    const units = entry.is_picking
      ? Number(entry.casual_full) + Number(entry.casual_half) * 0.5 + (attendance[entry.id] ?? 0)
      : entry.work_type_id
        ? entry.quantity != null
          ? Number(entry.quantity)
          : Number(entry.casual_full) + Number(entry.casual_half) * 0.5 + (attendance[entry.id] ?? 0)
        : Number(entry.casual_full) + Number(entry.casual_half) * 0.5 + (attendance[entry.id] ?? 0);
    if (rate == null) pendingCost = true;
    const entryCost = rate == null ? 0 : Number(rate) * units;
    totalCost += entryCost;
    const block = blockMap.get(entry.block_id);
    if (block) {
      const current = blockStats.get(entry.block_id) ?? { kg: 0, cost: 0, acres: Number(block.acres) };
      current.kg += entry.is_picking ? Number(entry.kg_picked ?? 0) : 0;
      current.cost += entryCost;
      blockStats.set(entry.block_id, current);
    }
  }

  for (const day of dayRecords) {
    const costsForDay = dayCosts.get(day.entry_date);
    const count = Number(day.workers_from_afar);
    if (count > 0 && (!costsForDay?.travel || !costsForDay?.food)) pendingCost = true;
    if (costsForDay?.travel != null && costsForDay?.food != null) {
      totalCost += count * (Number(costsForDay.travel) + Number(costsForDay.food));
    }
  }

  const totalKg = entries.reduce((sum, entry) => sum + (entry.is_picking ? Number(entry.kg_picked ?? 0) : 0), 0);
  const totalAcres = blocks.reduce((sum, block) => sum + Number(block.acres), 0);
  const costPerKg = totalKg > 0 ? totalCost / totalKg : null;
  const yieldPerAcre = totalAcres > 0 ? totalKg / totalAcres : null;

  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row">
          <div><p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Owner dashboard</p><h1 className="mt-2 text-3xl font-bold">Estate Overview</h1></div>
          <form action={createInviteCode}><button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Generate invite code</button></form>
        </div>
        {params.code && <p className="mt-4 rounded-[var(--radius-card)] border border-border bg-card p-4">Invite code: <strong className="font-mono">{params.code}</strong></p>}

        <section className="mt-8 rounded-[var(--radius-card)] border border-border bg-card p-5" aria-labelledby="coffee-prices-heading">
          <div className="flex flex-col justify-between gap-2 sm:flex-row">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">Coffee market</p>
              <h2 id="coffee-prices-heading" className="mt-1 text-xl font-bold">Daily coffee prices</h2>
            </div>
            <p className="text-sm text-muted-foreground">Checked {new Date().toISOString().slice(0, 10)}</p>
          </div>
          {coffeePrices ? (
            <>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[var(--radius-card)] border border-border p-4">
                  <p className="text-sm font-bold">Global coffee consumer price</p>
                  <p className="mt-2 text-2xl font-bold">{usdToInr && coffeePrices.gccp?.value_usd != null ? `₹${(coffeePrices.gccp.value_usd * usdToInr).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "Unavailable"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">INR consumer price</p>
                </div>
                <div className="rounded-[var(--radius-card)] border border-border p-4">
                  <p className="text-sm font-bold">Monthly average</p>
                  <p className="mt-2 text-2xl font-bold">{usdToInr && coffeePrices.gccp?.monthly_avg_usd != null ? `₹${(coffeePrices.gccp.monthly_avg_usd * usdToInr).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "Unavailable"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">INR consumer price</p>
                </div>
                <div className="rounded-[var(--radius-card)] border border-border p-4">
                  <p className="text-sm font-bold">GCCI</p>
                  <p className="mt-2 text-2xl font-bold">{coffeePrices.gcci?.value?.toLocaleString(undefined, { maximumFractionDigits: 2 }) ?? "Unavailable"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Base year {coffeePrices.gcci?.base_year ?? "—"}</p>
                </div>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Source: {coffeePrices.attribution ?? "GCCP Public API"} · Dataset updated {coffeePrices.meta?.dataset_updated ?? "not provided"} · FX source: Frankfurter · FX date {exchangeRates?.date ?? "unavailable"} · Retrieved {coffeePrices.meta?.computed_at ?? "now"}
              </p>
            </>
          ) : (
            <>
              <p className="mt-4 text-muted-foreground">Live coffee price data is currently unavailable. No old or invented prices are shown.</p>
              <p className="mt-2 text-xs text-muted-foreground">Source: GCCP Public API · Request failed or timed out.</p>
            </>
          )}
        </section>

        <form className="mt-8 grid gap-4 rounded-[var(--radius-card)] border border-border bg-card p-4 sm:grid-cols-3">
          <label className="text-sm font-bold">Start<input name="start" type="date" defaultValue={start} className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          <label className="text-sm font-bold">End<input name="end" type="date" defaultValue={end} className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          <button className="min-h-12 self-end rounded-[var(--radius-button)] border border-input px-5 font-bold">Filter</button>
        </form>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Total kg", totalKg.toLocaleString()],
            ["Total cost", pendingCost ? "Cost pending" : totalCost.toLocaleString()],
            ["Cost per kg", costPerKg == null ? "Cost pending" : costPerKg.toLocaleString(undefined, { maximumFractionDigits: 2 })],
            ["Yield per acre", yieldPerAcre == null ? "—" : yieldPerAcre.toLocaleString(undefined, { maximumFractionDigits: 2 })],
          ].map(([label, value]) => <div key={label} className="rounded-[var(--radius-card)] border border-border bg-card p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>)}
        </div>

        <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-border bg-card">
          <table className="w-full"><thead><tr className="border-b border-border text-left text-muted-foreground"><th className="p-4">Block</th><th className="p-4">Kg</th><th className="p-4">Cost</th><th className="p-4">Yield / acre</th></tr></thead>
            <tbody>{[...blockStats.entries()].map(([id, stats]) => <tr key={id} className="border-b border-border last:border-0"><td className="p-4 font-bold">{blockMap.get(id)?.name}</td><td className="p-4">{stats.kg.toLocaleString()}</td><td className="p-4">{pendingCost ? "Cost pending" : stats.cost.toLocaleString()}</td><td className="p-4">{stats.acres > 0 ? (stats.kg / stats.acres).toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}</td></tr>)}</tbody>
          </table>
          {!blockStats.size && <p className="p-8 text-center text-muted-foreground">No entry data for this date range.</p>}
        </div>
        <form action={signOut} className="mt-8"><button className="min-h-12 rounded-[var(--radius-button)] border border-input px-5 font-bold">Logout</button></form>
      </section>
    </main>
  );
}
