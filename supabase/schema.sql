-- Destiny Code: run once in the Supabase SQL Editor.
-- This schema keeps each reading private to the authenticated owner.
create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists readings_user_created_idx
  on public.readings (user_id, created_at desc);
alter table public.readings enable row level security;
drop policy if exists "Users can read their own readings" on public.readings;
create policy "Users can read their own readings"
  on public.readings for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "Users can insert their own readings" on public.readings;
create policy "Users can insert their own readings"
  on public.readings for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own readings" on public.readings;
create policy "Users can delete their own readings"
  on public.readings for delete to authenticated
  using (auth.uid() = user_id);