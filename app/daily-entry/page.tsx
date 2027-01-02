import { requireEstateMember } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { DailyEntryForm } from "./DailyEntryForm";
import { connection } from "next/server";
import { EntryTable, type EntryRecord } from "./entry-table";

export default async function DailyEntryPage() {
  await connection();
  const { supabase, estateId, role } = await requireEstateMember();
  const [blocksResult, workTypesResult, workersResult, entriesResult] = await Promise.all([
    supabase.from("blocks").select("id,name").eq("estate_id", estateId).order("name"),
    supabase.from("work_types").select("id,name,pay_basis,unit_name").eq("estate_id", estateId).order("name"),
    supabase.from("workers").select("id,name").eq("estate_id", estateId).eq("active", true).order("name"),
    supabase.from("entries").select("id,entry_date,block_id,is_picking,work_type_id,kg_picked,quantity,casual_full,casual_half,note,blocks(name),work_types(name)").eq("estate_id", estateId).order("entry_date", { ascending: false }).limit(100),
  ]);

  if (blocksResult.error) throw blocksResult.error;
  if (workTypesResult.error) throw workTypesResult.error;
  if (workersResult.error) throw workersResult.error;
  if (entriesResult.error) throw entriesResult.error;

  const blocks = blocksResult.data ?? [];
  const workTypes = workTypesResult.data ?? [];
  const workers = workersResult.data ?? [];
  const entries: EntryRecord[] = (entriesResult.data ?? []).map((entry) => {
    const blockRelation = entry.blocks as unknown as { name?: string } | { name?: string }[] | null;
    const workTypeRelation = entry.work_types as unknown as { name?: string } | { name?: string }[] | null;
    return {
      id: entry.id,
      entry_date: entry.entry_date,
      is_picking: entry.is_picking,
      work_type_id: entry.work_type_id,
      kg_picked: entry.kg_picked == null ? null : Number(entry.kg_picked),
      quantity: entry.quantity == null ? null : Number(entry.quantity),
      casual_full: Number(entry.casual_full),
      casual_half: Number(entry.casual_half),
      note: entry.note,
      block_name: Array.isArray(blockRelation) ? blockRelation[0]?.name ?? "Unknown block" : blockRelation?.name ?? "Unknown block",
      work_type_name: Array.isArray(workTypeRelation) ? workTypeRelation[0]?.name ?? null : workTypeRelation?.name ?? null,
    };
  });

  return (
    <main className="min-h-screen">
      <RoleNav role={role} />
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
        <h1 className="text-3xl font-bold">Daily Entry</h1>
        <DailyEntryForm blocks={blocks} workTypes={workTypes} workers={workers} />
        <EntryTable entries={entries} />
      </section>
    </main>
  );
}
