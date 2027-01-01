"use server";

import { requireEstateOwner } from "@/lib/owner";
import { validateWorkerName } from "@/lib/owner-setup-validation";
import { revalidatePath } from "next/cache";

export async function addWorker(formData: FormData) {
  const name = String(formData.get("name") ?? "");
  const validationError = validateWorkerName(name);
  if (validationError) throw new Error(validationError);

  const { supabase, estateId } = await requireEstateOwner();
  const { error } = await supabase.from("workers").insert({
    estate_id: estateId,
    name: name.trim(),
    active: true,
  });
  if (error) throw error;

  revalidatePath("/workers");
}

export async function setWorkerActive(formData: FormData) {
  const workerId = String(formData.get("worker_id") ?? "");
  const active = formData.get("active") === "true";
  if (!workerId) throw new Error("Worker is required.");

  const { supabase, estateId } = await requireEstateOwner();
  const { error } = await supabase
    .from("workers")
    .update({ active })
    .eq("id", workerId)
    .eq("estate_id", estateId);
  if (error) throw error;

  revalidatePath("/workers");
}
