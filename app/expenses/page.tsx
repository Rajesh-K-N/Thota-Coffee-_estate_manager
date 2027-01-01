import { requireEstateOwner } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { DataControls } from "@/components/data-controls";
import { deleteExpense, saveExpense } from "./actions";
import { connection } from "next/server";

export const instant = false;

export default async function ExpensesPage() {
  await connection();
  const { supabase, estateId } = await requireEstateOwner();
  const [expensesResult, blocksResult] = await Promise.all([
    supabase.from("expenses").select("id,spent_on,category,amount,note,block_id").eq("estate_id", estateId).order("spent_on", { ascending: false }),
    supabase.from("blocks").select("id,name").eq("estate_id", estateId).order("name"),
  ]);
  if (expensesResult.error) throw expensesResult.error;
  if (blocksResult.error) throw blocksResult.error;

  const expenses = expensesResult.data ?? [];
  const blocks = blocksResult.data ?? [];

  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        <h1 className="text-3xl font-bold">Expenses</h1>
        <form action={saveExpense} className="mt-8 grid gap-4 rounded-[var(--radius-card)] border border-border bg-card p-6 sm:grid-cols-2">
          <label className="text-sm font-bold">Date<input name="spent_on" type="date" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          <label className="text-sm font-bold">Category<input name="category" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          <label className="text-sm font-bold">Amount<input name="amount" type="number" min="0" step="0.01" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          <label className="text-sm font-bold">Block<select name="block_id" className="mt-2 min-h-12 w-full rounded-[var(--radius-input)] border border-input bg-background px-4"><option value="">Whole estate</option>{blocks.map((block) => <option key={block.id} value={block.id}>{block.name}</option>)}</select></label>
          <label className="text-sm font-bold sm:col-span-2">Note<input name="note" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          <button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground sm:col-span-2">Add expense</button>
        </form>

        <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-border bg-card">
          {expenses.length ? (
            <DataControls rows={expenses as unknown as Record<string, unknown>[]} kind="expenses" searchableKeys={["spent_on", "category", "amount", "note"]} filterKey="category" filterOptions={[...new Set(expenses.map((expense) => expense.category))].map((category) => ({ value: category, label: category }))} />
          ) : <p className="p-8 text-center text-muted-foreground">No expenses yet.</p>}
        </div>
      </section>
    </main>
  );
}
