// ASBURY PARK · walk by ear (11 Dec 2026).
// Pick a place and press "Guide me by sound" on its card. A soft chime then plays from the direction of that place: from the left speaker when it is
// on your left, from the right when it is on your right. It rings higher when the place is ahead of you and lower when it is behind you, and it rings
// faster as you get closer. A short spoken hint gives the clock direction and the distance when the direction changes, and every 15 seconds.
// A dull knock means you have walked into a wall or a fence. At the place a rising three-note chime plays and the guide stops by itself.
// (12 Dec 2026) The guide now leads you along the streets (route.js): the chime plays from the next corner, and at each corner a short line says which way
// to turn and onto which street. Walk more than about 30 m off the way and it finds a new way from where you are. For a place close by, or when no way
// along the streets is found, the chime points straight at the place, as before: when a building is in the way, walk round it and follow the chime again.
// Sounds made by hand (in Runway or any studio) are used when they are there, and the built-in ones fill in for the rest: put the files in
// sounds/guide/ (the chimes and the knock) and sounds/voice/ (the spoken parts). RUNWAY-PROMPTS.md lists every file name and what goes in it.
//   const guide = makeGuide({ say, live, feet, router });   guide.start({ u, v, name });   every frame: guide.tick(dt, u, v, yaw, walking);   guide.bump();
export function makeGuide({ say = () => {}, live = () => {}, feet = m => Math.round(m) + ' m', onEnd = () => {}, router = null } = {}) {
  const BASE = new URL('./sounds/', import.meta.url).href, clips = {};   /* name -> AudioBuffer, or false when that file isn't there */
  let ctx = null, out = null, target = null, plan = null, leg = 0, offT = 0, wait = 0, lastHour = 0, hintT = 0, sinceHint = 99, bumpT = 0, quiet = 0;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const waits = {}; function load(n) { if (n in waits) return waits[n]; if (!audio()) return Promise.resolve(); clips[n] = false; return waits[n] = fetch(BASE + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then(buf => { clips[n] = buf; }).catch(() => {}); }
  function clip(n, pan = 0, vol = 1, at = 0) { const b = clips[n]; if (!b || !ctx || ctx.state !== 'running') return 0; const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; s.buffer = b; g.gain.value = vol; s.connect(g); if (p) { p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(out); } else g.connect(out); s.start(ctx.currentTime + at); return b.duration; }
  /* a spoken line: the recorded parts one after another when every part is there, otherwise the device's own voice reads the whole line */
  let talkUntil = 0; function speak(parts, text) { if (parts.every(n => clips[n]) && ctx && ctx.state === 'running') { if (window.speechSynthesis) speechSynthesis.cancel(); let at = Math.max(0, talkUntil - ctx.currentTime); for (const n of parts) at += clip(n, 0, 1, at) + 0.06; talkUntil = ctx.currentTime + at; } else say(text, true); }
  const slug = n => n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const BANDS = [[12, 'very-close', 'Very close'], [23, '50-feet', '50 feet'], [45, '100-feet', '100 feet'], [76, '200-feet', '200 feet'], [107, '300-feet', '300 feet'], [137, '400-feet', '400 feet'], [190, '500-feet', '500 feet'], [300, '750-feet', '750 feet'], [470, 'quarter-mile', 'a quarter of a mile'], [700, 'half-mile', 'half a mile'], [1100, 'three-quarter-mile', 'three quarters of a mile'], [1e9, 'over-a-mile', 'more than a mile']];
  const HOURS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const dirClip = h => h === 12 ? 'straight-ahead' : h === 6 ? 'behind-you' : HOURS[h] + '-oclock', dirText = h => h === 12 ? 'straight ahead' : h === 6 ? 'behind you' : 'at ' + h + " o'clock";
  const COMMON = ['guide/chime-ahead', 'guide/chime-behind', 'guide/arrive', 'guide/bump', 'voice/guiding-you-to', 'voice/you-have-arrived-at', 'voice/guide-stopped', ...BANDS.map(b => 'voice/' + b[1]), ...HOURS.slice(1).map((x, h) => 'voice/' + dirClip(h + 1))];
  function audio() { if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); return ctx; }
  /* one soft bell note: a sine with a quieter octave above, a quick start and a gentle fade, placed left or right */
  function note(freq, pan, vol, at = 0, len = 0.5) { if (!audio() || ctx.state !== 'running') return; const t = ctx.currentTime + at, g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); if (p) { p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(out); } else g.connect(out);
    for (const [m, k] of [[1, 1], [2, 0.28], [3.01, 0.08]]) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq * m; const og = ctx.createGain(); og.gain.value = k; o.connect(og); og.connect(g); o.start(t); o.stop(t + len + 0.05); } }
  function knock() { if (!audio() || ctx.state !== 'running') return; if (clip('guide/bump', 0, 0.9)) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.22); }
  const hourOf = a => ((Math.round(a / (Math.PI / 6)) + 12) % 12) || 12;
  const band = d => BANDS.find(b => d < b[0]);
  function hint(d, h) { const b = band(d), pl = 'voice/place-' + slug(target.name); const c = plan && plan[leg]; if (c && !c.last) { speak(['voice/corner-in', 'voice/' + b[1], 'voice/' + dirClip(h), 'voice/then-' + turnClip(c.turn), 'voice/street-' + slug(c.onto)], 'Next corner, ' + b[2] + ', ' + dirText(h) + ', then ' + turnText(c) + '.'); return; } speak([pl, 'voice/' + b[1], 'voice/' + dirClip(h)], target.name + ', ' + b[2] + ', ' + dirText(h) + '.'); }
  /* the way along the streets: a list of corners from route.js, the last one the place itself */
  const turnClip = t => t === 'straight' ? 'keep-straight' : 'turn-' + t, turnText = c => (c.turn === 'straight' ? 'keep straight onto ' : 'turn ' + c.turn + ' onto ') + c.onto;
  function planFrom(u, v) { plan = null; leg = 0; offT = 0; if (!router || Math.hypot(target.u - u, target.v - v) < 70) return; try { const r = router.route(u, v, target.u, target.v); if (r && r.length > 1 && r.metres < Math.hypot(target.u - u, target.v - v) * 3 + 200) plan = r; } catch (e) { plan = null; } if (plan) plan.slack = offWay(u, v); if (plan) for (const n of ['voice/head-along', 'voice/corner-in', 'voice/new-way', ...['turn-left', 'turn-right', 'keep-straight'].flatMap(t => ['voice/' + t, 'voice/then-' + t]), 'voice/street-' + slug(plan.first || ''), ...plan.filter(c => !c.last).map(c => 'voice/street-' + slug(c.onto))]) load(n); }
  const offWay = (u, v) => { const L = plan.line; let best = 1e9; for (let i = 0; i + 1 < L.length; i++) { const [ax, ay] = L[i], [bx, by] = L[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = clamp(((u - ax) * dx + (v - ay) * dy) / L2, 0, 1); best = Math.min(best, Math.hypot(u - ax - t * dx, v - ay - t * dy)); } return best; };
  return {
    get active() { return !!target; }, get target() { return target; },
    start(t) { audio(); for (const n of COMMON) load(n); target = { u: t.u, v: t.v, name: t.name || 'the place' }; plan = 'new'; load('voice/place-' + slug(target.name)); wait = 0.3; lastHour = 0; hintT = 0; sinceHint = 99; quiet = 3.2; speak(['voice/guiding-you-to', 'voice/place-' + slug(target.name)], 'Guiding you to ' + target.name + '. Follow the chime.'); },
    slug,
    /* any other spoken line (the first-visit tour): waits a moment for its recorded parts, then plays them or reads the text */
    speak(parts, text) { audio(); return Promise.race([Promise.all(parts.map(load)), new Promise(r => setTimeout(r, 1400))]).then(() => speak(parts, text)); },
    now() { sinceHint = 99; lastHour = 0; quiet = 0; },
    stop(silent) { if (!target) return; const n = target.name; target = null; plan = null; if (!silent) { speak(['voice/guide-stopped'], 'Guide stopped.'); live('Stopped guiding to ' + n + '.'); } onEnd(); },
    bump() { if (!target && !this.always) return; const now = performance.now(); if (now - bumpT < 650) return; bumpT = now; knock(); },
    always: false,
    tick(dt, u, v, yaw, walking) { if (!target) return;
      if (plan === 'new') { planFrom(u, v); if (plan) { const first = plan.first || 'the street'; quiet = Math.max(quiet, 2.5); speak(['voice/head-along', 'voice/street-' + slug(first)], 'Head along ' + first + '.'); live('Guiding you along the streets, ' + (plan.length - 1) + (plan.length === 2 ? ' turn.' : ' turns.')); } }
      if (plan && plan.length) { const c = plan[leg];
        if (!c.last && Math.hypot(c.u - u, c.v - v) < 10) { leg++; note(784, 0, 0.18, 0, 0.3); note(988, 0, 0.18, 0.12, 0.4); talkUntil = ctx ? Math.max(talkUntil, ctx.currentTime + 0.5) : 0; const line = turnText(c); speak(['voice/' + turnClip(c.turn), 'voice/street-' + slug(c.onto)], line.charAt(0).toUpperCase() + line.slice(1) + '.'); live(line.charAt(0).toUpperCase() + line.slice(1) + '.'); sinceHint = 0; lastHour = 0; quiet = 2.5; }
        else if (offWay(u, v) > Math.max(30, plan.slack + 20)) { offT += dt; if (offT > 4) { planFrom(u, v); speak(['voice/new-way'], 'Finding a new way.'); live('Finding a new way.'); sinceHint = 0; quiet = 2; } } else offT = 0; }
      const aim = plan && plan.length && !plan[leg].last ? plan[leg] : target;
      const dx = aim.u - u, dz = -(aim.v - v), d = Math.hypot(dx, dz), dPlace = Math.hypot(target.u - u, target.v - v), f = dx * Math.sin(yaw) + dz * Math.cos(yaw), r = -dx * Math.cos(yaw) + dz * Math.sin(yaw), a = Math.atan2(r, f), h = hourOf(a);
      if (dPlace < 7) { const n = target.name, pl = 'voice/place-' + slug(n); target = null; plan = null; if (!clip('guide/arrive')) { note(659, 0, 0.22, 0, 0.45); note(784, 0, 0.22, 0.14, 0.45); note(1047, 0, 0.25, 0.28, 0.9); } talkUntil = ctx ? ctx.currentTime + 0.9 : 0; speak(['voice/you-have-arrived-at', pl], 'You have arrived at ' + n + '.'); live('You have arrived at ' + n + '.'); onEnd(n); return; }
      quiet = Math.max(0, quiet - dt); wait -= dt; sinceHint += dt;
      if (wait <= 0) { wait = clamp(0.35 + d / 140, 0.35, 2.4); const ahead = Math.abs(a) < Math.PI / 2, off = Math.abs(a) < 0.2 ? 0 : Math.sin(a) * 0.95; const vol = clamp(0.26 - d / 2400, 0.1, 0.26); if (!clip(ahead ? 'guide/chime-ahead' : 'guide/chime-behind', off, vol * 3.4)) note(ahead ? (Math.abs(a) < 0.35 ? 988 : 880) : 587, off, vol, 0, ahead ? 0.5 : 0.6); }
      if (quiet <= 0 && ((h !== lastHour && sinceHint > 3.5) || sinceHint > 15)) { lastHour = h; sinceHint = 0; hint(d, h); } } };
}
