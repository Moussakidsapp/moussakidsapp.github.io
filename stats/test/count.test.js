import assert from 'node:assert/strict';
import test from 'node:test';
import { mustAsk, rowsOf } from '../src/count.js';
import { csv, report } from '../src/report.js';

const now = new Date('2026-12-26T12:00:00Z'), msg = (x = {}) => ({ v: 1, day: '2026-12-26', age: '3-4', lang: 'en', sys: 'iphone', items: [['visit', '', 1], ['new', '', 1], ['day', '', 1], ['week', '', 1], ['month', '', 1], ['start', 'abc_find', 2], ['done', 'abc_find', 1], ['secs', 'abc_find', 90], ['secs', 'all', 120], ['stop', 'abc_find.2', 1], ['start', 'quiz_ask', 1], ['done', 'quiz_ask', 1], ['open', 'art', 1]], ...x });

test('a message only raises totals, split one way at a time', () => {
  const rows = rowsOf(msg(), 'US', now);
  assert.equal(rows.length, 5 * 4 + 8);
  assert.ok(rows.every(r => r.length === 6));
  assert.deepEqual(rows.filter(r => r[1] === 'visit').map(r => r.slice(2)), [['', 'age', '3-4', 1], ['', 'lang', 'en', 1], ['', 'sys', 'iphone', 1], ['', 'country', 'US', 1]]);
});
test('anything unexpected is refused as a whole', () => {
  for (const x of [{ v: 2 }, { name: 1, day: 'today' }, { day: '2026-02-31' }, { day: '2026-12-29' }, { day: '2026-11-01' }, { age: '4' }, { lang: 'xx' }, { sys: 'Mozilla' }, { items: [] }, { items: [['visit', 'Awa', 1]] }, { items: [['start', 'Awa Diallo', 1]] }, { items: [['start', 'abc_find', 1.5]] }, { items: [['start', 'abc_find', -1]] }, { items: [['new', '', 2]] }, { items: [['constructor', '', 1]] }, { items: Array(81).fill(['open', 'art', 1]) }]) assert.equal(rowsOf(msg(x), 'US', now), null, JSON.stringify(x));
  for (const x of [null, 1, 'x', []]) assert.equal(rowsOf(x, 'US', now), null);
});
test('a parent has to agree first in Europe, and wherever the country is not known', () => {
  for (const c of ['FR', 'PT', 'GB', 'CH', 'NO', '', undefined, 'T1', 'XX']) assert.equal(mustAsk(c), true, c);
  for (const c of ['US', 'AO', 'TR', 'CN', 'SN']) assert.equal(mustAsk(c), false, c);
});
test('the report adds up', () => {
  const rows = [...rowsOf(msg(), 'US', now), ...rowsOf(msg({ day: '2026-12-21', age: '1-2', items: [['visit', '', 2], ['day', '', 1], ['week', '', 1]] }), 'AO', now)].map(([day, metric, key, dim, val, n]) => ({ day, metric, key, dim, val, n }));
  const r = report(rows);
  assert.equal(r.visits, 3); assert.deepEqual(r.weeks, { '2026-12-21': { players: 2, new: 1, visits: 3 } }); assert.deepEqual(r.months['2026-12'], { players: 1, new: 1, visits: 3 });
  assert.deepEqual(r.split.country, { US: 1, AO: 2 }); assert.equal(r.seconds, 120); assert.equal(r.quizzes, 1); assert.deepEqual(r.games.abc_find, { start: 2, done: 1, secs: 90 }); assert.deepEqual(r.byAge['3-4'], { abc_find: 2, quiz_ask: 1 });
  assert.equal(csv(rows).trim().split('\r\n').length, rows.length + 1);
});
