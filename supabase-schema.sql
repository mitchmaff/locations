-- Run this in your Supabase SQL editor

-- Enable RLS
create table spans (
  id uuid primary key default gen_random_uuid(),
  title text,
  start_date date not null,
  end_date date not null,
  location text not null,
  people text[] not null default '{}',
  color text not null default '#3D4F7C',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Allow all operations for authenticated users only
alter table spans enable row level security;

create policy "Authenticated users can read spans"
  on spans for select
  using (auth.role() = 'authenticated');

create policy "Authenticated users can insert spans"
  on spans for insert
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can update spans"
  on spans for update
  using (auth.role() = 'authenticated');

create policy "Authenticated users can delete spans"
  on spans for delete
  using (auth.role() = 'authenticated');

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger spans_updated_at
  before update on spans
  for each row execute function update_updated_at();
