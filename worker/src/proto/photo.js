// The Phone check's photo test: whether the picture that arrived still says where it was taken. Nothing is
// kept. Plan: §17.4, §2.6.
import { json } from '../lib/util.js';

// Looks for the GPS entry (0x8825) in a JPEG's Exif header.
export function readsGps(b) {
  const u16 = (o, le) => (le ? b[o] | (b[o + 1] << 8) : (b[o] << 8) | b[o + 1]);
  const u32 = (o, le) => (le ? u16(o, le) + u16(o + 2, le) * 65536 : u16(o, le) * 65536 + u16(o + 2, le));
  for (let i = 2; i + 4 < b.length && b[i] === 0xff && b[i + 1] !== 0xda; i += 2 + u16(i + 2)) {
    if (b[i + 1] !== 0xe1 || String.fromCharCode(...b.slice(i + 4, i + 8)) !== 'Exif') continue;
    const t = i + 10, le = b[t] === 0x49, dir = t + u32(t + 4, le), n = u16(dir, le);
    for (let k = 0; k < n && dir + 2 + k * 12 + 12 <= b.length; k++) if (u16(dir + 2 + k * 12, le) === 0x8825) return true;
  }
  return false;
}

export async function photoReport(request) {
  const b = new Uint8Array(await request.arrayBuffer());
  if (b.length > 1500000 || b[0] !== 0xff || b[1] !== 0xd8) return json({ error: 'photo' }, 400);
  return json({ ok: true, bytes: b.length, gps: readsGps(b) });
}
