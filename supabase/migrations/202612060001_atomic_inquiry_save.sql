-- Save the inquiry and its optional trial in one transaction under the caller's RLS policies.
create function public.save_academy_inquiry(
  target_academy uuid, target_lead uuid, creating boolean, details jsonb,
  trial_start timestamptz, trial_state text
) returns table(id uuid, created_at timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare
  fields public.leads := jsonb_populate_record(null::public.leads, details);
begin
  if creating then
    insert into public.leads as l
      (id, academy_id, adult_contact_name, student_name, student_age, email, phone,
       country, course, source, status, follow_up_at, notes, enrolled_at)
    values
      (target_lead, target_academy, fields.adult_contact_name, fields.student_name,
       fields.student_age, fields.email, fields.phone, fields.country, fields.course,
       fields.source, fields.status, fields.follow_up_at, fields.notes,
       case when fields.status = 'Enrolled' then now() end)
    on conflict on constraint leads_pkey do nothing;
    -- A retry can carry corrected form values after a lost response.
    creating := found;
  end if;
  if not creating then
    update public.leads as l set
      adult_contact_name = fields.adult_contact_name, student_name = fields.student_name,
      student_age = fields.student_age, email = fields.email, phone = fields.phone,
      country = fields.country, course = fields.course, source = fields.source,
      status = fields.status, follow_up_at = fields.follow_up_at, notes = fields.notes,
      enrolled_at = case when fields.status = 'Enrolled' then coalesce(l.enrolled_at, now()) end
    where l.id = target_lead and l.academy_id = target_academy;
    if not found then raise exception 'Inquiry unavailable'; end if;
  end if;
  if trial_start is null then
    delete from public.trials where lead_id = target_lead and academy_id = target_academy;
  else
    insert into public.trials (academy_id, lead_id, starts_at, status)
      values (target_academy, target_lead, trial_start, trial_state)
      on conflict (lead_id) do update set starts_at = excluded.starts_at, status = excluded.status;
  end if;
  return query select l.id, l.created_at from public.leads l where l.id = target_lead and l.academy_id = target_academy;
end;
$$;
revoke all on function public.save_academy_inquiry(uuid,uuid,boolean,jsonb,timestamptz,text) from public, anon;
grant execute on function public.save_academy_inquiry(uuid,uuid,boolean,jsonb,timestamptz,text) to authenticated;
