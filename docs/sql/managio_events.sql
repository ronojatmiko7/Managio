-- Activation events for the painkiller flow. Run once in the Supabase SQL editor.
create table if not exists public.managio_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tester_id text not null,
  event text not null,
  props jsonb not null default '{}'::jsonb,
  app_version text,
  screen_width int
);

alter table public.managio_events enable row level security;

-- Same pattern as the other beta tables: the browser may insert, never read.
drop policy if exists "managio_events insert only" on public.managio_events;
create policy "managio_events insert only" on public.managio_events
  for insert to anon, authenticated with check (true);

-- Funnel: how many testers reach each step
-- select event, count(distinct tester_id) testers, count(*) times from managio_events group by 1 order by 2 desc;

-- Share of "Belum" answers in the fit check (the script library is failing above roughly 25%)
-- select props->>'result' result, count(*) from managio_events where event = 'fit_check' group by 1;

-- Every "Belum" with its answers, for writing the next scripts
-- select created_at, props from managio_events where event = 'fit_check' and props->>'result' = 'belum' order by created_at desc;

-- What people typed under "Lainnya": the next problem areas to build
-- select created_at, props->>'text' from managio_events where event = 'situation_other' order by created_at desc;
