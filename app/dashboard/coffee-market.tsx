type CoffeePriceApi = {
  meta?: { computed_at?: string; dataset_updated?: string };
  gcci?: { value?: number; base_year?: number };
  gccp?: { value_usd?: number; monthly_avg_usd?: number };
  attribution?: string;
};

type ExchangeRateApi = {
  date?: string;
  rates?: { INR?: number };
};

async function fetchJson(url: string): Promise<CoffeePriceApi | ExchangeRateApi | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2_000);
    const response = await fetch(url, { cache: "no-store", signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export function CoffeeMarketSkeleton() {
  return (
    <section className="mt-8 rounded-[var(--radius-card)] border border-border bg-card p-5" aria-busy="true" aria-label="Loading coffee market data">
      <div className="h-6 w-44 animate-pulse rounded-[var(--radius-card)] bg-muted" />
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="rounded-[var(--radius-card)] border border-border p-4">
            <div className="h-4 w-36 animate-pulse rounded-[var(--radius-card)] bg-muted" />
            <div className="mt-3 h-8 w-24 animate-pulse rounded-[var(--radius-card)] bg-muted" />
          </div>
        ))}
      </div>
    </section>
  );
}

export async function CoffeeMarketPanel() {
  const [coffeePrices, exchangeRates] = await Promise.all([
    fetchJson("https://coffeeconsumerprice.com/public-api/v1/") as Promise<CoffeePriceApi | null>,
    fetchJson("https://api.frankfurter.dev/v1/latest?from=USD&to=INR") as Promise<ExchangeRateApi | null>,
  ]);
  const usdToInr = exchangeRates?.rates?.INR;

  return (
    <section className="mt-8 rounded-[var(--radius-card)] border border-border bg-card p-5" aria-labelledby="coffee-prices-heading">
      <div className="flex flex-col justify-between gap-2 sm:flex-row">
        <div><p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">Coffee market</p><h2 id="coffee-prices-heading" className="mt-1 text-xl font-bold">Daily coffee prices</h2></div>
        <p className="text-sm text-muted-foreground">Checked {new Date().toISOString().slice(0, 10)}</p>
      </div>
      {coffeePrices ? (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[var(--radius-card)] border border-border p-4"><p className="text-sm font-bold">Global coffee consumer price</p><p className="mt-2 text-2xl font-bold">{usdToInr && coffeePrices.gccp?.value_usd != null ? `₹${(coffeePrices.gccp.value_usd * usdToInr).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "Unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">INR consumer price</p></div>
            <div className="rounded-[var(--radius-card)] border border-border p-4"><p className="text-sm font-bold">Monthly average</p><p className="mt-2 text-2xl font-bold">{usdToInr && coffeePrices.gccp?.monthly_avg_usd != null ? `₹${(coffeePrices.gccp.monthly_avg_usd * usdToInr).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "Unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">INR consumer price</p></div>
            <div className="rounded-[var(--radius-card)] border border-border p-4"><p className="text-sm font-bold">GCCI</p><p className="mt-2 text-2xl font-bold">{coffeePrices.gcci?.value?.toLocaleString(undefined, { maximumFractionDigits: 2 }) ?? "Unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">Base year {coffeePrices.gcci?.base_year ?? "—"}</p></div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Source: {coffeePrices.attribution ?? "GCCP Public API"} · Dataset updated {coffeePrices.meta?.dataset_updated ?? "not provided"} · FX source: Frankfurter · FX date {exchangeRates?.date ?? "unavailable"} · Retrieved {coffeePrices.meta?.computed_at ?? "now"}</p>
        </>
      ) : (
        <><p className="mt-4 text-muted-foreground">Live coffee price data is currently unavailable. No old or invented prices are shown.</p><p className="mt-2 text-xs text-muted-foreground">Source: GCCP Public API · Request failed or timed out.</p></>
      )}
    </section>
  );
}
