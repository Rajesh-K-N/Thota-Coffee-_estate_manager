import { requireEstateOwner } from "@/lib/owner";
import { saveEstateRates } from "./actions";
import { RoleNav } from "@/components/role-nav";
import { connection } from "next/server";

export const instant = false;

export default async function RatesPage() {
  await connection();
  const { supabase, estateId } = await requireEstateOwner();
  const { data: rates, error } = await supabase
    .from("estate_rates")
    .select("daily_wage,travel,food")
    .eq("estate_id", estateId)
    .maybeSingle();

  if (error) throw error;

  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <div className="px-4 py-8 sm:px-8">
      <section className="mx-auto max-w-2xl">
        <header>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Owner setup</p>
          <h1 className="mt-2 text-3xl font-bold">Estate Rates</h1>
          <p className="mt-3 text-muted-foreground">
            Daily wage, travel, and food are per person. Changes apply only to new entries; existing entry costs remain unchanged.
          </p>
        </header>

        <form action={saveEstateRates} className="mt-8 grid gap-5 rounded-[var(--radius-card)] border border-border bg-card p-6 sm:grid-cols-3">
          {[
            ["daily_wage", "Daily wage", rates?.daily_wage],
            ["travel", "Travel per person", rates?.travel],
            ["food", "Food per person", rates?.food],
          ].map(([name, label, value]) => (
            <label key={name} className="text-sm font-bold">
              {label}
              <input
                name={name}
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={value ?? ""}
                className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4"
              />
            </label>
          ))}
          <div className="sm:col-span-3">
            <button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Save estate rates</button>
          </div>
        </form>
      </section>
      </div>
    </main>
  );
}
