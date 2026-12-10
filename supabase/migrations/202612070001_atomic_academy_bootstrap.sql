-- Atomically provision the first workspace for a newly authenticated user.
-- Safe to retry: owner_id is unique, membership has a composite primary key,
-- and the advisory transaction lock serialises concurrent bootstrap requests.
create or replace function public.bootstrap_academy_workspace(requested_user uuid default auth.uid())
returns table(academy_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  target uuid;
  requested_name text;
  resolved_name text;
begin
  if caller is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  if requested_user is null or requested_user <> caller then
    raise exception 'Not authorized to provision another user workspace' using errcode = '42501';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('academy-bootstrap:' || caller::text, 0)
  );

  select u.raw_user_meta_data->>'academy_name'
  into requested_name
  from auth.users u
  where u.id = caller;

  resolved_name := left(
    coalesce(nullif(btrim(requested_name), ''), 'My Academy'),
    120
  );

  insert into public.academies as a (owner_id, name)
  values (caller, resolved_name)
  on conflict on constraint academies_owner_id_key do nothing;

  select a.id
  into target
  from public.academies a
  where a.owner_id = caller;

  if target is null then
    raise exception 'Could not provision academy workspace' using errcode = 'P0001';
  end if;

  insert into public.academy_memberships as m (academy_id, user_id, role)
  values (target, caller, 'owner')
  on conflict on constraint academy_memberships_pkey do nothing;

  return query select target as academy_id;
end;
$$;

revoke all on function public.bootstrap_academy_workspace(uuid) from public;
revoke all on function public.bootstrap_academy_workspace(uuid) from anon;
revoke all on function public.bootstrap_academy_workspace(uuid) from authenticated;
grant execute on function public.bootstrap_academy_workspace(uuid) to authenticated;
