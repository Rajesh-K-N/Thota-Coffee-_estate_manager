"use server";

import { requireEstateOwner } from "@/lib/owner";
import { validateEstateRates } from "@/lib/owner-setup-validation";
import { revalidatePath } from "next/cache";

export async function saveEstateRates(formData: FormData) {
  const input = {
    dailyWage: String(formData.get("daily_wage") ?? ""),
    travel: String(formData.get("travel") ?? ""),
    food: String(formData.get("food") ?? ""),
  };
  const validationError = validateEstateRates(input);
  if (validationError) throw new Error(validationError);

  const { supabase, estateId } = await requireEstateOwner();
  const { error } = await supabase.from("estate_rates").upsert({
    estate_id: estateId,
    daily_wage: Number(input.dailyWage),
    travel: Number(input.travel),
    food: Number(input.food),
  }, { onConflict: "estate_id" });
  if (error) throw error;

  revalidatePath("/rates");
}
