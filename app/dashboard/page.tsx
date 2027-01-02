import { requireEstateMember } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { createInviteCode, signOut } from "./actions";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { calculateEstateMetrics } from "@/lib/cost-calculation";
import { DashboardReady } from "./dashboard-ready";
import { Suspense } from "react";
import { CoffeeMarketPanel, CoffeeMarketSkeleton } from "./coffee-market";
import { StatTiles } from "./stat-tiles";
import { MonthlyChart, type MonthlyMetric } from "./monthly-chart";
import { CostDonut, type CostBreakdown } from "./cost-donut";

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
    supabase.from("expenses").select("amount,spent_on").eq("estate_id", estateId).gte("spent_on", start).lte("spent_on", end),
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
  const monthly = new Map<string, MonthlyMetric>();
  const monthKey = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { month: "short" });
  const ensureMonth = (date: string) => {
    const key = monthKey(date);
    const current = monthly.get(key) ?? { month: key, cost: 0, kg: 0, costPending: false };
    monthly.set(key, current);
    return current;
  };
  let labourCost = 0;
  let travelCost = 0;
  let foodCost = 0;

  for (const entry of entries) {
    const rate = costs.get(entry.id);
    const units = entry.quantity != null
      ? Number(entry.quantity)
      : Number(entry.casual_full) + Number(entry.casual_half) * 0.5 + (attendance[entry.id] ?? 0);
    const entryCost = rate == null ? 0 : Number(rate) * units;
    labourCost += entryCost;
    const row = ensureMonth(entry.entry_date);
    row.kg += entry.is_picking ? Number(entry.kg_picked ?? 0) : 0;
    row.cost += entryCost;
    row.costPending ||= rate == null;
  }
  for (const day of dayRecords) {
    const cost = dayCosts.get(day.entry_date);
    const count = Number(day.workers_from_afar);
    const row = ensureMonth(day.entry_date);
    if (cost?.travel != null) travelCost += count * Number(cost.travel);
    if (cost?.food != null) foodCost += count * Number(cost.food);
    row.cost += count * (Number(cost?.travel ?? 0) + Number(cost?.food ?? 0));
    row.costPending ||= count > 0 && (cost?.travel == null || cost?.food == null);
  }
  for (const expense of expensesResult.data ?? []) {
    const row = ensureMonth(expense.spent_on);
    row.cost += Number(expense.amount);
  }
  const expenseTotal = (expensesResult.data ?? []).reduce((sum, expense) => sum + Number(expense.amount), 0);
  const monthlyData = [...monthly.values()].sort((a, b) => new Date(`1 ${a.month} 2000`).getMonth() - new Date(`1 ${b.month} 2000`).getMonth());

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
  const costBreakdown: CostBreakdown = { labour: labourCost, travel: travelCost, food: foodCost, expenses: expenseTotal, pending: pendingCost };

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

        <div className="mt-8">
          <StatTiles totalKg={totalKg} totalCost={totalCost} costPerKg={costPerKg} yieldPerAcre={yieldPerAcre} pendingCost={pendingCost} />
        </div>
        <div className="mt-8 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
          <MonthlyChart data={monthlyData} />
          <CostDonut data={costBreakdown} />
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
