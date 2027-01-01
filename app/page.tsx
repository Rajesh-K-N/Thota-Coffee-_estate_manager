import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-primary/10" />
      <section className="relative mx-auto flex min-h-screen max-w-6xl items-center px-4 py-16 sm:px-8">
        <div className="grid w-full gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">From field to harvest</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              THOTA Coffee Estate
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Record daily estate work, keep block and worker records clear, and understand production from harvest to cost.
            </p>
            <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row">
              <Link href="/login" className="w-full sm:w-auto"><Button className="w-full">Sign In</Button></Link>
              <Link href="/signup" className="w-full sm:w-auto"><Button variant="outline" className="w-full">Sign Up</Button></Link>
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-none sm:p-8">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Estate rhythm</p>
            <div className="mt-6 space-y-5">
              {[
                ["01", "Record", "Capture the day's block, work and attendance."],
                ["02", "Understand", "See yield and costs across the estate."],
                ["03", "Plan", "Use clear records for the next harvest."],
              ].map(([number, title, text]) => (
                <div key={number} className="grid grid-cols-[48px_1fr] gap-4 border-t border-border pt-5">
                  <span className="font-mono text-sm font-bold text-accent">{number}</span>
                  <div><h2 className="font-display text-xl font-bold">{title}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
