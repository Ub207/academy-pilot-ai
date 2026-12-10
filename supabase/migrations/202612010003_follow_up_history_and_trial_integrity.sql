-- Tenant-safe trial references and follow-up history.

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'leads_id_academy_key'
      and conrelid = 'public.leads'::regclass
  ) then
    alter table public.leads
      add constraint leads_id_academy_key unique (id, academy_id);
  end if;
end;
$$;

alter table public.trials drop constraint if exists trials_lead_id_fkey;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'trials_lead_academy_fkey'
      and conrelid = 'public.trials'::regclass
  ) then
    alter table public.trials
      add constraint trials_lead_academy_fkey
      foreign key (lead_id, academy_id)
      references public.leads (id, academy_id)
      on delete cascade;
  end if;
end;
$$;

create table if not exists public.follow_up_events (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  lead_id uuid not null,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  channel text not null default 'Note'
    check (channel in ('Note', 'Email', 'WhatsApp', 'Phone', 'Other')),
  outcome text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  constraint follow_up_events_lead_academy_fkey
    foreign key (lead_id, academy_id)
    references public.leads (id, academy_id)
    on delete cascade
);

create index if not exists follow_up_events_lead_idx
  on public.follow_up_events (academy_id, lead_id, created_at desc);

alter table public.follow_up_events enable row level security;

drop policy if exists "members read follow-up events" on public.follow_up_events;
create policy "members read follow-up events" on public.follow_up_events
for select to authenticated using (public.is_academy_member(academy_id));

drop policy if exists "members insert follow-up events" on public.follow_up_events;
create policy "members insert follow-up events" on public.follow_up_events
for insert to authenticated
with check (
  public.is_academy_member(academy_id)
  and created_by = auth.uid()
);

revoke all on public.follow_up_events from anon;
revoke all on public.follow_up_events from authenticated;
grant select, insert on public.follow_up_events to authenticated;
grant all on public.follow_up_events to service_role;
