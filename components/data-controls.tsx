"use client";

import { useMemo, useState } from "react";
import { setWorkerActive } from "@/app/workers/actions";
import { deleteExpense, saveExpense } from "@/app/expenses/actions";

type DataKind = "blocks" | "work-types" | "workers" | "expenses";

export function DataControls({
  rows,
  kind,
  searchableKeys,
  filterKey,
  filterOptions,
  rates = {},
}: {
  rows: Record<string, unknown>[];
  kind: DataKind;
  searchableKeys: string[];
  filterKey?: string;
  filterOptions?: { value: string; label: string }[];
  rates?: Record<string, unknown>;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("");
  const [ascending, setAscending] = useState(true);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const result = rows.filter((row) => {
      const matchesSearch = searchableKeys.some((key) => String(row[key] ?? "").toLowerCase().includes(query.toLowerCase()));
      const matchesFilter = !filterKey || filter === "all" || String(row[filterKey]) === filter;
      return matchesSearch && matchesFilter;
    });
    if (!sortKey) return result;
    return [...result].sort((a, b) => {
      const comparison = String(a[sortKey] ?? "").localeCompare(String(b[sortKey] ?? ""));
      return ascending ? comparison : -comparison;
    });
  }, [rows, query, filter, sortKey, ascending, searchableKeys, filterKey]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="dashboard-card">
      <div className="flex flex-col gap-3 p-4 sm:flex-row">
        <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search" aria-label="Search" className="min-h-12 flex-1 rounded-[var(--radius-input)] border border-input bg-background px-4" />
        {filterKey && filterOptions && (
          <div className="record-tabs" role="tablist" aria-label="Filter records">
            {[{ value: "all", label: "All" }, ...filterOptions].map((option) => (
              <button key={option.value} type="button" role="tab" aria-selected={filter === option.value} onClick={() => { setFilter(option.value); setPage(1); }}>{option.label}</button>
            ))}
          </div>
        )}
        <select value={sortKey} onChange={(event) => setSortKey(event.target.value)} aria-label="Sort" className="min-h-12 rounded-[var(--radius-input)] border border-input bg-background px-4">
          <option value="">Sort</option>
          {searchableKeys.map((key) => <option key={key} value={key}>{key}</option>)}
        </select>
        <button type="button" onClick={() => setAscending((value) => !value)} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4">{ascending ? "Ascending" : "Descending"}</button>
      </div>

      {kind === "blocks" && (
        <table className="w-full"><thead><tr className="border-b border-border text-left text-muted-foreground"><th className="p-4">Name</th><th className="p-4">Acres</th><th className="p-4">Coffee type</th></tr></thead><tbody>
          {pageRows.map((row) => <tr key={String(row.id)} className="border-b border-border last:border-0"><td className="p-4 font-bold">{String(row.name)}</td><td className="p-4">{String(row.acres)}</td><td className="p-4">{String(row.coffee_type ?? "—")}</td></tr>)}
        </tbody></table>
      )}

      {kind === "work-types" && (
        <table className="w-full"><thead><tr className="border-b border-border text-left text-sm text-muted-foreground"><th className="p-4">Name</th><th className="p-4">Pay basis</th><th className="p-4">Unit</th><th className="p-4">Rate</th></tr></thead><tbody>
          {pageRows.map((row) => <tr key={String(row.id)} className="border-b border-border last:border-0"><td className="p-4 font-bold">{String(row.name)}</td><td className="p-4">{row.pay_basis === "day" ? "Day" : "Unit"}</td><td className="p-4">{String(row.unit_name ?? "—")}</td><td className="p-4">{row.pay_basis === "unit" ? String(rates[String(row.id)] ?? "Missing") : "Estate rate"}</td></tr>)}
        </tbody></table>
      )}

      {kind === "workers" && (
        <table className="w-full"><thead><tr className="border-b border-border text-left text-sm text-muted-foreground"><th className="p-4">Name</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead><tbody>
          {pageRows.map((row) => <tr key={String(row.id)} className="border-b border-border last:border-0"><td className="p-4 font-bold">{String(row.name)}</td><td className="p-4"><span className={row.active ? "font-bold text-success" : "font-bold text-muted-foreground"}>{row.active ? "Active" : "Inactive"}</span></td><td className="p-4"><form action={setWorkerActive}><input type="hidden" name="worker_id" value={String(row.id)} /><input type="hidden" name="active" value={row.active ? "false" : "true"} /><button className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 font-bold">{row.active ? "Deactivate" : "Activate"}</button></form></td></tr>)}
        </tbody></table>
      )}

      {kind === "expenses" && (
        <table className="w-full"><thead><tr className="border-b border-border text-left text-muted-foreground"><th className="p-4">Date</th><th className="p-4">Category</th><th className="p-4">Amount</th><th className="p-4">Note</th><th className="p-4">Actions</th></tr></thead><tbody>
          {pageRows.map((row) => <tr key={String(row.id)} className="border-b border-border last:border-0"><td className="p-4">{String(row.spent_on)}</td><td className="p-4">{String(row.category)}</td><td className="p-4">{String(row.amount)}</td><td className="p-4">{String(row.note ?? "—")}</td><td className="p-4"><form action={saveExpense} className="space-y-2"><input type="hidden" name="id" value={String(row.id)} /><input name="spent_on" type="date" defaultValue={String(row.spent_on)} required className="w-full rounded-[var(--radius-input)] border border-input bg-background px-3" /><input name="category" defaultValue={String(row.category)} required className="w-full rounded-[var(--radius-input)] border border-input bg-background px-3" /><input name="amount" type="number" min="0" step="0.01" defaultValue={Number(row.amount)} required className="w-full rounded-[var(--radius-input)] border border-input bg-background px-3" /><input name="note" defaultValue={String(row.note ?? "")} className="w-full rounded-[var(--radius-input)] border border-input bg-background px-3" /><button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-4 font-bold text-primary-foreground">Save</button></form><form action={deleteExpense}><input type="hidden" name="id" value={String(row.id)} /><button className="mt-2 min-h-12 rounded-[var(--radius-button)] border border-destructive px-4 font-bold text-destructive">Delete</button></form></td></tr>)}
        </tbody></table>
      )}

      <div className="flex items-center justify-between p-4 text-sm"><span>Page {Math.min(page, pages)} of {pages}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 disabled:opacity-50">Previous</button><button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 disabled:opacity-50">Next</button></div></div>
    </div>
  );
}
