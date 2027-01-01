import { requireEstateOwner } from "@/lib/owner";
import { addWorkType } from "./actions";
import { RoleNav } from "@/components/role-nav";
import { DataControls } from "@/components/data-controls";
import { connection } from "next/server";

export const instant = false;

export default async function WorkTypesPage() {
  await connection();
  const { supabase, estateId } = await requireEstateOwner();
  const [{ data: workTypes, error }, { data: rates }] = await Promise.all([
    supabase.from("work_types").select("id,name,pay_basis,unit_name").eq("estate_id", estateId).order("name"),
    supabase.from("work_type_rates").select("work_type_id,rate").eq("estate_id", estateId),
  ]);

  if (error) throw error;
  const ratesByWorkType = new Map((rates ?? []).map((rate) => [rate.work_type_id, rate.rate]));

  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <div className="px-4 py-8 sm:px-8">
      <section className="mx-auto max-w-5xl">
        <header>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Owner setup</p>
          <h1 className="mt-2 text-3xl font-bold">Work Types</h1>
          <p className="mt-2 text-muted-foreground">Define how work is paid for this estate.</p>
        </header>

        <form action={addWorkType} className="mt-8 grid gap-4 rounded-[var(--radius-card)] border border-border bg-card p-6 md:grid-cols-4">
          <label className="text-sm font-bold">
            Name
            <input name="name" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" />
          </label>
          <label className="text-sm font-bold">
            Pay basis
            <select name="pay_basis" required className="mt-2 min-h-12 w-full rounded-[var(--radius-input)] border border-input bg-background px-4">
              <option value="day">Day</option>
              <option value="unit">Unit</option>
            </select>
          </label>
          <label className="text-sm font-bold">
            Unit name
            <input name="unit_name" placeholder="Required for unit pay" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" />
          </label>
          <label className="text-sm font-bold">
            Rate
            <input name="rate" type="number" min="0" step="0.01" placeholder="Required for unit pay" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" />
          </label>
          <div className="md:col-span-4">
            <button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Add work type</button>
          </div>
        </form>

        <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-border bg-card">
          {workTypes?.length ? (
            <DataControls rows={workTypes} searchableKeys={["name", "pay_basis", "unit_name"]} filterKey="pay_basis" filterOptions={[{ value: "day", label: "Day" }, { value: "unit", label: "Unit" }]}>
              {(pageRows) => (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-muted-foreground">
                  <th className="p-4">Name</th>
                  <th className="p-4">Pay basis</th>
                  <th className="p-4">Unit</th>
                  <th className="p-4">Rate</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((workType) => (
                  <tr key={workType.id} className="border-b border-border last:border-0">
                    <td className="p-4 font-bold">{workType.name}</td>
                    <td className="p-4">{workType.pay_basis === "day" ? "Day" : "Unit"}</td>
                    <td className="p-4">{workType.unit_name ?? "—"}</td>
                    <td className="p-4">{workType.pay_basis === "unit" ? ratesByWorkType.get(workType.id) ?? "Missing" : "Estate rate"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
              )}
            </DataControls>
          ) : (
            <p className="p-8 text-center text-muted-foreground">No work types yet. Add one to get started.</p>
          )}
        </div>
      </section>
      </div>
    </main>
  );
}
