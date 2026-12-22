// The public page and booking in the prototype: every step at every phone width, a new client's request
// reaching Requests, a parent booking for several people, and what clients must never see or do.
// Plan: §6.2, §6.4, §7.1, §3.9, §26.3, decisions 59–65; CLAUDE.md §4 (widths), §5 (no jumps), §6 (esc).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './helpers/serve.mjs';
import { chromium } from './helpers/browser.mjs';

let server, browser;
before(async () => { server = await serve(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); server?.close(); });

async function start(role, width = 390, colorScheme = 'light') {
  const page = await browser.newPage({ viewport: { width, height: 844 }, colorScheme });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(server.url);
  await page.waitForSelector('#app main, #app .signin');
  await open(page, 'you-are');
  await page.click(`[data-client=${role}]`);
  await page.waitForSelector('[data-fb="public.menu"]');
  return { page, errors };
}
async function open(page, route, params = {}) {
  await page.evaluate(async ([r, p]) => { (await import('./js/main.js')).go(r, p); }, [route, params]);
  await page.waitForTimeout(60);
}
const data = (page, f, arg) => page.evaluate(`(async (arg) => { const { state } = await import('./js/state.js'); return (${f})(state.data, arg, state); })(${JSON.stringify(arg ?? null)})`);
async function fits(page, where) {
  const m = await page.evaluate(() => ({
    w: document.scrollingElement.scrollWidth, vw: innerWidth, h: document.scrollingElement.scrollHeight,
    missing: [...document.querySelectorAll('button, input, select, textarea, .card, .panel, .sec')].filter((e) => !e.closest('[data-fb]')).map((e) => e.outerHTML.slice(0, 80)),
    out: [...document.querySelectorAll('#app *, .sheet *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.closest('.vh') && (r.right > innerWidth + 1 || r.left < -1); }).map((e) => e.className || e.tagName).slice(0, 5),
    cut: [...document.querySelectorAll('button, .kv b, h1, h2, h3')].filter((e) => !e.closest('.vh') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => e.textContent.trim().slice(0, 40)),
  }));
  assert.equal(m.w, m.vw, `sideways scroll on ${where}`);
  assert.deepEqual(m.out, [], `past the edge on ${where}`);
  assert.deepEqual(m.cut, [], `cut-off text on ${where}`);
  assert.deepEqual(m.missing, [], `missing data-fb on ${where}`);
  if (m.vw === 390) assert.ok(m.h <= 1600, `${where} is ${m.h}px tall`);
}
async function what(page) {
  await page.click('[data-act=book]');
  await page.click('[data-loc=L2]');
  await page.click('[data-been=no]');
  await page.click('[data-who=me]');
}

for (const width of [320, 360, 375, 390, 412, 430]) {
  test(`booking for three people at ${width}px, every step`, async () => {
    const { page, errors } = await start('parent', width, width === 390 ? 'dark' : 'light');
    await fits(page, `public @${width}`);
    await page.click('[data-act=book]');
    await page.click('[data-loc=L2]');
    await fits(page, `book, list @${width}`);
    await page.click('[data-svc=s3]');
    await page.click('[data-act=next]');
    await fits(page, `book, errors @${width}`);
    await page.click('[data-size=Medium]');
    await page.click('[data-len=Long]');
    for (const i of [1, 2]) { await page.click(`[data-at="${i}"]`); await page.click('[data-svc=s6]'); await page.click('[data-addon=a2]'); }
    await fits(page, `book, chosen @${width}`);
    await page.click('[data-act=next]');
    await page.click('[data-at="1"]');
    await page.click('[data-hair=client]');
    await page.setInputFiles('[data-photo=front]', new URL('../public/prototype/img/hair-braids.jpg', import.meta.url).pathname);
    await page.waitForSelector('[data-drop=front]');
    await fits(page, `hair @${width}`);
    await page.click('[data-form=minor]');
    await fits(page, `form sheet @${width}`);
    await page.click('.sheet [data-close]');
    // Next goes to the person who's missing something.
    await page.click('[data-act=next]');
    assert.equal(await page.getAttribute('[data-at="2"]', 'aria-pressed'), 'true');
    await page.click('[data-hair=own]');
    await page.click('[data-act=next]');
    await page.click('[data-act=send]');
    await fits(page, `when, errors @${width}`);
    await page.click('[data-time] >> nth=0');
    await page.click('#bk-agree');
    await page.click('[data-act=send]');
    await page.waitForSelector('[data-fb="book.sent"]');
    await fits(page, `sent @${width}`);
    await open(page, 'request', { id: await data(page, '(D) => D.requests[0].id') });
    await page.waitForSelector('[data-fb="request.people"]');
    assert.match(await page.textContent('[data-fb="request.people"]'), /3 people, back to back.*Jasmine Carter.*Alicia Carter.*Daniel Carter/s);
    assert.deepEqual(errors, []);
    await page.close();
  });
}

test('a new client: a service from the page, forms, Send; Tiff gets it held, marked and safe; confirming adds the client', async () => {
  const { page, errors } = await start('new');
  // Relaxer is only at the Salon, so tapping it picks the Salon.
  await page.click('[data-svc=s7]');
  assert.equal(await page.getAttribute('[data-loc=L1]', 'aria-pressed'), 'true');
  assert.match(await page.textContent('[data-fb="book.chosen"]'), /Relaxer.*Consult first/s);
  await page.click('[data-act=next]');
  assert.match(await page.textContent('[data-fb="book.been"]'), /Choose Yes or No/);
  await page.click('[data-been=no]');
  await page.click('[data-act=next]');
  await page.click('[data-form=chemical]');
  await page.fill('[data-q="2"]', '<img src=x onerror=alert(1)>');
  await page.click('.sheet [data-act=save]');
  await page.click('[data-act=next]');
  await page.click('[data-time] >> nth=0');
  await page.fill('#bk-name', '<b>Riley</b> Sample');
  await page.fill('#bk-phone', '(555) 010-0177');
  await page.click('#bk-agree');
  const clients = await data(page, '(D) => D.clients.length');
  await page.click('[data-act=send]');
  await page.waitForSelector('[data-fb="book.sent"]');
  assert.match(await page.textContent('[data-fb="book.sent"]'), /Request sent; Tiff will text you/);
  // Deposit methods as details only: no links, no Pay, none she keeps for the visit or turned off.
  const dep = await page.textContent('[data-fb="book.sent.deposit"]');
  assert.match(dep, /Deposit: \$30.*\$SampleStudio/s);
  assert.doesNotMatch(dep, /Pay with|PayPal|Exact change/);
  assert.equal(await page.locator('[data-fb="book.sent.deposit"] a, [data-fb="book.sent.deposit"] button').count(), 0);
  const r = await data(page, '(D) => { const r = D.requests[0], h = D.holds.find((x) => x.id === r.hold); return { r, h, today: D.today }; }');
  assert.equal(r.r.needsConsult, true);
  assert.equal(r.h.minutes, 135);
  assert.ok(r.h.expiresDay > r.today);
  await open(page, 'request', { id: r.r.id });
  assert.match(await page.textContent('[data-fb="request.client"]'), /<b>Riley<\/b> Sample.*New.*Needs consult/s);
  assert.match(await page.textContent('[data-fb="appt.chemical-safety"]'), /<img src=x/);
  assert.equal(await page.locator('main img[src=x], main h1 b').count(), 0);
  // Not in Clients until she confirms.
  await open(page, 'clients');
  assert.doesNotMatch(await page.textContent('#cl-list'), /Riley/);
  await open(page, 'request', { id: r.r.id });
  await page.click('[data-act=confirm]');
  await open(page, 'clients');
  assert.match(await page.textContent('#cl-list'), /Riley/);
  assert.equal(await data(page, '(D) => D.clients.length'), clients + 1);
  assert.deepEqual(errors, []);
  await page.close();
});

test("a home studio's address never shows, and times never overlap what's booked", async () => {
  const { page } = await start('new');
  assert.doesNotMatch(await page.textContent('#app'), /200 Sample Ave/);
  await what(page);
  assert.doesNotMatch(await page.textContent('#app'), /200 Sample Ave/);
  // The Relaxer isn't offered there.
  assert.equal(await page.locator('[data-svc=s7]').count(), 0);
  await page.click('[data-svc=s5]');
  await page.click('[data-len=Short]');
  const bad = await page.evaluate(async () => {
    const { draft, bookDays, slotsOn, total } = await import('./js/booking.js');
    const { checks } = await import('./js/model.js');
    const v = draft(), out = []; let n = 0;
    for (const d of bookDays()) for (const t of slotsOn(v, d)) { n++; out.push(...checks({ day: d, start: t, minutes: total(v).minutes, locId: v.loc })); }
    return [n > 0, out];
  });
  assert.deepEqual(bad, [true, []]);
  await page.close();
});

test('a second request from the same person replaces the first hold; a blocked number is turned away', async () => {
  const { page, errors } = await start('new');
  const book = async (phone) => {
    await what(page);
    await page.click('[data-svc=s5]');
    await page.click('[data-len=Short]');
    await page.click('[data-act=next]');
    await page.click('[data-act=next]');
    await page.click('[data-time] >> nth=0');
    await page.fill('#bk-name', 'Tiana White');
    await page.fill('#bk-phone', phone);
    await page.click('#bk-agree');
    await page.click('[data-act=send]');
  };
  await book('+1 555 010 0107');
  await page.waitForSelector('[data-fb="book.sent"]');
  assert.deepEqual(await data(page, '(D) => { const h = D.holds.filter((x) => x.client === "c7"); return [h.length, h[0].request === D.requests[0].id, D.requests.find((r) => r.id === "r3").hold, D.requests[0].kind]; }'), [1, true, '', 'returning']);
  await page.click('[data-act=done]');
  await page.waitForSelector('[data-fb="public.menu"]');
  await data(page, '(D) => { D.clients.find((c) => c.id === "c4").blockedNumber = true; }');
  const n = await data(page, '(D) => D.requests.length');
  await book('(555) 010-0174');
  assert.match(await page.textContent('[data-fb="book.blocked"]'), /Hair by Tiff can’t take this request online\./);
  assert.equal(await data(page, '(D) => D.requests.length'), n);
  assert.deepEqual(errors, []);
  await page.close();
});

test('typing, switching who it’s for, and tapping choices lose nothing and never scroll', async () => {
  const { page, errors } = await start('new', 360);
  await page.setViewportSize({ width: 360, height: 760 }); // short enough to scroll, with the add-ons in view
  await page.click('[data-act=book]');
  await page.click('[data-loc=L1]');
  await page.click('[data-who=child]');
  await page.fill('[data-name="0"]', 'Ava');
  // The tap that leaves the field still lands.
  await page.click('[data-svc=s6]');
  assert.match(await page.textContent('[data-fb="book.chosen"]'), /Kids Braids/);
  await page.click('[data-who=me]');
  await page.click('[data-who=child]');
  assert.equal(await page.inputValue('[data-name="0"]'), 'Ava');
  const y = await page.evaluate(() => { scrollTo(0, 145); return scrollY; });
  assert.ok(y > 100);
  await page.click('[data-addon=a2]');
  assert.equal(await page.evaluate(() => scrollY), y);
  await page.reload();
  await page.waitForSelector('[data-name="0"]');
  assert.equal(await page.inputValue('[data-name="0"]'), 'Ava');
  assert.deepEqual(errors, []);
  await page.close();
});

test('My page: her words and photo show on the public page, escaped; hidden services do not', async () => {
  const { page, errors } = await start('new');
  await data(page, '(D, a, state) => { state.hat = "stylist"; state.signedIn = true; D.services.find((s) => s.id === "s5").active = false; }');
  await open(page, 'more');
  await page.click('[data-fb="more.my-page"]');
  await page.fill('#mp-about', '<script>alert(1)</script> Open late');
  await page.fill('#mp-policies', 'One policy');
  await page.click('[data-ph="hair-curls.jpg"]');
  await page.click('[data-act=view]');
  await page.waitForSelector('[data-fb="public.about"]');
  assert.match(await page.textContent('[data-fb="public.about"]'), /<script>alert\(1\)<\/script> Open late/);
  assert.equal(await page.locator('.pub-pol li').count(), 1);
  assert.match(await page.getAttribute('.brand-hero', 'src'), /hair-curls/);
  assert.equal(await page.locator('[data-svc=s5]').count(), 0);
  await page.click('[data-fb="public.back"]');
  assert.equal(await page.inputValue('#mp-policies'), 'One policy');
  assert.deepEqual(errors, []);
  await page.close();
});

test('I provide hair: off, clients only bring it; on in Settings, booking and her form offer it', async () => {
  const { page, errors } = await start('new');
  const toHair = async () => {
    await what(page);
    await page.click('[data-svc=s2]');
    await page.click('[data-len="18 in"]');
    await page.click('[data-act=next]');
    await page.waitForSelector('[data-fb="book.hair"]');
  };
  const formHas = async () => { await open(page, 'new-appointment'); return (await page.textContent('#f-hair')).includes('I provide it'); };
  await toHair();
  assert.equal(await page.getAttribute('[data-fb="book.steps"]', 'aria-valuenow'), '2');
  assert.equal(await page.locator('.book-steps .on').count(), 2);
  assert.match(await page.textContent('[data-fb="book.hair"]'), /Hair to bring.*How much to buy: 2 packs/s);
  assert.equal(await page.locator('[data-hair]').count(), 0);
  assert.equal(await formHas(), false);
  await open(page, 'settings');
  await page.click('#st-hair');
  assert.equal(await formHas(), true);
  await open(page, 'you-are');
  await page.click('[data-client=new]');
  await toHair();
  await page.click('[data-hair=stylist]');
  assert.match(await page.textContent('[data-fb="book.hair"]'), /2 packs: \$24/);
  // Turned off partway through a booking, the choice goes and she's bringing it.
  await data(page, '(D) => { D.settings.providesHair = false; }');
  await open(page, 'book-hair');
  assert.equal(await page.locator('[data-hair=stylist]').count(), 0);
  assert.match(await page.textContent('[data-fb="book.hair"]'), /How much to buy/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('packs: her number per size and length is what clients see, and blank shows none', async () => {
  const { page, errors } = await start('new');
  const edit = async (id, sel, value) => {
    await open(page, 'service', { id });
    await page.fill(sel, value);
    await page.click('[data-fb="service.save"]');
    await page.waitForFunction(() => location.hash.includes('menu'));
  };
  const hair = async (svc, len) => {
    await open(page, 'you-are');
    await page.click('[data-client=new]');
    await what(page);
    await page.click(`[data-svc=${svc}]`);
    if (len) await page.click(`[data-len="${len}"]`);
    await page.click('[data-act=next]');
    await page.waitForSelector('[data-fb="book.hair"]');
    if (!len) await page.click('[data-hair=client]');
    return page.textContent('[data-fb="book.hair"]');
  };
  const cell = '[data-g="|18 in"][data-i="2"]';
  await edit('s2', cell, '6');
  assert.match(await hair('s2', '18 in'), /How much to buy: 6 packs/);
  await open(page, 'new-appointment');
  await page.selectOption('#f-service', 's2');
  await page.selectOption('#f-len', '18 in');
  await page.selectOption('#f-hair', 'client');
  assert.equal(await page.inputValue('#f-packs'), '6');
  await edit('s2', cell, '');
  assert.doesNotMatch(await hair('s2', '18 in'), /How much|undefined|NaN/);
  await edit('s6', '#sv-packs', '3');
  assert.match(await hair('s6'), /How much to buy: 3 packs/);
  await edit('s6', '#sv-packs', '');
  assert.doesNotMatch(await hair('s6'), /How much|undefined|NaN/);
  assert.deepEqual(errors, []);
  await page.close();
});
