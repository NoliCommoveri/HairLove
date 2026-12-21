// A photo chosen on this device, made small enough to keep in the sample data. Plan: §17.2, §6.2.
import { toast } from './ui.js';

export function pickPhoto(input, max, done) {
  const f = input.files?.[0];
  if (!f) return;
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => {
    const k = Math.min(max / img.width, max / img.height, 1), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    done(c.toDataURL('image/jpeg', 0.72));
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('That file isn’t a photo this phone can open.'); };
  img.src = url;
}
