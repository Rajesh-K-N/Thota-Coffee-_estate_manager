import { requireEstateMember } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { saveDailyEntry } from "./actions";
import { connection } from "next/server";

export default async function DailyEntryPage() {
  await connection();
  const { supabase, estateId, role } = await requireEstateMember();
  const [blocksResult, workTypesResult, workersResult] = await Promise.all([
    supabase.from("blocks").select("id,name").eq("estate_id", estateId).order("name"),
    supabase.from("work_types").select("id,name,pay_basis,unit_name").eq("estate_id", estateId).order("name"),
    supabase.from("workers").select("id,name").eq("estate_id", estateId).eq("active", true).order("name"),
  ]);

  if (blocksResult.error) throw blocksResult.error;
  if (workTypesResult.error) throw workTypesResult.error;
  if (workersResult.error) throw workersResult.error;

  const blocks = blocksResult.data ?? [];
  const workTypes = workTypesResult.data ?? [];
  const workers = workersResult.data ?? [];

  return (
    <main className="min-h-screen">
      <RoleNav role={role} />
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
        <h1 className="text-3xl font-bold">Daily Entry</h1>
        <form action={saveDailyEntry} className="mt-8 space-y-6 rounded-[var(--radius-card)] border border-border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">Date<input name="entry_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
            <label className="text-sm font-bold">Block<select name="block_id" required className="mt-2 min-h-12 w-full rounded-[var(--radius-input)] border border-input bg-background px-4"><option value="">Select block</option>{blocks.map((block) => <option key={block.id} value={block.id}>{block.name}</option>)}</select></label>
          </div>

          <fieldset>
            <legend className="font-bold">Work</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className="flex min-h-12 items-center gap-2"><input type="radio" name="kind" value="picking" required /> Coffee picking (kg)</label>
              <label className="flex min-h-12 items-center gap-2"><input type="radio" name="kind" value="work" /> Work type</label>
              <label className="flex min-h-12 items-center gap-2"><input type="radio" name="kind" value="other" /> Other</label>
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">Kg picked<input name="kg_picked" type="number" min="0" step="0.01" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
            <label className="text-sm font-bold">Work type<select name="work_type_id" className="mt-2 min-h-12 w-full rounded-[var(--radius-input)] border border-input bg-background px-4"><option value="">Select work type</option>{workTypes.map((workType) => <option key={workType.id} value={workType.id}>{workType.name} ({workType.pay_basis === "unit" ? workType.unit_name : "day"})</option>)}</select></label>
            <label className="text-sm font-bold">Quantity (unit work)<input name="quantity" type="number" min="0" step="0.01" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
            <label className="text-sm font-bold">Other description<input name="note" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-bold">Casual full<input name="casual_full" type="number" min="0" defaultValue="0" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
            <label className="text-sm font-bold">Casual half<input name="casual_half" type="number" min="0" defaultValue="0" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
            <label className="text-sm font-bold">Workers from afar<input name="workers_from_afar" type="number" min="0" defaultValue="0" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          </div>

          <fieldset>
            <legend className="font-bold">Contract worker attendance</legend>
            <div className="mt-3 space-y-3">
              {workers.length ? workers.map((worker) => (
                <div key={worker.id} className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-border p-3 sm:flex-row sm:items-center">
                  <label className="flex min-h-12 flex-1 items-center gap-2"><input type="checkbox" name="worker_id" value={worker.id} /> {worker.name}</label>
                  <select name={`day_part_${worker.id}`} className="min-h-12 rounded-[var(--radius-input)] border border-input bg-background px-4" defaultValue="full"><option value="full">Full day</option><option value="half">Half day</option></select>
                </div>
              )) : <p className="text-muted-foreground">No active workers.</p>}
            </div>
          </fieldset>

          <button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Save daily entry</button>
        </form>
      </section>
    </main>
  );
}
