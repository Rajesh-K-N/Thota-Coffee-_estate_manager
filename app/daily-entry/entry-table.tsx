"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type EntryRecord = {
  id: string;
  entry_date: string;
  is_picking: boolean;
  work_type_id: string | null;
  kg_picked: number | null;
  quantity: number | null;
  casual_full: number;
  casual_half: number;
  note: string | null;
  block_name: string;
  work_type_name: string | null;
};

type Filter = "all" | "picking" | "work" | "other";

export function EntryTable({ entries }: { entries: EntryRecord[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<EntryRecord | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const filtered = useMemo(() => entries.filter((entry) => {
    const kind = entry.is_picking ? "picking" : entry.work_type_id ? "work" : "other";
    const matchesFilter = filter === "all" || kind === filter;
    const haystack = [entry.entry_date, entry.block_name, entry.work_type_name, entry.note, entry.kg_picked, entry.quantity].join(" ").toLowerCase();
    return matchesFilter && haystack.includes(query.toLowerCase());
  }), [entries, filter, query]);

  useEffect(() => {
    if (!selected) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const kindLabel = (entry: EntryRecord) => entry.is_picking ? "Picking" : entry.work_type_id ? "Work" : "Other";

  return (
    <section className="dashboard-card mt-8 overflow-hidden" aria-labelledby="entry-history-heading">
      <div className="border-b border-border p-5">
        <h2 id="entry-history-heading" className="text-xl font-bold">Daily entries</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="record-tabs" role="tablist" aria-label="Entry type">
            {(["all", "picking", "work", "other"] as Filter[]).map((item) => <button key={item} type="button" role="tab" aria-selected={filter === item} onClick={() => setFilter(item)}>{item === "all" ? "All" : kindLabel({ is_picking: item === "picking", work_type_id: item === "work" ? "work" : null } as EntryRecord)}</button>)}
          </div>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search daily entries" placeholder="Search entries" className="w-full rounded-[var(--radius-input)] border border-input bg-background px-4 sm:max-w-xs" />
        </div>
      </div>
      {filtered.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead><tr className="border-b border-border text-sm text-muted-foreground"><th className="p-4">Date</th><th className="p-4">Block</th><th className="p-4">Type</th><th className="p-4">Production</th><th className="p-4">Attendance</th><th className="p-4">Details</th></tr></thead>
            <tbody>
              {filtered.map((entry) => <tr key={entry.id} className="record-row border-b border-border last:border-0"><td className="p-4 font-mono text-sm">{entry.entry_date}</td><td className="p-4 font-bold">{entry.block_name}</td><td className="p-4">{kindLabel(entry)}</td><td className="p-4">{entry.is_picking ? `${Number(entry.kg_picked ?? 0).toLocaleString("en-IN")} kg` : entry.quantity != null ? Number(entry.quantity).toLocaleString("en-IN") : "—"}</td><td className="p-4">{Number(entry.casual_full) + Number(entry.casual_half) * 0.5}</td><td className="p-4"><button type="button" onClick={() => setSelected(entry)} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 font-bold">View</button></td></tr>)}
            </tbody>
          </table>
        </div>
      ) : <p className="p-8 text-center text-muted-foreground">No daily entries match this view.</p>}

      {selected && (
        <div className="record-panel-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <aside role="dialog" aria-modal="true" aria-labelledby="entry-details-heading" className="record-panel">
            <div className="flex items-start justify-between gap-4 border-b border-border p-5"><div><p className="text-sm text-muted-foreground">{selected.entry_date}</p><h2 id="entry-details-heading" className="mt-1 text-2xl font-bold">{selected.block_name}</h2></div><button ref={closeRef} type="button" onClick={() => setSelected(null)} aria-label="Close entry details" className="min-h-12 min-w-12 rounded-full border border-input">×</button></div>
            <dl className="grid gap-4 p-5 sm:grid-cols-2">
              <div><dt className="text-sm text-muted-foreground">Work type</dt><dd className="mt-1 font-bold">{kindLabel(selected)}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Coffee picked</dt><dd className="mt-1 font-bold">{selected.kg_picked == null ? "—" : `${Number(selected.kg_picked).toLocaleString("en-IN")} kg`}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Quantity</dt><dd className="mt-1 font-bold">{selected.quantity == null ? "—" : Number(selected.quantity).toLocaleString("en-IN")}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Casual attendance</dt><dd className="mt-1 font-bold">{Number(selected.casual_full)} full · {Number(selected.casual_half)} half</dd></div>
              {selected.note && <div className="sm:col-span-2"><dt className="text-sm text-muted-foreground">Note</dt><dd className="mt-1 whitespace-pre-wrap font-bold">{selected.note}</dd></div>}
            </dl>
          </aside>
        </div>
      )}
    </section>
  );
}
