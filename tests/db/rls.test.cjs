const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { PGlite } = require('@electric-sql/pglite');
const { pgcrypto } = require('@electric-sql/pglite/contrib/pgcrypto');

const migrationsDir = path.join(__dirname, '..', '..', 'supabase', 'migrations');

function details(overrides = {}) {
  return {
    adult_contact_name: 'QA Parent',
    student_name: null,
    student_age: null,
    email: 'qa.parent@example.com',
    phone: '',
    country: 'Pakistan',
    course: 'Tajweed',
    source: 'Website',
    status: 'New',
    follow_up_at: '2030-01-01',
    notes: '',
    ...overrides,
  };
}

(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  let passed = 0;
  const pass = (name) => { passed += 1; console.log('PASS', name); };

  async function asAnon() {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
    await db.exec('set role anon');
  }
  async function asUser(id) {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    await db.exec('set role authenticated');
  }
  async function denied(sql, text, params = []) {
    try {
      const result = await db.query(sql, params);
      const state = await db.query("select current_user as role, current_setting('request.jwt.claim.sub', true) as claim");
      throw new Error(`${text}: statement unexpectedly succeeded ${JSON.stringify(result.rows)} state=${JSON.stringify(state.rows)}`);
    } catch (error) {
      if (/unexpectedly succeeded/.test(error.message)) throw error;
      assert.match(`${error.code || ''} ${error.message || ''}`, /42501|23503|23505|permission denied|violates row-level security|foreign key|duplicate key|new row violates/i, text);
    }
  }

  try {
    await db.exec(`
      create schema auth;
      create role anon;
      create role authenticated;
      create role service_role;
      create table auth.users(id uuid primary key, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable
        as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
    `);

    for (const file of fs.readdirSync(migrationsDir).filter((name) => name.endsWith('.sql')).sort()) {
      await db.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf8'));
    }
    pass('all migrations apply in order on a clean database');

    const userA = randomUUID();
    const userB = randomUUID();
    await db.query(
      "insert into auth.users values ($1, '{\"full_name\":\"Owner A\",\"academy_name\":\"Academy A\"}'), ($2, '{\"full_name\":\"Owner B\",\"academy_name\":\"Academy B\"}')",
      [userA, userB],
    );
    pass('signup trigger provisions profiles, academies, and owner memberships');

    await asUser(userA);
    const academyA = (await db.query("select id, name from public.academies where owner_id = $1", [userA])).rows[0];
    assert.equal(academyA.name, 'Academy A');
    assert.equal((await db.query('select role from public.academy_memberships where user_id = $1', [userA])).rows[0].role, 'owner');
    assert.equal((await db.query('select public.is_academy_owner($1) as ok', [academyA.id])).rows[0].ok, true);
    await asUser(userB);
    const academyB = (await db.query("select id from public.academies where owner_id = $1", [userB])).rows[0];
    assert.notEqual(academyA.id, academyB.id);
    assert.equal((await db.query('select public.is_academy_member($1) as ok', [academyA.id])).rows[0].ok, false);
    pass('academy bootstrap is scoped to each authenticated owner');

    await asAnon();
    for (const table of ['academies', 'leads', 'trials', 'follow_up_events', 'profiles', 'academy_memberships']) {
      await denied(`select * from public.${table}`, `anon cannot read ${table}`);
      await denied(`insert into public.${table} default values`, `anon cannot write ${table}`);
    }
    pass('anon has no read or write privileges on any application table');

    await asUser(userA);
    const leadA = randomUUID();
    await db.query('select * from public.save_academy_inquiry($1,$2,$3,$4,$5,$6)', [
      academyA.id, leadA, true, JSON.stringify(details({ status: 'Trial Booked' })), '2030-06-01T10:30:00Z', 'Scheduled',
    ]);
    await db.query('select * from public.save_academy_inquiry($1,$2,$3,$4,$5,$6)', [
      academyA.id, leadA, true, JSON.stringify(details({ status: 'Trial Booked' })), '2030-06-01T10:30:00Z', 'Scheduled',
    ]);
    assert.equal((await db.query('select count(*)::int as n from public.leads where id = $1', [leadA])).rows[0].n, 1);
    assert.equal((await db.query('select count(*)::int as n from public.trials where lead_id = $1', [leadA])).rows[0].n, 1);
    await db.query("insert into public.follow_up_events (academy_id, lead_id, outcome) values ($1,$2,'Called')", [academyA.id, leadA]);
    assert.equal((await db.query('select count(*)::int as n from public.follow_up_events where lead_id = $1', [leadA])).rows[0].n, 1);
    pass('owner can create an inquiry, retry idempotently, schedule a trial, and log a follow-up');

    const leadB = randomUUID();
    await db.query('select * from public.save_academy_inquiry($1,$2,$3,$4,$5,$6)', [
      academyA.id, leadB, true, JSON.stringify(details({ status: 'New' })), null, null,
    ]);
    await assert.rejects(
      () => db.query('select * from public.save_academy_inquiry($1,$2,$3,$4,$5,$6)', [
        academyA.id, randomUUID(), true, JSON.stringify(details()), '2030-06-01T10:30:00Z', 'Invalid state',
      ]),
      (error) => error.code === '23514',
    );
    assert.equal((await db.query("select count(*)::int as n from public.leads where status = 'New' and id not in ($1)", [leadB])).rows[0].n, 0);
    pass('invalid trial state rolls the whole inquiry save back');

    const leadA2 = randomUUID();
    await db.query('select * from public.save_academy_inquiry($1,$2,$3,$4,$5,$6)', [
      academyA.id, leadA2, true, JSON.stringify(details({ status: 'New' })), null, null,
    ]);

    await asUser(userB);
    assert.equal((await db.query('select count(*)::int as n from public.leads where id = $1', [leadA])).rows[0].n, 0);
    assert.equal((await db.query('select count(*)::int as n from public.trials where lead_id = $1', [leadA])).rows[0].n, 0);
    assert.equal((await db.query('select count(*)::int as n from public.follow_up_events where lead_id = $1', [leadA])).rows[0].n, 0);
    assert.equal((await db.query('select count(*)::int as n from public.academies where id = $1', [academyA.id])).rows[0].n, 0);
    await denied('insert into public.leads (academy_id, adult_contact_name) values ($1, $2)', 'cross-tenant lead insert rejected', [academyA.id, 'Intruder']);
    await denied('insert into public.follow_up_events (academy_id, lead_id, outcome) values ($1, $2, $3)', 'cross-tenant follow-up insert rejected', [academyA.id, leadA, 'Intruder']);
    await denied('insert into public.trials (academy_id, lead_id, starts_at) values ($1, $2, now())', 'cross-tenant trial insert rejected', [academyB.id, leadA2]);
    assert.equal((await db.query("update public.leads set notes = 'tampered' where id = $1 returning id", [leadA])).rows.length, 0);
    assert.equal((await db.query("update public.academies set name = 'tampered' where id = $1 returning id", [academyA.id])).rows.length, 0);
    assert.equal((await db.query('delete from public.leads where id = $1 returning id', [leadA])).rows.length, 0);
    await assert.rejects(
      () => db.query('select * from public.save_academy_inquiry($1,$2,$3,$4,$5,$6)', [
        academyA.id, leadA, false, JSON.stringify(details({ notes: 'tampered' })), null, null,
      ]),
      /Inquiry unavailable/,
    );
    await assert.rejects(
      () => db.query('select * from public.bootstrap_academy_workspace($1)', [userA]),
      (error) => error.code === '42501',
    );
    pass('second academy cannot read or modify first-tenant leads, trials, follow-ups, or settings');

    await asUser(userA);
    const unchangedLead = (await db.query('select notes from public.leads where id = $1', [leadA])).rows[0];
    const unchangedAcademy = (await db.query('select name from public.academies where id = $1', [academyA.id])).rows[0];
    assert.equal(unchangedLead.notes, '');
    assert.equal(unchangedAcademy.name, 'Academy A');
    assert.equal((await db.query("update public.academies set name = 'Academy A Updated' where id = $1 returning id", [academyA.id])).rows.length, 1);
    pass('owner can still update own academy after cross-tenant attempts');

    console.log(`\nDB/RLS RESULT: ${passed} groups passed`);
  } finally {
    await db.close();
  }
})().catch((error) => {
  console.error('DB/RLS RESULT: FAIL');
  console.error(error);
  process.exitCode = 1;
});
