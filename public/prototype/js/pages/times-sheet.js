// S09 Edit times (sheet): enter or fix when the visit really started and ended, for visits recorded afterwards.
// Nothing is filled in from the planned times, so Time vs. menu never learns a guess. Plan: §5.2, §18.3 S09, decision 77.
import { sheet, toast, esc, icon } from '../ui.js';
import { redraw } from '../main.js';
import { time } from '../fmt.js';

// "1:05 PM" ↔ "13:05", which is what the phone's time picker uses.
const toPicker = (t) => {
  const m = /^(\d+):(\d\d) (AM|PM)$/.exec(t || '');
  return m ? `${String((m[1] % 12) + (m[3] === 'PM' ? 12 : 0)).padStart(2, '0')}:${m[2]}` : '';
};
const minutesOf = (v) => (v ? Number(v.slice(0, 2)) * 60 + Number(v.slice(3, 5)) : null);

export function timesSheet(a) {
  const { el, close } = sheet('Edit times', `<div class="grid2">
      <label class="field"><span>Actual Start</span><input type="time" id="at-start" value="${esc(toPicker(a.actualStart))}" data-fb="times.start"></label>
      <label class="field"><span>Actual End</span><input type="time" id="at-end" value="${esc(toPicker(a.actualEnd))}" data-fb="times.end"></label>
    </div>
    <p class="bad-t" role="alert" id="at-err" hidden></p>
    <button class="btn p block" data-act="save-times" data-fb="times.save">${icon('check')}Save</button>`, { fb: 'times' });
  const start = el.querySelector('#at-start'), end = el.querySelector('#at-end'), err = el.querySelector('#at-err');
  const stop = (words, field) => { err.textContent = words; err.hidden = false; field.focus(); };
  el.querySelector('[data-act=save-times]').addEventListener('click', () => {
    // A half-typed time reads as empty, which would erase the one already saved.
    for (const f of [start, end]) if (f.validity.badInput) return stop('Finish the time.', f);
    const s = minutesOf(start.value), e = minutesOf(end.value);
    if (e !== null && s === null) return stop('Add a start time.', start);
    if (e !== null && e <= s) return stop('The end must be after the start.', end);
    const before = { actualStart: a.actualStart, actualEnd: a.actualEnd, status: a.status };
    a.actualStart = s === null ? undefined : time(s);
    a.actualEnd = e === null ? undefined : time(e);
    a.status = e !== null || a.checkedOut ? 'done' : s !== null ? 'in-progress' : 'confirmed';
    close();
    redraw();
    toast('Times saved', { undo: () => { Object.assign(a, before); redraw(); } });
  });
}
