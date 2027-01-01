import { requireEstateOwner } from "@/lib/owner";
import { addWorker, setWorkerActive } from "./actions";
import { RoleNav } from "@/components/role-nav";
import { DataControls } from "@/components/data-controls";
import { connection } from "next/server";

export const instant = false;

export default async function WorkersPage() {
  await connection();
  const { supabase, estateId } = await requireEstateOwner();
  const { data: workers, error } = await supabase
    .from("workers")
    .select("id,name,active")
    .eq("estate_id", estateId)
    .order("name");

  if (error) throw error;

  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <div className="px-4 py-8 sm:px-8">
      <section className="mx-auto max-w-5xl">
        <header>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Owner setup</p>
          <h1 className="mt-2 text-3xl font-bold">Workers</h1>
          <p className="mt-2 text-muted-foreground">Contract workers stay in history when deactivated.</p>
        </header>

        <form action={addWorker} className="mt-8 flex flex-col gap-3 rounded-[var(--radius-card)] border border-border bg-card p-6 sm:flex-row">
          <label className="flex-1 text-sm font-bold">
            Worker name
            <input name="name" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" />
          </label>
          <button className="min-h-12 self-end rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Add worker</button>
        </form>

        <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-border bg-card">
          {workers?.length ? (
            <DataControls rows={workers} searchableKeys={["name", "active"]} filterKey="active" filterOptions={[{ value: "true", label: "Active" }, { value: "false", label: "Inactive" }]}>
              {(pageRows) => (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-muted-foreground">
                  <th className="p-4">Name</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((worker) => (
                  <tr key={worker.id} className="border-b border-border last:border-0">
                    <td className="p-4 font-bold">{worker.name}</td>
                    <td className="p-4">
                      <span className={worker.active ? "font-bold text-success" : "font-bold text-muted-foreground"}>
                        {worker.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-4">
                      <form action={setWorkerActive}>
                        <input type="hidden" name="worker_id" value={worker.id} />
                        <input type="hidden" name="active" value={worker.active ? "false" : "true"} />
                        <button className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 font-bold">
                          {worker.active ? "Deactivate" : "Activate"}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
              )}
            </DataControls>
          ) : (
            <p className="p-8 text-center text-muted-foreground">No workers yet. Add a contract worker to get started.</p>
          )}
        </div>
      </section>
      </div>
    </main>
  );
}
