// The prototype's state: who you are, where you are, and the sample data as changed by your taps.
// Saved in this browser under "proto:" keys so a reload keeps your place; Reset sample data restores it.
// Plan: §17.2 (proto: storage keys), §17.3 (the "You are…" switcher).
import { makeData } from './data.js';

const KEY = 'proto:state:v1';
export const VERSION = '0.1';

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.data && s.data.today) return s;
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
// A browser saved before payment methods were added gets the sample list.
state.data.payMethods ||= makeData().payMethods;

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}
export function resetData() {
  state.data = makeData();
  state.params = {};
  save();
}

// Keep the place across a republish of the review copy.
try { window.claude?.hot?.snapshot?.(() => state); } catch { /* not in the review viewer */ }
