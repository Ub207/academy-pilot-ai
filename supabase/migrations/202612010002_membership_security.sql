create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.academy_memberships (
  academy_id uuid not null references public.academies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (academy_id, user_id)
);

alter table public.leads add column if not exists enrolled_at timestamptz;
alter table public.trials add column if not exists updated_at timestamptz not null default now();

create unique index if not exists trials_lead_id_key on public.trials(lead_id);
create index if not exists academy_memberships_user_idx on public.academy_memberships(user_id);
create index if not exists leads_status_idx on public.leads(academy_id, status);

create or replace function public.is_academy_member(target_academy_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.academy_memberships m
    where m.academy_id = target_academy_id and m.user_id = auth.uid()
  ) or exists (
    select 1 from public.academies a
    where a.id = target_academy_id and a.owner_id = auth.uid()
  );
$$;

create or replace function public.is_academy_owner(target_academy_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.academy_memberships m
    where m.academy_id = target_academy_id and m.user_id = auth.uid() and m.role = 'owner'
  ) or exists (
    select 1 from public.academies a
    where a.id = target_academy_id and a.owner_id = auth.uid()
  );
$$;

revoke all on function public.is_academy_member(uuid) from public;
revoke all on function public.is_academy_owner(uuid) from public;
grant execute on function public.is_academy_member(uuid) to authenticated;
grant execute on function public.is_academy_owner(uuid) to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists academies_set_updated_at on public.academies;
create trigger academies_set_updated_at before update on public.academies
for each row execute function public.set_updated_at();

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists trials_set_updated_at on public.trials;
create trigger trials_set_updated_at before update on public.trials
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_academy_id uuid;
  display_name text;
  academy_name text;
begin
  display_name := left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120);
  academy_name := left(coalesce(nullif(new.raw_user_meta_data->>'academy_name', ''), 'My Academy'), 120);

  insert into public.profiles (id, full_name)
  values (new.id, display_name)
  on conflict (id) do nothing;

  insert into public.academies (owner_id, name)
  values (new.id, academy_name)
  returning id into new_academy_id;

  insert into public.academy_memberships (academy_id, user_id, role)
  values (new_academy_id, new.id, 'owner');

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, full_name)
select id, left(coalesce(raw_user_meta_data->>'full_name', ''), 120)
from auth.users
on conflict (id) do nothing;

insert into public.academies (owner_id, name)
select u.id, 'My Academy'
from auth.users u
where not exists (select 1 from public.academies a where a.owner_id = u.id)
on conflict (owner_id) do nothing;

insert into public.academy_memberships (academy_id, user_id, role)
select a.id, a.owner_id, 'owner'
from public.academies a
on conflict (academy_id, user_id) do nothing;

drop policy if exists "owners manage their academy" on public.academies;
drop policy if exists "owners manage academy leads" on public.leads;
drop policy if exists "owners manage academy trials" on public.trials;

alter table public.profiles enable row level security;
alter table public.academy_memberships enable row level security;

drop policy if exists "users read their profile" on public.profiles;
create policy "users read their profile" on public.profiles
for select to authenticated using (id = auth.uid());

drop policy if exists "users insert their profile" on public.profiles;
create policy "users insert their profile" on public.profiles
for insert to authenticated with check (id = auth.uid());

drop policy if exists "users update their profile" on public.profiles;
create policy "users update their profile" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "members read their academy" on public.academies;
create policy "members read their academy" on public.academies
for select to authenticated using (public.is_academy_member(id));

drop policy if exists "owners insert their academy" on public.academies;
create policy "owners insert their academy" on public.academies
for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "owners update their academy" on public.academies;
create policy "owners update their academy" on public.academies
for update to authenticated using (public.is_academy_owner(id)) with check (owner_id = auth.uid());

drop policy if exists "owners delete their academy" on public.academies;
create policy "owners delete their academy" on public.academies
for delete to authenticated using (public.is_academy_owner(id));

drop policy if exists "members read academy memberships" on public.academy_memberships;
create policy "members read academy memberships" on public.academy_memberships
for select to authenticated using (user_id = auth.uid() or public.is_academy_owner(academy_id));

drop policy if exists "owners insert academy memberships" on public.academy_memberships;
create policy "owners insert academy memberships" on public.academy_memberships
for insert to authenticated with check (public.is_academy_owner(academy_id));

drop policy if exists "owners update academy memberships" on public.academy_memberships;
create policy "owners update academy memberships" on public.academy_memberships
for update to authenticated using (public.is_academy_owner(academy_id)) with check (public.is_academy_owner(academy_id));

drop policy if exists "owners delete academy memberships" on public.academy_memberships;
create policy "owners delete academy memberships" on public.academy_memberships
for delete to authenticated using (public.is_academy_owner(academy_id));

drop policy if exists "members read academy leads" on public.leads;
create policy "members read academy leads" on public.leads
for select to authenticated using (public.is_academy_member(academy_id));

drop policy if exists "members insert academy leads" on public.leads;
create policy "members insert academy leads" on public.leads
for insert to authenticated with check (public.is_academy_member(academy_id));

drop policy if exists "members update academy leads" on public.leads;
create policy "members update academy leads" on public.leads
for update to authenticated using (public.is_academy_member(academy_id)) with check (public.is_academy_member(academy_id));

drop policy if exists "members delete academy leads" on public.leads;
create policy "members delete academy leads" on public.leads
for delete to authenticated using (public.is_academy_member(academy_id));

drop policy if exists "members read academy trials" on public.trials;
create policy "members read academy trials" on public.trials
for select to authenticated using (public.is_academy_member(academy_id));

drop policy if exists "members insert academy trials" on public.trials;
create policy "members insert academy trials" on public.trials
for insert to authenticated with check (public.is_academy_member(academy_id));

drop policy if exists "members update academy trials" on public.trials;
create policy "members update academy trials" on public.trials
for update to authenticated using (public.is_academy_member(academy_id)) with check (public.is_academy_member(academy_id));

drop policy if exists "members delete academy trials" on public.trials;
create policy "members delete academy trials" on public.trials
for delete to authenticated using (public.is_academy_member(academy_id));

revoke all on public.profiles, public.academies, public.academy_memberships, public.leads, public.trials from anon;
grant select, insert, update, delete on public.profiles, public.academies, public.academy_memberships, public.leads, public.trials to authenticated;
grant all on public.profiles, public.academies, public.academy_memberships, public.leads, public.trials to service_role;
