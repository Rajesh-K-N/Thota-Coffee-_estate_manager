export type CostBreakdown = { labour: number; travel: number; food: number; expenses: number; pending: boolean };

export function CostDonut({ data }: { data: CostBreakdown }) {
  const values = [data.labour, data.travel, data.food, data.expenses];
  const total = values.reduce((sum, value) => sum + value, 0);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const colors = ["var(--primary)", "var(--accent)", "var(--success)", "var(--color-coffee-500)"];
  const labels = ["Labour", "Travel", "Food", "Expenses"];

  return (
    <section className="dashboard-card p-5">
      <p className="text-sm font-medium text-muted-foreground">Cost breakdown</p>
      <h2 className="mt-1 text-xl font-bold">Where it went</h2>
      {total > 0 ? (
        <div className="mt-5 grid items-center gap-5 sm:grid-cols-[180px_1fr]">
          <div className="relative mx-auto h-44 w-44">
            <svg viewBox="0 0 160 160" role="img" aria-label="Donut chart of cost by category" className="h-full w-full -rotate-90">
              <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--muted)" strokeWidth="22" />
              {values.map((value, index) => {
                const length = total ? (value / total) * circumference : 0;
                const circle = <circle key={labels[index]} cx="80" cy="80" r={radius} fill="none" stroke={colors[index]} strokeWidth="22" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} />;
                offset += length;
                return circle;
              })}
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-xs text-muted-foreground">Total</p><p className="font-bold">₹{total.toLocaleString("en-IN")}</p></div></div>
          </div>
          <ul className="space-y-3">
            {labels.map((label, index) => <li key={label} className="flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: colors[index] }} />{label}</span><strong>₹{values[index].toLocaleString("en-IN")}</strong></li>)}
          </ul>
        </div>
      ) : <p className="mt-8 text-center text-muted-foreground">{data.pending ? "Cost pending" : "No cost data yet."}</p>}
      {data.pending && total > 0 && <p className="mt-4 text-sm font-bold text-warning">Some costs are pending a missing rate.</p>}
    </section>
  );
}
