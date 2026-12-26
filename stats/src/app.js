// The script of the statistics page, served as text.
export default String.raw`'use strict';
const $ = id => document.getElementById(id);
const el = (tag, props, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props || {})) k === 'style' ? e.style.cssText = v : k in e ? e[k] = v : e.setAttribute(k, v); e.append(...kids); return e; };
const svg = (tag, props) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); return e; };
const num = n => n < 10000 ? n.toLocaleString('en') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const back = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const NAME = {
  age: { '1-2': '1–2 years', '3-4': '3–4 years', '5-6': '5–6 years', '7-8': '7–8 years', skipped: 'Not told' },
  lang: { fr: 'French', en: 'English', es: 'Spanish', pt: 'Portuguese', zh: 'Chinese', tr: 'Turkish' },
  sys: { iphone: 'iPhone or iPad', android: 'Android', computer: 'Computer' },
};
const OPEN = { art: 'Coloring', adv: 'Adventure', day: 'Daily fun', rew: 'Treasures', world: 'My world' };
let lands; try { lands = new Intl.DisplayNames(['en'], { type: 'region' }); } catch {}
const land = c => c === 'XX' ? 'Unknown' : (lands && lands.of(c)) || c;
let from = back(29), to = back(0), preset = 30, by = 'days', data;

const tip = $('tip');
function hint(node, lines) {
  const show = e => {
    tip.replaceChildren(...lines.map(([v, l, c]) => el('div', {}, ...(c ? [el('span', { style: 'display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:7px;vertical-align:middle;background:' + c })] : []), el('b', { textContent: v }), ' ' + l)));
    tip.style.display = 'block';
    const r = node.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top;
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, x + 12)) + 'px';
    tip.style.top = Math.max(8, y - tip.offsetHeight - 12) + 'px';
  };
  node.addEventListener('pointermove', show); node.addEventListener('pointerdown', show); node.addEventListener('focus', show);
  for (const e of ['pointerleave', 'blur']) node.addEventListener(e, () => tip.style.display = 'none');
}

function filters() {
  const f = $('filters');
  f.replaceChildren(...[[1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days']].map(([n, t]) => el('button', { type: 'button', textContent: t, ariaPressed: String(preset === n), onclick: () => { preset = n; from = back(n - 1); to = back(0); load(); } })),
    el('label', {}, 'From ', el('input', { type: 'date', value: from, max: to, onchange: e => { if (e.target.value) { from = e.target.value; preset = 0; load(); } } })),
    el('label', {}, 'to ', el('input', { type: 'date', value: to, min: from, onchange: e => { if (e.target.value) { to = e.target.value; preset = 0; load(); } } })),
    el('a', { className: 'btn', href: '/moussa-kids-statistics.csv?from=' + from + '&to=' + to, textContent: 'Download file' }));
}

const card = (title, note, ...kids) => el('section', { className: 'card' }, el('h2', { textContent: title }), el('p', { className: 'soft', textContent: note }), ...kids);
const none = () => el('p', { className: 'soft', style: 'margin-top:12px', textContent: 'Nothing counted in these days yet.' });
const table = (heads, rows) => el('div', { className: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, ...heads.map(h => el('th', { textContent: h, scope: 'col' })))), el('tbody', {}, ...rows.map(r => el('tr', {}, ...r.map(c => el('td', { textContent: c })))))));

function bars(entries, unit, long) {
  if (!entries.length) return none();
  const top = Math.max(...entries.map(e => e[1])), all = entries.reduce((a, e) => a + e[1], 0);
  return el('div', { className: 'bars' + (long ? ' long' : '') }, ...entries.flatMap(([name, n, more]) => {
    const row = el('div', { tabIndex: 0 }, el('s', { style: 'width:calc((100% - 62px) * ' + n / top + ')' }), el('span', { textContent: num(n) }));
    hint(row, [[num(n), unit], more ? [more, ''] : [Math.round(100 * n / all) + '%', 'of the total']]);
    return [el('span', { textContent: name }), row];
  }));
}
const ranked = o => Object.entries(o).sort((a, b) => b[1] - a[1]);

function periods() {
  const out = [], names = { days: { day: 'numeric', month: 'short' }, weeks: { day: 'numeric', month: 'short' }, months: { month: 'short', year: 'numeric' } }[by];
  const d = new Date(from + 'T00:00Z'), end = new Date(to + 'T00:00Z');
  if (by === 'weeks') d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  if (by === 'months') d.setUTCDate(1);
  while (d <= end) {
    const k = d.toISOString().slice(0, by === 'months' ? 7 : 10);
    out.push([k, (by === 'weeks' ? 'Week of ' : '') + d.toLocaleDateString('en', { ...names, timeZone: 'UTC' }), d.toLocaleDateString('en', { ...names, timeZone: 'UTC' })]);
    if (by === 'months') d.setUTCMonth(d.getUTCMonth() + 1); else d.setUTCDate(d.getUTCDate() + (by === 'weeks' ? 7 : 1));
  }
  return out;
}

function players() {
  const P = periods().map(([k, long, short]) => { const v = data[by][k] || { players: 0, new: 0, visits: 0 }; const all = Math.max(v.players, v.new); return { long, short, fresh: v.new, old: all - v.new, all, visits: v.visits }; });
  const box = card('Players', 'How many phones and browsers played, first-time and returning');
  box.className += ' wide';
  box.append(el('div', { className: 'seg', role: 'group', ariaLabel: 'Count by' }, ...[['days', 'Day'], ['weeks', 'Week'], ['months', 'Month']].map(([k, t]) => el('button', { type: 'button', textContent: t, ariaPressed: String(by === k), onclick: () => { by = k; draw(); } }))));
  if (!P.some(p => p.all)) { box.append(none()); return box; }
  const key = (c, t) => el('span', {}, el('i', { style: 'background:' + c }), t);
  box.append(el('div', { className: 'legend' }, key('var(--s1)', 'Returning'), key('var(--s2)', 'First time')));
  const W = Math.max(280, Math.min(1010, document.body.clientWidth - 66)), H = 210, L = 36, B = 24, top = Math.max(...P.map(p => p.all));
  const step = [1, 2, 5].flatMap(a => [1, 10, 100, 1e3, 1e4, 1e5, 1e6].map(b => a * b)).sort((a, b) => a - b).find(s => top / s <= 4), max = Math.ceil(top / step) * step;
  const y = v => H - B - v / max * (H - B - 10), s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Players in each period. The numbers are in the table below.' });
  for (let v = 0; v <= max; v += step) { s.append(svg('line', { x1: L, x2: W, y1: y(v), y2: y(v), stroke: 'var(--line)' })); const t = svg('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }); t.textContent = num(v); s.append(t); }
  const slot = (W - L) / P.length, w = Math.min(24, Math.max(2, slot - 2)), every = Math.ceil(P.length / (W / 84));
  const col = (x, a, b, c, round) => { const y1 = y(a), y2 = y(b) , h = y1 - y2, r = round ? Math.min(4, w / 2, h) : 0; return svg('path', { fill: c, d: 'M' + x + ' ' + y1 + 'V' + (y2 + r) + 'Q' + x + ' ' + y2 + ' ' + (x + r) + ' ' + y2 + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y2 + ' ' + (x + w) + ' ' + (y2 + r) + 'V' + y1 + 'Z' }); };
  P.forEach((p, i) => {
    const x = L + slot * i + (slot - w) / 2, g = svg('g', { tabindex: 0 });
    g.append(svg('rect', { x: L + slot * i, y: 0, width: slot, height: H - B, fill: 'transparent' }));
    if (p.old) g.append(col(x, 0, p.old, 'var(--s1)', !p.fresh));
    if (p.fresh) { const f = col(x, p.old, p.all, 'var(--s2)', true); if (p.old) f.setAttribute('transform', 'translate(0 -2)'); g.append(f); }
    hint(g, [[p.long, ''], [num(p.all), 'players'], [num(p.old), 'returning', 'var(--s1)'], [num(p.fresh), 'first time', 'var(--s2)'], [num(p.visits), 'visits']]);
    s.append(g);
    if (i % every === 0) { const t = svg('text', { x: x + w / 2, y: H - 6, 'text-anchor': i === 0 && slot < 40 ? 'start' : 'middle' }); t.textContent = p.short; s.append(t); }
  });
  box.append(s, el('details', {}, el('summary', { textContent: 'Show as a table' }), table(['', 'Players', 'Returning', 'First time', 'Visits'], P.filter(p => p.all || p.visits).reverse().map(p => [p.long, num(p.all), num(p.old), num(p.fresh), num(p.visits)]))));
  return box;
}

function draw() {
  const D = data, min = s => s < 60 ? s + ' s' : Math.round(s / 60) + ' min', hours = s => s < 5400 ? min(s) : num(Math.round(s / 360) / 10) + ' h';
  const news = Object.values(D.days).reduce((a, d) => a + d.new, 0);
  $('tiles').replaceChildren(...[['Visits', num(D.visits)], ['First-time players', num(news)], ['Time played', hours(D.seconds)], ['Time per visit', D.visits ? min(Math.round(D.seconds / D.visits)) : '–'], ['Quizzes finished', num(D.quizzes)]].map(([l, v]) => el('div', { className: 'tile' }, el('span', { className: 'soft', textContent: l }), el('b', { textContent: v }))));
  const split = (k, title, name) => card(title, 'Visits', bars((k === 'age' ? Object.keys(NAME.age).filter(a => D.split.age[a]).map(a => [a, D.split.age[a]]) : ranked(D.split[k]).slice(0, 12)).map(([v, n]) => [name(v), n]), 'visits'));
  const G = Object.entries(D.games).filter(([, g]) => g.start).sort((a, b) => b[1].start - a[1].start), pc = g => Math.min(100, Math.round(100 * g.done / g.start)) + '%';
  const all = Object.keys(D.names), unused = all.filter(k => !D.games[k] || !D.games[k].start);
  const games = card('Games', 'From the most played to the least played'); games.className += ' wide';
  const heads = ['Game', 'Played', 'Finished', 'Time each'], lines = G.map(([k, g]) => [D.names[k], num(g.start), pc(g), min(Math.round(g.secs / g.start))]);
  games.append(G.length ? table(heads, lines.slice(0, 12)) : none());
  if (lines.length > 12) games.append(el('details', {}, el('summary', { textContent: 'Show the other ' + (lines.length - 12) }), table(heads, lines.slice(12))));
  if (G.length && unused.length) games.append(el('p', { className: 'soft', style: 'margin-top:10px', textContent: 'Not played in these days: ' + unused.map(k => D.names[k]).join(', ') + '.' }));
  const stops = ranked(D.stops).slice(0, 10).map(([k, n]) => { const [g, l] = k.split('.'); return [(D.names[g] || g) + ', level ' + l, n, 'left before the end']; });
  const groups = card('What each age group plays', 'The five games started most often'); groups.className += ' wide';
  const ages = Object.keys(NAME.age).filter(a => D.byAge[a]);
  groups.append(ages.length ? el('div', { className: 'four' }, ...ages.map(a => el('div', {}, el('h3', { textContent: NAME.age[a] }), el('ol', {}, ...ranked(D.byAge[a]).slice(0, 5).map(([k, n]) => el('li', { textContent: D.names[k] + ' (' + num(n) + ')' })))))) : none());
  $('grid').replaceChildren(players(), split('age', 'Age groups', v => NAME.age[v]), split('country', 'Countries', land), split('lang', 'Languages', v => NAME.lang[v]), split('sys', 'Phones and computers', v => NAME.sys[v]), groups, games,
    card('Where children stop', 'Games left before the end', bars(stops, 'times', true)), card('Other places opened', 'Times opened', bars(ranked(D.opens).map(([k, n]) => [OPEN[k] || k, n]), 'times')));
}

async function load() {
  filters(); $('all').className = 'wait';
  try {
    const r = await fetch('/data?from=' + from + '&to=' + to);
    if (r.status === 401) return location.reload();
    if (!r.ok) throw 0;
    data = await r.json(); draw();
  } catch { $('tiles').replaceChildren(el('p', { textContent: 'The numbers could not be loaded. Please try again.' })); }
  $('all').className = '';
}
let width = innerWidth; addEventListener('resize', () => { if (data && innerWidth !== width) { width = innerWidth; draw(); } });
load();
`;
