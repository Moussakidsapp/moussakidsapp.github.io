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

  // The microphone for "Learning to speak". The sound goes to the game as plain numbers and is never stored or sent.
  let mic = null;
  const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { /* older phones */ } };
  const release = m => { m.node?.disconnect(); m.from?.disconnect(); m.stream?.getTracks().forEach(t => t.stop()); m.ctx.close().catch(() => {}); session('playback'); wake(); };
  window.moussaMic = {
    async start(onSound) {
      window.moussaMic.stop();
      if (!navigator.mediaDevices?.getUserMedia) return 0;
      session('play-and-record');
      const m = mic = { ctx: new Ctx() };   // opened while the touch still counts
      try {
        m.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        if (mic !== m) { release(m); return 0; }
        await m.ctx.resume();
        m.from = m.ctx.createMediaStreamSource(m.stream);
        m.node = m.ctx.createScriptProcessor(2048, 1, 1);   // old, but every phone has it
        m.node.onaudioprocess = e => {
          const f = e.inputBuffer.getChannelData(0), s = new Int16Array(f.length);
          for (let i = 0; i < f.length; i++) s[i] = Math.max(-1, Math.min(1, f[i])) * 32767;
          if (mic === m) onSound(s);
        };
        m.from.connect(m.node); m.node.connect(m.ctx.destination);
        return m.ctx.sampleRate;
      } catch (e) { if (mic === m) mic = null; release(m); return 0; }
    },
    stop() { const m = mic; mic = null; if (m) release(m); },
  };
  window.moussaSound = { context: shared, Clip };
}
