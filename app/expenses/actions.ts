"use server";

import { requireEstateOwner } from "@/lib/owner";
import { revalidatePath } from "next/cache";

export async function saveExpense(formData: FormData) {
  const { supabase, estateId } = await requireEstateOwner();
  const id = String(formData.get("id") ?? "");
  const spentOn = String(formData.get("spent_on") ?? "");
  const category = String(formData.get("category") ?? "").trim();
  const amount = Number(formData.get("amount"));
  const note = String(formData.get("note") ?? "").trim();
  const blockId = String(formData.get("block_id") ?? "") || null;

  if (!spentOn || !category || !Number.isFinite(amount) || amount < 0) {
    throw new Error("Date, category, and a non-negative amount are required.");
  }

  const values = { estate_id: estateId, spent_on: spentOn, category, amount, note: note || null, block_id: blockId };
  const query = id
    ? supabase.from("expenses").update(values).eq("id", id).eq("estate_id", estateId)
    : supabase.from("expenses").insert(values);
  const { error } = await query;
  if (error) throw error;
  revalidatePath("/expenses");
}

export async function deleteExpense(formData: FormData) {
  const { supabase, estateId } = await requireEstateOwner();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Expense is required.");
  const { error } = await supabase.from("expenses").delete().eq("id", id).eq("estate_id", estateId);
  if (error) throw error;
  revalidatePath("/expenses");
}
