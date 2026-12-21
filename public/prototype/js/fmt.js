// Formatting for dates, times, lengths and money, all in the phone's local time. Plan: §4 (conventions).

export function dayKey(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function fromKey(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(k, n) {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
export function todayKey() { return dayKey(new Date()); }
export function nowMinutes() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOW_L = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const dow = (k) => DOW[fromKey(k).getDay()];
export const monDay = (k) => { const d = fromKey(k); return `${MON[d.getMonth()]} ${d.getDate()}`; };
export const shortDate = (k) => `${dow(k)}, ${monDay(k)}`;
export const longDate = (k) => { const d = fromKey(k); return `${DOW_L[d.getDay()]}, ${MON_L[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };
export const monDayYear = (k) => { const d = fromKey(k); return `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };

export function time(min) {
  const h = Math.floor(min / 60) % 24, m = min % 60;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
export function hourLabel(h) { return `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`; }
export const range = (start, minutes) => `${time(start)} – ${time(start + minutes)}`;

export function length(min) {
  const h = Math.floor(min / 60), m = min % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}
export function money(n) {
  const v = Math.round(n * 100) / 100;
  const s = Math.abs(v).toFixed(Number.isInteger(v) ? 0 : 2);
  return `${v < 0 ? '−' : ''}$${s}`;
}
export function clockOf(d) { return time(d.getHours() * 60 + d.getMinutes()); }
