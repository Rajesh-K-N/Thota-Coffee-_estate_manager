"use server";

import { requireEstateOwner } from "@/lib/owner";
import { validateWorkTypeInput } from "@/lib/owner-setup-validation";
import { revalidatePath } from "next/cache";

export async function addWorkType(formData: FormData) {
  const input = {
    name: String(formData.get("name") ?? ""),
    payBasis: String(formData.get("pay_basis") ?? ""),
    unitName: String(formData.get("unit_name") ?? ""),
    rate: String(formData.get("rate") ?? ""),
  };
  const validationError = validateWorkTypeInput(input);
  if (validationError) throw new Error(validationError);

  const { supabase, estateId } = await requireEstateOwner();
  const { data: workType, error } = await supabase
    .from("work_types")
    .insert({
      estate_id: estateId,
      name: input.name.trim(),
      pay_basis: input.payBasis,
      unit_name: input.payBasis === "unit" ? input.unitName.trim() : null,
    })
    .select("id")
    .single();

  if (error) throw error;

  if (input.payBasis === "unit") {
    const { error: rateError } = await supabase.from("work_type_rates").insert({
      work_type_id: workType.id,
      estate_id: estateId,
      rate: Number(input.rate),
    });
    if (rateError) throw rateError;
  }

  revalidatePath("/work-types");
}
