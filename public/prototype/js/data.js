// Sample data for the prototype, built around today's date so the screens always look current.
// Every menu item, time, price, deposit, hours, policy, form question and message here is a sample,
// not Tiff's (CLAUDE.md §9). Plan: §4 (data shapes), §17.3 (sample data), §11.1 (ledger),
// §26 (payment methods), §6 (requests and holds), §9 (To send and templates), §2.4 (not sent).
import { addDays, todayKey } from './fmt.js';

// Size × length grid (§17 S17): each combination's +minutes, +price, and its full number of hair packs
// ('' when the service uses no hair). Built from per-size and per-length steps, then kept per combination
// so each cell can be edited.
function gridOf(sizes, lengths, hair) {
  const g = {};
  const S = sizes.length ? sizes : [['', 0, 0, 0]];
  const L = lengths.length ? lengths : [['', 0, 0, 0]];
  if (!sizes.length && !lengths.length) return g;
  for (const s of S) for (const l of L) g[`${s[0]}|${l[0]}`] = [s[1] + l[1], s[2] + l[2], hair === 'none' ? '' : 1 + s[3] + l[3]];
  return g;
}

export function makeData(T = todayKey()) {
  const d = (n) => addDays(T, n);
  // The first day from n days out that falls on one of `days` (0 = Sunday), so samples land on open days.
  const openAt = (n, days) => { for (let k = n; ; k++) if (days.includes(new Date(d(k) + 'T12:00').getDay())) return k; };
  const salonDays = [2, 3, 4, 5, 6];
  const f1 = openAt(6, salonDays), f2 = openAt(f1 + 1, salonDays), f3 = openAt(f2 + 1, salonDays);

  const stylist = { name: 'Tiff', business: 'Hair by Tiff', phone: '(555) 010-0100', email: '', website: '', logo: '',
    // What her public page says (decision 59): one policy per line.
    page: { photo: 'hero.jpg', about: 'Braids, installs, silk presses and color, by appointment.', policies: 'Deposits go toward your visit.\nCancel or move at least 48 hours ahead to keep your deposit.' } };

  // Hours per weekday (0 = Sunday): [open, close] in minutes, or null when closed.
  const wk = (days, open, close) => [0, 1, 2, 3, 4, 5, 6].map((i) => (days.includes(i) ? [open, close] : null));
  const locations = [
    { id: 'L1', name: 'Salon', kind: 'public', color: 1, setup: 15, cleanup: 15, hours: wk([2, 3, 4, 5, 6], 9 * 60, 19 * 60),
      address: '100 Sample St, Suite 4', area: 'Downtown', release: 'public', releaseHours: 48 },
    { id: 'L2', name: 'Home Studio', kind: 'home', color: 2, setup: 10, cleanup: 20, hours: wk([0, 1, 2, 3, 4, 5, 6], 10 * 60, 18 * 60),
      address: '200 Sample Ave', area: 'Midtown', release: 'hours_before', releaseHours: 48 },
  ];

  const svc = (o) => ({ public: true, active: true, consult: 'never', locs: ['L1', 'L2'], aftercare: '', packs: '', ...o, grid: gridOf(o.sizes, o.lengths, o.hair) });
  const services = [
    svc({ id: 's1', name: 'Knotless Braids', category: 'Braids', photo: 'hair-braids.jpg', minutes: 300, price: 180, deposit: 50, chemical: false, hair: 'required', rebook: 56,
      sizes: [['Large', 0, 0, 0], ['Medium', 60, 30, 1], ['Small', 120, 60, 2]],
      lengths: [['Shoulder', 0, 0, 0], ['Mid-back', 45, 25, 1], ['Waist', 90, 50, 2]],
      addons: [['a1', 'Boho curls', 45, 30], ['a2', 'Beads', 15, 10]], prep: ['Detangle', 'Blow out', 'Section hair'],
      aftercare: 'Wrap at night. Oil the scalp twice a week.' }),
    svc({ id: 's2', name: 'Sew-In Install', category: 'Installs', photo: 'hair-curls.jpg', minutes: 150, price: 150, deposit: 50, chemical: false, hair: 'required', rebook: 42,
      sizes: [], lengths: [['14 in', 0, 0, 0], ['18 in', 15, 15, 1], ['22 in', 30, 30, 1]],
      addons: [['a3', 'Leave-out press', 20, 15]], prep: ['Shampoo', 'Braid down', 'Section hair'] }),
    svc({ id: 's3', name: "Women's Cut & Style", category: 'Cut & Style', photo: 'hair-waves.jpg', minutes: 60, price: 65, deposit: 0, chemical: false, hair: 'none', rebook: 42,
      sizes: [['Small', 0, 0, 0], ['Medium', 15, 15, 0], ['Large', 30, 30, 0]], lengths: [['Short', 0, 0, 0], ['Medium', 0, 0, 0], ['Long', 15, 10, 0]],
      addons: [['a4', 'Deep conditioning', 15, 20]], prep: ['Shampoo', 'Detangle', 'Section hair'],
      aftercare: 'Use sulfate-free products and avoid heat styling for 48 hours.' }),
    svc({ id: 's4', name: 'Color Refresh', category: 'Color & Chemical', photo: 'hair-waves.jpg', minutes: 90, price: 85, deposit: 30, chemical: true, hair: 'none', rebook: 56, consult: 'new_client',
      sizes: [], lengths: [], addons: [], prep: ['Check patch test', 'Section hair'] }),
    svc({ id: 's5', name: 'Silk Press', category: 'Cut & Style', photo: 'hair-waves.jpg', minutes: 90, price: 85, deposit: 0, chemical: false, hair: 'none', rebook: 28,
      sizes: [], lengths: [['Short', 0, 0, 0], ['Long', 20, 15, 0]], addons: [['a4', 'Deep conditioning', 15, 20]], prep: ['Shampoo', 'Detangle'] }),
    svc({ id: 's6', name: 'Kids Braids', category: 'Braids', photo: 'hair-braids.jpg', minutes: 120, price: 75, deposit: 25, chemical: false, hair: 'optional', packs: 1, rebook: 42,
      sizes: [], lengths: [], addons: [['a2', 'Beads', 15, 10]], prep: ['Detangle', 'Section hair'] }),
    svc({ id: 's7', name: 'Relaxer', category: 'Color & Chemical', photo: 'hair-curls.jpg', minutes: 120, price: 110, deposit: 30, chemical: true, hair: 'none', rebook: 56, consult: 'always', locs: ['L1'],
      sizes: [], lengths: [], addons: [], prep: ['Base scalp', 'Section hair'] }),
  ];

  const presets = [
    { id: 'p1', name: 'Medium knotless, waist, boho curls', service: 's1', size: 'Medium', length: 'Waist', addons: ['a1'], hairSource: 'client' },
  ];

  const base = { email: '', contactBy: 'text', marketingOk: false, pronouns: '', birthday: '', referredBy: '', tags: [], notes: '', hair: null };
  const clients = [
    { id: 'c1', name: 'Jasmine Carter', photo: 'face-jasmine-lg.jpg', phone: '(555) 010-0141', status: 'regular', since: 2024, children: ['c9', 'c10'],
      email: 'jasmine@example.com', marketingOk: true, pronouns: 'she/her', tags: ['Silk press'], hair: { type: 'Coily', density: 'Medium', length: 'Shoulder', source: 'Natural' },
      safety: { history: [], allergies: '', answers: '', cautions: '' } },
    { id: 'c2', name: 'Monique Davis', photo: 'face-monique.jpg', phone: '(555) 010-0152', status: 'regular', since: 2023, hair: { type: 'Wavy', density: 'Thick', length: 'Mid-back', source: 'Natural' } },
    { id: 'c3', name: 'Alicia Brooks', photo: 'face-alicia.jpg', phone: '(555) 010-0163', status: 'new', since: 2026, referredBy: 'c2' },
    { id: 'c4', name: 'Danielle Reed', photo: 'face-danielle.jpg', phone: '(555) 010-0174', status: 'regular', since: 2025, tags: ['Installs'] },
    { id: 'c5', name: 'Nia Thompson', photo: 'face-nia.jpg', phone: '(555) 010-0185', status: 'regular', since: 2024, contactBy: 'email', email: 'nia@example.com' },
    { id: 'c6', name: 'Maya Johnson', photo: 'face-maya.jpg', phone: '(555) 010-0196', status: 'regular', since: 2022, hair: { type: 'Straight', density: 'Medium', length: 'Shoulder', source: 'Color treated' },
      safety: { history: [[d(-280), 'Color', 'Soft brown, low lift'], [d(-600), 'Relaxer', '']], patch: d(-430), patches: [[d(-430), 'Color', 'Clear']], allergies: '', answers: 'No concerns', cautions: 'Color treated hair' } },
    { id: 'c7', name: 'Tiana White', photo: 'face-tiffany.jpg', phone: '(555) 010-0107', status: 'regular', since: 2025, hair: { type: 'Coily', density: 'Thick', length: 'Shoulder', source: 'Relaxed' },
      safety: { history: [[d(-70), 'Relaxer', 'Mild, 18 minutes']], patch: d(-70), patches: [[d(-70), 'Relaxer', 'Clear']], allergies: 'Fragrance', answers: 'Scalp sensitive after relaxers', cautions: '' } },
    { id: 'c8', name: 'Jasmine Davis', photo: 'face-jdavis.jpg', phone: '(555) 010-0118', status: 'new', since: 2026 },
    { id: 'c9', name: 'Alicia Carter', photo: 'face-kid-girl.jpg', phone: '', status: 'regular', since: 2024, minor: true, age: 12, guardians: ['c1'], primary: 'c1',
      hair: { type: 'Curly', density: 'Medium', length: 'Shoulder', source: 'Natural' } },
    { id: 'c10', name: 'Daniel Carter', photo: 'face-kid-boy.jpg', phone: '', status: 'regular', since: 2024, minor: true, age: 8, guardians: ['c1'], primary: 'c1' },
    { id: 'c11', name: 'Brianna Lewis', photo: '', phone: '(555) 010-0129', status: 'regular', since: 2025, marketingOk: true },
  ].map((c) => ({ ...base, ...c }));

  // Appointment items are a snapshot of what was booked, with prices at booking.
  const appointments = [
    { id: 'a1', client: 'c6', loc: 'L1', day: T, start: 9 * 60, minutes: 165, status: 'confirmed', service: 's3',
      items: [["Women's Cut & Style", 65], ['Size: Medium • Length: Medium', 15], ['Color Refresh', 85]],
      extraServices: ['s4'], size: 'Medium', length: 'Medium', hairSource: 'own', hairPhoto: 'hair-waves.jpg',
      notes: 'Focus on keeping the color bright.', checklist: [] },
    { id: 'a2', client: 'c4', loc: 'L2', day: T, start: 13 * 60, minutes: 165, status: 'confirmed', service: 's2',
      items: [['Sew-In Install', 150], ['Length: 18 in', 15]], length: '18 in', hairSource: 'client', hairPacks: 3, hairPhoto: 'hair-curls.jpg',
      notes: '', checklist: [] },
    { id: 'a3', client: 'c9', loc: 'L1', day: T, start: 16 * 60 + 30, minutes: 135, status: 'confirmed', service: 's6',
      items: [['Kids Braids', 75], ['Beads', 10]], addons: ['a2'], hairSource: 'client', hairPacks: 1, hairPhoto: 'hair-braids.jpg',
      notes: 'Beads she picked last time.', checklist: [] },
    { id: 'a4', client: 'c2', loc: 'L1', day: d(-1), start: 10 * 60, minutes: 90, status: 'done', service: 's5',
      items: [['Silk Press', 85]], hairSource: 'own', notes: '', checklist: [], actualStart: '10:05 AM', actualEnd: '11:40 AM' },
    { id: 'a5', client: 'c5', loc: 'L1', day: d(1), start: 9 * 60, minutes: 495, status: 'confirmed', service: 's1',
      items: [['Knotless Braids', 180], ['Size: Medium • Length: Waist', 80], ['Boho curls', 30]],
      size: 'Medium', length: 'Waist', addons: ['a1'], hairSource: 'client', hairPacks: 3, notes: '', checklist: [] },
    { id: 'a6', client: 'c7', loc: 'L2', day: d(2), start: 10 * 60 + 30, minutes: 120, status: 'confirmed', service: 's7',
      items: [['Relaxer', 110]], hairSource: 'own', notes: '', checklist: [] },
    { id: 'a7', client: 'c1', loc: 'L1', day: d(3), start: 14 * 60, minutes: 75, status: 'confirmed', service: 's3',
      items: [["Women's Cut & Style", 65], ['Size: Medium • Length: Long', 25]], hairSource: 'own', notes: '', checklist: [] },
    { id: 'a8', client: 'c3', loc: 'L1', day: d(4), start: 10 * 60, minutes: 120, status: 'confirmed', service: 's5',
      items: [['Silk Press', 85]], hairSource: 'own', notes: 'New client: consult first.', checklist: [] },
    { id: 'a9', client: 'c4', loc: 'L2', day: d(-2), start: 11 * 60, minutes: 150, status: 'done', service: 's2',
      items: [['Sew-In Install', 150]], hairSource: 'client', notes: '', checklist: [] },
  ];

  // Ledger rows (§11.1). Recorded, never verified.
  const payments = [
    { id: 't1', appt: 'a1', client: 'c6', paidBy: 'c6', type: 'deposit', amount: 30, method: 'Zelle', day: d(-6), status: 'recorded' },
    { id: 't2', appt: 'a3', client: 'c9', paidBy: 'c1', type: 'deposit', amount: 25, method: 'Cash App', day: d(-4), status: 'recorded' },
    { id: 't3', appt: 'a4', client: 'c2', paidBy: 'c2', type: 'payment', amount: 65, method: 'Cash', day: d(-1), status: 'recorded' },
    { id: 't4', appt: 'a5', client: 'c5', paidBy: 'c5', type: 'deposit', amount: 50, method: 'Cash App', day: d(-3), status: 'recorded' },
    { id: 't5', appt: 'a9', client: 'c4', paidBy: 'c4', type: 'payment', amount: 150, method: 'Venmo', day: d(-2), status: 'recorded' },
    { id: 't6', appt: 'a6', client: 'c7', paidBy: 'c7', type: 'deposit', amount: 30, method: 'Apple Cash', day: d(-1), status: 'recorded' },
  ];

  // Earlier visits, for the client summaries and history (§8.2). `owe` leaves part of a visit unpaid.
  const past = [
    ['c1', -60, 's5', [['Silk Press', 85]], 'Zelle'],
    ['c1', -118, 's3', [["Women's Cut & Style", 65], ['Size: Medium • Length: Long', 25]], 'Cash App'],
    ['c1', -180, 's5', [['Silk Press', 85]], 'Cash'],
    ['c2', -45, 's5', [['Silk Press', 85]], 'Cash'],
    ['c2', -88, 's3', [["Women's Cut & Style", 65]], 'Cash'],
    ['c4', -44, 's2', [['Sew-In Install', 150], ['Length: 18 in', 15]], 'Venmo'],
    ['c5', -50, 's1', [['Knotless Braids', 180], ['Size: Medium • Length: Mid-back', 55]], 'Cash App'],
    ['c6', -84, 's3', [["Women's Cut & Style", 65]], 'Zelle'],
    ['c6', -280, 's4', [['Color Refresh', 85]], 'Zelle'],
    ['c7', -70, 's7', [['Relaxer', 110]], 'Apple Cash'],
    ['c9', -42, 's6', [['Kids Braids', 75], ['Beads', 10]], 'Cash App', 'c1'],
    ['c10', -42, 's6', [['Kids Braids', 75]], 'Cash App', 'c1', 25],
    ['c11', -75, 's5', [['Silk Press', 85]], 'Cash'],
    ['c11', -110, 's5', [['Silk Press', 85]], 'Cash'],
  ];
  past.forEach(([c, n, s, items, method, payer, owe = 0], i) => {
    const id = `p${i + 1}`;
    const total = items.reduce((t, [, p]) => t + p, 0);
    appointments.push({ id, client: c, loc: s === 's2' || s === 's1' ? 'L2' : 'L1', day: d(n), start: 10 * 60, minutes: 90, status: 'done', service: s,
      items, hairSource: 'own', notes: '', checklist: [], past: true });
    payments.push({ id: `tp${i + 1}`, appt: id, client: c, paidBy: payer || c, type: 'payment', amount: total - owe, method, day: d(n), status: 'recorded' });
  });

  // Her payment methods (§26), in the order clients see them. Handles are samples, not Tiff's.
  const payMethods = [
    { id: 'm1', kind: 'cash_app', label: 'Cash App', handle: '$SampleStudio', instructions: '', on: true, deposits: true, visit: true },
    { id: 'm2', kind: 'zelle', label: 'Zelle', handle: '(555) 010-0100', instructions: '', on: true, deposits: true, visit: true },
    { id: 'm3', kind: 'apple_cash', label: 'Apple Cash', handle: '(555) 010-0100', instructions: '', on: true, deposits: true, visit: true },
    { id: 'm4', kind: 'venmo', label: 'Venmo', handle: 'Sample-Studio', instructions: '', on: true, deposits: true, visit: true },
    { id: 'm5', kind: 'cash', label: 'Cash', handle: '', instructions: 'Exact change, please.', on: true, deposits: false, visit: true },
    { id: 'm6', kind: 'paypal', label: 'PayPal', handle: 'SampleStudio', instructions: '', on: false, deposits: true, visit: true },
  ];

  // Blocks: one recurring lunch, one personal block. Holds: one per request with an exact time.
  const blocks = [
    { id: 'b1', label: 'Lunch break', start: 12 * 60, minutes: 60, every: true, days: [2, 3, 4, 5, 6], loc: 'L1' },
    { id: 'b2', label: 'Personal', day: d(3), start: 9 * 60, minutes: 120 },
  ];
  const holds = [
    { id: 'h1', request: 'r1', client: 'c8', service: 's1', loc: 'L2', day: d(5), start: 10 * 60, minutes: 360, expiresDay: d(1), expiresAt: 10 * 60 },
    { id: 'h2', request: 'r3', client: 'c7', service: 's4', loc: 'L2', day: d(4), start: 14 * 60, minutes: 90, expiresDay: d(1), expiresAt: 8 * 60 + 15 },
  ];

  // Booking requests waiting for her (§6, §5.3). A family request covers each person.
  const requests = [
    { id: 'r1', status: 'requested', from: 'c8', kind: 'new', sent: [d(0), 10 * 60], loc: 'L2', cameFrom: 'Business card', hold: 'h1',
      people: [{ client: 'c8', service: 's1', size: 'Large', len: 'Mid-back', addons: [], hair: 'client', packs: 4 }],
      times: [[d(5), 10 * 60]],
      photos: { current: ['hair-waves.jpg'], bring: ['hair-packs.jpg'], inspo: ['hair-braids.jpg'] }, hairLink: '',
      form: 'f5', note: '' },
    { id: 'r2', status: 'requested', from: 'c1', kind: 'returning', sent: [d(0), 7 * 60 + 40], loc: 'L1', cameFrom: 'Her page', hold: '',
      people: [{ client: 'c9', service: 's6', size: '', len: '', addons: ['a2'], hair: 'client', packs: 1 }, { client: 'c10', service: 's6', size: '', len: '', addons: [], hair: 'own', packs: 0 }],
      times: [[d(f1), 13 * 60], [d(f2), 13 * 60], [d(f3), 13 * 60]],
      photos: { current: ['face-kid-girl.jpg', 'face-kid-boy.jpg'], bring: [], inspo: [] }, hairLink: '', form: '', note: '' },
    { id: 'r3', status: 'requested', from: 'c7', kind: 'returning', sent: [d(0), 8 * 60 + 15], loc: 'L2', cameFrom: 'Station sign', hold: 'h2',
      people: [{ client: 'c7', service: 's4', size: '', len: '', addons: [], hair: 'own', packs: 0 }],
      times: [[d(4), 14 * 60]],
      photos: { current: ['hair-curls.jpg'], bring: [], inspo: ['hair-waves.jpg'] }, hairLink: '', form: 'f3', note: '' },
  ];

  // Dated form answers, never overwritten (§4 FormResponse). Questions come from the built-in forms.
  const forms = [
    { id: 'f1', client: 'c6', template: 'chemical', day: d(-280), by: 'c6', answers: ['Color, about a year ago', 'No', 'None', 'Yes'], followUp: 'Patch test clear. Low lift only.' },
    { id: 'f2', client: 'c9', template: 'minor', day: d(-42), by: 'c1', answers: ['Jasmine Carter', 'Yes', 'None', 'Yes'], followUp: '' },
    { id: 'f3', client: 'c7', template: 'chemical', day: d(-70), by: 'c7', answers: ['Relaxer, 10 weeks ago', 'Yes', 'Fragrance', 'Yes'], followUp: 'Scalp sensitive; base well.' },
    { id: 'f4', client: 'c1', template: 'new', day: d(-180), by: 'c1', answers: ['Healthy length, less heat', 'No', 'None', 'Wash-and-go, silk press monthly'], followUp: '' },
    { id: 'f5', client: 'c8', template: 'new', day: d(0), by: 'c8', answers: ['Protective style for vacation', 'Dry scalp', 'None', 'Braids most of the year'], followUp: '' },
  ];

  // To send (§9.3): what's due, grouped by kind. `to` is who gets it (a child's primary guardian).
  const outbox = [
    { id: 'o1', kind: 'confirm', about: 'c3', to: 'c3', appt: 'a8', status: 'waiting' },
    { id: 'o2', kind: 'remind48', about: 'c5', to: 'c5', appt: 'a5', status: 'waiting' },
    { id: 'o3', kind: 'remind48', about: 'c7', to: 'c7', appt: 'a6', status: 'waiting' },
    { id: 'o4', kind: 'aftercare', about: 'c2', to: 'c2', appt: 'a4', status: 'waiting' },
    { id: 'o5', kind: 'rebook', about: 'c11', to: 'c11', appt: '', status: 'waiting' },
  ];

  // Her message wording (§9.2). Samples until she writes her own.
  const templates = {
    confirm: "Hi {first_name}, you're booked: {for_name}, {date} at {time} (about {length}) at {location}. Prep: {prep}. Hair: {hair_needed}. Deposit: {deposit}. {payment_methods}",
    photos: 'Hi {first_name}, please send photos of your hair (front, back, sides, edges) before {date}.',
    remind48: 'Hi {first_name}, see you {date} at {time} at {location} for {for_name}. Prep: {prep}. Hair: {hair_needed}.',
    late: "Hi {first_name}, I'm running about 15 minutes behind for {for_name}'s {time} appointment. Sorry for the wait.",
    moved: 'Hi {first_name}, {for_name} is now booked {date} at {time} at {location}.',
    cancelled: "Hi {first_name}, {for_name}'s appointment on {date} at {time} is cancelled.",
    aftercare: 'Hi {first_name}, thanks for coming in. Aftercare: {aftercare}',
    rebook: "Hi {first_name}, it's been a while. Want me to save you a time?",
    opening: 'Hi {first_name}, a time opened up on {date} at {time}. Want it?',
    deposit: 'Hi {first_name}, I got your {deposit} deposit for {date}. Thank you.',
    depositAsk: 'Hi {first_name}, to hold {date} at {time}, please send the {deposit} deposit: {payment_methods}',
  };

  // Changes on this phone that the server hasn't taken yet (§2.4).
  const drafts = [
    { id: 'n1', kind: 'note', what: "Note on Maya Johnson's appointment", at: 9 * 60 + 12, reason: 'Waiting for a signal' },
    { id: 'n2', kind: 'payment', what: 'Payment: $40 Cash App, Nia Thompson', at: 8 * 60 + 50, reason: 'HairLove needed an update first' },
    { id: 'n3', kind: 'conflict', what: "Notes on Danielle Reed's appointment", at: 8 * 60 + 30, appt: 'a2',
      mine: 'Bringing 3 packs of 18 in.', theirs: 'Bringing 3 packs of 18 in. Wants a side part.' },
  ];

  // Actual times for each service and option combination (§5.2), newest first, in minutes.
  const actuals = [
    { service: 's1', size: 'Medium', len: 'Waist', times: [425, 390, 410, 370, 395] },
    { service: 's2', size: '', len: '18 in', times: [170, 160, 175, 165, 180] },
    { service: 's5', size: '', len: 'Long', times: [105, 110, 100, 115, 108] },
    { service: 's3', size: 'Medium', len: 'Medium', times: [75, 70, 80] },
  ];

  const settings = {
    lockAfter: '30 min',
    providesHair: false, // Tiff only takes hair the client brings (decision 66)
    passkeys: [
      { id: 'k1', name: "Tiff's iPhone", made: d(-40), used: d(0) },
      { id: 'k2', name: "Tiff's iPad", made: d(-12), used: d(-3) },
    ],
    sheetMade: d(-40), sheetCode: 'K7PQ-3MXA-W9RT-HC2V-8BNE',
  };

  // Print studio (§15): her designs, each with its own short-link code.
  const prints = {
    card: { template: 'card', style: 'photo', bg: '#4b1a72', ink: '#ffffff', photo: 'hair-braids.jpg', title: 'Hair by Tiff', line: 'Braids · Installs · Silk Press', handle: '@hairbytiff', phone: true, code: 'K7P2', source: 'Business card', back: true },
    sign: { template: 'sign', style: 'solid', bg: '#4b1a72', ink: '#ffffff', photo: 'hair-curls.jpg', title: 'Scan to book with Tiff', line: 'Braids · Installs · Silk Press', handle: '@hairbytiff', phone: false, code: 'M4Q8', source: 'Station sign', size: '5x7' },
    tent: { template: 'tent', style: 'minimal', bg: '#fbf6f2', ink: '#4b1a72', photo: 'hair-waves.jpg', title: 'Book your next visit', line: 'Braids · Installs · Silk Press', handle: '@hairbytiff', phone: false, code: 'T3W6', source: 'Table tent' },
    sheet: { template: 'sheet', style: 'photo', bg: '#4b1a72', ink: '#ffffff', photo: 'hair-braids.jpg', title: 'Hair by Tiff', line: 'Braids · Installs · Silk Press', handle: '@hairbytiff', phone: true, code: 'H9C5', source: 'Print-at-home cards', back: false },
  };

  // The owner's view (S34, S35): account-level counts only, never a stylist's clients or money (§14.3).
  const kinds = [['Verify an email', 6, 0], ['Recovery code', 2, 1], ['Security alert', 4, 0], ['Client email check', 7, 2], ['Client’s lost link', 4, 0]];
  const sentBefore = [18, 22, 9, 14, 31, 27, 12, 16, 20, 35, 41, 19, 11, 24, 28, 33, 17, 13, 21, 26, 38, 44, 15, 10, 19, 29, 34, 18, 12];
  const owner = {
    email: { cap: 80, warn: 60, clientCap: 40, kinds, days: [...sentBefore, kinds.reduce((t, k) => t + k[1], 0)] },
    stylists: [
      { id: 'st1', me: true, name: 'Tiff', business: 'Hair by Tiff', phone: '(555) 010-0100', slug: 'tiff', status: 'active', photos: 214, requests: 31, emails: 5, version: '0.1', synced: 'Today, 9:12 AM', failed: 0, codes: [] },
      { id: 'st2', name: 'Jordan Sample', business: 'Sample Studio One', phone: '(555) 010-0151', slug: 'jordansample', status: 'active', photos: 86, requests: 12, emails: 11, version: '0.1', synced: 'Today, 8:40 AM', failed: 2, codes: ['PHOTO_TOO_BIG', 'OFFLINE'] },
      { id: 'st3', name: 'Casey Sample', business: 'Sample Studio Two', phone: '(555) 010-0152', slug: 'caseysample', status: 'paused', photos: 40, requests: 0, emails: 0, version: '0.0', synced: `${d(-12)}`, failed: 0, codes: [] },
    ],
  };

  return { fullPacks: true, owner, today: T, stylist, locations, services, presets, clients, appointments, payments, payMethods, blocks, holds,
    requests, forms, outbox, templates, drafts, actuals, settings, prints, tips: {}, online: true };
}
