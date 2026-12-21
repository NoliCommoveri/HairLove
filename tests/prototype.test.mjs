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
  for (const act of ['cancel', 'pay']) {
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
    for (const act of ['cancel', 'pay']) {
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
