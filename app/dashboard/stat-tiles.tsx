"use client";

import { useEffect, useState } from "react";

function CountUp({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }
    const start = performance.now();
    const duration = 520;
    let frame = 0;
    const update = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      setDisplay(value * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{prefix}{display.toLocaleString("en-IN", { maximumFractionDigits: suffix ? 2 : 0 })}{suffix}</>;
}

export function StatTiles({
  totalKg,
  totalCost,
  costPerKg,
  yieldPerAcre,
  pendingCost,
}: {
  totalKg: number;
  totalCost: number;
  costPerKg: number | null;
  yieldPerAcre: number | null;
  pendingCost: boolean;
}) {
  const tiles = [
    { label: "Total kg", value: <CountUp value={totalKg} suffix=" kg" /> },
    { label: "Total cost", value: pendingCost ? "Cost pending" : <CountUp value={totalCost} prefix="₹" /> },
    { label: "Cost per kg", value: costPerKg == null ? "Cost pending" : <CountUp value={costPerKg} prefix="₹" suffix="/kg" /> },
    { label: "Yield per acre", value: yieldPerAcre == null ? "—" : <CountUp value={yieldPerAcre} suffix=" kg" /> },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile, index) => (
        <article key={tile.label} className="dashboard-stat-card" style={{ "--stat-delay": `${index * 70}ms` } as React.CSSProperties}>
          <p className="text-sm font-medium text-muted-foreground">{tile.label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight">{tile.value}</p>
        </article>
      ))}
    </div>
  );
}
