// What the game may send, and how it is added up. Anything else is refused.
// There is no list of visitors: a message only raises totals, and is then gone.

export const AGES = ['1-2', '3-4', '5-6', '7-8', 'skipped'];
export const LANGS = ['fr', 'en', 'es', 'pt', 'zh', 'tr'];
export const SYSTEMS = ['iphone', 'android', 'computer'];

/** Totals about visits, split four ways. The first five are flags: a phone says "first time today" itself, so no number for the phone is needed. */
const VISITS = { visit: 5, new: 1, day: 1, week: 1, month: 1 };
/** Totals about games, split by age group only. The number is the most that one message may add. */
const GAMES = { start: 60, done: 60, stop: 60, secs: 7200, open: 60 };

/** Countries where counting waits until a parent switches it on: EU, EEA, United Kingdom, Switzerland. */
const ASK = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH RE GP MQ GF YT MF AX GI'.split(' '));
export const mustAsk = country => !country || country === 'T1' || country === 'XX' || ASK.has(country);

const isDay = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;

/** Returns rows [day, metric, key, dim, value, n], or null when the message is not exactly as expected. */
export function rowsOf(m, country, now = new Date()) {
  if (!m || typeof m !== 'object' || m.v !== 1 || !isDay(m.day)) return null;
  const age = (now - Date.parse(m.day)) / 864e5;
  if (age < -1.1 || age > 31) return null; // kept while offline, at most a month
  if (!AGES.includes(m.age) || !LANGS.includes(m.lang) || !SYSTEMS.includes(m.sys)) return null;
  if (!Array.isArray(m.items) || !m.items.length || m.items.length > 80) return null;
  const rows = new Map();
  const add = (metric, key, dim, val, n) => { const k = [m.day, metric, key, dim, val].join('\n'); rows.set(k, (rows.get(k) ?? 0) + n); };
  for (const it of m.items) {
    if (!Array.isArray(it) || it.length !== 3) return null;
    const [metric, key, n] = it;
    if (!Number.isInteger(n) || n < 1) return null;
    if (Object.hasOwn(VISITS, metric)) {
      if (key !== '' || n > VISITS[metric]) return null;
      for (const [dim, val] of [['age', m.age], ['lang', m.lang], ['sys', m.sys], ['country', /^[A-Z]{2}$/.test(country ?? '') ? country : 'XX']]) add(metric, '', dim, val, n);
    } else if (Object.hasOwn(GAMES, metric)) {
      if (typeof key !== 'string' || !/^[a-z]+(_[a-z]+)?(\.[1-3])?$/.test(key) || key.length > 24 || n > GAMES[metric]) return null;
      add(metric, key, 'age', m.age, n);
    } else return null;
  }
  return [...rows].map(([k, n]) => [...k.split('\n'), n]);
}
