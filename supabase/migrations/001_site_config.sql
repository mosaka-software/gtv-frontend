-- Key-value store for runtime site configuration / feature flags.
-- Run this once in the Supabase SQL editor (https://supabase.com/dashboard).

create table if not exists public.site_config (
    key         text primary key,
    value       jsonb not null,
    updated_at  timestamptz not null default now()
);

-- Default flags. Safe to re-run.
insert into public.site_config (key, value)
values ('signup_nudge_enabled', 'false'::jsonb)
on conflict (key) do nothing;

-- RLS: this table holds non-sensitive boolean flags.
-- Reads are public so visitors' clients can check flags.
-- Writes are public too because the dashboard is itself password-gated client-side.
-- If you later want to lock writes down, replace the update/insert policies with
-- ones that require a Supabase auth session.
alter table public.site_config enable row level security;

drop policy if exists "site_config_read" on public.site_config;
create policy "site_config_read"
    on public.site_config for select
    using (true);

drop policy if exists "site_config_insert" on public.site_config;
create policy "site_config_insert"
    on public.site_config for insert
    with check (true);

drop policy if exists "site_config_update" on public.site_config;
create policy "site_config_update"
    on public.site_config for update
    using (true)
    with check (true);
