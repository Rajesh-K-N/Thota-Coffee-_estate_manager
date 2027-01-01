export function validateWorkTypeInput(input: {
  name: string;
  payBasis: string;
  unitName: string;
  rate: string;
}) {
  const name = input.name.trim();
  const unitName = input.unitName.trim();
  const rate = input.rate.trim() === "" ? null : Number(input.rate);

  if (!name) return "Work type name is required.";
  if (input.payBasis !== "day" && input.payBasis !== "unit") {
    return "Choose day or unit pay.";
  }
  if (input.payBasis === "unit" && !unitName) {
    return "Unit name is required for unit pay.";
  }
  if (input.payBasis === "unit" && (rate === null || !Number.isFinite(rate) || rate < 0)) {
    return "A non-negative rate is required for unit pay.";
  }
  if (rate !== null && (!Number.isFinite(rate) || rate < 0)) {
    return "Rate cannot be negative.";
  }

  return null;
}

export function validateWorkerName(name: string) {
  return name.trim() ? null : "Worker name is required.";
}

export function validateEstateRates(input: {
  dailyWage: string;
  travel: string;
  food: string;
}) {
  const values = [input.dailyWage, input.travel, input.food].map(Number);
  if (values.some((value) => !Number.isFinite(value) || value < 0)) {
    return "Daily wage, travel, and food must be non-negative numbers.";
  }
  return null;
}
