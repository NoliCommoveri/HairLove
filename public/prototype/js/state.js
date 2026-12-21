// The prototype's state: who you are, where you are, and the sample data as changed by your taps.
// Saved in this browser under "proto:" keys so a reload keeps your place; Reset sample data restores it.
// Plan: §17.2 (proto: storage keys), §17.3 (the "You are…" switcher).
import { makeData } from './data.js';
export { VERSION } from './version.js';

const KEY = 'proto:state:v2';

// Data saved while the grid held extra packs (1 to start, plus the cell) becomes the full number (decision 68).
function fullPacks(D) {
  if (D.fullPacks) return;
  for (const s of D.services) {
    for (const g of Object.values(s.grid || {})) g[2] = s.hair === 'none' ? '' : 1 + (+g[2] || 0);
    s.packs = s.hair === 'none' || Object.keys(s.grid || {}).length ? '' : 1;
  }
  D.fullPacks = true;
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.data && s.data.today) { s.data.stylist.page ||= makeData().stylist.page; s.data.owner ||= makeData().owner; fullPacks(s.data); return s; }
  } catch { /* storage may be unavailable */ }
  return null;
}

const saved = load();
// Sample data is rebuilt when the day changes, so "today" stays today.
const fresh = !saved || saved.data.today !== makeData().today;
export const state = fresh
  ? { hat: saved?.hat || 'stylist', signedIn: false, data: makeData(), params: {} }
  : saved;
state.params ||= {};

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}
export function resetData() {
  state.data = makeData();
  state.params = {};
  state.book = null;
  save();
}

// Keep the place across a republish of the review copy.
try { window.claude?.hot?.snapshot?.(() => state); } catch { /* not in the review viewer */ }
