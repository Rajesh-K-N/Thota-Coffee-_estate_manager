"use server";

import { requireEstateMember } from "@/lib/owner";
import { revalidatePath } from "next/cache";

export async function saveDailyEntry(formData: FormData) {
  const { supabase, estateId, user } = await requireEstateMember();
  const entryDate = String(formData.get("entry_date") ?? "");
  const blockId = String(formData.get("block_id") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const workTypeId = String(formData.get("work_type_id") ?? "");
  const quantity = String(formData.get("quantity") ?? "");
  const kgPicked = String(formData.get("kg_picked") ?? "");
  const note = String(formData.get("note") ?? "");
  const casualFull = Number(formData.get("casual_full") ?? 0);
  const casualHalf = Number(formData.get("casual_half") ?? 0);
  const workersFromAfar = Number(formData.get("workers_from_afar") ?? 0);

  if (!entryDate || !blockId) throw new Error("Date and block are required.");
  if (casualFull < 0 || casualHalf < 0 || workersFromAfar < 0) throw new Error("Counts cannot be negative.");
  if (kind === "picking" && (!kgPicked || Number(kgPicked) < 0)) throw new Error("Kilograms are required.");
  if (kind === "work" && !workTypeId) throw new Error("Work type is required.");
  if (kind === "other" && !note.trim()) throw new Error("Description is required.");

  const workType = kind === "work"
    ? await supabase.from("work_types").select("pay_basis").eq("id", workTypeId).eq("estate_id", estateId).single()
    : null;
  if (workType?.error) throw workType.error;
  if (workType?.data.pay_basis === "unit" && (!quantity || Number(quantity) < 0)) {
    throw new Error("Quantity is required for unit-based work.");
  }

  const { data: entry, error } = await supabase
    .from("entries")
    .insert({
      estate_id: estateId,
      entry_date: entryDate,
      block_id: blockId,
      is_picking: kind === "picking",
      work_type_id: kind === "work" ? workTypeId : null,
      note: kind === "other" ? note.trim() : null,
      casual_full: casualFull,
      casual_half: casualHalf,
      kg_picked: kind === "picking" ? Number(kgPicked) : null,
      quantity: kind === "work" && workType?.data.pay_basis === "unit" ? Number(quantity) : null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) throw error;

  const attendance = formData.getAll("worker_id").map((value) => ({
    entry_id: entry.id,
    worker_id: String(value),
    estate_id: estateId,
    day_part: String(formData.get(`day_part_${value}`) ?? "full"),
  }));

  if (attendance.length) {
    const { error: attendanceError } = await supabase.from("attendance").insert(attendance);
    if (attendanceError) throw attendanceError;
  }

  const { error: dayError } = await supabase.from("day_records").upsert(
    { estate_id: estateId, entry_date: entryDate, workers_from_afar: workersFromAfar },
    { onConflict: "estate_id,entry_date" }
  );
  if (dayError) throw dayError;

  revalidatePath("/daily-entry");
}
