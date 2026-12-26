// Sound for phones. iPhone's Safari wants a touch before each sound element and each audio context,
// so all sounds of the game share one context, opened by the first touch, and play from memory.
{
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const shared = new Ctx();
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older phones follow the silent switch */ }
  const wake = () => { if (shared.state !== 'running' && shared.state !== 'closed') shared.resume().catch(() => {}); };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? shared.suspend().catch(() => {}) : wake());
  window.addEventListener('pageshow', wake);

  /** Plays one file; answers to the parts of HTMLAudioElement that the audio plugin uses. */
  class Clip extends EventTarget {
    constructor(src) {
      super();
      this.preload = 'auto'; this.crossOrigin = null; this.error = null; this.paused = true; this.ended = false;
      this._out = shared.createGain(); this._rate = 1; this._loop = false; this._at = 0; this._src = ''; this._turn = 0;
      if (src) this.src = src;
    }
    _say(name) { this.dispatchEvent(new Event(name)); }
    get src() { return this._src; }
    set src(u) { this._halt(); this._src = String(u ?? ''); this._buffer = this._loading = null; this._at = 0; }
    get duration() { return this._buffer ? this._buffer.duration : NaN; }
    get loop() { return this._loop; }
    set loop(v) { this._loop = v; if (this._node) this._node.loop = v; }
    get playbackRate() { return this._rate; }
    set playbackRate(v) { this._rate = v; if (this._node) { this._at = this.currentTime; this._from = shared.currentTime; this._node.playbackRate.value = v; } }
    get currentTime() {
      if (!this._node) return this._at;
      const t = this._at + (shared.currentTime - this._from) * this._rate, d = this._buffer.duration;
      return this._loop ? t % d : Math.min(t, d);
    }
    set currentTime(t) {
      const on = !!this._node;
      this._halt(); this._at = t;
      if (on) this._start();
      this._say('seeked');
    }
    load() {
      if (!this._src || this._loading) return this._loading;
      const src = this._src;
      const p = this._loading = (async () => {
        const r = await fetch(src);
        if (!r.ok) throw new DOMException(src + ' ' + r.status, 'NotSupportedError');
        const bytes = await r.arrayBuffer();
        // the callback form also works on older iPhones
        const buffer = await new Promise((ok, no) => shared.decodeAudioData(bytes, ok, no));
        if (this._loading !== p) return;
        this._buffer = buffer;
        this._say('loadeddata');
      })();
      p.catch(e => { if (this._loading === p) { this.error = { code: 4, message: String(e) }; this._loading = null; this._say('error'); } });
      return p;
    }
    async play() {
      const turn = ++this._turn;
      this.paused = false; this.ended = false; this.error = null;
      if (!this._buffer) await this.load();
      if (turn !== this._turn || this.paused || !this._buffer) return;
      this._start();
      this._say('play');
    }
    pause() { this._turn++; this.paused = true; if (this._node) { const t = this.currentTime; this._halt(); this._at = t; } }
    _start() {
      this._halt();
      const n = this._node = shared.createBufferSource(), d = this._buffer.duration;
      n.buffer = this._buffer; n.loop = this._loop; n.playbackRate.value = this._rate;
      n.connect(this._out);
      n.onended = () => { if (this._node !== n) return; this._halt(); this._at = 0; this.paused = true; this.ended = true; this._say('ended'); };
      this._from = shared.currentTime;
      if (this._at >= d) this._at = 0;
      n.start(0, this._at);
    }
    _halt() { const n = this._node; this._node = null; if (n) { n.onended = null; try { n.stop(); } catch (e) { /* not started */ } n.disconnect(); } }
    remove() { this.pause(); this._buffer = this._loading = null; this._out.disconnect(); }
  }
  shared.createMediaElementSource = clip => clip._out;
  shared.close = async () => {};
  const create = document.createElement.bind(document);
  document.createElement = (tag, o) => String(tag).toLowerCase() === 'audio' ? new Clip() : create(tag, o);
  window.Audio = Clip;
  window.AudioContext = window.webkitAudioContext = function () { return shared; };
  window.moussaSound = { context: shared, Clip };
}
