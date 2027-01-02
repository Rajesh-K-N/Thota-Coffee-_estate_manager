export type CostEntry = {
  id: string;
  block_id: string;
  is_picking: boolean;
  work_type_id: string | null;
  kg_picked: number | null;
  quantity: number | null;
  casual_full: number;
  casual_half: number;
};

export type BlockSummary = {
  kg: number;
  cost: number;
  acres: number;
};

export type EstateCostResult = {
  totalCost: number;
  costPerKg: number | null;
  totalKg: number;
  yieldPerAcre: number | null;
  pendingCost: boolean;
  blockStats: Map<string, BlockSummary>;
};

export function calculateEstateMetrics({
  entries,
  rates,
  attendance,
  blocks,
  dayRecords,
  dayCosts,
  expenses,
}: {
  entries: CostEntry[];
  rates: Map<string, number | null>;
  attendance: Record<string, number>;
  blocks: { id: string; acres: number }[];
  dayRecords: { entry_date: string; workers_from_afar: number }[];
  dayCosts: Map<string, { travel: number | null; food: number | null }>;
  expenses: number[];
}) {
  let totalCost = expenses.reduce((sum, amount) => sum + amount, 0);
  let pendingCost = false;
  let totalKg = 0;
  const blockStats = new Map<string, BlockSummary>();
  const blockMap = new Map(blocks.map((block) => [block.id, block]));

  for (const entry of entries) {
    const rate = rates.get(entry.id);
    const units = entry.quantity != null
      ? Number(entry.quantity)
      : Number(entry.casual_full) + Number(entry.casual_half) * 0.5 + (attendance[entry.id] ?? 0);

    if (rate == null) pendingCost = true;
    const entryCost = rate == null ? 0 : Number(rate) * units;
    totalCost += entryCost;

    const kg = entry.is_picking ? Number(entry.kg_picked ?? 0) : 0;
    totalKg += kg;

    const block = blockMap.get(entry.block_id);
    if (block) {
      const current = blockStats.get(entry.block_id) ?? { kg: 0, cost: 0, acres: Number(block.acres) };
      current.kg += kg;
      current.cost += entryCost;
      blockStats.set(entry.block_id, current);
    }
  }

  for (const day of dayRecords) {
    const cost = dayCosts.get(day.entry_date);
    const count = Number(day.workers_from_afar);
    if (count > 0 && (cost?.travel == null || cost?.food == null)) pendingCost = true;
    if (count > 0 && cost?.travel != null && cost?.food != null) {
      totalCost += count * (Number(cost.travel) + Number(cost.food));
    }
  }

  const totalAcres = blocks.reduce((sum, block) => sum + Number(block.acres), 0);
  return {
    totalCost,
    costPerKg: totalKg > 0 ? totalCost / totalKg : null,
    totalKg,
    yieldPerAcre: totalAcres > 0 ? totalKg / totalAcres : null,
    pendingCost,
    blockStats,
  } satisfies EstateCostResult;
}
