-- AcademyPilot AI tenant schema. Apply only after configuring Supabase Auth.
create extension if not exists pgcrypto;
create table public.academies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null default 'My Academy', contact text not null default '',
  courses text[] not null default '{}', pricing text not null default '',
  trial_duration_minutes integer not null default 20 check (trial_duration_minutes between 5 and 180),
  response_language text not null default 'English', timezone text not null default 'UTC', tone text not null default 'Warm and professional',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.leads (
  id uuid primary key default gen_random_uuid(), academy_id uuid not null references public.academies(id) on delete cascade,
  adult_contact_name text not null, email text not null default '', phone text not null default '', country text not null default '',
  course text not null default '', source text not null default '', status text not null default 'New'
    check (status in ('New','Contacted','Interested','Trial Booked','Enrolled','Closed')),
  follow_up_at timestamptz, notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.trials (
  id uuid primary key default gen_random_uuid(), academy_id uuid not null references public.academies(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade, starts_at timestamptz not null,
  status text not null default 'Scheduled' check(status in ('Scheduled','Completed','Cancelled')),
  created_at timestamptz not null default now()
);
create index leads_academy_follow_up_idx on public.leads(academy_id,follow_up_at);
create index trials_academy_starts_idx on public.trials(academy_id,starts_at);
alter table public.academies enable row level security;
alter table public.leads enable row level security;
alter table public.trials enable row level security;
create policy "owners manage their academy" on public.academies for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy "owners manage academy leads" on public.leads for all to authenticated using(exists(select 1 from public.academies a where a.id=academy_id and a.owner_id=auth.uid())) with check(exists(select 1 from public.academies a where a.id=academy_id and a.owner_id=auth.uid()));
create policy "owners manage academy trials" on public.trials for all to authenticated using(exists(select 1 from public.academies a where a.id=academy_id and a.owner_id=auth.uid())) with check(exists(select 1 from public.academies a where a.id=academy_id and a.owner_id=auth.uid()));
