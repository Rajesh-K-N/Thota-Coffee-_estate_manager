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
