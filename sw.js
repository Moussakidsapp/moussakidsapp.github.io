// Keeps the whole game on the phone, so that it opens without internet.
// FILES maps each file to a fingerprint: an update downloads only what changed.
const FILES = {"boot.js": "f5e8e9ea4103", "canvaskit/canvaskit.js": "4719b51c8e2a", "canvaskit/canvaskit.wasm": "f3c2ff164f32", "canvaskit/chromium/canvaskit.js": "b836e30a284b", "canvaskit/chromium/canvaskit.wasm": "e269e717aad8", "core.json": "a0a6d84dbabe", "icon-180.png": "a585ae2a6290", "icons/Icon-192.png": "c909624bc80d", "icons/Icon-512.png": "925f46a8b03a", "icons/Icon-maskable-192.png": "c909624bc80d", "icons/Icon-maskable-512.png": "925f46a8b03a", "index.html": "c4f5aaa5020f", "install.js": "c84a4c70db15", "main.dart.js": "bea4f1b8e82b", "manifest.json": "45a39a0d4a70", "sound.js": "e02aee693d4e"}, LATER = {"music/abc_case_1.mp3": "e11100edbc25", "music/abc_case_2.mp3": "1dac1011397b", "music/abc_case_3.mp3": "d8c6178fbc57", "music/abc_discover_1.mp3": "4e0da5d4da9c", "music/abc_discover_2.mp3": "d49a0bd8956c", "music/abc_discover_3.mp3": "3a768433733c", "music/abc_find_1.mp3": "a85ca3de5d3a", "music/abc_find_2.mp3": "79adf63ce209", "music/abc_find_3.mp3": "6cc5e727ad11", "music/abc_trace_1.mp3": "8f469c3d3de0", "music/abc_trace_2.mp3": "6297c1353db9", "music/abc_trace_3.mp3": "22fcb497a4f4", "music/adventure.mp3": "7298cdb477f5", "music/ani_habitat_1.mp3": "b560d5b4e3f2", "music/ani_habitat_2.mp3": "04d50366949e", "music/ani_habitat_3.mp3": "06210add6170", "music/ani_recognize_1.mp3": "03813803d039", "music/ani_recognize_2.mp3": "5aa44d6eafb8", "music/ani_recognize_3.mp3": "4cbbf59bdee1", "music/art_afrique.mp3": "5682802a263d", "music/art_afrique_b.mp3": "cb4c10e48abf", "music/art_mer.mp3": "e9d742c6af3c", "music/art_mer_b.mp3": "6abfd4dcc159", "music/art_moussa.mp3": "0474defea891", "music/art_moussa_b.mp3": "0746f9a3b3fd", "music/art_vehicules.mp3": "83b0f16501c5", "music/art_vehicules_b.mp3": "6da012719bb8", "music/body_cards_1.mp3": "2b1518af999d", "music/body_cards_2.mp3": "1fc77cde6036", "music/body_cards_3.mp3": "f0ecac3f382e", "music/body_play_1.mp3": "9b47a0343736", "music/body_play_2.mp3": "fa7c5d841881", "music/body_play_3.mp3": "cd1fb5edf598", "music/col_colors_1.mp3": "dfc28e9737e9", "music/col_colors_2.mp3": "de45b20ee8f6", "music/col_colors_3.mp3": "d75fdb37c6ab", "music/col_shapes_1.mp3": "1e2460848911", "music/col_shapes_2.mp3": "9a0cb326b419", "music/col_shapes_3.mp3": "2c796e7d1cac", "music/daily.mp3": "1a4c1954fd16", "music/fam_cards_1.mp3": "3dd821a43f5a", "music/fam_cards_2.mp3": "45dd0909729d", "music/fam_cards_3.mp3": "4d2449dc04ab", "music/fam_play_1.mp3": "95286f475929", "music/fam_play_2.mp3": "2cb65e2df1ae", "music/fam_play_3.mp3": "ad35c5d2d292", "music/flag_cards_1.mp3": "792d6f0e1db1", "music/flag_cards_2.mp3": "f8fbb2dd00db", "music/flag_cards_3.mp3": "f2195dca2fa6", "music/flag_play_1.mp3": "8664265a26c3", "music/flag_play_2.mp3": "b8d2fd3ea0be", "music/flag_play_3.mp3": "701c329322d5", "music/food_cards_1.mp3": "404483317066", "music/food_cards_2.mp3": "e38067d3d730", "music/food_cards_3.mp3": "f6bf2c4e92f6", "music/food_play_1.mp3": "97acad4e9002", "music/food_play_2.mp3": "843235efc6e4", "music/food_play_3.mp3": "cd1f795df168", "music/home.mp3": "773037745546", "music/home_cards_1.mp3": "1925d34a6b88", "music/home_cards_2.mp3": "fc529563f66d", "music/home_cards_3.mp3": "183f1d63c801", "music/home_play_1.mp3": "d86053338b86", "music/home_play_2.mp3": "be76a5199db5", "music/home_play_3.mp3": "5fc5bad01952", "music/lang_match_1.mp3": "16aa094d18f4", "music/lang_match_2.mp3": "12e0627740dd", "music/lang_match_3.mp3": "e925a99aa2f6", "music/learn_1.mp3": "8b8ef6addcf1", "music/learn_2.mp3": "b6f8cf31a90c", "music/learn_3.mp3": "d406fcd87d41", "music/log_memory_1.mp3": "d97e6ac34357", "music/log_memory_2.mp3": "6bedfa5d149b", "music/log_memory_3.mp3": "956163d3a204", "music/log_sequence_1.mp3": "aa32130e2ae3", "music/log_sequence_2.mp3": "309eb5598c93", "music/log_sequence_3.mp3": "d873da99151c", "music/lullaby.mp3": "53abcf6bfc1f", "music/lullaby_b.mp3": "62da57b43c18", "music/match_up_1.mp3": "417afbd6c33a", "music/match_up_2.mp3": "9007078135a5", "music/match_up_3.mp3": "32671eab1afd", "music/move_cards_1.mp3": "8a0579d131e0", "music/move_cards_2.mp3": "e7d598aba29d", "music/move_cards_3.mp3": "f894fac82733", "music/move_play_1.mp3": "b16923d43f66", "music/move_play_2.mp3": "ca57ca63d9e1", "music/move_play_3.mp3": "77c269f6eea6", "music/mus_cards_1.mp3": "000691056de8", "music/mus_cards_2.mp3": "cd2e2c25f9bd", "music/mus_cards_3.mp3": "379790434e64", "music/mus_play_1.mp3": "df02cc0f5afc", "music/mus_play_2.mp3": "a269b059d490", "music/mus_play_3.mp3": "3751fb841a3f", "music/num_add_1.mp3": "571542d258aa", "music/num_add_2.mp3": "a4330848f179", "music/num_add_3.mp3": "f422291eea5f", "music/num_count_1.mp3": "d675cc8bbbb1", "music/num_count_2.mp3": "fa2557afe504", "music/num_count_3.mp3": "cfcd6c3ef54f", "music/num_missing_1.mp3": "7957cf055d75", "music/num_missing_2.mp3": "16f50c23246f", "music/num_missing_3.mp3": "4f2642182b10", "music/quiz_ask_1.mp3": "17166489c2c5", "music/quiz_ask_2.mp3": "abec1fa7cf56", "music/quiz_ask_3.mp3": "bd4a80f7342c", "music/quiz_odd_1.mp3": "4880e9073883", "music/quiz_odd_2.mp3": "616dde67635b", "music/quiz_odd_3.mp3": "5eddb7ae7dc6", "music/quiz_true_1.mp3": "f5a12165536d", "music/quiz_true_2.mp3": "f8e4b7e56d34", "music/quiz_true_3.mp3": "0e26b1a148cf", "music/sci_weather_1.mp3": "6514dd3365f6", "music/sci_weather_2.mp3": "585d6608b04c", "music/sci_weather_3.mp3": "86b7a6cc46ab", "music/speak_say_1.mp3": "f886e30428b8", "music/speak_say_2.mp3": "d35df904ca52", "music/speak_say_3.mp3": "be67939e8ea5", "music/speak_words_1.mp3": "554f4103a2b7", "music/speak_words_2.mp3": "e1a5920acd5b", "music/speak_words_3.mp3": "47b11862c1c1", "music/sport_cards_1.mp3": "d0a4a4fa5aa7", "music/sport_cards_2.mp3": "a0feb804bb1a", "music/sport_cards_3.mp3": "117c93f44aac", "music/sport_play_1.mp3": "7a064819ec71", "music/sport_play_2.mp3": "002c5fd86d5e", "music/sport_play_3.mp3": "3fbdbabe85aa", "music/story.mp3": "43fac1b3b186", "music/tiny_peek_1.mp3": "ebb27870e368", "music/tiny_peek_2.mp3": "03250a0700c6", "music/tiny_peek_3.mp3": "222d48f6525f", "music/tiny_pop_1.mp3": "b392f7485bbe", "music/tiny_pop_2.mp3": "2c93c94a2802", "music/tiny_pop_3.mp3": "67b5c41b26e5", "music/tiny_touch_1.mp3": "6c6c49c3a8e7", "music/tiny_touch_2.mp3": "2870910f9075", "music/tiny_touch_3.mp3": "d5b254e2d29a", "music/treasure.mp3": "11a3b1dbd4bc", "music/week_cards_1.mp3": "ca58d6796dd1", "music/week_cards_2.mp3": "726be03948f8", "music/week_cards_3.mp3": "b046cde53ace", "music/week_play_1.mp3": "a427c17ce6f6", "music/week_play_2.mp3": "4c2aaac1e196", "music/week_play_3.mp3": "600e9a4fad78", "music/welcome.mp3": "0146ce99ab1d", "music/year_cards_1.mp3": "05f20de1b463", "music/year_cards_2.mp3": "cf700e9c70b3", "music/year_cards_3.mp3": "83a17b08951f", "music/year_play_1.mp3": "57dab89d0a30", "music/year_play_2.mp3": "91e3b0de51d2", "music/year_play_3.mp3": "03eaaaf4a9f2", "voice_en.json": "1fee5f9e92eb", "voice_es.json": "4d691d7c7b9c", "voice_fr.json": "a73f4b402301", "voice_pt.json": "3731bbe93d77", "voice_tr.json": "1a379488d42c", "voice_zh.json": "c896d4ec652b"}, STORE = 'moussa-kids';
const at = (f, h) => new URL(`${f}?v=${h}`, self.registration.scope).href;
const KEYS = Object.fromEntries(Object.entries({ ...FILES, ...LATER }).map(([f, h]) => [new URL(f, self.registration.scope).href, at(f, h)]));
const add = async list => {
  const c = await caches.open(STORE);
  for (const [f, h] of Object.entries(list)) {
    if (await c.match(at(f, h))) continue;
    const r = await fetch(f, { cache: 'no-cache' });
    if (!r.ok) throw Error(f + ' ' + r.status);
    // only the very file this version was made with: just after an update a server can still hand out the old one
    const b = await r.clone().arrayBuffer(), sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
    if (!sum.startsWith(h)) throw Error(f + ' is not the new one yet');
    await c.put(at(f, h), r);
  }
};
// a new version takes over as soon as it is complete; the page decides when to show it (see make_preview.py)
self.addEventListener('install', e => e.waitUntil(add(FILES).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(STORE), keep = new Set(Object.values(KEYS));
  for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
  // pages from before this rule cannot load the new version by themselves: they do not answer, and are opened again
  for (const p of await self.clients.matchAll({ type: 'window' })) {
    const knows = await new Promise(done => { const m = new MessageChannel(); m.port1.onmessage = () => done(true); p.postMessage('new version', [m.port2]); setTimeout(() => done(false), 1500); });
    if (!knows) setTimeout(() => p.navigate(p.url).catch(() => {}), 200); // not awaited: the page itself waits for this step to end
  }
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
