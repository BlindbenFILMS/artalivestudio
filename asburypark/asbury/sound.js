// ASBURY PARK · sound you can steer by, made in the browser (no audio files):
// the ocean (a low rumble plus the wash of the waves, which a phone speaker can play), louder as you near the water and always on the
// side the water is on, gulls calling near the beach, the hiss of a car going by on the side it is on, and a fairground waltz round the carousel.
//   const snd = makeSound();  snd.start() from a tap;  snd.frame() once for every picture drawn;  snd.tick({ shoreDist, oceanPan, carouselDist, carDist, carPan }) to steer it;  snd.on(false) to hush
//
// THE SOUND ONLY PLAYS WHILE THE MAP IS ON THE SCREEN AND SOMEBODY IS AT IT. Four guards, because a browser does not always say when a page stops being shown:
//   1. the page is told it is hidden (another tab in front, the window minimised, the phone locked or showing another app): the sound sleeps at once.
//   2. no pictures are being drawn. A page can be left running where nobody can see it and still be told it is "visible" (a hidden pane inside
//      an app does this). Such a page gets no frames. Each drawn frame holds the master volume open for two more seconds, so when the frames
//      stop the volume closes by itself. That runs on the audio clock: it needs no timer and nothing can hold it up.
//   3. a timer notices the missing frames (three checks in a row with none) and puts the whole sound engine to sleep, so nothing is left running.
//   4. nobody has touched the map, pressed a key or moved the mouse over it for ten minutes: the sound fades out, and comes back with the next touch.
//      This is the only guard that can catch a page that is hidden yet is told it is visible, is in focus AND is still being drawn (measured in a
//      hidden pane of a desktop app, 1 Dec 2026: 24 to 46 frames a second). From the inside such a page looks exactly like one on the screen.
// It wakes when the page is showing again and frames arrive at a real pace (three inside 1.2 s: one stray frame is not enough).
export function makeSound() {
  let ctx = null, out = null, sea = null, pan = null, organ = null, want = true, next = 0, step = 0, swell = null, carG = null, carP = null, gullAt = 0;
  let shown = !document.hidden, live = false, here = true, hands = performance.now(), f0 = -1e9, f1 = -1e9, drawn = 0, missed = 0, fed = -1;   // shown: the page says it is on screen · live: frames are being drawn · here: somebody has been at the map lately (hands: when) · fed: when the volume was last held open
  const HOLD = 2, IDLE = 600e3, calm = p => { if (p && p.catch) p.catch(() => { }); }, awake = () => want && shown && live && here;
  function sync() { if (!ctx || ctx.state === 'closed') return; if (awake()) { if (ctx.state !== 'running') calm(ctx.resume()); } else if (ctx.state === 'running') { fed = -1; calm(ctx.suspend()); } }   // make the engine match: awake = running, anything else = asleep
  function frame() { const now = performance.now(); if (!live && now - f0 < 1200) { live = true; missed = 0; sync(); } f0 = f1; f1 = now; drawn++;
    if (ctx && ctx.state === 'running' && awake()) { const t = ctx.currentTime, g = out.gain; if (fed < 0 || t - fed > 0.2) { g.cancelScheduledValues(t); if (fed < 0) g.setValueAtTime(0, t); g.setTargetAtTime(1, t, 0.25); g.setTargetAtTime(0, t + HOLD, 0.15); fed = t; } } }   // (after a sleep the volume swells back in from nothing)
  setInterval(() => { if (drawn) { drawn = 0; missed = 0; } else if (live && ++missed >= 3) { live = false; sync(); }
    if (here && performance.now() - hands > IDLE) { here = false; if (ctx && ctx.state === 'running') { const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 1.2); fed = -1; setTimeout(sync, 6000); } } }, 500);   // (guard 4: a slow fade, then sleep)
  const look = () => { shown = !document.hidden; sync(); }, away = () => { shown = false; sync(); };
  document.addEventListener('visibilitychange', look); addEventListener('pageshow', look); document.addEventListener('resume', look); addEventListener('pagehide', away); document.addEventListener('freeze', away);
  const stir = () => { hands = performance.now(); here = true; sync(); }, move = () => { hands = performance.now(); if (!here) { here = true; sync(); } };
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, stir, { capture: true, passive: true });   // (a phone only lets sound start from a touch, and some only as the finger lifts: every touch asks again)
  for (const ev of ['pointermove', 'touchmove', 'wheel']) addEventListener(ev, move, { capture: true, passive: true });
  // an original little waltz in C (melody notes as semitones from middle C, one per beat; null = rest)
  const TUNE = [4, 7, 12, 11, 7, 4, 2, 5, 9, 7, 5, 2, 0, 4, 7, 12, 16, 12, 11, 14, 11, 7, null, 7, 9, 12, 9, 7, 4, 7, 5, 2, -1, 0, null, null], BASS = [0, 7, 7, -5, 2, 2, 2, 9, 9, -5, 2, 2, 0, 7, 7, 0, 7, 7, -5, 2, 2, -5, 2, 2, 5, 12, 12, 0, 7, 7, -5, 2, 2, 0, 7, 7], BEAT = 0.3;   // oom-pah-pah under each bar of the tune
  function start() { if (ctx) return sync(); const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); ctx.onstatechange = () => sync();   // out: the master volume (guard 2 above)
    const n = ctx.sampleRate * 4, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;   // plain noise; the filters below make the sea out of it
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; swell = ctx.createGain(); swell.gain.value = 0.55; sea = ctx.createGain(); sea.gain.value = 0; pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    // the deep rumble (headphones, big speakers) …
    const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 320; const lowG = ctx.createGain(); lowG.gain.value = 1.2; src.connect(low); low.connect(lowG); lowG.connect(swell);
    // … and the wash of the waves, in the range a phone's small speaker can play
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 450; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const wash = ctx.createGain(); wash.gain.value = 1.3; src.connect(hp); hp.connect(lp); lp.connect(wash); wash.connect(swell);
    // two slow swells that drift in and out of step, so the waves do not arrive like a metronome
    for (const [f, depth] of [[0.11, 0.32], [0.173, 0.13]]) { const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = f; lg.gain.value = depth; lfo.connect(lg); lg.connect(swell.gain); lfo.start(); }
    swell.connect(sea); if (pan) { sea.connect(pan); pan.connect(out); } else sea.connect(out); src.start();
    // cars going by: the hiss of tyres (the same noise, in a band), louder as a moving car comes near, on the side it is on
    const tyre = ctx.createBiquadFilter(); tyre.type = 'bandpass'; tyre.frequency.value = 520; tyre.Q.value = 0.8; carG = ctx.createGain(); carG.gain.value = 0; carP = ctx.createStereoPanner ? ctx.createStereoPanner() : null; src.connect(tyre); tyre.connect(carG); if (carP) { carG.connect(carP); carP.connect(out); } else carG.connect(out);
    organ = ctx.createGain(); organ.gain.value = 0; organ.connect(out); sync(); }
  // a gull calling: two to four harsh 'kee-ow's, rising then falling, somewhere off to one side
  const gull = (t0, vol) => { const n = 2 + Math.floor(Math.random() * 3), side = Math.random() * 1.4 - 0.7; let t = t0;
    for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, top = 1900 + Math.random() * 400;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(top * 0.68, t); o.frequency.linearRampToValueAtTime(top, t + 0.07); o.frequency.exponentialRampToValueAtTime(top * 0.52, t + 0.34); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 1.6;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.025); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.36); o.connect(f); f.connect(g); if (p) { p.pan.value = side; g.connect(p); p.connect(out); } else g.connect(out); o.start(t); o.stop(t + 0.4);
      t += 0.26 + Math.random() * 0.08; } };
  const note = (semi, t, len, type, vol) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = 261.63 * Math.pow(2, semi / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); g.connect(organ); o.start(t); o.stop(t + len + 0.02); };
  function tick({ shoreDist = 999, oceanPan = 0, carouselDist = 999, carDist = 999, carPan = 0 } = {}) { if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime;
    const k = Math.max(0, Math.min(1, 1 - (carDist - 2.5) / 32)); carG.gain.setTargetAtTime(k * k * 0.45, t, 0.12); if (carP) carP.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, carPan)), t, 0.1);
    if (shoreDist < 160 && t > gullAt) { if (gullAt > 0) gull(t + 0.05, 0.11 * (1 - shoreDist / 160) + 0.02); gullAt = t + 3.5 + Math.random() * 8; }   // (the first time only sets the clock: no call the moment the sound starts)
    const near = Math.max(0, Math.min(1, 1 - (shoreDist - 15) / 420)), c = Math.max(0, Math.min(1, 1 - (carouselDist - 6) / 38));
    sea.gain.setTargetAtTime((0.05 + near * near * 0.6) * (1 - 0.6 * c), t, 0.4); if (pan) pan.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, oceanPan)), t, 0.25);   // quieter indoors by the carousel, so the music carries
    organ.gain.setTargetAtTime(c * c * 0.3, t, 0.3);
    if (c > 0) { if (next < t) next = t + 0.05; while (next < t + 0.25) { const m = TUNE[step % TUNE.length]; if (m != null) { note(m + 12, next, BEAT * 1.6, 'triangle', 0.5); note(m + 24, next, BEAT * 0.9, 'sine', 0.16); } note(BASS[step % BASS.length] - 12, next, BEAT * (step % 3 ? 0.5 : 1.4), 'square', step % 3 ? 0.07 : 0.13); next += BEAT; step++; } } else step = 0; }
  return { start, tick, frame, on(v) { want = v; sync(); }, get wanted() { return want; }, get state() { return ctx ? ctx.state : 'none'; }, get awake() { return awake(); } };
}
