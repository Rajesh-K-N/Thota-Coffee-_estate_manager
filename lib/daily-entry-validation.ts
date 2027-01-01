export function validateDailyEntryInput(input: {
  kind: string;
  kgPicked: string;
  workTypeId: string;
  quantity: string;
  note: string;
  payBasis?: string;
}) {
  if (!["picking", "work", "other"].includes(input.kind)) return "Choose a work type.";
  if (input.kind === "picking" && (!input.kgPicked || Number(input.kgPicked) < 0)) return "Kilograms are required.";
  if (input.kind === "work" && !input.workTypeId) return "Work type is required.";
  if (input.kind === "work" && input.payBasis === "unit" && (!input.quantity || Number(input.quantity) < 0)) {
    return "Quantity is required for unit-based work.";
  }
  if (input.kind === "other" && !input.note.trim()) return "Description is required.";
  return null;
}
