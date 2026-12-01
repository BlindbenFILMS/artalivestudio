// Career Town — procedural sound engine (Web Audio API, no audio files).
// Exposes window.TownSound. All sounds are synthesized so it bundles & works offline.
(function () {
  function TownSound() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambientOn = false;
    this.buffers = {};
    this.bgSources = [];
    this.bgGain = null;
    this.marketSource = null;
    this.marketGain = null;
    this.inLocation = false;
    this._loadStarted = false;
    this._loadP = null;
  }
  TownSound.prototype.ensure = function () {
    if (this.ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.85;
    this.master.connect(this.ctx.destination);
  };
  TownSound.prototype.resume = function () { try { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) {} };
  TownSound.prototype.setMuted = function (m) {
    this.muted = m;
    if (this.master) {
      var t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(m ? 0 : 0.85, t + 0.15);
    }
  };

  // ---- primitives ----
  TownSound.prototype.tone = function (o) {
    if (!this.ctx) return;
    var t0 = this.ctx.currentTime + (o.when || 0);
    var osc = this.ctx.createOscillator();
    osc.type = o.type || 'sine';
    var g = this.ctx.createGain();
    var vol = o.vol == null ? 0.25 : o.vol;
    var dur = o.dur || 0.2;
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(o.glideTo, t0 + dur);
    var atk = o.atk == null ? 0.008 : o.atk;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var dest = o.dest || this.master;
    osc.connect(g).connect(dest);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  };
  TownSound.prototype.noise = function (o) {
    if (!this.ctx) return;
    var t0 = this.ctx.currentTime + (o.when || 0);
    var dur = o.dur || 0.18;
    var buf = this.ctx.createBuffer(1, Math.max(1, Math.floor(this.ctx.sampleRate * dur)), this.ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    var src = this.ctx.createBufferSource(); src.buffer = buf;
    var filt = this.ctx.createBiquadFilter();
    filt.type = o.filterType || 'bandpass';
    filt.frequency.value = o.freq || 1200;
    filt.Q.value = o.q || 1;
    var g = this.ctx.createGain();
    var vol = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt).connect(g).connect(o.dest || this.master);
    src.start(t0); src.stop(t0 + dur + 0.02);
  };

  // ---- UI cues ----
  TownSound.prototype.button = function () { if (!this.ctx || this.muted) return; this.tone({ freq: 420, glideTo: 560, type: 'triangle', dur: 0.06, vol: 0.12 }); };
  TownSound.prototype.correct = function () { if (!this.ctx || this.muted) return; this.tone({ freq: 660, type: 'sine', dur: 0.12, vol: 0.2 }); this.tone({ freq: 990, type: 'sine', dur: 0.18, vol: 0.2, when: 0.1 }); };
  TownSound.prototype.wrong = function () { if (!this.ctx || this.muted) return; this.tone({ freq: 220, glideTo: 160, type: 'square', dur: 0.18, vol: 0.13 }); };
  TownSound.prototype.coin = function () { if (!this.ctx || this.muted) return; this.tone({ freq: 1318, type: 'square', dur: 0.06, vol: 0.12 }); this.tone({ freq: 1760, type: 'square', dur: 0.1, vol: 0.12, when: 0.05 }); };
  TownSound.prototype.win = function () { if (!this.ctx || this.muted) return; var n = [523, 659, 784, 1046], s = this; n.forEach(function (f, i) { s.tone({ freq: f, type: 'triangle', dur: 0.16, vol: 0.18, when: i * 0.1 }); }); };
  TownSound.prototype.badge = function () { if (!this.ctx || this.muted) return; var n = [523, 659, 784, 1046, 1318], s = this; n.forEach(function (f, i) { s.tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.2, when: i * 0.11 }); }); };

  // ---- city ambience (real looped recordings) ----
  TownSound.prototype.BG_VOL = 0.55;
  TownSound.prototype.BG_DUCK = 0.0001;
  TownSound.prototype.MARKET_VOL = 0.6;
  TownSound.prototype.loadTracks = function () {
    if (this._loadStarted) return this._loadP;
    this._loadStarted = true;
    if (!this.ctx) { this._loadStarted = false; return Promise.resolve(); }
    var s = this;
    var files = { city: 'assets/snd-city.mp3', fun: 'assets/snd-fun.mp3', market: 'assets/snd-market.mp3' };
    this._loadP = Promise.all(Object.keys(files).map(function (k) {
      return fetch(files[k]).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); }).then(function (ab) {
        return new Promise(function (res, rej) { s.ctx.decodeAudioData(ab, function (b) { s.buffers[k] = b; res(); }, function (e) { rej(e); }); });
      }).catch(function (e) {});
    }));
    return this._loadP;
  };
  TownSound.prototype._loopSource = function (buffer, gainVal, dest) {
    var src = this.ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    var g = this.ctx.createGain(); g.gain.value = gainVal;
    src.connect(g).connect(dest); src.start();
    return { src: src, g: g };
  };
  TownSound.prototype.startAmbience = function () {
    if (!this.ctx || this.ambientOn) return;
    this.ambientOn = true;
    var s = this;
    this.loadTracks().then(function () {
      if (!s.ambientOn || s.bgSources.length) return;
      s.bgGain = s.ctx.createGain();
      s.bgGain.gain.value = 0.0001;
      s.bgGain.connect(s.master);
      if (s.buffers.city) s.bgSources.push(s._loopSource(s.buffers.city, 0.95, s.bgGain).src);
      if (s.buffers.fun) s.bgSources.push(s._loopSource(s.buffers.fun, 0.5, s.bgGain).src);
      var target = s.inLocation ? s.BG_DUCK : s.BG_VOL;
      try { s.bgGain.gain.exponentialRampToValueAtTime(target, s.ctx.currentTime + 1.4); } catch (e) { s.bgGain.gain.value = target; }
    });
  };
  TownSound.prototype.stopAmbience = function () {
    this.ambientOn = false;
    var bg = this.bgGain, srcs = this.bgSources; this.bgGain = null; this.bgSources = [];
    if (bg && this.ctx) { try { bg.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4); } catch (e) {} }
    setTimeout(function () { srcs.forEach(function (n) { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} }); }, 500);
    this.exitLocation();
  };
  TownSound.prototype.enterLocation = function () {
    if (!this.ctx) return;
    this.inLocation = true;
    var s = this;
    this.loadTracks().then(function () {
      if (!s.inLocation) return;
      if (s.bgGain) { try { s.bgGain.gain.linearRampToValueAtTime(s.BG_DUCK, s.ctx.currentTime + 0.4); } catch (e) {} }
      if (s.marketSource || !s.buffers.market) return;
      var ls = s._loopSource(s.buffers.market, 0.0001, s.master);
      s.marketSource = ls.src; s.marketGain = ls.g;
      try { ls.g.gain.exponentialRampToValueAtTime(s.MARKET_VOL, s.ctx.currentTime + 0.5); } catch (e) { ls.g.gain.value = s.MARKET_VOL; }
    });
  };
  TownSound.prototype.exitLocation = function () {
    this.inLocation = false;
    var ms = this.marketSource, mg = this.marketGain; this.marketSource = null; this.marketGain = null;
    if (mg && this.ctx) { try { mg.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4); } catch (e) {} }
    setTimeout(function () { try { ms && ms.stop(); } catch (e) {} try { ms && ms.disconnect(); } catch (e) {} }, 500);
    if (this.bgGain && this.ctx && this.ambientOn) { try { this.bgGain.gain.linearRampToValueAtTime(this.BG_VOL, this.ctx.currentTime + 0.6); } catch (e) {} }
  };

  // ---- unique per-location signatures ----
  TownSound.prototype.location = function (id) {
    if (!this.ctx || this.muted) return;
    var s = this;
    var T = function (o) { s.tone(o); };
    var N = function (o) { s.noise(o); };
    switch (id) {
      case 'grocery': // register scan beeps
        T({ freq: 1000, type: 'square', dur: 0.07, vol: 0.18 }); T({ freq: 1000, type: 'square', dur: 0.09, vol: 0.18, when: 0.14 }); break;
      case 'cafe': // cup clink
        T({ freq: 1500, type: 'sine', dur: 0.18, vol: 0.18 }); T({ freq: 1950, type: 'sine', dur: 0.16, vol: 0.14, when: 0.09 }); break;
      case 'dog': // two barks
        N({ freq: 500, q: 2, dur: 0.12, vol: 0.22 }); T({ freq: 300, glideTo: 220, type: 'sawtooth', dur: 0.1, vol: 0.1 });
        N({ freq: 520, q: 2, dur: 0.12, vol: 0.2, when: 0.2 }); T({ freq: 310, glideTo: 220, type: 'sawtooth', dur: 0.1, vol: 0.1, when: 0.2 }); break;
      case 'hospital': // monitor beeps
        T({ freq: 1046, type: 'sine', dur: 0.1, vol: 0.16 }); T({ freq: 1046, type: 'sine', dur: 0.12, vol: 0.16, when: 0.32 }); break;
      case 'auto': // engine rev
        T({ freq: 90, glideTo: 200, type: 'sawtooth', dur: 0.35, vol: 0.16 }); N({ freq: 2500, q: 1, dur: 0.08, vol: 0.08, when: 0.3 }); break;
      case 'fire': // siren sweep
        T({ freq: 600, glideTo: 1000, type: 'triangle', dur: 0.28, vol: 0.14 }); T({ freq: 1000, glideTo: 600, type: 'triangle', dur: 0.28, vol: 0.14, when: 0.28 }); break;
      case 'police': // two-tone siren
        T({ freq: 740, type: 'square', dur: 0.16, vol: 0.12 }); T({ freq: 980, type: 'square', dur: 0.16, vol: 0.12, when: 0.18 }); break;
      case 'park': // bird chirp
        T({ freq: 2000, glideTo: 2700, type: 'sine', dur: 0.1, vol: 0.16 }); T({ freq: 2500, glideTo: 2100, type: 'sine', dur: 0.09, vol: 0.14, when: 0.12 }); T({ freq: 2800, type: 'sine', dur: 0.07, vol: 0.12, when: 0.24 }); break;
      case 'school': // ding-dong bell
        T({ freq: 1046, type: 'sine', dur: 0.4, vol: 0.18 }); T({ freq: 784, type: 'sine', dur: 0.5, vol: 0.18, when: 0.32 }); break;
      case 'pharmacy': // gentle chime
        T({ freq: 1318, type: 'sine', dur: 0.3, vol: 0.16 }); T({ freq: 1976, type: 'sine', dur: 0.34, vol: 0.1, when: 0.06 }); break;
      case 'eye': // soft tone
        T({ freq: 880, type: 'sine', dur: 0.28, vol: 0.16 }); T({ freq: 1320, type: 'sine', dur: 0.24, vol: 0.08, when: 0.1 }); break;
      case 'cityhall': // official ding
        T({ freq: 660, type: 'sine', dur: 0.3, vol: 0.16 }); T({ freq: 990, type: 'sine', dur: 0.4, vol: 0.14, when: 0.16 }); break;
      case 'bank': // cha-ching
        T({ freq: 1046, type: 'square', dur: 0.08, vol: 0.14 }); T({ freq: 1568, type: 'square', dur: 0.2, vol: 0.16, when: 0.09 }); break;
      case 'lawyers': // gavel knocks
        N({ freq: 200, filterType: 'lowpass', q: 1, dur: 0.1, vol: 0.3 }); N({ freq: 200, filterType: 'lowpass', q: 1, dur: 0.12, vol: 0.3, when: 0.16 }); break;
      case 'movie': // fanfare
        T({ freq: 523, type: 'triangle', dur: 0.14, vol: 0.16 }); T({ freq: 659, type: 'triangle', dur: 0.14, vol: 0.16, when: 0.12 }); T({ freq: 880, type: 'triangle', dur: 0.24, vol: 0.16, when: 0.24 }); break;
      case 'gym': // whistle
        T({ freq: 2000, type: 'sine', dur: 0.22, vol: 0.12 }); T({ freq: 2080, type: 'sine', dur: 0.22, vol: 0.06, when: 0.01 }); break;
      case 'pizza': // oven timer beeps
        T({ freq: 1000, type: 'square', dur: 0.07, vol: 0.14 }); T({ freq: 1000, type: 'square', dur: 0.07, vol: 0.14, when: 0.12 }); T({ freq: 1000, type: 'square', dur: 0.1, vol: 0.14, when: 0.24 }); break;
      case 'icecream': // truck jingle
        [784, 880, 1046, 880].forEach(function (f, i) { T({ freq: f, type: 'sine', dur: 0.16, vol: 0.15, when: i * 0.14 }); }); break;
      case 'jeweler': // sparkle up
        [1568, 2093, 2637].forEach(function (f, i) { T({ freq: f, type: 'sine', dur: 0.16, vol: 0.13, when: i * 0.07 }); }); break;
      case 'hair': // scissor snips
        N({ freq: 4000, q: 3, dur: 0.04, vol: 0.16 }); N({ freq: 4000, q: 3, dur: 0.04, vol: 0.16, when: 0.12 }); N({ freq: 3000, q: 1, dur: 0.2, vol: 0.05, when: 0.24 }); break;
      case 'podcast': // mic blip
        T({ freq: 440, type: 'square', dur: 0.07, vol: 0.13 }); N({ freq: 1500, q: 1, dur: 0.05, vol: 0.08, when: 0.07 }); T({ freq: 880, type: 'sine', dur: 0.1, vol: 0.1, when: 0.12 }); break;
      case 'cellphone': // ringtone
        T({ freq: 1318, type: 'sine', dur: 0.1, vol: 0.14 }); T({ freq: 1568, type: 'sine', dur: 0.12, vol: 0.14, when: 0.12 }); break;
      case 'cardealer': // car horn chord
        T({ freq: 400, type: 'square', dur: 0.3, vol: 0.1 }); T({ freq: 500, type: 'square', dur: 0.3, vol: 0.1 }); break;
      case 'bikes': // bicycle bell
        T({ freq: 1760, type: 'sine', dur: 0.3, vol: 0.16 }); T({ freq: 2640, type: 'sine', dur: 0.3, vol: 0.06 }); T({ freq: 1760, type: 'sine', dur: 0.26, vol: 0.12, when: 0.16 }); break;
      default:
        T({ freq: 880, type: 'sine', dur: 0.18, vol: 0.14 });
    }
  };

  window.TownSound = new TownSound();
})();
