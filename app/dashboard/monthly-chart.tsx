"use client";

import { useMemo, useState } from "react";

export type MonthlyMetric = { month: string; cost: number; kg: number; costPending: boolean };

export function MonthlyChart({ data }: { data: MonthlyMetric[] }) {
  const [metric, setMetric] = useState<"cost" | "kg">("cost");
  const values = data.map((item) => item[metric]);
  const max = Math.max(1, ...values);
  const chartWidth = 720;
  const chartHeight = 270;
  const baseline = 220;
  const barWidth = data.length ? Math.max(18, Math.min(44, 560 / data.length)) : 44;
  const gap = data.length ? (620 - barWidth * data.length) / Math.max(1, data.length - 1) : 20;
  const bars = useMemo(() => data.map((item, index) => {
    const height = (item[metric] / max) * 160;
    return { item, x: 54 + index * (barWidth + gap), y: baseline - height, height };
  }), [data, metric, max, barWidth, gap]);

  return (
    <section className="dashboard-card min-w-0 p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div><p className="text-sm font-medium text-muted-foreground">Monthly production</p><h2 className="mt-1 text-xl font-bold">Cost and kg</h2></div>
        <div className="segmented-control" aria-label="Monthly chart metric">
          <button type="button" onClick={() => setMetric("cost")} aria-pressed={metric === "cost"}>Cost</button>
          <button type="button" onClick={() => setMetric("kg")} aria-pressed={metric === "kg"}>Kg</button>
        </div>
      </div>
      {data.length ? (
        <div className="mt-5 overflow-hidden">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label={`Monthly ${metric} bar chart`} className="h-auto w-full">
            {[0, 1, 2, 3].map((tick) => {
              const y = 60 + tick * 40;
              return <g key={tick}><line x1="54" x2="690" y1={y} y2={y} className="chart-grid" /><text x="44" y={y + 4} textAnchor="end" className="chart-label">{Math.round(max * (1 - tick / 3)).toLocaleString("en-IN")}</text></g>;
            })}
            {bars.map(({ item, x, y, height }) => (
              <g key={item.month} className="chart-bar-group">
                <rect x={x} y={y} width={barWidth} height={height} rx="8" className={metric === "cost" ? "chart-bar-cost" : "chart-bar-kg"} />
                <text x={x + barWidth / 2} y="244" textAnchor="middle" className="chart-label">{item.month}</text>
                <title>{`${item.month}: ${metric === "cost" ? `₹${item.cost.toLocaleString("en-IN")}` : `${item.kg.toLocaleString("en-IN")} kg`}${item.costPending ? " (cost pending)" : ""}`}</title>
              </g>
            ))}
          </svg>
        </div>
      ) : <p className="mt-8 text-center text-muted-foreground">No monthly data for this date range.</p>}
    </section>
  );
}
