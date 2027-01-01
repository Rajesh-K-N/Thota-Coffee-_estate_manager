"use client";

import { useMemo, useState } from "react";

export function DataControls<T extends object>({
  rows,
  children,
  searchableKeys,
  filterKey,
  filterOptions,
}: {
  rows: T[];
  children: (pageRows: T[]) => React.ReactNode;
  searchableKeys: (keyof T)[];
  filterKey?: keyof T;
  filterOptions?: { value: string; label: string }[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<keyof T | "">("");
  const [ascending, setAscending] = useState(true);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const result = rows.filter((row) => {
      const matchesSearch = searchableKeys.some((key) => String((row as Record<string, unknown>)[key as string] ?? "").toLowerCase().includes(query.toLowerCase()));
      const matchesFilter = !filterKey || filter === "all" || String((row as Record<string, unknown>)[filterKey as string]) === filter;
      return matchesSearch && matchesFilter;
    });
    if (!sortKey) return result;
    return [...result].sort((a, b) => {
      const comparison = String((a as Record<string, unknown>)[sortKey as string] ?? "").localeCompare(String((b as Record<string, unknown>)[sortKey as string] ?? ""));
      return ascending ? comparison : -comparison;
    });
  }, [rows, query, filter, sortKey, ascending, searchableKeys, filterKey]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div>
      <div className="flex flex-col gap-3 p-4 sm:flex-row">
        <input
          value={query}
          onChange={(event) => { setQuery(event.target.value); setPage(1); }}
          placeholder="Search"
          aria-label="Search"
          className="min-h-12 flex-1 rounded-[var(--radius-input)] border border-input bg-background px-4"
        />
        {filterKey && filterOptions && (
          <select
            value={filter}
            onChange={(event) => { setFilter(event.target.value); setPage(1); }}
            aria-label="Filter"
            className="min-h-12 rounded-[var(--radius-input)] border border-input bg-background px-4"
          >
            <option value="all">All</option>
            {filterOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        )}
        <select
          value={String(sortKey)}
          onChange={(event) => setSortKey(event.target.value as keyof T)}
          aria-label="Sort"
          className="min-h-12 rounded-[var(--radius-input)] border border-input bg-background px-4"
        >
          <option value="">Sort</option>
          {searchableKeys.map((key) => <option key={String(key)} value={String(key)}>{String(key)}</option>)}
        </select>
        <button type="button" onClick={() => setAscending((value) => !value)} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4">
          {ascending ? "Ascending" : "Descending"}
        </button>
      </div>
      {children(pageRows)}
      <div className="flex items-center justify-between p-4 text-sm">
        <span>Page {Math.min(page, pages)} of {pages}</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 disabled:opacity-50">Previous</button>
          <button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 disabled:opacity-50">Next</button>
        </div>
      </div>
    </div>
  );
}
