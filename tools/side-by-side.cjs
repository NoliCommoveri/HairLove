// Side-by-side check: screenshots each prototype screen that has a guide image at 390 px (2×) and puts
// it next to that image in docs/design/mockups/compare/<id>.png (guide left, prototype right).
// Run: node tools/side-by-side.cjs [light|dark]. Plan: §18.4 (side-by-side check), CLAUDE.md §4.
const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.resolve(__dirname, '..');
const GUIDE = path.join(ROOT, 'docs/design/mockups');
const OUT = path.join(GUIDE, 'compare');

// Guide image → prototype screen and its sample state.
const PAIRS = [
  ['S01-sign-in', 'sign-in', {}],
  ['S02-today', 'today', {}],
  ['S06-calendar-week', 'calendar', {}],
  ['S08-new-appointment', 'edit-appointment', { id: 'a2', from: 'today' }],
  ['S09-appointment', 'appointment', { id: 'a1', from: 'today' }],
  ['S03-requests', 'requests', {}],
  ['S11-clients', 'clients', {}],
  ['S12-client-profile', 'client', { id: 'c1', from: 'clients', tab: 'summary' }],
  ['S13-client-hair-forms', 'client', { id: 'c6', from: 'clients', tab: 'hair' }],
  ['S16-menu', 'menu', { from: 'more' }],
  ['S17-service-editor', 'service', { id: 's1', from: 'menu' }],
  ['S18-locations-hours', 'locations', { from: 'more' }],
];
// Only these ids when named after the scheme: node tools/side-by-side.cjs light S11-clients S12-client-profile
const ONLY = process.argv.slice(3);

(async () => {
  const { serve } = await import(path.join(ROOT, 'tests/helpers/serve.mjs'));
  const { chromium } = await import(path.join(ROOT, 'tests/helpers/browser.mjs'));
  const scheme = process.argv[2] === 'dark' ? 'dark' : 'light';
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const browser = await chromium.launch();
  for (const [id, route, params] of PAIRS.filter(([i]) => !ONLY.length || ONLY.includes(i))) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme });
    await page.goto(server.url);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.evaluate(async ([r, p]) => {
      const { state } = await import('./js/state.js');
      state.signedIn = true;
      const { go } = await import('./js/main.js');
      go(r, p);
    }, [route, params]);
    // Fixed bars would land mid-page in a full-page shot: put them at the end of the page instead.
    await page.addStyleTag({ content: '.nav{position:relative!important;left:0!important;transform:none!important;margin:0 auto}.proto-btn,.cm-btn{display:none!important}.fab{position:absolute!important}main.page{padding-bottom:12px!important}' });
    await page.waitForTimeout(400);
    const shot = await page.screenshot({ fullPage: true });
    const guide = fs.readFileSync(path.join(GUIDE, `${id}.jpg`)).toString('base64');
    // Compose in the browser: guide image left, prototype right, same width (780 px each).
    const html = `<body style="margin:0;background:#888;display:flex;gap:20px;align-items:flex-start">
      <img src="data:image/jpeg;base64,${guide}" style="width:780px"><img src="data:image/png;base64,${shot.toString('base64')}" style="width:780px"></body>`;
    const comp = await browser.newPage({ viewport: { width: 1580, height: 800 } });
    await comp.setContent(html);
    await comp.waitForTimeout(100);
    const out = path.join(OUT, `${id}${scheme === 'dark' ? '-dark' : ''}.png`);
    await comp.screenshot({ path: out, fullPage: true });
    console.log(path.relative(ROOT, out));
    await comp.close();
    await page.close();
  }
  await browser.close();
  server.close();
})();
