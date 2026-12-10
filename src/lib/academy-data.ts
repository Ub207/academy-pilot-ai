import type { SupabaseClient } from '@supabase/supabase-js';

export type LeadStatus = 'New' | 'Contacted' | 'Interested' | 'Trial Booked' | 'Enrolled' | 'Closed';

export type Lead = {
  id: string;
  name: string;
  studentName?: string;
  studentAge?: number | null;
  email: string;
  phone: string;
  country: string;
  course: string;
  source: string;
  followUp: string;
  notes: string;
  status: LeadStatus;
  created: string;
  trialDate: string;
  trialStatus: string;
};

export type SettingsData = {
  academy: string;
  contact: string;
  courses: string[];
  pricing: string;
  trial: number;
  language: string;
  timezone: string;
  tone: string;
};

export type Workspace = {
  academyId: string;
  settings: SettingsData;
  leads: Lead[];
};

export const demoLeads: Lead[] = [
  { id: '1', name: 'Ayesha Khan', email: 'ayesha.khan@example.com', phone: '+92 300 123 4567', country: 'Pakistan', course: 'Tajweed', source: 'Website', followUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10), notes: 'Interested in evening classes for herself.', status: 'Interested', created: new Date(Date.now() - 86400000 * 2).toISOString(), trialDate: '', trialStatus: '' },
  { id: '2', name: 'Omar Hassan', email: 'omar.hassan@example.com', phone: '+44 7700 900123', country: 'United Kingdom', course: 'Quran Reading', source: 'WhatsApp', followUp: new Date().toISOString().slice(0, 10), notes: 'Asked about flexible UK evening timings.', status: 'Trial Booked', created: new Date(Date.now() - 86400000 * 3).toISOString(), trialDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16), trialStatus: 'Scheduled' },
  { id: '3', name: 'Fatima Noor', email: 'fatima.noor@example.com', phone: '+1 416 555 0128', country: 'Canada', course: 'Noorani Qaida', source: 'Referral', followUp: '', notes: 'Parent asked for beginner program details.', status: 'New', created: new Date(Date.now() - 86400000).toISOString(), trialDate: '', trialStatus: '' },
  { id: '4', name: 'Yusuf Ali', email: 'yusuf.ali@example.com', phone: '+971 50 123 4567', country: 'UAE', course: 'Arabic Language', source: 'Facebook', followUp: new Date(Date.now() - 86400000).toISOString().slice(0, 10), notes: 'Would like to start this month.', status: 'Contacted', created: new Date(Date.now() - 86400000 * 5).toISOString(), trialDate: '', trialStatus: '' },
  { id: '5', name: 'Maryam Ahmed', email: 'maryam.ahmed@example.com', phone: '+92 321 555 0199', country: 'Pakistan', course: 'Hifz', source: 'Website', followUp: '', notes: 'Discussed class schedule; ready to enroll.', status: 'Enrolled', created: new Date(Date.now() - 86400000 * 8).toISOString(), trialDate: '', trialStatus: '' },
];

export const defaultSettings: SettingsData = {
  academy: 'Al-Mizan Academy',
  contact: 'hello@almizan.academy',
  courses: ['Quran Reading', 'Noorani Qaida', 'Tajweed', 'Hifz', 'Arabic Language', 'Islamic Studies', 'Hadith', 'Seerah'],
  pricing: 'Please contact us for current course pricing.',
  trial: 20,
  language: 'English',
  timezone: 'Asia/Karachi',
  tone: 'Warm and professional',
};

export const today = () => new Date().toISOString().slice(0, 10);

export function statusClass(status: LeadStatus) {
  if (status === 'Enrolled') return 'green';
  if (status === 'Interested') return 'blue';
  if (status === 'Trial Booked') return 'amber';
  if (status === 'Closed') return 'red';
  return '';
}

export function makeReply(kind: string, name: string, course: string, settings: SettingsData) {
  const greeting = name ? `Assalamu alaikum ${name},` : 'Assalamu alaikum,';
  const signature = `\n\nWarm regards,\n${settings.academy}`;
  const content: Record<string, string> = {
    'Initial inquiry': `Thank you for reaching out to ${settings.academy}. We would be happy to help you explore our ${course || 'courses'} program. Our classes are personalized to each learner's goals and schedule. ${settings.pricing} Please let us know what days and times work best for you.`,
    'Follow-up': `I wanted to follow up on your interest in our ${course || 'program'} classes. I'm happy to answer any questions or help you find a schedule that suits you. Would you like to arrange a short introductory conversation?`,
    'Free trial invitation': `We'd be delighted to invite you to a free ${settings.trial}-minute trial class for ${course || 'your chosen course'}. It is a relaxed way to meet the teacher and see if the class is a good fit. What days and times work best for you?`,
    'Pricing inquiry': `Thank you for asking about ${course || 'our courses'}. ${settings.pricing} If you share your preferred schedule and learning goals, we can suggest the most suitable option.`,
    'Enrollment confirmation': `We're pleased to welcome you to ${settings.academy} for ${course || 'your course'}! We will be in touch to confirm your class schedule and share the details you need to get started. Please reply if you have any questions.`,
    'Polite reminder': `Just a friendly reminder about your ${course || 'class'} inquiry with ${settings.academy}. If you're still interested, reply whenever it is convenient and we'll be glad to help. If your plans have changed, that's completely fine too.`,
  };
  return `${greeting}\n\n${content[kind] || content['Initial inquiry']}${signature}`;
}

type AcademyRow = {
  id: string;
  name: string;
  contact: string;
  courses: string[] | null;
  pricing: string;
  trial_duration_minutes: number;
  response_language: string;
  timezone: string;
  tone: string;
};

export type FollowUpEvent = {
  id: string;
  leadId: string;
  channel: string;
  outcome: string;
  notes: string;
  created: string;
  createdBy: string | null;
};

export type FollowUpEventInput = {
  channel: string;
  outcome: string;
  notes: string;
};

type TrialRow = {
  id: string;
  starts_at: string;
  status: string;
};

type FollowUpRow = {
  id: string;
  lead_id: string;
  channel: string;
  outcome: string;
  notes: string;
  created_at: string;
  created_by: string | null;
};

type LeadRow = {
  id: string;
  adult_contact_name: string;
  student_name: string | null;
  student_age: number | null;
  email: string;
  phone: string;
  country: string;
  course: string;
  source: string;
  status: LeadStatus;
  follow_up_at: string | null;
  notes: string;
  created_at: string;
  trials: TrialRow[] | TrialRow | null;
};

function dateInput(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

function dateTimeInput(value: string | null, timezone: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(date).reduce<Record<string, string>>((out, part) => {
      out[part.type] = part.value;
      return out;
    }, {});
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  } catch {
    return '';
  }
}

function timeZoneOffsetMs(timezone: string, date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).reduce<Record<string, string>>((out, part) => {
    out[part.type] = part.value;
    return out;
  }, {});
  const asUtc = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour), Number(parts.minute), Number(parts.second),
  );
  return asUtc - date.getTime();
}

function mapLead(row: LeadRow, timezone: string): Lead {
  const trial = Array.isArray(row.trials) ? row.trials[0] : row.trials;
  return {
    id: row.id,
    name: row.adult_contact_name,
    studentName: row.student_name || '',
    studentAge: row.student_age,
    email: row.email,
    phone: row.phone,
    country: row.country,
    course: row.course,
    source: row.source,
    status: row.status,
    followUp: dateInput(row.follow_up_at),
    notes: row.notes,
    trialDate: dateTimeInput(trial?.starts_at || null, timezone),
    trialStatus: trial?.status || '',
    created: row.created_at,
  };
}

function followUpIso(value: string) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function trialIso(value: string, timezone: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute, second] = match;
  const utcGuess = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second || 0));
  if (Number.isNaN(utcGuess)) return null;
  try {
    const offset = timeZoneOffsetMs(timezone || 'UTC', new Date(utcGuess));
    const firstGuess = utcGuess - offset;
    const refinedOffset = timeZoneOffsetMs(timezone || 'UTC', new Date(firstGuess));
    const resolved = refinedOffset === offset ? firstGuess : utcGuess - refinedOffset;
    const date = new Date(resolved);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  } catch {
    return null;
  }
}

function leadRecord(academyId: string, lead: Partial<Lead>) {
  return {
    academy_id: academyId,
    adult_contact_name: lead.name?.trim() || '',
    student_name: lead.studentName?.trim() || null,
    student_age: lead.studentAge ?? null,
    email: lead.email?.trim().toLowerCase() || '',
    phone: lead.phone?.trim() || '',
    country: lead.country?.trim() || '',
    course: lead.course?.trim() || '',
    source: lead.source?.trim() || '',
    status: lead.status || 'New',
    follow_up_at: followUpIso(lead.followUp || ''),
    notes: lead.notes?.trim() || '',
  };
}

async function ensureAcademy(client: SupabaseClient, userId: string) {
  const { data: bootstrapped, error: bootstrapError } = await client
    .rpc('bootstrap_academy_workspace', { requested_user: userId })
    .maybeSingle<{ academy_id: string }>();

  if (!bootstrapError && bootstrapped?.academy_id) return bootstrapped.academy_id;
  if (bootstrapError && bootstrapError.code !== '42883') {
    throw new Error('Could not initialize your academy workspace.');
  }

  // Compatibility path for databases predating the atomic bootstrap RPC.
  const { data: membership, error: membershipError } = await client
    .from('academy_memberships')
    .select('academy_id')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (membershipError) throw new Error('Could not read your academy membership.');
  if (membership?.academy_id) return membership.academy_id as string;

  const { data: owned, error: ownedError } = await client
    .from('academies')
    .select('id')
    .eq('owner_id', userId)
    .limit(1)
    .maybeSingle();

  if (ownedError) throw new Error('Could not read your academy.');

  let academyId = owned?.id as string | undefined;

  if (!academyId) {
    const { data: created, error: createError } = await client
      .from('academies')
      .insert({ owner_id: userId, name: 'My Academy' })
      .select('id')
      .single();

    if (createError || !created) throw new Error('Could not create your academy.');
    academyId = created.id as string;
  }

  const { error: insertError } = await client
    .from('academy_memberships')
    .insert({ academy_id: academyId, user_id: userId, role: 'owner' });

  if (insertError && insertError.code !== '23505') {
    throw new Error('Could not create your academy membership.');
  }

  return academyId;
}

async function saveInquiry(client: SupabaseClient, academyId: string, leadId: string, creating: boolean, lead: Partial<Lead>, timezone: string) {
  const { data, error } = await client.rpc('save_academy_inquiry', {
    target_academy: academyId,
    target_lead: leadId,
    creating,
    details: leadRecord(academyId, lead),
    trial_start: trialIso(lead.trialDate || '', timezone),
    trial_state: lead.trialStatus || 'Scheduled',
  }).single<{ id: string; created_at: string }>();
  if (error || !data) throw new Error('Could not save the inquiry and trial.');
  return data;
}

export async function fetchAcademyWorkspace(client: SupabaseClient, userId: string): Promise<Workspace> {
  const academyId = await ensureAcademy(client, userId);

  const [{ data: academy, error: academyError }, { data: rows, error: leadsError }] = await Promise.all([
    client
      .from('academies')
      .select('id,name,contact,courses,pricing,trial_duration_minutes,response_language,timezone,tone')
      .eq('id', academyId)
      .single(),
    client
      .from('leads')
      .select('id,adult_contact_name,student_name,student_age,email,phone,country,course,source,status,follow_up_at,notes,created_at,trials(id,starts_at,status)')
      .eq('academy_id', academyId)
      .order('created_at', { ascending: false }),
  ]);

  if (academyError || !academy) throw new Error('Could not load your academy.');
  if (leadsError) throw new Error('Could not load your leads.');

  const record = academy as AcademyRow;

  return {
    academyId,
    settings: {
      academy: record.name,
      contact: record.contact,
      courses: Array.isArray(record.courses) && record.courses.length ? record.courses : defaultSettings.courses,
      pricing: record.pricing,
      trial: record.trial_duration_minutes,
      language: record.response_language,
      timezone: record.timezone,
      tone: record.tone,
    },
    leads: ((rows || []) as LeadRow[]).map((row) => mapLead(row, record.timezone)),
  };
}

export async function createLeadRecord(client: SupabaseClient, academyId: string, lead: Partial<Lead>, timezone = 'UTC'): Promise<Lead> {
  const created = await saveInquiry(client, academyId, lead.id || crypto.randomUUID(), true, lead, timezone);

  return {
    id: created.id,
    name: lead.name || '',
    studentName: lead.studentName || '',
    studentAge: lead.studentAge ?? null,
    email: lead.email || '',
    phone: lead.phone || '',
    country: lead.country || '',
    course: lead.course || '',
    source: lead.source || '',
    status: (lead.status || 'New') as LeadStatus,
    followUp: lead.followUp || '',
    notes: lead.notes || '',
    trialDate: lead.trialDate || '',
    trialStatus: lead.trialStatus || '',
    created: created.created_at,
  };
}

export async function updateLeadRecord(
  client: SupabaseClient,
  leadId: string,
  academyId: string,
  lead: Partial<Lead>,
  timezone = 'UTC',
) {
  await saveInquiry(client, academyId, leadId, false, lead, timezone);
}

export async function deleteLeadRecord(client: SupabaseClient, leadId: string) {
  const { error } = await client.from('leads').delete().eq('id', leadId).select('id').single();
  if (error) throw new Error('Could not delete the lead.');
}

export async function fetchFollowUpEvents(client: SupabaseClient, leadId: string): Promise<FollowUpEvent[]> {
  const { data, error } = await client
    .from('follow_up_events')
    .select('id,lead_id,channel,outcome,notes,created_at,created_by')
    .eq('lead_id', leadId)
    .order('created_at', { ascending: false });

  if (error) throw new Error('Could not load the follow-up history.');
  return ((data || []) as FollowUpRow[]).map((row) => ({
    id: row.id,
    leadId: row.lead_id,
    channel: row.channel,
    outcome: row.outcome,
    notes: row.notes,
    created: row.created_at,
    createdBy: row.created_by,
  }));
}

export async function createFollowUpEvent(
  client: SupabaseClient,
  academyId: string,
  leadId: string,
  input: FollowUpEventInput,
): Promise<FollowUpEvent> {
  const { data, error } = await client
    .from('follow_up_events')
    .insert({
      academy_id: academyId,
      lead_id: leadId,
      channel: input.channel,
      outcome: input.outcome.trim().slice(0, 120),
      notes: input.notes.trim().slice(0, 1000),
    })
    .select('id,lead_id,channel,outcome,notes,created_at,created_by')
    .single();

  if (error || !data) throw new Error('Could not log the follow-up.');
  const row = data as FollowUpRow;
  return {
    id: row.id,
    leadId: row.lead_id,
    channel: row.channel,
    outcome: row.outcome,
    notes: row.notes,
    created: row.created_at,
    createdBy: row.created_by,
  };
}

export async function saveAcademySettings(client: SupabaseClient, academyId: string, settings: SettingsData) {
  const { error } = await client
    .from('academies')
    .update({
      name: settings.academy.trim() || 'My Academy',
      contact: settings.contact.trim(),
      courses: settings.courses.map((course) => course.trim()).filter(Boolean),
      pricing: settings.pricing,
      trial_duration_minutes: Math.min(180, Math.max(5, Math.round(settings.trial))),
      response_language: settings.language,
      timezone: settings.timezone,
      tone: settings.tone,
    })
    .eq('id', academyId).select('id').single();

  if (error) throw new Error('Could not save your academy settings.');
}
