import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DesignPreviewPage() {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="flex flex-col justify-between gap-5 border-b border-border pb-6 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
              Estate Design System
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">THOTA Coffee Estate Manager</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Deep leaf green, coffee brown, and warm off-white.
            </p>
          </div>
          <Link href="/">
            <Button variant="outline">Back to home</Button>
          </Link>
        </header>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Semantic colour palette</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ["Background", "bg-background", "text-foreground"],
              ["Card", "bg-card", "text-card-foreground"],
              ["Primary", "bg-primary", "text-primary-foreground"],
              ["Accent", "bg-accent", "text-accent-foreground"],
            ].map(([label, surface, text]) => (
              <div key={label} className="rounded-[var(--radius-card)] border border-border bg-card p-4">
                <div className={`mb-3 h-12 rounded-[var(--radius-button)] ${surface}`} />
                <p className={`font-bold ${text}`}>{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-border bg-card p-6">
            <p className="font-mono text-xs font-bold uppercase text-muted-foreground">Typography</p>
            <h2 className="mt-3 text-3xl font-bold">Estate yields and harvest status</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Space Grotesk provides clear headings, while IBM Plex Sans keeps labels and body copy easy to read.
            </p>
          </div>
          <div className="rounded-[var(--radius-card)] border border-border bg-card p-6">
            <p className="font-mono text-xs font-bold uppercase text-muted-foreground">Controls</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button>Record harvest</Button>
              <Button variant="outline">View logs</Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Semantic colours and minimum 48px touch targets.</p>
          </div>
        </section>

        <section className="rounded-[var(--radius-card)] border border-border bg-card p-6">
          <p className="font-mono text-xs font-bold uppercase text-muted-foreground">Estate metric</p>
          <p className="mt-2 text-4xl font-bold text-primary">1,420 kg</p>
          <p className="mt-2 text-sm text-muted-foreground">Verified today at 11:30 AM</p>
        </section>
      </div>
    </main>
  );
}
