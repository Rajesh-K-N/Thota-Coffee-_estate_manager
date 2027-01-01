import { describe, expect, it } from "vitest";
import { validateEstateRates, validateWorkerName, validateWorkTypeInput } from "./owner-setup-validation";
import { validateDailyEntryInput } from "./daily-entry-validation";

describe("owner setup validation", () => {
  it("requires unit name and rate for unit work", () => {
    expect(validateWorkTypeInput({ name: "Picking", payBasis: "unit", unitName: "", rate: "" }))
      .toBe("Unit name is required for unit pay.");
    expect(validateWorkTypeInput({ name: "Picking", payBasis: "unit", unitName: "kg", rate: "" }))
      .toBe("A non-negative rate is required for unit pay.");
  });

  describe("daily entry validation", () => {
    it("requires kg for picking", () => {
      expect(validateDailyEntryInput({ kind: "picking", kgPicked: "", workTypeId: "", quantity: "", note: "" }))
        .toBe("Kilograms are required.");
    });

    it("requires quantity only for unit work", () => {
      expect(validateDailyEntryInput({ kind: "work", kgPicked: "", workTypeId: "work-1", quantity: "", note: "", payBasis: "unit" }))
        .toBe("Quantity is required for unit-based work.");
    });
  });

  it("allows day work without unit details", () => {
    expect(validateWorkTypeInput({ name: "Harvest", payBasis: "day", unitName: "", rate: "" }))
      .toBeNull();
  });

  it("rejects negative estate rates", () => {
    expect(validateEstateRates({ dailyWage: "500", travel: "-1", food: "100" }))
      .toBe("Daily wage, travel, and food must be non-negative numbers.");
  });

  it("requires a worker name", () => {
    expect(validateWorkerName("   ")).toBe("Worker name is required.");
  });
});
