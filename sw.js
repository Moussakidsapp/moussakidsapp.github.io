// Keeps the whole game on the phone, so that it opens without internet.
// FILES maps each file to a fingerprint: an update downloads only what changed.
const FILES = {"boot.js": "f5e8e9ea4103", "canvaskit/canvaskit.js": "4719b51c8e2a", "canvaskit/canvaskit.wasm": "f3c2ff164f32", "canvaskit/chromium/canvaskit.js": "b836e30a284b", "canvaskit/chromium/canvaskit.wasm": "e269e717aad8", "core.json": "65eccc1b0fe7", "icon-180.png": "a585ae2a6290", "icons/Icon-192.png": "c909624bc80d", "icons/Icon-512.png": "925f46a8b03a", "icons/Icon-maskable-192.png": "c909624bc80d", "icons/Icon-maskable-512.png": "925f46a8b03a", "index.html": "348c5c223ea1", "install.js": "c84a4c70db15", "main.dart.js": "3664181838b2", "manifest.json": "45a39a0d4a70", "sound.js": "6fbf2a53aaa2"}, LATER = {"music/abc_case_1.mp3": "e11100edbc25", "music/abc_case_2.mp3": "1dac1011397b", "music/abc_case_3.mp3": "d8c6178fbc57", "music/abc_discover_1.mp3": "4e0da5d4da9c", "music/abc_discover_2.mp3": "d49a0bd8956c", "music/abc_discover_3.mp3": "3a768433733c", "music/abc_find_1.mp3": "a85ca3de5d3a", "music/abc_find_2.mp3": "79adf63ce209", "music/abc_find_3.mp3": "6cc5e727ad11", "music/abc_trace_1.mp3": "8f469c3d3de0", "music/abc_trace_2.mp3": "6297c1353db9", "music/abc_trace_3.mp3": "22fcb497a4f4", "music/adventure.mp3": "7298cdb477f5", "music/ani_habitat_1.mp3": "b560d5b4e3f2", "music/ani_habitat_2.mp3": "04d50366949e", "music/ani_habitat_3.mp3": "06210add6170", "music/ani_recognize_1.mp3": "03813803d039", "music/ani_recognize_2.mp3": "5aa44d6eafb8", "music/ani_recognize_3.mp3": "4cbbf59bdee1", "music/art_afrique.mp3": "5682802a263d", "music/art_afrique_b.mp3": "cb4c10e48abf", "music/art_mer.mp3": "e9d742c6af3c", "music/art_mer_b.mp3": "6abfd4dcc159", "music/art_moussa.mp3": "0474defea891", "music/art_moussa_b.mp3": "0746f9a3b3fd", "music/art_vehicules.mp3": "83b0f16501c5", "music/art_vehicules_b.mp3": "6da012719bb8", "music/col_colors_1.mp3": "dfc28e9737e9", "music/col_colors_2.mp3": "de45b20ee8f6", "music/col_colors_3.mp3": "d75fdb37c6ab", "music/col_shapes_1.mp3": "1e2460848911", "music/col_shapes_2.mp3": "9a0cb326b419", "music/col_shapes_3.mp3": "2c796e7d1cac", "music/daily.mp3": "1a4c1954fd16", "music/home.mp3": "773037745546", "music/lang_match_1.mp3": "16aa094d18f4", "music/lang_match_2.mp3": "12e0627740dd", "music/lang_match_3.mp3": "e925a99aa2f6", "music/log_memory_1.mp3": "d97e6ac34357", "music/log_memory_2.mp3": "6bedfa5d149b", "music/log_memory_3.mp3": "956163d3a204", "music/log_sequence_1.mp3": "aa32130e2ae3", "music/log_sequence_2.mp3": "309eb5598c93", "music/log_sequence_3.mp3": "d873da99151c", "music/num_add_1.mp3": "571542d258aa", "music/num_add_2.mp3": "a4330848f179", "music/num_add_3.mp3": "f422291eea5f", "music/num_count_1.mp3": "d675cc8bbbb1", "music/num_count_2.mp3": "fa2557afe504", "music/num_count_3.mp3": "cfcd6c3ef54f", "music/num_missing_1.mp3": "7957cf055d75", "music/num_missing_2.mp3": "16f50c23246f", "music/num_missing_3.mp3": "4f2642182b10", "music/sci_weather_1.mp3": "6514dd3365f6", "music/sci_weather_2.mp3": "585d6608b04c", "music/sci_weather_3.mp3": "86b7a6cc46ab", "music/treasure.mp3": "11a3b1dbd4bc", "music/welcome.mp3": "0146ce99ab1d", "voice_en.json": "f4c755fbf940", "voice_es.json": "d311c55d384c", "voice_fr.json": "c47a21508310", "voice_pt.json": "2e00ada4193f", "voice_zh.json": "be6bd1c3dc63"}, STORE = 'moussa-kids';
const at = (f, h) => new URL(`${f}?v=${h}`, self.registration.scope).href;
const KEYS = Object.fromEntries(Object.entries({ ...FILES, ...LATER }).map(([f, h]) => [new URL(f, self.registration.scope).href, at(f, h)]));
const add = async list => {
  const c = await caches.open(STORE);
  for (const [f, h] of Object.entries(list)) {
    if (await c.match(at(f, h))) continue;
    const r = await fetch(f, { cache: 'no-cache' });
    if (!r.ok) throw Error(f + ' ' + r.status);
    await c.put(at(f, h), r);
  }
};
self.addEventListener('install', e => e.waitUntil(add(FILES)));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(STORE), keep = new Set(Object.values(KEYS));
  for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));
// once the game is running: the voice in use, then the music.
// Other languages are large, so each is kept the first time a child uses it.
self.addEventListener('message', e => {
  const first = e.data?.keep;
  if (!(first in LATER)) return;
  const music = Object.entries(LATER).filter(([f]) => !f.startsWith('voice_'));
  e.waitUntil(add({ [first]: LATER[first], ...Object.fromEntries(music) }).catch(() => {}));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url); u.search = u.hash = '';
  if (u.href === self.registration.scope) u.pathname += 'index.html';
  const key = KEYS[u.href];
  if (!key) return;
  e.respondWith((async () => {
    const c = await caches.open(STORE), hit = await c.match(key);
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.status === 200) e.waitUntil(c.put(key, r.clone()));
    return r;
  })());
});
