import { describe, expect, it } from "vitest";
import { calculateEstateMetrics } from "./cost-calculation";

const baseEntry = {
  id: "entry",
  block_id: "block",
  is_picking: false,
  work_type_id: "work",
  kg_picked: null,
  quantity: null,
  casual_full: 0,
  casual_half: 0,
};

describe("calculateEstateMetrics", () => {
  it("calculates full and half-day work with attendance", () => {
    const result = calculateEstateMetrics({
      entries: [{ ...baseEntry, casual_full: 2, casual_half: 2 }],
      rates: new Map([["entry", 100]]),
      attendance: { entry: 1.5 },
      blocks: [{ id: "block", acres: 2 }],
      dayRecords: [],
      dayCosts: new Map(),
      expenses: [],
    });

    expect(result.totalCost).toBe(450);
  });

  it("uses quantity for per-unit work", () => {
    const result = calculateEstateMetrics({
      entries: [{ ...baseEntry, quantity: 12 }],
      rates: new Map([["entry", 25]]),
      attendance: {},
      blocks: [{ id: "block", acres: 1 }],
      dayRecords: [],
      dayCosts: new Map(),
      expenses: [],
    });

    expect(result.totalCost).toBe(300);
  });

  it("adds travel and food for workers from afar", () => {
    const result = calculateEstateMetrics({
      entries: [],
      rates: new Map(),
      attendance: {},
      blocks: [{ id: "block", acres: 1 }],
      dayRecords: [{ entry_date: "2027-01-02", workers_from_afar: 3 }],
      dayCosts: new Map([["2027-01-02", { travel: 40, food: 60 }]]),
      expenses: [],
    });

    expect(result.totalCost).toBe(300);
  });

  it("marks cost pending instead of using zero for missing rates", () => {
    const result = calculateEstateMetrics({
      entries: [{ ...baseEntry, casual_full: 1 }],
      rates: new Map([["entry", null]]),
      attendance: {},
      blocks: [{ id: "block", acres: 1 }],
      dayRecords: [],
      dayCosts: new Map(),
      expenses: [],
    });

    expect(result.pendingCost).toBe(true);
    expect(result.totalCost).toBe(0);
  });

  it("marks travel/food pending when a daily rate is missing", () => {
    const result = calculateEstateMetrics({
      entries: [],
      rates: new Map(),
      attendance: {},
      blocks: [],
      dayRecords: [{ entry_date: "2027-01-02", workers_from_afar: 2 }],
      dayCosts: new Map([["2027-01-02", { travel: null, food: 50 }]]),
      expenses: [],
    });

    expect(result.pendingCost).toBe(true);
  });
});
