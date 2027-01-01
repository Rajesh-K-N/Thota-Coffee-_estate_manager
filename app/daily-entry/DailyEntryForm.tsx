"use client";

import { useState } from "react";
import { saveDailyEntry } from "./actions";

type WorkType = { id: string; name: string; pay_basis: "day" | "unit"; unit_name: string | null };

export function DailyEntryForm({
  blocks,
  workTypes,
  workers,
}: {
  blocks: { id: string; name: string }[];
  workTypes: WorkType[];
  workers: { id: string; name: string }[];
}) {
  const [kind, setKind] = useState("");
  const [workTypeId, setWorkTypeId] = useState("");
  const selectedWorkType = workTypes.find((type) => type.id === workTypeId);

  return (
    <form action={saveDailyEntry} className="mt-8 space-y-6 rounded-[var(--radius-card)] border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">Date<input name="entry_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
        <label className="text-sm font-bold">Block<select name="block_id" required className="mt-2 min-h-12 w-full rounded-[var(--radius-input)] border border-input bg-background px-4"><option value="">Select block</option>{blocks.map((block) => <option key={block.id} value={block.id}>{block.name}</option>)}</select></label>
      </div>

      <fieldset>
        <legend className="font-bold">Work</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            ["picking", "Coffee picking"],
            ["work", "Work type"],
            ["other", "Other"],
          ].map(([value, label]) => (
            <label key={value} className="flex min-h-12 items-center gap-2">
              <input type="radio" name="kind" value={value} required checked={kind === value} onChange={() => setKind(value)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {kind === "picking" && (
        <label className="block text-sm font-bold">Kg picked<input name="kg_picked" type="number" min="0" step="0.01" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
      )}
      {kind === "work" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-bold">Work type
            <select name="work_type_id" required value={workTypeId} onChange={(event) => setWorkTypeId(event.target.value)} className="mt-2 min-h-12 w-full rounded-[var(--radius-input)] border border-input bg-background px-4">
              <option value="">Select work type</option>
              {workTypes.map((type) => <option key={type.id} value={type.id}>{type.name} ({type.pay_basis === "unit" ? type.unit_name : "day"})</option>)}
            </select>
          </label>
          {selectedWorkType?.pay_basis === "unit" && (
            <label className="text-sm font-bold">Quantity ({selectedWorkType.unit_name})<input name="quantity" type="number" min="0" step="0.01" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
          )}
        </div>
      )}
      {kind === "other" && (
        <label className="block text-sm font-bold">Description<input name="note" required className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-bold">Casual full<input name="casual_full" type="number" min="0" defaultValue="0" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
        <label className="text-sm font-bold">Casual half<input name="casual_half" type="number" min="0" defaultValue="0" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
        <label className="text-sm font-bold">Workers from afar<input name="workers_from_afar" type="number" min="0" defaultValue="0" className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background px-4" /></label>
      </div>

      <fieldset>
        <legend className="font-bold">Contract worker attendance</legend>
        <div className="mt-3 space-y-3">
          {workers.length ? workers.map((worker) => (
            <div key={worker.id} className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-border p-3 sm:flex-row sm:items-center">
              <label className="flex min-h-12 flex-1 items-center gap-2"><input type="checkbox" name="worker_id" value={worker.id} /> {worker.name}</label>
              <select name={`day_part_${worker.id}`} className="min-h-12 rounded-[var(--radius-input)] border border-input bg-background px-4" defaultValue="full"><option value="full">Full day</option><option value="half">Half day</option></select>
            </div>
          )) : <p className="text-muted-foreground">No active workers.</p>}
        </div>
      </fieldset>

      <button className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Save daily entry</button>
    </form>
  );
}
