export function PlantLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6" role="status" aria-live="polite" aria-label="Loading page">
      <div className="text-center">
        <svg aria-hidden="true" viewBox="0 0 160 180" className="mx-auto h-44 w-40 overflow-visible">
          <g className="plant-loader-ground" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
            <path d="M22 166h116" />
          </g>
          <g className="plant-loader-seed" fill="var(--accent)">
            <ellipse cx="80" cy="158" rx="9" ry="5" />
          </g>
          <g className="plant-loader-sprout" fill="none" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round">
            <path d="M80 158c0-18 0-28 0-42" />
            <path d="M80 128c-18-4-24-14-25-25 15 2 25 10 25 25Z" fill="var(--primary)" />
            <path d="M80 119c18-4 24-14 25-25-15 2-25 10-25 25Z" fill="var(--primary)" />
          </g>
          <g className="plant-loader-tree" fill="none" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round">
            <path d="M80 158c0-28 0-50 0-76" />
            <path d="M80 99c-24-8-34-24-34-42 20 5 34 19 34 42Z" fill="var(--primary)" />
            <path d="M80 91c24-8 34-24 34-42-20 5-34 19-34 42Z" fill="var(--primary)" />
            <path d="M80 76c-19-10-25-26-23-43 17 7 25 21 23 43Z" fill="var(--primary)" />
            <path d="M80 68c19-10 25-26 23-43-17 7-25 21-23 43Z" fill="var(--primary)" />
            <circle cx="80" cy="24" r="10" fill="var(--accent)" stroke="none" />
          </g>
        </svg>
        <p className="mt-4 font-bold">Growing your estate view…</p>
      </div>
    </div>
  );
}

export function Skeleton({
  className = "",
}: {
  className?: string;
}) {
  return <span aria-hidden="true" className={`skeleton-block ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <main className="min-h-screen" aria-busy="true" aria-label="Loading dashboard">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <div className="flex justify-between gap-4">
          <div className="space-y-3"><Skeleton className="h-3 w-28" /><Skeleton className="h-9 w-56" /></div>
          <Skeleton className="h-12 w-44" />
        </div>
        <div className="mt-8 rounded-[var(--radius-card)] border border-border bg-card p-5">
          <Skeleton className="h-6 w-44" />
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => <div key={item} className="rounded-[var(--radius-card)] border border-border p-4"><Skeleton className="h-4 w-36" /><Skeleton className="mt-3 h-8 w-24" /></div>)}
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" />
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <div key={item} className="rounded-[var(--radius-card)] border border-border bg-card p-5"><Skeleton className="h-4 w-24" /><Skeleton className="mt-3 h-8 w-20" /></div>)}
        </div>
        <div className="mt-8 rounded-[var(--radius-card)] border border-border bg-card p-4">
          <Skeleton className="h-5 w-28" />
          {[0, 1, 2, 3].map((item) => <div key={item} className="mt-4 grid grid-cols-4 gap-4"><Skeleton className="h-5" /><Skeleton className="h-5" /><Skeleton className="h-5" /><Skeleton className="h-5" /></div>)}
        </div>
      </div>
    </main>
  );
}

export function FormTableSkeleton() {
  return (
    <main className="min-h-screen" aria-busy="true" aria-label="Loading records">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        <Skeleton className="h-9 w-40" />
        <div className="mt-8 grid gap-4 rounded-[var(--radius-card)] border border-border bg-card p-6 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => <div key={item}><Skeleton className="h-4 w-24" /><Skeleton className="mt-2 h-12 w-full" /></div>)}
          <Skeleton className="h-12 sm:col-span-2" />
        </div>
        <div className="mt-8 rounded-[var(--radius-card)] border border-border bg-card p-4">
          {[0, 1, 2, 3, 4].map((item) => <div key={item} className="grid grid-cols-5 gap-4 py-3"><Skeleton className="h-5" /><Skeleton className="h-5" /><Skeleton className="h-5" /><Skeleton className="h-5" /><Skeleton className="h-5" /></div>)}
        </div>
      </div>
    </main>
  );
}
