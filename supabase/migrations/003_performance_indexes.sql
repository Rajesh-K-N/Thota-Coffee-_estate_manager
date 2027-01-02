begin;

create index if not exists entries_estate_date_idx
  on public.entries (estate_id, entry_date);

create index if not exists entries_estate_block_idx
  on public.entries (estate_id, block_id);

create index if not exists attendance_estate_entry_idx
  on public.attendance (estate_id, entry_id);

create index if not exists entry_costs_estate_entry_idx
  on public.entry_costs (estate_id, entry_id);

create index if not exists day_records_estate_date_idx
  on public.day_records (estate_id, entry_date);

create index if not exists day_costs_estate_date_idx
  on public.day_costs (estate_id, entry_date);

create index if not exists expenses_estate_date_idx
  on public.expenses (estate_id, spent_on);

commit;
