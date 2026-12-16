-- Run in the Supabase SQL editor. Tables are server-only: RLS is on with no public policies.
create table if not exists data_points (
  id bigint generated always as identity primary key,
  bank text not null, metric text not null, value numeric not null, unit text not null,
  period text not null, period_end date not null, publication_date date,
  source_name text not null, source_url text not null,
  status text not null default 'unverified' check (status in ('verified','unverified')),
  retrieved_at timestamptz not null default now(),
  unique (bank, metric, period_end, source_url)
);
create index if not exists data_points_lookup on data_points (bank, metric, period_end desc);
create table if not exists ingestion_log (
  id bigint generated always as identity primary key, run_at timestamptz not null default now(),
  source text, received int, inserted int, rejected int, errors jsonb
);
alter table data_points enable row level security;
alter table ingestion_log enable row level security;
