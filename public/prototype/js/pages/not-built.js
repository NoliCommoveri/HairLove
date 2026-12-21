// Placeholder for a screen built in a later part of the prototype (decision 25).
import { header, nav, icon, esc } from '../ui.js';
import { state } from '../state.js';

const TABS = { requests: 'Requests', clients: 'Clients' };
const tab = (r) => ({
  title: TABS[r],
  render: () => `${header()}<main class="page"><h1>${TABS[r]}</h1>
    <section class="card empty-card" data-fb="${r}.not-built">${icon('hourglass')}<p>Not built yet</p></section></main>${nav(r, { requests: state.data.counts.requests })}`,
});

export const requests = tab('requests');
export const clients = tab('clients');

const BACK = { today: 'Today', more: 'More', calendar: 'Calendar' };
export const notBuilt = {
  title: 'Not built yet',
  render: (p) => {
    const back = BACK[p.back] ? p.back : 'today';
    return `${header({ back: BACK[back], backTo: back })}<main class="page"><h1>${esc(p.name || 'Not built yet')}</h1>
      <section class="card empty-card" data-fb="not-built">${icon('hourglass')}<p>Not built yet</p></section></main>${nav(back === 'more' ? 'more' : 'today', { requests: state.data.counts.requests })}`;
  },
};
