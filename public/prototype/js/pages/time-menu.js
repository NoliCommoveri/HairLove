// S46 Time vs. menu: for each service and option combination, the menu time next to her actual times
// ("Last 5 took 6h 10m – 7h 05m; the menu says 6h"), with Update menu time. The menu never changes
// on its own. Opens from Menu and from the Service editor (decision 46). Plan: §18.3 S46, §5.2.
import { header, nav, icon, esc, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { length } from '../fmt.js';
import { service, cell } from '../model.js';

const menuMinutes = (s, x) => s.minutes + cell(s, x.size, x.len)[0];
// The time offered: the middle of her actual times, rounded to 5 minutes.
function suggested(times) {
  const t = [...times].sort((a, b) => a - b);
  const mid = t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2;
  return Math.round(mid / 5) * 5;
}

function card(x, i) {
  const s = service(x.service);
  const menu = menuMinutes(s, x);
  const lo = Math.min(...x.times), hi = Math.max(...x.times), sug = suggested(x.times);
  const opts = [x.size && `Size: ${x.size}`, x.len && `Length: ${x.len}`].filter(Boolean).join(' • ');
  const off = Math.abs(sug - menu) >= 10;
  return `<section class="panel" data-fb="time-menu.${i}"><h2 class="ph">${icon('scissors')}<span class="grow">${esc(s.name)}</span></h2>
    <div class="pb">${opts ? `<p class="muted">${esc(opts)}</p>` : ''}
      <p><b>Last ${x.times.length} took ${length(lo)} – ${length(hi)}; the menu says ${length(menu)}.</b></p>
      <div class="time-bars" aria-hidden="true">${x.times.map((t) => `<span style="width:${Math.min(100, (t / Math.max(hi, menu)) * 100)}%">${length(t)}</span>`).join('')}<i style="left:${(menu / Math.max(hi, menu)) * 100}%"></i></div>
      ${off ? `<button class="btn p" data-upd="${i}" data-fb="time-menu.${i}.update">${icon('refresh')}Update menu time to ${length(sug)}</button>` : `<p class="ok-t">${icon('checkCircle')}Menu time fits</p>`}
    </div></section>`;
}

function render(p) {
  const D = state.data;
  const list = D.actuals.map((x, i) => [x, i]).filter(([x]) => !p.service || x.service === p.service);
  const back = p.from === 'service' ? ['Service', 'service', { id: p.service, from: 'menu' }] : ['Menu', 'menu', { from: 'more' }];
  return `${header({ back: back[0], backTo: back[1], backParams: back[2] })}<main class="page">
    <div class="card title-card" data-fb="time-menu.title">${icon('hourglass', 'big')}<h1>Time vs. menu</h1>${SAMPLE}</div>
    ${list.map(([x, i]) => card(x, i)).join('') || '<section class="card empty-card" data-fb="time-menu.empty"><p>No finished visits with Start and Done times yet</p></section>'}
  </main>${nav('more')}`;
}

function mount(root) {
  root.querySelectorAll('[data-upd]').forEach((b) => b.addEventListener('click', () => {
    const x = state.data.actuals[+b.dataset.upd];
    const s = service(x.service);
    const key = `${x.size}|${x.len}`;
    const before = { minutes: s.minutes, cell: s.grid[key] ? [...s.grid[key]] : null };
    const target = suggested(x.times);
    if (s.grid[key]) s.grid[key][0] = target - s.minutes;
    else s.minutes = target;
    redraw();
    toast(`Menu time updated: ${length(target)}`, { undo: () => { s.minutes = before.minutes; if (before.cell) s.grid[key] = before.cell; redraw(); } });
  }));
}

export const timeMenu = { title: 'Time vs. menu', render, mount };
