// Prototype checks: every screen and sheet at every phone width (no script errors, no sideways scrolling,
// at most 1600 px tall at 390), a data-fb id on every control and card, the main flows, and escaping.
// Plan: §17.5 (data-fb), §18.4 (height rule), §18.6, CLAUDE.md §4 (phone widths), §5 (no jumps), §6 (esc).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './helpers/serve.mjs';
import { chromium } from './helpers/browser.mjs';

const WIDTHS = [320, 360, 375, 390, 412, 430];
const SCREENS = [
  ['sign-in'], ['locked'], ['first-setup', { step: 1 }], ['first-setup', { step: 2, code: 'ABCD-EFGH-JKMN-PQRS-TUVW' }],
  ['first-setup', { step: 3, code: 'ABCD-EFGH-JKMN-PQRS-TUVW', err: "That code doesn't match the sheet. Check each group of four." }],
  ['recover'], ['recover', { tries: 2, typed: 'WRONG' }], ['recover', { phase: 'sheet', code: 'ABCD-EFGH-JKMN-PQRS-TUVW' }],
  ['recover-email'], ['recover-email', { sent: 1 }], ['recover-email', { sent: 4 }], ['recover-reset'],
  ['today'], ['calendar'], ['calendar', {}, 'day'],
  ['appointment', { id: 'a1', from: 'today' }], ['appointment', { id: 'a2', from: 'today' }], ['appointment', { id: 'a3', from: 'calendar' }],
  ['new-appointment', {}], ['edit-appointment', { id: 'a5', from: 'today' }],
  ['checkout', { id: 'a1', from: 'today' }], ['checkout', { id: 'a3', from: 'today' }],
  ['you-are'], ['more'], ['requests'], ['clients'], ['not-built', { name: 'Menu', back: 'more' }],
  // S03b
  ['client', { id: 'c1' }], ['client', { id: 'c9', tab: 'hair' }], ['client-edit', { id: 'c9' }], ['client-edit', {}],
  ['form', { client: 'c1' }], ['menu'], ['service', { id: 's1' }], ['time-menu'], ['locations'], ['locations', { open: 'L2' }],
  ['settings'], ['pay-methods'], ['needs-update'], ['not-sent'],
  ['request', { id: 'r1' }], ['request', { id: 'r2' }], ['request', { id: 'r3' }], ['to-send'], ['templates', { kind: 'confirm' }],
  // S03c: booking's screens are opened by the flow below
  ['public'], ['book'], ['my-page'],
  // S03d
  ['owner'], ['owner', { span: 30 }], ['owner-stylist', { id: 'st1' }], ['owner-stylist', { id: 'st2' }], ['owner-stylist', { id: 'st3' }],
  ['questions', { at: 0 }], ['questions', { at: 2 }], ['questions', { at: 24 }], ['phone-check'], ['my-comments'],
  ['print'], ['print-edit', { t: 'card' }], ['print-edit', { t: 'sign' }], ['print-edit', { t: 'sheet' }],
];

let server, browser;
before(async () => { server = await serve(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); server?.close(); });

async function newPage(width = 390, scheme = 'light') {
  const page = await browser.newPage({ viewport: { width, height: 844 }, colorScheme: scheme });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(server.url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#app main, #app .signin');
  return { page, errors };
}

async function open(page, route, params = {}, calView) {
  await page.evaluate(async ([r, p, v]) => {
    const { state } = await import('./js/state.js');
    state.signedIn = true;
    if (v) state.cal = { view: v, day: state.data.today };
    const { go } = await import('./js/main.js');
    go(r, p);
  }, [route, params, calView]);
  await page.waitForTimeout(60);
}

const measure = (page) => page.evaluate(() => ({
  w: document.scrollingElement.scrollWidth,
  h: document.scrollingElement.scrollHeight,
  vw: window.innerWidth,
  missing: [...document.querySelectorAll('button, input, select, textarea, .card, .panel, .sec')]
    .filter((el) => !el.closest('[data-fb]')).map((el) => el.outerHTML.slice(0, 80)),
  clipped: [...document.querySelectorAll('#app *, .sheet *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed';
  }).map((el) => el.className || el.tagName).slice(0, 5),
}));

for (const width of WIDTHS) {
  test(`every screen at ${width}px: no errors, no sideways scroll, nothing past the edge`, async () => {
    const { page, errors } = await newPage(width);
    for (const [route, params, view] of SCREENS) {
      await open(page, route, params, view);
      const m = await measure(page);
      const where = `${route} ${JSON.stringify(params || {})} ${view || ''} @${width}`;
      assert.equal(m.w, m.vw, `sideways scroll on ${where}`);
      assert.deepEqual(m.clipped, [], `past the edge on ${where}`);
      // Decisions 47 and 49: the Service editor and Request detail may run taller.
      if (width === 390 && !['service', 'request'].includes(route)) assert.ok(m.h <= 1600, `${where} is ${m.h}px tall (limit 1600)`);
    }
    assert.deepEqual(errors, []);
    await page.close();
  });
}

test('every button, field and card has a data-fb id', async () => {
  const { page } = await newPage();
  for (const [route, params, view] of SCREENS) {
    await open(page, route, params, view);
    const m = await measure(page);
    assert.deepEqual(m.missing, [], `missing data-fb on ${route}`);
  }
  // Sheets too
  await open(page, 'appointment', { id: 'a1', from: 'today' });
  for (const act of ['cancel', 'pay', 'times']) {
    await page.click(`[data-act=${act}]`);
    assert.deepEqual((await measure(page)).missing, [], `missing data-fb in ${act} sheet`);
    await page.click('.sheet [data-close]');
  }
  await page.close();
});

test('sheets fit every phone width', async () => {
  for (const width of WIDTHS) {
    const { page, errors } = await newPage(width);
    await open(page, 'appointment', { id: 'a1', from: 'today' });
    for (const act of ['cancel', 'pay', 'times']) {
      await page.click(`[data-act=${act}]`);
      const m = await measure(page);
      assert.deepEqual(m.clipped, [], `${act} sheet past the edge @${width}`);
      await page.click('.sheet [data-close]');
    }
    const hold = await page.evaluate(async () => (await import('./js/state.js')).state.data.holds[0].day);
    await page.evaluate(async (d) => { (await import('./js/state.js')).state.cal = { view: 'day', day: d }; }, hold);
    await open(page, 'calendar', {});
    await page.click('[data-hold]');
    assert.deepEqual((await measure(page)).clipped, [], `hold sheet past the edge @${width}`);
    assert.deepEqual(errors, []);
    await page.close();
  }
});

test('sign in with Face ID lands on Today', async () => {
  const { page } = await newPage();
  await page.click('[data-fb="signin.faceid"]');
  await page.waitForSelector('.date-card');
  assert.match(await page.textContent('.date-card h1'), /^Today, /);
  await page.close();
});

test('start, done, checkout with a split payment, balance zero', async () => {
  const { page, errors } = await newPage();
  await open(page, 'appointment', { id: 'a1', from: 'today' });
  await page.click('[data-act=start]');
  await page.click('[data-act=done]');
  assert.match(await page.textContent('.status-bar'), /Done/);
  await page.click('[data-fb="appt.checkout"]');
  await page.waitForSelector('#co-tip');
  await page.fill('#co-tip', '15');
  await page.dispatchEvent('#co-tip', 'change');
  await page.fill('#co-a-0', '100');
  await page.dispatchEvent('#co-a-0', 'change');
  await page.click('[data-act=add]');
  assert.equal(await page.inputValue('#co-a-1'), '50');
  await page.selectOption('#co-m-1', 'Cash');
  await page.click('[data-act=finish]');
  await page.waitForSelector('.money-line');
  assert.match(await page.textContent('.money-line'), /nothing owed/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('new appointment: preset fills the form, the calendar check needs Override with a reason', async () => {
  const { page, errors } = await newPage();
  await open(page, 'new-appointment', { from: 'today' });
  await page.click('[data-fb="form.choose-client"]');
  await page.fill('#pick-q', 'nia');
  await page.click('[data-cid=c5]');
  await page.selectOption('#f-preset', 'p1');
  assert.equal(await page.inputValue('#f-service'), 's1');
  assert.match(await page.textContent('.est'), /Estimate: 8h 15m/);
  await page.selectOption('#f-start', String(11 * 60));
  await page.waitForSelector('[data-fb="form.conflict"]');
  await page.click('[data-act=save]');
  assert.equal(await page.isVisible('[data-fb="form.conflict"]'), true);
  await page.check('#f-override');
  await page.click('[data-act=save]');
  assert.match(await page.textContent('.toast'), /reason/);
  await page.fill('#f-reason', 'Client asked, skipping lunch');
  await page.click('[data-act=save]');
  await page.waitForSelector('.appt-top');
  assert.match(await page.textContent('.appt-who h1'), /Nia Thompson/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('cancel keeps the deposit inside the late window, and Undo restores the appointment', async () => {
  const { page } = await newPage();
  await open(page, 'appointment', { id: 'a1', from: 'today' });
  await page.click('[data-act=cancel]');
  await page.click('[data-act=confirm]');
  assert.match(await page.textContent('.status-bar'), /Cancelled/);
  assert.match(await page.textContent('.money-line'), /deposit kept/);
  await page.click('.toast-undo');
  assert.doesNotMatch(await page.textContent('.status-bar'), /Cancelled/);
  await page.close();
});

test('record a payment, then void and re-enter it', async () => {
  const { page } = await newPage();
  await open(page, 'appointment', { id: 'a2', from: 'today' });
  await page.click('[data-act=pay]');
  await page.click('[data-type=deposit]');
  await page.fill('#pay-amount', '');
  await page.click('[data-act=save]');
  assert.match(await page.textContent('.sheet [role=alert]'), /Enter an amount/);
  await page.fill('#pay-amount', '50');
  await page.click('[data-act=save]');
  assert.match(await page.textContent('.status-bar'), /Deposit: Recorded/);
  await page.click('[data-act=pay]');
  await page.click('[data-void]');
  assert.equal(await page.inputValue('#pay-amount'), '50');
  assert.match(await page.textContent('.pay-row.is-void'), /Voided/);
  await page.close();
});

test('typing then tapping elsewhere keeps the scroll position and the typing', async () => {
  const { page } = await newPage(360);
  await open(page, 'checkout', { id: 'a1', from: 'today' });
  await page.fill('#co-a-0', '20');
  await page.evaluate(() => window.scrollTo(0, 400));
  const y = await page.evaluate(() => window.scrollY);
  await page.click('[data-act=add]');
  assert.equal(await page.evaluate(() => window.scrollY), y);
  assert.equal(await page.inputValue('#co-a-0'), '20');
  await page.close();
});

test('typed values are escaped, never read as markup', async () => {
  const { page } = await newPage();
  await page.evaluate(async () => {
    const { state } = await import('./js/state.js');
    state.data.clients.find((c) => c.id === 'c6').name = '<img src=x onerror="window.__x=1">Maya';
    state.data.appointments.find((a) => a.id === 'a1').notes = '</textarea><b id="inj">x</b>';
  });
  await open(page, 'today');
  await open(page, 'appointment', { id: 'a1', from: 'today' });
  assert.equal(await page.evaluate(() => window.__x), undefined);
  assert.equal(await page.$('#inj'), null);
  await page.close();
});

test('dark mode draws every screen without errors', async () => {
  const { page, errors } = await newPage(390, 'dark');
  for (const [route, params, view] of SCREENS) await open(page, route, params, view);
  assert.deepEqual(errors, []);
  await page.close();
});

test("checkout offers her payment methods: on ones in order, off ones under Other methods, no Card", async () => {
  const { page, errors } = await newPage();
  await open(page, 'checkout', { id: 'a1', from: 'today' });
  const opts = await page.$$eval('#co-m-0 > option', (o) => o.map((x) => x.textContent));
  assert.deepEqual(opts, ['Cash App', 'Zelle', 'Apple Cash', 'Venmo', 'Cash', 'Gift card']);
  const other = await page.$$eval('#co-m-0 optgroup[label="Other methods"] option', (o) => o.map((x) => x.textContent));
  assert.deepEqual(other, ['PayPal']);
  assert.equal(await page.$('#co-m-0 option:text-is("Card")'), null);
  assert.deepEqual(errors, []);
  await page.close();
});

// S03b flows
test('confirm a request: it leaves Requests, its confirmation waits in To send, Yes marks it sent', async () => {
  const { page, errors } = await newPage();
  await open(page, 'request', { id: 'r1', from: 'requests' });
  await page.click('[data-act=confirm]');
  await page.waitForSelector('#rq-list');
  assert.match(await page.textContent('.toast'), /Confirmed: .*To send/);
  assert.equal(await page.locator('[data-fb="requests.card.r1"]').count(), 0);
  const ob = await page.evaluate(async () => (await import('./js/state.js')).state.data.outbox.find((o) => o.kind === 'confirm' && o.about === 'c8' && o.status === 'waiting')?.id);
  assert.ok(ob, 'confirmation waiting in To send');
  await open(page, 'to-send');
  await page.click(`[data-open="${ob}"]`);
  await page.click(`[data-yes="${ob}"]`);
  assert.equal(await page.locator(`[data-yes="${ob}"]`).count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test('decline a request, then Undo brings it back', async () => {
  const { page } = await newPage();
  await open(page, 'request', { id: 'r3', from: 'requests' });
  await page.click('[data-act=decline]');
  await page.click('.sheet [data-act=ok]');
  assert.match(await page.textContent('#dc-err'), /reason/);
  await page.fill('#dc-reason', 'Fully booked that week');
  await page.click('.sheet [data-act=ok]');
  await page.waitForSelector('.toast-undo');
  const st = () => page.evaluate(async () => (await import('./js/state.js')).state.data.requests.find((r) => r.id === 'r3').status);
  assert.equal(await st(), 'declined');
  await page.click('.toast-undo');
  assert.equal(await st(), 'requested');
  await page.close();
});

test('requests filter Returning shows only returning clients', async () => {
  const { page } = await newPage();
  await open(page, 'requests');
  await page.click('[data-act=filter]');
  await page.click('[data-f=returning]');
  const tags = await page.$$eval('#rq-list .badge-tag', (els) => els.map((e) => e.textContent));
  assert.ok(tags.length > 0);
  assert.ok(tags.every((t) => t === 'Returning'));
  await page.close();
});

test('message template: a placeholder goes in at the cursor and the sample follows', async () => {
  const { page } = await newPage();
  await open(page, 'templates', { kind: 'confirm' });
  await page.fill('#tpl-text', 'Hi , see you soon');
  await page.evaluate(() => document.querySelector('#tpl-text').setSelectionRange(3, 3));
  await page.click('[data-ins="first_name"]');
  assert.equal(await page.inputValue('#tpl-text'), 'Hi {first_name}, see you soon');
  assert.doesNotMatch(await page.textContent('#tpl-sample'), /\{first_name\}/);
  await page.close();
});

test('time vs. menu: Update menu time changes the service, Undo puts it back', async () => {
  const { page } = await newPage();
  await open(page, 'time-menu', { from: 'menu' });
  const btn = page.locator('[data-upd]').first();
  const i = await btn.getAttribute('data-upd');
  const mins = () => page.evaluate(async (n) => {
    const { state } = await import('./js/state.js');
    const x = state.data.actuals[+n];
    const s = state.data.services.find((y) => y.id === x.service);
    return JSON.stringify([s.minutes, s.grid[`${x.size}|${x.len}`]]);
  }, i);
  const was = await mins();
  await btn.click();
  assert.notEqual(await mins(), was);
  await page.click('.toast-undo');
  assert.equal(await mins(), was);
  await page.close();
});

test('recurring blocks show runs of days as a range', async () => {
  const { page } = await newPage();
  await open(page, 'locations', { from: 'more' });
  const txt = await page.textContent('[data-fb="locations.blocks"]');
  assert.match(txt, /Tue – Sat/);
  assert.doesNotMatch(txt, /Tue, Wed/);
  await page.close();
});

test('client editor: name and phone are required, then the new client opens', async () => {
  const { page, errors } = await newPage();
  await open(page, 'client-edit', { from: 'clients' });
  await page.click('[data-act=save]');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'ce-name');
  await page.fill('#ce-name', 'Kendra Sample');
  await page.fill('#ce-phone', '(555) 010-0199');
  await page.click('[data-act=save]');
  await page.waitForSelector('.prof-who h1');
  assert.equal(await page.textContent('.prof-who h1'), 'Kendra Sample');
  assert.deepEqual(errors, []);
  await page.close();
});

test('service editor: a new price shows on Menu', async () => {
  const { page, errors } = await newPage();
  await open(page, 'service', { id: 's3', from: 'menu' });
  await page.fill('#sv-price', '72');
  await page.dispatchEvent('#sv-price', 'change');
  await page.click('[data-act=save]');
  await page.waitForSelector('[data-fb="menu.service.s3"]');
  assert.match(await page.textContent('[data-fb="menu.service.s3"]'), /\$72/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('a new location opens with Name first, and Done needs a name', async () => {
  const { page, errors } = await newPage();
  await open(page, 'locations', { from: 'more' });
  await page.click('[data-act=add-loc]');
  const id = await page.evaluate(() => document.activeElement.id);
  assert.match(id, /-name$/);
  await page.click('[data-done]');
  assert.match(await page.textContent(`#${id}-err`), /Enter a name/);
  await page.fill(`#${id}`, 'Crown & Co. <Suite 9>');
  await page.click('[data-done]');
  assert.equal(await page.locator('[data-done]').count(), 0);
  assert.match(await page.textContent('[data-fb="locations"]').catch(() => page.textContent('main')), /Crown & Co\. <Suite 9>/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('delete a location: blocked while it has upcoming visits; otherwise it frees its slot, Undo restores it', async () => {
  const { page, errors } = await newPage();
  await open(page, 'locations', { from: 'more', open: 'L2' });
  await page.click('[data-remove=L2]');
  await page.waitForSelector('[data-fb=locdel]');
  assert.match(await page.textContent('[data-fb=locdel]'), /Move or cancel these first/);
  const first = page.locator('[data-fb^="locdel.appt."]').first();
  await first.click();
  await page.waitForSelector('.status-bar');
  assert.match(await page.textContent('header'), /Locations/);
  // With nothing upcoming there, it goes, frees a slot, and leaves new appointments.
  await page.evaluate(async () => {
    const { state } = await import('./js/state.js');
    const D = state.data;
    D.appointments.forEach((a) => { if (a.loc === 'L2' && a.day >= D.today) a.status = 'cancelled'; });
    D.requests.forEach((r) => { if (r.loc === 'L2') r.status = 'declined'; });
  });
  await open(page, 'locations', { from: 'more', open: 'L2' });
  await page.click('[data-remove=L2]');
  assert.match(await page.textContent('.toast'), /deleted/);
  assert.equal(await page.locator('[data-fb="loc.L2"]').count(), 0);
  assert.equal(await page.locator('[data-act=add-loc]').count(), 1);
  await page.click('.toast-undo');
  assert.equal(await page.locator('[data-fb="loc.L2"]').count(), 1);
  await open(page, 'locations', { from: 'more', open: 'L2' });
  await page.click('[data-remove=L2]');
  await open(page, 'new-appointment', { from: 'today' });
  assert.equal(await page.locator('[data-loc=L2]').count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test('archive a client: blocked by upcoming visits; otherwise gone from Clients and pickers, back with Restore', async () => {
  const { page, errors } = await newPage();
  await open(page, 'client', { id: 'c1', from: 'clients' });
  await page.click('[data-act=archive]');
  await page.waitForSelector('[data-kid=c9]');
  await page.click('[data-fb="clientarch.ok"]');
  await page.waitForSelector('[data-fb="clientarch"] [role=alert]');
  assert.match(await page.textContent('[data-fb="clientarch"]'), /Clear these first/);
  await page.keyboard.press('Escape');
  const free = await page.evaluate(async () => {
    const { state } = await import('./js/state.js');
    const { clientBalance } = await import('./js/model.js');
    const D = state.data;
    return D.clients.find((c) => !c.minor && !(c.children || []).length && clientBalance(c) <= 0
      && !D.appointments.some((a) => a.client === c.id && a.status === 'confirmed' && a.day >= D.today)
      && !D.requests.some((r) => r.status === 'requested' && (r.from === c.id || r.people.some((x) => x.client === c.id))))?.id;
  });
  assert.ok(free, 'a sample client with nothing to clear');
  await open(page, 'client', { id: free, from: 'clients' });
  await page.click('[data-act=archive]');
  assert.match(await page.textContent('.toast'), /archived/);
  await open(page, 'clients');
  assert.equal(await page.locator(`[data-fb="clients.row.${free}"]`).count(), 0);
  await page.click('[data-f=archived]');
  assert.equal(await page.locator(`[data-fb="clients.row.${free}"]`).count(), 1);
  await open(page, 'client', { id: free, from: 'clients' });
  await page.click('[data-act=restore]');
  await open(page, 'clients');
  await page.click('[data-f=all]');
  assert.equal(await page.locator(`[data-fb="clients.row.${free}"]`).count(), 1);
  assert.deepEqual(errors, []);
  await page.close();
});

test('a service: Hide keeps it on Menu marked Hidden and out of new appointments; Archive moves it to Archived', async () => {
  const { page, errors } = await newPage();
  const free = await page.evaluate(async () => {
    const { state } = await import('./js/state.js');
    const D = state.data;
    D.services.push({ ...JSON.parse(JSON.stringify(D.services[2])), id: 'sx', name: 'Sample Trim' });
    return D.services.find((s) => !D.appointments.some((a) => a.service === s.id && a.status === 'confirmed' && a.day >= D.today)
      && !D.requests.some((r) => r.status === 'requested' && r.people.some((x) => x.service === s.id)))?.id;
  });
  assert.ok(free);
  await open(page, 'service', { id: free, from: 'menu' });
  await page.click('[data-act=hide]');
  await open(page, 'menu', { from: 'more' });
  assert.match(await page.textContent(`[data-fb="menu.service.${free}"]`), /Hidden/);
  await open(page, 'new-appointment', { from: 'today' });
  assert.equal(await page.locator(`#f-service option[value=${free}]`).count(), 0);
  await open(page, 'service', { id: free, from: 'menu' });
  await page.click('[data-act=archive]');
  await open(page, 'menu', { from: 'more' });
  assert.equal(await page.locator(`[data-fb="menu.service.${free}"]`).count(), 0);
  await page.click('[data-act=arch]');
  await page.click(`[data-fb="menu.archived.${free}"]`);
  await page.click('[data-act=archive]');
  await open(page, 'menu', { from: 'more' });
  assert.equal(await page.locator(`[data-fb="menu.service.${free}"]`).count(), 1);
  // One with an upcoming visit asks to clear it first.
  await open(page, 'service', { id: 's3', from: 'menu' });
  await page.click('[data-act=archive]');
  assert.match(await page.textContent('[data-fb=svcarch]'), /Clear these first/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('delete a payment method: it leaves the list, past payments keep its name, Undo puts it back', async () => {
  const { page, errors } = await newPage();
  await open(page, 'pay-methods', {});
  const id = await page.evaluate(async () => (await import('./js/state.js')).state.data.payMethods.find((m) => m.label === 'Zelle').id);
  await page.click(`[data-edit="${id}"]`);
  await page.click('[data-fb="pmedit.delete"]');
  assert.match(await page.textContent('.toast'), /Zelle deleted/);
  assert.equal(await page.locator(`[data-edit="${id}"]`).count(), 0);
  await page.click('.toast-undo');
  assert.equal(await page.locator(`[data-edit="${id}"]`).count(), 1);
  await page.click(`[data-edit="${id}"]`);
  await page.click('[data-fb="pmedit.delete"]');
  await open(page, 'appointment', { id: 'a1', from: 'today' });
  await page.click('[data-act=pay]');
  assert.match(await page.textContent('.sheet'), /Zelle/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('a change that no longer fits a booked visit asks first; Save anyway marks the visit, Cancel puts it back', async () => {
  const { page, errors } = await newPage();
  // Remove the size/length a booked visit uses.
  const a = await page.evaluate(async () => {
    const { state } = await import('./js/state.js');
    const D = state.data;
    const x = D.appointments.find((y) => y.status === 'confirmed' && y.day >= D.today && y.size && y.length && D.services.find((s) => s.id === y.service).grid[`${y.size}|${y.length}`]);
    return { id: x.id, service: x.service, key: `${x.size}|${x.length}` };
  });
  await open(page, 'service', { id: a.service, from: 'menu' });
  await page.click(`[data-delg="${a.key}"]`);
  await page.click('[data-act=save]');
  await page.waitForSelector('[data-fb=affected]');
  assert.equal(await page.locator(`[data-fb="affected.appt.${a.id}"]`).count(), 1);
  await page.click('[data-fb="affected.back"]');
  const still = await page.evaluate(async (x) => !!(await import('./js/state.js')).state.data.services.find((s) => s.id === x.service).grid[x.key], a);
  assert.equal(still, true);
  await page.click('[data-act=save]');
  await page.click('[data-fb="affected.keep"]');
  await open(page, 'appointment', { id: a.id, from: 'today' });
  assert.match(await page.textContent('[data-fb="appt.no-longer-fits"]'), /no longer on your menu/);
  // Switching a location with visits booked lists them first.
  await open(page, 'locations', { from: 'more', open: 'L2' });
  await page.click('[data-kind=public][data-lid=L2]');
  await page.waitForSelector('[data-fb=affected]');
  assert.match(await page.textContent('[data-fb=affected]'), /full address/);
  await page.click('[data-fb="affected.back"]');
  assert.equal(await page.evaluate(async () => (await import('./js/state.js')).state.data.locations.find((l) => l.id === 'L2').kind), 'home');
  assert.deepEqual(errors, []);
  await page.close();
});

test('text at 200%: nothing is past the edge or cut off, and every icon button has a name', async () => {
  const { page, errors } = await newPage(195); // a 390px phone zoomed to 200% lays out at 195px
  for (const [route, params, view] of SCREENS) {
    await open(page, route, params, view);
    const bad = await page.evaluate(() => {
      const W = document.documentElement.clientWidth, out = [];
      const scrolls = (el) => { for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; };
      for (const el of document.querySelectorAll('#app *')) {
        const r = el.getBoundingClientRect();
        if (r.width && !el.closest('.vh') && r.right > W + 1 && !scrolls(el)) out.push(`past: ${el.className || el.tagName}`);
        // A week column is as narrow as the week allows; Day shows it in full.
        else if (!el.matches('.vh, .ev, .hold') && el.innerText && /hidden|clip/.test(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth + 2) out.push(`cut: ${el.className}`);
      }
      for (const b of document.querySelectorAll('button, a[href]')) if (!(b.getAttribute('aria-label') || b.innerText || b.textContent).trim()) out.push(`no name: ${b.outerHTML.slice(0, 80)}`);
      if (!document.querySelector('h1')) out.push('no heading');
      return out.slice(0, 5);
    });
    assert.deepEqual(bad, [], `${route} ${JSON.stringify(params || {})} at 200%`);
  }
  assert.deepEqual(errors, []);
  await page.close();
});

test('room to tap never moves a control: Edit stays in the corner of the client profile', async () => {
  const { page } = await newPage(390);
  await open(page, 'client', { id: 'c1' });
  const [card, edit] = await page.evaluate(() => ['.prof', '.prof-edit'].map((s) => document.querySelector(s).getBoundingClientRect().toJSON()));
  assert.ok(edit.top - card.top < 20 && card.right - edit.right < 20);
  await page.close();
});

test('the look: ribbons on every stylist screen, and a client’s name never sits under Change Client', async () => {
  for (const width of [320, 390]) {
    const { page } = await newPage(width);
    for (const [route, params] of [['you-are'], ['today'], ['requests'], ['clients'], ['client', { id: 'c1' }], ['locations']]) {
      await open(page, route, params);
      assert.equal(await page.locator('.hdr .hdr-art').count(), 1, `header ribbons on ${route}`);
      if (route !== 'you-are') assert.equal(await page.locator('.nav .nav-art').count(), 1, `navigation ribbons on ${route}`);
    }
    await open(page, 'edit-appointment', { id: 'a2', from: 'today' });
    const hit = await page.evaluate(() => {
      const r = document.createRange(); r.selectNodeContents(document.querySelector('.who h2'));
      const a = r.getBoundingClientRect(), b = document.querySelector('.sec-btn').getBoundingClientRect();
      return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
    });
    assert.equal(hit, false, `name under the button at ${width}px`);
    await page.close();
  }
});

test('Today: the location is a pill over its appointments, no status is guessed from the clock, and nothing in a row wraps', async () => {
  for (const width of [320, 360, 375, 390, 412, 430]) {
    const { page } = await newPage(width);
    await page.clock.setFixedTime(new Date(new Date().setHours(23, 30, 0, 0))); // long after every start time
    await page.reload();
    await open(page, 'today');
    assert.equal(await page.locator('.loc-h .chip').count(), await page.locator('.loc-group').count());
    assert.equal(await page.locator('.appt-time .chip').count(), 0, 'no second location tag under the time');
    assert.equal(await page.locator('.appt-row .pill').count(), 0, 'no status until she records one');
    assert.doesNotMatch(await page.locator('main').innerText(), /running late|confirmed/i);
    await open(page, 'appointment', { id: 'a1', from: 'today' });
    assert.doesNotMatch(await page.locator('.status-bar').innerText(), /running late|confirmed/i);
    await page.evaluate(async () => { const { state } = await import('./js/state.js'); state.data.appointments.find((a) => a.id === 'a1').status = 'in-progress'; });
    await open(page, 'today');
    const rows = await page.evaluate(() => [...document.querySelectorAll('.appt-row')].map((r) => {
      const n = r.querySelector('.appt-name').getBoundingClientRect(), p = r.querySelector('.pill')?.getBoundingClientRect();
      return { pill: !!p, beside: !p || (p.left >= n.right && p.top < n.bottom), h: r.querySelector('.appt-info > :nth-child(2)').offsetHeight };
    }));
    assert.equal(rows.filter((x) => x.pill).length, 1);
    for (const x of rows) { assert.ok(x.beside, `status beside the name at ${width}px`); assert.ok(x.h < 25, `service on one line at ${width}px`); }
    const tiles = await page.evaluate(() => [...document.querySelectorAll('.tile')].map((t) => t.querySelector('.tile-t span').scrollWidth <= t.clientWidth && t.scrollWidth <= t.clientWidth));
    assert.deepEqual(tiles, [true, true, true], `tile labels fit at ${width}px`);
    await page.close();
  }
});

test('Edit times: she can enter or fix the start and end afterwards, and a wrong or half-typed time saves nothing', async () => {
  const { page, errors } = await newPage(390);
  await open(page, 'appointment', { id: 'a1', from: 'today' });
  const visit = () => page.evaluate(async () => { const a = (await import('./js/state.js')).state.data.appointments.find((x) => x.id === 'a1'); return [a.actualStart || '', a.actualEnd || '', a.status]; });
  const edit = async (s, e) => { await page.click('[data-act=times]'); await page.fill('#at-start', s); await page.fill('#at-end', e); await page.click('[data-act=save-times]'); };
  await page.click('[data-act=times]');
  assert.deepEqual([await page.inputValue('#at-start'), await page.inputValue('#at-end')], ['', ''], 'planned times are never filled in as real ones');
  await page.click('.sheet [data-close]');

  await edit('', '11:50');
  assert.match(await page.locator('#at-err').innerText(), /start time/);
  await page.click('.sheet [data-close]');
  await edit('12:10', '09:05');
  assert.match(await page.locator('#at-err').innerText(), /after the start/);
  await page.click('.sheet [data-close]');
  assert.deepEqual(await visit(), ['', '', 'confirmed']);

  await edit('09:05', '12:10');
  assert.deepEqual(await visit(), ['9:05 AM', '12:10 PM', 'done']);
  assert.match(await page.locator('[data-fb="appt.time"]').innerText(), /9:05 AM[\s\S]*12:10 PM/);
  await page.click('.toast button');
  assert.deepEqual(await visit(), ['', '', 'confirmed'], 'Undo');

  await page.click('[data-act=start]');
  await edit('00:15', '');
  assert.deepEqual(await visit(), ['12:15 AM', '', 'in-progress'], 'a late tap on Start can be fixed');
  await page.click('[data-act=times]');
  assert.equal(await page.inputValue('#at-start'), '00:15');
  await page.locator('#at-start').focus();
  await page.keyboard.press('Backspace');
  await page.click('[data-act=save-times]');
  assert.deepEqual(await visit(), ['12:15 AM', '', 'in-progress'], 'a half-typed time keeps the saved one');
  await page.click('.sheet [data-close]');
  await edit('', '');
  assert.deepEqual(await visit(), ['', '', 'confirmed'], 'an accidental Start can be cleared');

  await page.evaluate(async () => { (await import('./js/state.js')).state.data.appointments.find((x) => x.id === 'a1').checkedOut = true; });
  await edit('', '');
  assert.equal((await visit())[2], 'done', 'a visit already checked out stays done');
  await open(page, 'appointment', { id: 'a5', from: 'calendar' });
  assert.ok(await page.locator('[data-act=times]').isDisabled(), 'not before the day');
  assert.deepEqual(errors, []);
  await page.close();
});
