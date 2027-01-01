"use client";

export default function RatesError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen p-8">
      <section className="mx-auto max-w-xl rounded-[var(--radius-card)] border border-destructive bg-card p-6">
        <h1 className="text-2xl font-bold text-destructive">Unable to load estate rates</h1>
        <button onClick={reset} className="mt-5 min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Try again</button>
      </section>
    </main>
  );
}
