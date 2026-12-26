import { DurableObject } from 'cloudflare:workers';
import { mustAsk, rowsOf } from './count.js';
import { csv, report } from './report.js';
import { loginPage, page } from './page.js';

const TABLES = [
  'CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, metric TEXT NOT NULL, key TEXT NOT NULL, dim TEXT NOT NULL, val TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, metric, key, dim, val)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS guard (hour TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID',
];

/** The totals live in one small database inside this Worker, so there is nothing else to set up in Cloudflare. */
export class Totals extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    for (const t of TABLES) ctx.storage.sql.exec(t);
  }

  /** Runs statements, each [text, ...values], all or none, and gives the rows of every one. */
  run(statements) {
    return this.ctx.storage.transactionSync(() => statements.map(([text, ...values]) => this.ctx.storage.sql.exec(text, ...values).toArray()));
  }
}
const db = (env, ...statements) => env.TOTALS.getByName('totals').run(statements);

// Too many messages from one place in a minute are ignored. Addresses stay in memory for that minute and are never written down.
let minute = 0;
const seen = new Map();
function tooMany(ip, what, most) {
  const m = Math.floor(Date.now() / 60000);
  if (m !== minute) { minute = m; seen.clear(); }
  const k = what + ip, n = (seen.get(k) ?? 0) + 1;
  seen.set(k, n);
  return n > most;
}

const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function sign(env, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode('moussa-stats:' + env.ADMIN_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
/** Compares without giving away, by its speed, how much was right. */
async function same(a, b) {
  const [x, y] = (await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', enc.encode(String(s)))))).map(d => new Uint8Array(d));
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
const strong = env => typeof env.ADMIN_PASSWORD === 'string' && env.ADMIN_PASSWORD.length >= 12 && env.ADMIN_PASSWORD !== 'choose-at-least-12-characters';
const DAYS = 30;
async function signedIn(req, env) {
  if (!strong(env)) return false;
  const [until, mac] = (/(?:^|; )__Host-s=(\d+)\.([0-9a-f]{64})(?:;|$)/.exec(req.headers.get('cookie') ?? '') ?? []).slice(1);
  return !!mac && Number(until) > Date.now() && same(mac, await sign(env, until));
}

const SAFE = {
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-robots-tag': 'noindex', 'cache-control': 'no-store', 'strict-transport-security': 'max-age=31536000',
};
const send = (body, type, status = 200, more = {}) => new Response(body, { status, headers: { 'content-type': type, ...SAFE, ...more } });
const html = (b, status, more) => send(b, 'text/html; charset=utf-8', status, more);

async function login(req, env, ip) {
  if (req.headers.get('origin') !== new URL(req.url).origin) return html(loginPage('Please sign in from this page.'), 403);
  if (!strong(env)) return html(loginPage('Your password is missing or shorter than 12 characters. Change ADMIN_PASSWORD in Cloudflare, under Settings, Variables and secrets.'), 503);
  const hour = new Date().toISOString().slice(0, 13);
  const tries = (await db(env, ['SELECT n FROM guard WHERE hour = ?', hour]))[0][0]?.n ?? 0;
  if (tooMany(ip, 'login', 6) || tries >= 200) return html(loginPage('Too many tries. Please wait a little.'), 429);
  const typed = (await req.formData()).get('password');
  if (!(await same(typed ?? '', env.ADMIN_PASSWORD))) {
    await db(env, ['INSERT INTO guard VALUES (?, 1) ON CONFLICT DO UPDATE SET n = n + 1', hour], ['DELETE FROM guard WHERE hour < ?', new Date(Date.now() - 864e5).toISOString().slice(0, 13)]);
    return html(loginPage('That is not the right password.'), 401);
  }
  const until = String(Date.now() + DAYS * 864e5);
  return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': `__Host-s=${until}.${await sign(env, until)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` } });
}

async function count(req, env, country, ip) {
  if (Number(req.headers.get('content-length') ?? 0) > 6000) return 413;
  const text = await req.text();
  if (text.length > 6000) return 413;
  if (tooMany(ip, 'count', 40)) return 429;
  let m;
  try { m = JSON.parse(text); } catch { return 400; }
  if (mustAsk(country) && m?.ok !== true) return 204; // a parent has to agree first: nothing is kept
  const rows = rowsOf(m, country);
  if (!rows) return 400;
  await db(env, ...rows.map(r => ['INSERT INTO counts VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET n = n + excluded.n', ...r]));
  return 204;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), country = req.cf?.country ?? '', ip = req.headers.get('cf-connecting-ip') ?? '';
    const from = req.headers.get('origin'), cors = from === env.GAME_SITE ? { 'access-control-allow-origin': from, 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' } : {};
    try {
      const path = `${req.method} ${url.pathname}`;
      if (path === 'OPTIONS /count' || path === 'OPTIONS /hello') return new Response(null, { status: 204, headers: cors });
      if (path === 'GET /hello') return send(JSON.stringify({ ask: mustAsk(country) }), 'application/json', 200, cors);
      // the game sends from its own web address; the phone app sends no address
      if (path === 'POST /count') return new Response(null, { status: from && !cors.vary ? 403 : await count(req, env, country, ip), headers: { ...cors, 'cache-control': 'no-store' } });
      if (path === 'POST /login') return await login(req, env, ip);
      const known = await signedIn(req, env);
      if (path === 'GET /') return known ? html(page()) : html(loginPage());
      if (path === 'GET /app.js') return send((await import('./app.js')).default, 'text/javascript; charset=utf-8');
      if (path === 'POST /logout') return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': '__Host-s=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict' } });
      if (path === 'GET /data' || path === 'GET /moussa-kids-statistics.csv') {
        if (!known) return send('{"error":"sign in"}', 'application/json', 401);
        const ok = d => /^\d{4}-\d\d-\d\d$/.test(d ?? ''), a = url.searchParams.get('from'), b = url.searchParams.get('to');
        if (!ok(a) || !ok(b) || a > b) return send('{"error":"dates"}', 'application/json', 400);
        const [rows] = await db(env, ['SELECT day, metric, key, dim, val, n FROM counts WHERE day BETWEEN ? AND ? ORDER BY day, metric, key, dim, val', a, b]);
        return url.pathname === '/data' ? send(JSON.stringify(report(rows)), 'application/json') : send(csv(rows), 'text/csv; charset=utf-8', 200, { 'content-disposition': `attachment; filename="moussa-kids-${a}-to-${b}.csv"` });
      }
      return send('Not found', 'text/plain', 404);
    } catch (e) {
      console.error(e);
      return send('Something went wrong', 'text/plain', 500, cors);
    }
  },
};
