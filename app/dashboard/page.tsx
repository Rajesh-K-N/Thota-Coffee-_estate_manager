import { requireEstateMember } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { createInviteCode, signOut } from "./actions";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { calculateEstateMetrics } from "@/lib/cost-calculation";
import { DashboardReady } from "./dashboard-ready";
import { Suspense } from "react";
import { CoffeeMarketPanel, CoffeeMarketSkeleton } from "./coffee-market";

type Search = Promise<{ start?: string; end?: string; code?: string }>;

export const instant = false;

export default async function DashboardPage({ searchParams }: { searchParams: Search }) {
  await connection();
  const { supabase, estateId, role } = await requireEstateMember();
  if (role !== "owner") redirect("/daily-entry");
  const params = await searchParams;
  const start = params.start ?? new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const end = params.end ?? new Date().toISOString().slice(0, 10);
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

  const metrics = calculateEstateMetrics({
    entries: entries.map((entry) => ({
      ...entry,
      kg_picked: entry.kg_picked == null ? null : Number(entry.kg_picked),
      quantity: entry.quantity == null ? null : Number(entry.quantity),
      casual_full: Number(entry.casual_full),
      casual_half: Number(entry.casual_half),
    })),
    rates: costs,
    attendance,
    blocks: blocks.map((block) => ({ id: block.id, acres: Number(block.acres) })),
    dayRecords: dayRecords.map((day) => ({ entry_date: day.entry_date, workers_from_afar: Number(day.workers_from_afar) })),
    dayCosts,
    expenses: (expensesResult.data ?? []).map((expense) => Number(expense.amount)),
  });
  const { totalCost, pendingCost, blockStats, totalKg, costPerKg, yieldPerAcre } = metrics;

  return (
    <main className="min-h-screen">
      <DashboardReady />
      <RoleNav role="owner" />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row">
          <div><p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Owner dashboard</p><h1 className="mt-2 text-3xl font-bold">Estate Overview</h1></div>
          <form action={createInviteCode}><button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Generate invite code</button></form>
        </div>
        {params.code && <p className="mt-4 rounded-[var(--radius-card)] border border-border bg-card p-4">Invite code: <strong className="font-mono">{params.code}</strong></p>}

        <Suspense fallback={<CoffeeMarketSkeleton />}>
          <CoffeeMarketPanel />
        </Suspense>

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
