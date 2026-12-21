// Sample data for the prototype, built around today's date so the screens always look current.
// Every menu item, time, price, deposit, hours and policy here is a sample, not Tiff's (CLAUDE.md §9).
// Plan: §4 (data shapes), §17.3 (sample data), §11.1 (ledger), §26 (payment methods).
import { addDays, todayKey } from './fmt.js';

export function makeData(T = todayKey()) {
  const d = (n) => addDays(T, n);

  const stylist = { name: 'Tiff', business: 'Hair by Tiff', phone: '(555) 010-0100' };

  const locations = [
    { id: 'L1', name: 'Salon', kind: 'public', color: 1, setup: 15, cleanup: 15, open: [9 * 60, 19 * 60], days: [2, 3, 4, 5, 6] },
    { id: 'L2', name: 'Home Studio', kind: 'home', color: 2, setup: 10, cleanup: 20, open: [10 * 60, 18 * 60], days: [0, 1, 2, 3, 4, 5, 6] },
  ];

  const services = [
    { id: 's1', name: 'Knotless Braids', minutes: 300, price: 180, deposit: 50, chemical: false, hair: 'required',
      sizes: [['Large', 0, 0, 0], ['Medium', 60, 30, 1], ['Small', 120, 60, 2]],
      lengths: [['Shoulder', 0, 0, 0], ['Mid-back', 45, 25, 1], ['Waist', 90, 50, 2]],
      addons: [['a1', 'Boho curls', 45, 30], ['a2', 'Beads', 15, 10]], prep: ['Detangle', 'Blow out', 'Section hair'] },
    { id: 's2', name: 'Sew-In Install', minutes: 150, price: 150, deposit: 50, chemical: false, hair: 'required',
      sizes: [], lengths: [['14 in', 0, 0, 0], ['18 in', 15, 15, 1], ['22 in', 30, 30, 1]],
      addons: [['a3', 'Leave-out press', 20, 15]], prep: ['Shampoo', 'Braid down', 'Section hair'] },
    { id: 's3', name: "Women's Cut & Style", minutes: 60, price: 65, deposit: 0, chemical: false, hair: 'none',
      sizes: [['Small', 0, 0, 0], ['Medium', 15, 15, 0], ['Large', 30, 30, 0]], lengths: [['Short', 0, 0, 0], ['Medium', 0, 0, 0], ['Long', 15, 10, 0]],
      addons: [['a4', 'Deep conditioning', 15, 20]], prep: ['Shampoo', 'Detangle', 'Section hair'] },
    { id: 's4', name: 'Color Refresh', minutes: 90, price: 85, deposit: 30, chemical: true, hair: 'none',
      sizes: [], lengths: [], addons: [], prep: ['Check patch test', 'Section hair'] },
    { id: 's5', name: 'Silk Press', minutes: 90, price: 85, deposit: 0, chemical: false, hair: 'none',
      sizes: [], lengths: [['Short', 0, 0, 0], ['Long', 20, 15, 0]], addons: [['a4', 'Deep conditioning', 15, 20]], prep: ['Shampoo', 'Detangle'] },
    { id: 's6', name: 'Kids Braids', minutes: 120, price: 75, deposit: 25, chemical: false, hair: 'optional',
      sizes: [], lengths: [], addons: [['a2', 'Beads', 15, 10]], prep: ['Detangle', 'Section hair'] },
    { id: 's7', name: 'Relaxer', minutes: 120, price: 110, deposit: 30, chemical: true, hair: 'none',
      sizes: [], lengths: [], addons: [], prep: ['Base scalp', 'Section hair'] },
  ];

  const presets = [
    { id: 'p1', name: 'Medium knotless, waist, boho curls, I provide hair', service: 's1', size: 'Medium', length: 'Waist', addons: ['a1'], hairSource: 'stylist' },
  ];

  const clients = [
    { id: 'c1', name: 'Jasmine Carter', photo: 'face-jasmine-lg.jpg', phone: '(555) 010-0141', status: 'regular', since: 2024, children: ['c9', 'c10'] },
    { id: 'c2', name: 'Monique Davis', photo: 'face-monique.jpg', phone: '(555) 010-0152', status: 'regular', since: 2023 },
    { id: 'c3', name: 'Alicia Brooks', photo: 'face-alicia.jpg', phone: '(555) 010-0163', status: 'new', since: 2026 },
    { id: 'c4', name: 'Danielle Reed', photo: 'face-danielle.jpg', phone: '(555) 010-0174', status: 'regular', since: 2025 },
    { id: 'c5', name: 'Nia Thompson', photo: 'face-nia.jpg', phone: '(555) 010-0185', status: 'regular', since: 2024 },
    { id: 'c6', name: 'Maya Johnson', photo: 'face-maya.jpg', phone: '(555) 010-0196', status: 'regular', since: 2022,
      safety: { history: [[d(-280), 'Color'], [d(-600), 'Relaxer']], patch: d(-430), allergies: '', answers: 'No concerns', cautions: 'Color treated hair' } },
    { id: 'c7', name: 'Tiana White', photo: 'face-tiffany.jpg', phone: '(555) 010-0107', status: 'regular', since: 2025,
      safety: { history: [[d(-70), 'Relaxer']], patch: d(-70), allergies: 'Fragrance', answers: 'Scalp sensitive after relaxers', cautions: '' } },
    { id: 'c8', name: 'Jasmine Davis', photo: 'face-jdavis.jpg', phone: '(555) 010-0118', status: 'new', since: 2026 },
    { id: 'c9', name: 'Alicia Carter', photo: 'face-kid-girl.jpg', phone: '', status: 'regular', since: 2024, minor: true, age: 12, guardians: ['c1'] },
    { id: 'c10', name: 'Daniel Carter', photo: 'face-kid-boy.jpg', phone: '', status: 'regular', since: 2024, minor: true, age: 8, guardians: ['c1'] },
  ];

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
      items: [['Kids Braids', 75], ['Beads', 10], ['Hair (1 pack)', 12]], addons: ['a2'], hairSource: 'stylist', hairPacks: 1, hairPhoto: 'hair-braids.jpg',
      notes: 'Beads she picked last time.', checklist: [] },
    { id: 'a4', client: 'c2', loc: 'L1', day: d(-1), start: 10 * 60, minutes: 90, status: 'done', service: 's5',
      items: [['Silk Press', 85]], hairSource: 'own', notes: '', checklist: [], actualStart: '10:05 AM', actualEnd: '11:40 AM' },
    { id: 'a5', client: 'c5', loc: 'L1', day: d(1), start: 9 * 60, minutes: 495, status: 'confirmed', service: 's1',
      items: [['Knotless Braids', 180], ['Size: Medium • Length: Waist', 80], ['Boho curls', 30], ['Hair (3 packs)', 36]],
      size: 'Medium', length: 'Waist', addons: ['a1'], hairSource: 'stylist', hairPacks: 3, notes: '', checklist: [] },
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

  // Her payment methods (§26), in the order clients see them. Handles are samples, not Tiff's.
  const payMethods = [
    { id: 'm1', kind: 'cash_app', label: 'Cash App', handle: '$SampleStudio', on: true, deposits: true, visit: true },
    { id: 'm2', kind: 'zelle', label: 'Zelle', handle: '(555) 010-0100', on: true, deposits: true, visit: true },
    { id: 'm3', kind: 'apple_cash', label: 'Apple Cash', handle: '(555) 010-0100', on: true, deposits: true, visit: true },
    { id: 'm4', kind: 'venmo', label: 'Venmo', handle: 'Sample-Studio', on: true, deposits: true, visit: true },
    { id: 'm5', kind: 'cash', label: 'Cash', handle: '', on: true, deposits: false, visit: true },
    { id: 'm6', kind: 'paypal', label: 'PayPal', handle: 'SampleStudio', on: false, deposits: true, visit: true },
  ];

  // Blocks: one recurring lunch, one personal block. Holds: one request waiting.
  const blocks = [
    { id: 'b1', label: 'Lunch break', start: 12 * 60, minutes: 60, every: true },
    { id: 'b2', label: 'Personal', day: d(3), start: 9 * 60, minutes: 120 },
  ];
  const holds = [
    { id: 'h1', client: 'c8', service: 's1', loc: 'L2', day: d(2), start: 13 * 60 + 30, minutes: 330, expiresDay: d(1), expiresAt: 10 * 60 },
  ];

  const counts = { requests: 2, toSend: 1, notSent: 0 };

  return { today: T, stylist, locations, services, presets, clients, appointments, payments, payMethods, blocks, holds, counts, tips: {} };
}
