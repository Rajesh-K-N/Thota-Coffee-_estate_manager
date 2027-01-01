import { requireEstateMember } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { DailyEntryForm } from "./DailyEntryForm";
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
        <DailyEntryForm blocks={blocks} workTypes={workTypes} workers={workers} />
      </section>
    </main>
  );
}
