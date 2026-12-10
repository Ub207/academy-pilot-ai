const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const base = (process.env.E2E_BASE_URL || 'http://127.0.0.1:3110').replace(/\/$/, '');
const candidateBrowsers = [
  process.env.E2E_CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const executablePath = candidateBrowsers.find((file) => fs.existsSync(file));

if (!executablePath) {
  console.log('SKIP browser E2E: Chrome or Edge was not found. Set E2E_CHROME_PATH to run this suite.');
  process.exit(0);
}

(async () => {
  const browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'America/New_York' });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  let passed = 0;
  const pass = (name) => { passed += 1; console.log('PASS', name); };

  const button = (name) => page.getByRole('button', { name, exact: true });
  const dialog = () => page.getByRole('dialog');
  const noOverflow = async (label) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    assert.equal(overflow, false, `horizontal overflow at ${label}`);
  };
  const metric = async (label) => {
    const card = page.locator('.stats .card').filter({ has: page.locator('.stat-top', { hasText: label }) }).first();
    return Number((await card.locator('.stat-value').innerText()).trim());
  };
  const openDemo = async () => {
    await button('Open demo').click();
    await page.getByRole('heading', { name: 'Good morning' }).waitFor();
  };
  const nav = async (label) => {
    const side = page.locator('aside.sidebar nav button', { hasText: label }).first();
    if (await side.isVisible()) {
      await side.click();
    } else {
      await page.getByRole('button', { name: 'Workspace navigation' }).click();
      await page.getByRole('navigation', { name: 'Mobile workspace' }).getByRole('button', { name: label, exact: true }).click();
    }
    if (label === 'Overview') {
      await page.getByRole('heading', { name: 'Good morning' }).waitFor();
    } else {
      await page.getByRole('heading', { name: label, exact: true }).waitFor();
    }
  };
  const addInquiry = async (values) => {
    await button('Add inquiry').first().click();
    await dialog().waitFor();
    await page.locator('#name').fill(values.name);
    if (values.email) await page.locator('#email').fill(values.email);
    if (values.country) await page.locator('#country').fill(values.country);
    if (values.studentName) await page.locator('#studentName').fill(values.studentName);
    if (values.studentAge) await page.locator('#studentAge').fill(String(values.studentAge));
    if (values.followUp) await page.locator('#followUp').fill(values.followUp);
    if (values.trialDate) await page.locator('#trialDate').fill(values.trialDate);
    if (values.status) await page.locator('#status').selectOption(values.status);
    if (values.notes) await page.locator('#notes').fill(values.notes);
    await dialog().getByRole('button', { name: 'Add inquiry' }).click();
    await dialog().waitFor({ state: 'hidden' });
  };
  const row = (name) => page.locator('tbody tr').filter({ hasText: name });
  const generate = async (kind) => {
    if (kind) await page.locator('#kind').selectOption(kind);
    const response = page.waitForResponse((res) => res.url().includes('/api/reply'));
    await button('Generate reply').click();
    await response;
    await page.waitForFunction(() => {
      const target = Array.from(document.querySelectorAll('button')).find((node) => node.textContent?.includes('Generate reply'));
      return target && !target.disabled;
    });
  };

  try {
    await page.goto(base + '/');
    await page.getByRole('heading', { name: /Every inquiry deserves/ }).waitFor();
    await noOverflow('landing at 390px');
    await openDemo();
    await noOverflow('dashboard at 390px');
    pass('landing page and mobile dashboard render without overflow');

    const totals = {
      inquiries: await metric('Total inquiries'),
      followUps: await metric('Follow-ups due'),
      trials: await metric('Trials booked'),
      enrolled: await metric('Students enrolled'),
    };

    await addInquiry({ name: 'QA Overdue Parent', email: 'qa.overdue@example.com', country: 'Pakistan', studentName: 'QA Student', studentAge: 9, followUp: '2020-01-01', notes: 'First contact', status: 'New' });
    await addInquiry({ name: 'QA Trial Parent', email: 'qa.trial@example.com', country: 'United Kingdom', followUp: '2030-01-01', trialDate: '2030-06-01T10:30', notes: 'Wants evening class', status: 'Trial Booked' });
    assert.equal(await metric('Total inquiries'), totals.inquiries + 2);
    assert.equal(await metric('Follow-ups due'), totals.followUps + 1);
    assert.equal(await metric('Trials booked'), totals.trials + 1);
    pass('inquiry create, optional student fields, follow-up, trial, and dashboard counters');

    await nav('Student Leads');
    await page.getByLabel('Search inquiries').fill('QA Overdue');
    assert.equal(await row('QA Overdue Parent').count(), 1);
    await page.getByLabel('Search inquiries').fill('');
    await page.getByLabel('Filter by status').selectOption('Trial Booked');
    assert.equal(await row('QA Trial Parent').count(), 1);
    assert.equal(await row('QA Overdue Parent').count(), 0);
    await page.getByLabel('Search inquiries').fill('');
    await page.getByLabel('Filter by status').selectOption('All statuses');
    pass('search and status filtering');

    await nav('Follow-ups');
    const overdueRow = row('QA Overdue Parent');
    await overdueRow.getByText('Overdue', { exact: true }).waitFor();
    pass('overdue follow-up classification');

    await nav('Trial Classes');
    const trialRow = row('QA Trial Parent');
    await trialRow.getByText('Scheduled', { exact: true }).waitFor();
    assert.match(await trialRow.innerText(), /2030/);
    pass('scheduled trial appears with its date and status');

    await nav('Student Leads');
    await row('QA Trial Parent').getByRole('button', { name: 'Edit' }).click();
    await dialog().waitFor();
    await page.locator('#notes').fill('Trial completed and enrolled');
    await page.locator('#status').selectOption('Enrolled');
    await page.locator('#trialStatus').selectOption('Completed');
    await dialog().getByRole('button', { name: 'Save changes' }).click();
    await dialog().waitFor({ state: 'hidden' });
    await nav('Overview');
    assert.equal(await metric('Students enrolled'), totals.enrolled + 1);
    assert.equal(await metric('Trials booked'), totals.trials);
    pass('inquiry edit, enrollment, and trial completion update dashboard counters');

    await nav('Trial Classes');
    await row('QA Trial Parent').getByText('Completed', { exact: true }).waitFor();
    pass('trial status update persists in the trial view');

    await page.reload();
    await openDemo();
    await nav('Student Leads');
    await page.getByLabel('Search inquiries').fill('QA Overdue');
    assert.equal(await row('QA Overdue Parent').count(), 1);
    await row('QA Overdue Parent').getByRole('button', { name: 'Edit' }).click();
    await dialog().waitFor();
    assert.equal(await page.locator('#studentName').inputValue(), 'QA Student');
    assert.equal(await page.locator('#studentAge').inputValue(), '9');
    assert.equal(await page.locator('#notes').inputValue(), 'First contact');
    await dialog().getByRole('button', { name: 'Cancel' }).click();
    pass('browser refresh preserves inquiries, optional fields, notes, and trials');

    await page.getByLabel('Search inquiries').fill('QA Overdue');
    page.once('dialog', (confirmation) => confirmation.accept());
    await row('QA Overdue Parent').getByRole('button', { name: 'Delete QA Overdue Parent' }).click();
    await row('QA Overdue Parent').waitFor({ state: 'detached' });
    await nav('Overview');
    assert.equal(await metric('Total inquiries'), totals.inquiries + 1);
    pass('inquiry delete removes the record');

    await nav('AI Reply Assistant');
    const kinds = ['Initial inquiry', 'Follow-up', 'Free trial invitation', 'Pricing inquiry', 'Enrollment confirmation', 'Polite reminder'];
    for (const kind of kinds) {
      await generate(kind);
      await page.getByLabel('Editable reply draft').waitFor();
      const draft = await page.getByLabel('Editable reply draft').inputValue();
      assert.ok(draft.length > 20, `${kind} draft is populated`);
    }
    await page.getByText('TEMPLATE MODE', { exact: true }).waitFor();
    pass('all six reply types generate labeled template drafts');

    await generate('Free trial invitation');
    const trialDraft = await page.getByLabel('Editable reply draft').inputValue();
    assert.match(trialDraft, /20-minute trial class/);
    assert.match(trialDraft, /Al-Mizan Academy/);
    pass('template draft contains academy name and configured trial duration');

    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
    await button('Copy').click();
    await page.getByRole('status').filter({ hasText: 'Reply copied to clipboard' }).waitFor();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(clipboard.replace(/\r\n/g, '\n'), trialDraft);
    pass('copy places the exact draft on the clipboard');

    await button('Clear').click();
    await page.getByText('Your reply draft will appear here.', { exact: false }).waitFor();
    pass('clear removes the reply draft');

    await page.route('**/api/reply', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
    await generate('Free trial invitation');
    await page.getByLabel('Editable reply draft').waitFor();
    assert.ok((await page.getByLabel('Editable reply draft').inputValue()).length > 20);
    await page.unroute('**/api/reply');
    pass('API failure gracefully falls back to a template draft');

    await page.route('**/api/reply', (route) => route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'Please check the reply details and try again.' }) }));
    await generate('Free trial invitation');
    await page.getByRole('status').filter({ hasText: 'Please check the reply details' }).waitFor();
    await page.unroute('**/api/reply');
    pass('API validation errors are surfaced to the user');

    await button('Clear').click();
    await nav('Academy Settings');
    await page.locator('#academy').fill('QA Academy Updated');
    await page.locator('#contact').fill('qa@academy.example');
    await page.locator('#pricing').fill('Monthly fee is PKR 5,000.');
    await page.locator('#trial').fill('25');
    await page.locator('#language').selectOption('Urdu');
    await page.locator('#tone').selectOption('Friendly and conversational');
    await page.locator('#timezone').selectOption('Asia/Karachi');
    await page.locator('#courses').fill('Tajweed\nHifz');
    await page.locator('#courses').press('Tab');
    await page.waitForTimeout(1000);
    await page.reload();
    await openDemo();
    await nav('Academy Settings');
    assert.equal(await page.locator('#academy').inputValue(), 'QA Academy Updated');
    assert.equal(await page.locator('#contact').inputValue(), 'qa@academy.example');
    assert.equal(await page.locator('#pricing').inputValue(), 'Monthly fee is PKR 5,000.');
    assert.equal(await page.locator('#trial').inputValue(), '25');
    assert.equal(await page.locator('#language').inputValue(), 'Urdu');
    assert.equal(await page.locator('#tone').inputValue(), 'Friendly and conversational');
    assert.equal(await page.locator('#timezone').inputValue(), 'Asia/Karachi');
    assert.equal(await page.locator('#courses').inputValue(), 'Tajweed\nHifz');
    pass('academy settings and courses persist after refresh');

    await nav('AI Reply Assistant');
    assert.equal(await page.locator('#course').inputValue(), 'Tajweed');
    await generate('Pricing inquiry');
    const pricingDraft = await page.getByLabel('Editable reply draft').inputValue();
    assert.match(pricingDraft, /QA Academy Updated/);
    assert.match(pricingDraft, /PKR 5,000/);
    await generate('Free trial invitation');
    const updatedTrialDraft = await page.getByLabel('Editable reply draft').inputValue();
    assert.match(updatedTrialDraft, /25-minute trial class/);
    pass('updated academy name, pricing, and trial duration appear in new reply drafts');

    await nav('Academy Settings');
    page.once('dialog', (confirmation) => confirmation.accept());
    await button('Reset to sample data').click();
    await page.getByRole('heading', { name: 'Good morning' }).waitFor();
    await nav('Overview');
    assert.equal(await metric('Total inquiries'), 5);
    pass('reset to sample data restores the demo workspace');

    await page.goto(base + '/?mode=connected');
    await page.waitForURL('**/login');
    await page.getByRole('heading', { name: 'Welcome back' }).waitFor();
    await noOverflow('login at 390px');
    await page.getByRole('tab', { name: 'Create account' }).click();
    await page.getByLabel('Your name').waitFor();
    await page.getByRole('tab', { name: 'Sign in' }).click();
    pass('anonymous connected access redirects to the sign-in page');

    await page.goto(base + '/auth/confirm');
    await page.getByRole('alert').filter({ hasText: 'incomplete or expired' }).waitFor();
    await page.goto(base + '/auth/callback?code=legacy');
    await page.getByRole('alert').filter({ hasText: 'old code-based flow' }).waitFor();
    await page.goto(base + '/reset-password');
    await page.getByRole('alert').filter({ hasText: 'invalid or expired' }).waitFor();
    pass('invalid confirmation, callback, and reset links fail safely with guidance');

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(base + '/');
    await openDemo();
    await noOverflow('dashboard at 1366px');
    pass('desktop layout has no horizontal overflow');

    assert.deepEqual(pageErrors, [], 'page errors');
    const unexpectedConsoleErrors = consoleErrors.filter((text) => !/Failed to load resource: the server responded with a status of (400|500)\b/.test(text));
    assert.deepEqual(unexpectedConsoleErrors, [], 'console errors');
    pass('no browser page errors or console errors during the workflow');

    console.log(`\nE2E RESULT: ${passed} groups passed`);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error('E2E RESULT: FAIL');
  console.error(error);
  process.exitCode = 1;
});
