import { NAMES } from './names.js';

const sum = o => Object.values(o).reduce((a, b) => a + b, 0);

/** Adds the stored totals up for the page. Weeks begin on Monday. */
export function report(rows) {
  const r = { days: {}, weeks: {}, months: {}, visits: 0, seconds: 0, split: { age: {}, lang: {}, sys: {}, country: {} }, games: {}, stops: {}, opens: {}, byAge: {}, names: NAMES };
  const week = d => { const t = new Date(d + 'T00:00Z'); t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7); return t.toISOString().slice(0, 10); };
  const slot = (o, k) => (o[k] ??= { players: 0, new: 0, visits: 0 });
  for (const { day, metric, key, dim, val, n } of rows) {
    if (['visit', 'new', 'day', 'week', 'month'].includes(metric)) {
      if (metric === 'visit') r.split[dim][val] = (r.split[dim][val] ?? 0) + n;
      if (dim !== 'age') continue; // every split holds the same visits; one is enough for the totals
      const d = slot(r.days, day), w = slot(r.weeks, week(day)), m = slot(r.months, day.slice(0, 7));
      if (metric === 'visit') { r.visits += n; d.visits += n; w.visits += n; m.visits += n; }
      if (metric === 'new') { d.new += n; w.new += n; m.new += n; }
      if (metric === 'day') d.players += n;
      if (metric === 'week') w.players += n;
      if (metric === 'month') m.players += n;
      continue;
    }
    if (metric === 'open') { r.opens[key] = (r.opens[key] ?? 0) + n; continue; }
    if (metric === 'secs' && key === 'all') { r.seconds += n; continue; }
    if (metric === 'stop') { r.stops[key] = (r.stops[key] ?? 0) + n; continue; }
    if (!Object.hasOwn(NAMES, key) || !['start', 'done', 'secs'].includes(metric)) continue;
    const g = (r.games[key] ??= { start: 0, done: 0, secs: 0 });
    g[metric] += n;
    if (metric === 'start') { const a = (r.byAge[val] ??= {}); a[key] = (a[key] ?? 0) + n; }
  }
  r.quizzes = sum(Object.fromEntries(Object.entries(r.games).filter(([k]) => k.startsWith('quiz_')).map(([k, g]) => [k, g.done])));
  return r;
}

export const csv = rows => '\ufeffday,what,item,split by,group,count\r\n' + rows.map(r => [r.day, r.metric, NAMES[r.key] ?? r.key, r.dim, r.val, r.n].map(x => /[",\r\n]/.test(x) ? `"${String(x).replaceAll('"', '""')}"` : x).join(',')).join('\r\n') + '\r\n';
