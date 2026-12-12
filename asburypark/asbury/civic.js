// ASBURY PARK · public buildings. City buildings and places of worship, each put up by hand in place of the plain block
// or house the map gave it. They are made from the downtown kit (walls, window pictures, ledges: downtown.js hands it over as K)
// and a few pieces of their own: pitched roofs, towers, spires, columns, steps, flagpoles.
// What each is based on: the map outline, Google Maps pins and Street View pictures from Sep–Oct 2025, looked at for shape and
// colour only. No photo is used as a texture, names are plain lettering (signs.js puts them up), nothing here is a logo.
// NOTES.md says what was checked and what is a guess.
//   import { CIVIC_AT, civicSprites, civicRecipes } from './civic.js'      (downtown.js does this)
// Frame: u = metres toward the ocean, v = metres up the boardwalk. A wall's side: S looks down-coast (-v), N up-coast (+v),
// W inland (-u), E toward the ocean (+u). A box is [u0, v0, u1, v1].
const Z2 = [0, 0], SLATE = '#4b525b', CLAY = '#b4553c', COPPER = '#5d9a86', WHITE = '#f1ede3', DARK = '#3a3d42', COURSE = 3.4;

// points inside the map outlines of the public buildings that stand away from downtown (downtown.js claims those outlines)
export const CIVIC_AT = [[-451, -90], [-118, -41], [-135, -72], [-57, 41.5], [-126, 205], [97, -38], [-262, 277], [-24.5, -152.5], [-50, -183], [-49, 397.5], [-393, 165], [-691, -517], [-712, -185], [-719, -650], [72, 26], [-215, -165], [179.5, 905], [100.2, -720.6], [178.8, -653.5]];   // (the last two: step 5f, Ocean Grove)

// ---------- pictures added to the downtown sheet: pointed windows and doors, an engine-house door, belfry slats, a round window ----------
export function civicSprites({ sprite, FR, FR2 }) {
  const ogive = (g, w, h, x = 0, y = 0) => { const s = y + w * 0.866; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, s); g.arc(x + w, s, w, Math.PI, Math.PI * 4 / 3); g.arc(x, s, w, Math.PI * 5 / 3, Math.PI * 2); g.lineTo(x + w, y + h); g.closePath(); };
  const stained = (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a8fbd'); gr.addColorStop(0.55, '#38557f'); gr.addColorStop(1, '#202d4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const pal = ['rgba(184,56,62,.6)', 'rgba(216,172,60,.55)', 'rgba(62,154,142,.5)', 'rgba(126,74,164,.5)']; let k = 0;
    for (let y = 8; y < h; y += 22, k++) for (let x = k % 2 ? 4 : 13, i = 0; x < w; x += 18, i++) { g.fillStyle = pal[(k + i) % 4]; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 6, y); g.lineTo(x, y + 8); g.lineTo(x - 6, y); g.fill(); }
    g.fillStyle = 'rgba(14,18,28,.5)'; for (let y = 19; y < h; y += 22) g.fillRect(0, y, w, 1.4); };
  const leaves = (g, w, h) => { g.fillStyle = '#efece6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.16)'; for (let x = 10; x < w; x += 16) g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(w / 2 - 2, 0, 4, h);
    g.fillStyle = 'rgba(20,20,20,.8)'; for (const y of [h * 0.44, h * 0.82]) { g.fillRect(6, y, w * 0.3, 5); g.fillRect(w - 6 - w * 0.3, y, w * 0.3, 5); } g.fillStyle = '#c9a43a'; g.fillRect(w / 2 - 12, h * 0.64, 6, 16); g.fillRect(w / 2 + 6, h * 0.64, 6, 16); };
  sprite('wGoth', 96, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); ogive(g, w, h); g.clip(); g.fillStyle = FR2; g.fillRect(0, 0, w, h); g.restore(); g.save(); ogive(g, w - 18, h - 20, 9, 11); g.clip(); stained(g, w, h); g.fillStyle = FR; g.fillRect(w / 2 - 2.5, 62, 5, h); g.restore(); g.fillStyle = FR2; g.fillRect(0, h - 10, w, 10); });
  sprite('wGothBig', 224, 336, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); ogive(g, w, h); g.clip(); g.fillStyle = FR2; g.fillRect(0, 0, w, h); g.restore(); g.save(); ogive(g, w - 28, h - 28, 14, 16); g.clip(); stained(g, w, h); g.fillStyle = FR; for (const x of [w / 3, w * 2 / 3]) g.fillRect(x - 3, 156, 6, h); g.fillRect(0, 192, w, 6);
    g.strokeStyle = FR; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, 108, 44, 0, 7); g.stroke(); g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w / 2, 108); g.lineTo(w / 2 + Math.cos(i * Math.PI / 3) * 44, 108 + Math.sin(i * Math.PI / 3) * 44); g.stroke(); } g.restore(); g.fillStyle = FR2; g.fillRect(0, h - 12, w, 12); });
  sprite('doorGoth', 160, 288, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); ogive(g, w, h); g.clip(); leaves(g, w, h); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 10; ogive(g, w, h); g.stroke(); g.restore(); });
  sprite('doorArch', 160, 288, (g, w, h) => { const r = w / 2; g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.moveTo(0, h); g.lineTo(0, r); g.arc(r, r, r, Math.PI, 0); g.lineTo(w, h); g.closePath(); g.clip(); leaves(g, w, h); g.fillStyle = '#2b3a46'; g.fillRect(0, 0, w, r - 4); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, r - 4, w, 7); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, h); g.lineTo(0, r); g.arc(r, r, r, Math.PI, 0); g.lineTo(w, h); g.stroke(); g.restore(); });
  sprite('engine', 224, 224, (g, w, h) => { g.fillStyle = '#f2efe9'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < h; y += h / 5) g.fillRect(0, y, w, 3); for (let i = 0; i < 4; i++) { g.fillStyle = '#2b3a46'; g.fillRect(16 + i * (w - 24) / 4, h / 5 + 8, (w - 24) / 4 - 8, h / 5 - 14); } g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); });
  sprite('louvre', 64, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); ogive(g, w, h); g.clip(); g.fillStyle = '#2a2927'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d776c'; for (let y = 30; y < h; y += 16) g.fillRect(4, y, w - 8, 7); g.restore(); });
  sprite('wRound', 112, 112, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = FR2; g.beginPath(); g.arc(56, 56, 55, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(56, 56, 44, 0, 7); g.clip(); stained(g, w, h); g.strokeStyle = FR; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const cx = Math.cos(i * Math.PI / 4) * 44, cy = Math.sin(i * Math.PI / 4) * 44; g.beginPath(); g.moveTo(56 - cx, 56 - cy); g.lineTo(56 + cx, 56 + cy); g.stroke(); } g.restore(); g.fillStyle = FR; g.beginPath(); g.arc(56, 56, 9, 0, 7); g.fill(); });
}

// ---------- the pieces ----------
const sideOf = F => (Math.abs(F.n[0]) > Math.abs(F.n[1]) ? (F.n[0] > 0 ? 'E' : 'W') : F.n[1] > 0 ? 'N' : 'S');
// a pitched roof over a box. The ridge runs along 'u' or 'v'. Each end (low coordinate first) is a gable 'g' (the wall carries on up to the ridge),
// open 'o' (the same shape with no wall: it runs into another roof) or a hip 'h'. o.gab = [low, high]: the wall material and colour of each gable.
function roof(K, bx, y, rise, axis, col, o = {}) {
  const [u0, v0, u1, v1] = bx, over = o.over ?? 0.45, ends = o.ends || 'gg', c = K.rgb(col), R = K.S.clap, au = axis === 'u', [s0, s1, t0, t1] = au ? [u0, u1, v0, v1] : [v0, v1, u0, u1];
  const P = au ? (s, t, yy) => K.P3(s, t, yy) : (s, t, yy) => K.P3(t, s, yy), tm = (t0 + t1) / 2, hw = (t1 - t0) / 2, k = rise / hw, yo = y - over * k, yr = y + rise, run = Math.min(hw, (s1 - s0) / 2);
  const ea = s0 - over, eb = s1 + over, ra = ends[0] === 'h' ? s0 + run : ea, rb = ends[1] === 'h' ? s1 - run : eb, sl = Math.hypot(hw + over, rise + over * k) / COURSE, hl = Math.hypot(run + over, rise + over * k) / COURSE;
  R.quad(P(ea, t0 - over, yo), P(eb, t0 - over, yo), P(rb, tm, yr), P(ra, tm, yr), [ea, 0], [eb, 0], [rb, sl], [ra, sl], c);
  R.quad(P(eb, t1 + over, yo), P(ea, t1 + over, yo), P(ra, tm, yr), P(rb, tm, yr), [eb, 0], [ea, 0], [ra, sl], [rb, sl], c);
  const end = (i, s, e, r) => { const kind = ends[i]; if (kind === 'h') { R.tri(P(e, t1 + over, yo), P(e, t0 - over, yo), P(r, tm, yr), [t1, 0], [t0, 0], [tm, hl], c); return; } if (kind !== 'g') return;
    const gb = (o.gab && o.gab[i]) || { wall: o.wall, col: o.wallCol }, W = K.S[gb.wall] || K.S.plain, [tw, th] = K.TILE[gb.wall] || [0, 0], uv = (t, yy) => [tw ? t / tw : 0, th ? yy / th : 0];
    W.tri(P(s, t0, y), P(s, t1, y), P(s, tm, yr), uv(t0, y), uv(t1, y), uv(tm, yr), K.rgb(gb.col || '#ffffff')); };
  end(0, s0, ea, ra); end(1, s1, eb, rb); }
// a pointed roof on a square (n = 4) or eight-sided base
function spire(K, cu, cv, half, y, h, col, n = 4) { const c = K.rgb(col), top = K.P3(cu, cv, y + h), r = n === 4 ? half * Math.SQRT2 : half, a0 = n === 4 ? Math.PI / 4 : Math.PI / 8;
  for (let i = 0; i < n; i++) { const a = a0 + i * 2 * Math.PI / n, b = a0 + (i + 1) * 2 * Math.PI / n; K.S.plain.tri(K.P3(cu + Math.cos(a) * r, cv + Math.sin(a) * r, y), K.P3(cu + Math.cos(b) * r, cv + Math.sin(b) * r, y), top, Z2, Z2, Z2, c); } }
// a round-ish post or drum: n flat sides
function drum(K, cu, cv, r, y0, y1, col, n = 8) { const c = K.rgb(col); for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = (i + 1) * 2 * Math.PI / n, pu = cu + Math.cos(a) * r, pv = cv + Math.sin(a) * r, qu = cu + Math.cos(b) * r, qv = cv + Math.sin(b) * r; K.flat(K.P3(pu, pv, y0), K.P3(qu, qv, y0), K.P3(qu, qv, y1), K.P3(pu, pv, y1), c); } }
// a row of the same window along a wall: n of them, w wide, from y0 up to y1 (pad = bare wall at each end, skip(i) leaves one out)
const row = (K, F, pic, n, w, y0, y1, tint, pad = 0, skip = null) => { const span = F.W - pad * 2; for (let i = 0; i < n; i++) { if (skip && skip(i, n)) continue; const c = pad + (i + 0.5) * span / n; K.spr(F, pic, c - w / 2, c + w / 2, y0, y1, 0.05, tint); } };
// buttresses between the windows of a stone wall, stepped in half way up
const butts = (K, F, n, y, L, pad = 0) => { const span = F.W - pad * 2; for (let i = 0; i <= n; i++) { const d = Math.max(0.36, Math.min(F.W - 0.36, pad + i * span / n)); K.ledge(F, d - 0.32, d + 0.32, 0, y * 0.55, 0.55, L.wallC, 0, L); K.ledge(F, d - 0.26, d + 0.26, y * 0.55, y, 0.3, L.wallC, 0, L); } };
// battlements round the top of a wall
const battle = (K, pts, L) => { const n = pts.length / 2; for (let i = 0; i < n; i++) { const F = K.frame([pts[2 * i], pts[2 * i + 1]], [pts[(2 * i + 2) % (2 * n)], pts[(2 * i + 3) % (2 * n)]]), m = Math.max(3, Math.round(F.W / 1.5)) | 1, w = F.W / m; for (let j = 0; j < m; j += 2) { K.ledge(F, j * w, (j + 1) * w, L.h, L.h + 0.7, 0.3, K.mul(L.wallC, 0.97), -0.3, L, 'b'); K.rect(K.S.plain, F, j * w, (j + 1) * w, L.h, L.h + 0.7, -0.3, K.mul(L.wallC, 0.8)); } } };
// steps down from a wall or a porch: n of them between d0 and d1, the top one starting o0 out from the wall
function steps(K, F, d0, d1, n, o0, col, rise = 0.18, tread = 0.34) { const c = K.rgb(col); for (let i = 0; i < n; i++) K.ledge(F, d0, d1, 0, (n - i) * rise, tread, K.mul(c, 1 - i * 0.025), o0 + i * tread, null, 'b');
  K.town.addObstacle([...F.at(d0, 0), ...F.at(d1, 0), ...F.at(d1, o0 + n * tread), ...F.at(d0, o0 + n * tread)], 'f', 1); }
// a porch of n columns standing "out" from a wall between d0 and d1, on a floor yF high, carrying a beam at yT
function portico(K, F, d0, d1, out, n, yF, yT, o = {}) { const col = o.col || WHITE, c = K.rgb(col), r = o.r || 0.36; K.ledge(F, d0 - 0.3, d1 + 0.3, 0, yF, out + 0.4, K.rgb(o.floor || '#bdb7aa'));
  for (let i = 0; i < n; i++) { const d = d0 + r + 0.15 + i * (d1 - d0 - 2 * r - 0.3) / (n - 1), [cu, cv] = F.at(d, out - r - 0.1); drum(K, cu, cv, r, yF, yT, col, 8); for (const y of [yF, yT - 0.22]) K.ledge(F, d - r - 0.1, d + r + 0.1, y, y + 0.22, 2 * r + 0.2, c, out - 2 * r - 0.2); }
  K.ledge(F, d0 - 0.2, d1 + 0.2, yT, yT + 0.7, out + 0.15, c); K.town.addObstacle([...F.at(d0 - 0.3, 0), ...F.at(d1 + 0.3, 0), ...F.at(d1 + 0.3, out + 0.4), ...F.at(d0 - 0.3, out + 0.4)], 'f', 1); }
// a cross on a gable or a spire (its arm runs along u, or along v)
const cross = (K, cu, cv, y, h, col, alongU = true) => { const c = K.rgb(col), a = h * 0.3, ya = y + h * 0.62; K.block(cu - 0.08, cv - 0.08, cu + 0.08, cv + 0.08, y, y + h, c); if (alongU) K.block(cu - a, cv - 0.08, cu + a, cv + 0.08, ya, ya + 0.16, c); else K.block(cu - 0.08, cv - a, cu + 0.08, cv + a, ya, ya + 0.16, c); };
// a plain striped flag flying from (u, v) toward dir, its top edge at y
function flag(K, u, v, y, dir) { const F = K.frame([u, v], [u + dir[0] * 2.3, v + dir[1] * 2.3]), R = K.rgb('#b3261e'), Wt = K.rgb('#f4f1ea'), B = K.rgb('#27397a'), sh = 1.4 / 7, cut = [0, 0.38, 0.76, 0.95, 1.34, 1.82, 2.3], fl = K.S.flag || K.S.plain;   /* (fl: the cloth that moves in the wind; the texture's x runs from the pole, 0, to the free edge, 1) */
  for (let i = 0; i < 7; i++) for (let j = 0; j + 1 < cut.length; j++) { if (i < 4 && cut[j + 1] <= 0.95) continue; K.rect(fl, F, cut[j], cut[j + 1], y - (i + 1) * sh, y - i * sh, 0, i % 2 ? Wt : R, 2.3, 0); } for (let j = 0; j + 1 < cut.length && cut[j + 1] <= 0.95; j++) K.rect(fl, F, cut[j], cut[j + 1], y - 4 * sh, y, 0, B, 2.3, 0); }
function flagpole(K, u, v, h, dir = [1, 0]) { K.block(u - 0.07, v - 0.07, u + 0.07, v + 0.07, 0, h, K.rgb('#c9ccd0')); K.block(u - 0.3, v - 0.3, u + 0.3, v + 0.3, 0, 0.3, K.rgb('#a8a296')); flag(K, u, v, h - 0.15, dir); K.town.addObstacle([u - 0.3, v - 0.3, u + 0.3, v - 0.3, u + 0.3, v + 0.3, u - 0.3, v + 0.3], 'f', 3); }
// a car park: a sheet of asphalt with rows of painted stalls (rows = the u of each row's middle; stalls lie side by side along v)
function lot(K, u0, v0, u1, v1, rows) { K.block(u0, v0, u1, v1, 0, 0.05, K.rgb('#5d5f62')); const W = K.rgb('#e9e7df'), y = 0.062; for (const u of rows) for (let v = v0 + 2; v <= v1 - 1.9; v += 2.6) { K.flat(K.P3(u - 2.5, v - 0.06, y), K.P3(u + 2.5, v - 0.06, y), K.P3(u + 2.5, v + 0.06, y), K.P3(u - 2.5, v + 0.06, y), W); if (K.town.stalls && v + 2.6 <= v1 - 1.9) K.town.stalls.push([u, v + 1.3]); } }   // (town.stalls: where cars.js may park a car)
// a steeple on a roof: square stages one on another ([half-width, height, colour, picture on its four faces]), then a spire [half-width, height, colour, sides]
function steeple(K, cu, cv, y, stages, sp) { for (const [half, h, col, pic] of stages) { const c = K.rgb(col); K.block(cu - half, cv - half, cu + half, cv + half, y, y + h, c); K.block(cu - half - 0.12, cv - half - 0.12, cu + half + 0.12, cv + half + 0.12, y + h - 0.16, y + h, c);
    if (pic) { const q = [[cu - half, cv - half], [cu + half, cv - half], [cu + half, cv + half], [cu - half, cv + half]]; for (let i = 0; i < 4; i++) { const F = K.frame(q[i], q[(i + 1) % 4]); K.spr(F, pic, F.W / 2 - half * 0.42, F.W / 2 + half * 0.42, y + h * 0.16, y + h * 0.88, 0.03, K.WHITE); } } y += h; }
  spire(K, cu, cv, sp[0], y, sp[1], sp[2], sp[3] || 4); return y + sp[1]; }

// one rectangular part of a building: four walls from the kit, a pitched roof (rise > 0) or a flat one, and what goes on each wall.
// o.all(F, L, K, side) runs on every wall, o.deco[side](F, L, K) on one; o.roofUp(L, K) stands things on the roof.
function hall(K, o) { const [u0, v0, u1, v1] = o.box, wall = o.wall || 'brick', top = o.top || 0;
  return K.building(K.box(u0, v0, u1, v1), { free: true, rearLook: false, sf: 'none', fl: 0, g: o.eave, top, par: o.par ?? 0, cornice: o.cornice || 'none', cornCol: o.cornCol, noUnits: true, wall, col: o.col, trim: o.trim || WHITE, sash: o.sash, base: o.base || 0, baseCol: o.baseCol, roof: o.flat || '#8f9296', signY: o.signY, signOut: o.signOut,
    extra: (F, L) => { const s = sideOf(F); if (o.all) o.all(F, L, K, s); if (o.deco && o.deco[s]) o.deco[s](F, L, K); },
    roofExtra: (pts, L) => { if (o.rise) roof(K, o.roofBox || o.box, o.eave + top, o.rise, o.ridge, o.roofCol || SLATE, { ends: o.ends, over: o.over, wall, wallCol: o.col, gab: o.gab }); if (o.roofUp) o.roofUp(L, K); } }); }
// a square tower: corner buttresses, slatted belfry openings near the top, then battlements or a spire
function tower(K, o) { const [u0, v0, u1, v1] = o.box, h = o.h, lt = K.rgb(o.trim || '#d5d0c4');
  return K.building(K.box(u0, v0, u1, v1), { free: true, rearLook: false, sf: 'none', fl: 0, g: h, top: 0, par: o.spire ? 0 : 0.9, cornice: 'none', noUnits: true, wall: o.wall || 'rock', col: o.col, trim: o.trim || '#d5d0c4', base: o.base || 0.6, baseCol: o.baseCol, roof: '#6f7377',
    extra: (F, L) => { const s = sideOf(F), c = F.W / 2; for (const e of [0.36, F.W - 0.36]) K.ledge(F, e - 0.36, e + 0.36, 0, h * 0.62, 0.36, L.wallC, 0, L); K.ledge(F, -0.05, F.W + 0.05, h - 4.9, h - 4.7, 0.1, lt, 0, null, 'e'); K.spr(F, 'louvre', c - 0.7, c + 0.7, h - 4.3, h - 1.1, 0.05, K.WHITE);
      if (o.mid !== false) K.spr(F, 'wGoth', c - 0.5, c + 0.5, h * 0.38, h * 0.38 + 2.6, 0.05, lt); if (o.deco && o.deco[s]) o.deco[s](F, L, K); },
    roofExtra: (pts, L) => { if (o.spire) spire(K, (u0 + u1) / 2, (v0 + v1) / 2, (u1 - u0) / 2 + 0.25, h, o.spire, o.spireCol || SLATE, 4); else battle(K, pts, L); } }); }

// ---------- the city buildings ----------
// Fire headquarters, 800 Main St: a two-storey red-brick firehouse, red engine doors at the north end, six white windows upstairs,
// a hipped slate roof with a white gable over the engine bays and two dormers. (Seen from Main Street; its back and its yard are guesses.)
function fireHouse(K) { const RED = '#96473a', TR = '#f1ede2', tr = K.rgb(TR), u0 = -462.5, u1 = -447.5, v0 = -97, v1 = -77, G = 4.5, E = 7.9, ENG = K.rgb('#b3261e');
  K.building(K.box(u0, v0, u1, v1), { free: true, rearLook: false, sf: 'none', g: G, fl: 1, fh: E - G, top: 0, par: 0, cornice: 'none', noUnits: true, col: RED, trim: TR, win: 'none', belt: [0], base: 0.5, baseCol: '#7d3c31', signY: 4.64,
    extra: (F, L) => { const s = sideOf(F);
      if (s === 'W') { for (const d of [0.9, 5.6]) { K.ledge(F, d - 0.25, d + 4.25, 0, 3.95, 0.1, tr); K.spr(F, 'engine', d, d + 4, 0, 3.7, 0.12, ENG); } K.spr(F, 'doorW', 10.9, 12.0, 0, 2.5, 0.06, ENG); K.spr(F, 'doorW', 15.1, 16.2, 0, 2.5, 0.06, tr);
        for (const d of [13.6, 17.9]) K.spr(F, 'w66', d - 0.6, d + 0.6, 1.3, 3.4, 0.05, tr); row(K, F, 'w66', 6, 1.15, 5.8, 7.5, tr, 0.6); }
      else if (s === 'E') row(K, F, 'w66', 5, 1.1, 5.8, 7.5, tr, 1); else { row(K, F, 'w66', 3, 1.1, 5.8, 7.5, tr, 1.2); row(K, F, 'w66', 3, 1.1, 1.3, 3.4, tr, 1.2); } },
    roofExtra: () => { roof(K, [u0, v0, u1, v1], E, 3.0, 'v', SLATE, { ends: 'hh', over: 0.55 });
      roof(K, [u0 - 0.25, v1 - 7.6, u0 + 7.5, v1], E, 2.7, 'u', SLATE, { ends: 'gh', over: 0.4, wall: 'clap', wallCol: TR }); const G2 = K.frame([u0 - 0.25, v1], [u0 - 0.25, v1 - 7.6]); for (const d of [3.05, 4.55]) K.spr(G2, 'w11p', d - 0.4, d + 0.4, E + 0.5, E + 1.6, 0.05, tr);
      for (const vc of [-87, -91.3]) { K.block(u0 + 1.7, vc - 0.8, u0 + 5, vc + 0.8, E + 0.5, E + 1.95, tr, false); roof(K, [u0 + 1.6, vc - 0.9, u0 + 5.2, vc + 0.9], E + 1.95, 0.7, 'u', SLATE, { ends: 'hh', over: 0.15 }); K.spr(K.frame([u0 + 1.7, vc + 0.8], [u0 + 1.7, vc - 0.8]), 'w66', 0.3, 1.3, E + 0.7, E + 1.8, 0.04, tr); }
      K.block(-455.05, -87.05, -454.95, -86.95, E + 3, E + 7.4, K.rgb('#c9ccd0'), false); flag(K, -455, -87, E + 7.3, [0, -1]); } });
  K.building(K.box(u1 - 0.1, v0, -438.5, v1), { free: true, rearLook: false, sf: 'none', fl: 0, g: 4.3, top: 0.5, cornice: 'coping', cornCol: TR, col: RED, trim: TR, sash: '#3a3f45', gWin: 'wSteel', bayW: 4.2, base: 0.5, baseCol: '#7d3c31' }); }

// The Public Library, 500 1st Ave: a white building on a raised basement under a dark hipped roof, round-arched windows, and toward
// Grand Avenue a middle bay under its own gable with one big arched window over the door and a green canopy.
function library(K) { const u0 = -127, v0 = -58.5, u1 = -109.5, v1 = -24, WH = '#f7f4ee', TR = '#fbf9f4', tr = K.rgb(TR), E = 6.8, B = 1.3, RF = '#474b52', vm = (v0 + v1) / 2;
  hall(K, { box: [u0, v0, u1, v1], wall: 'brick', col: WH, trim: TR, sash: TR, eave: E, rise: 3.1, ridge: 'v', ends: 'hh', roofCol: RF, over: 0.6, base: B, baseCol: '#c9c2b2',
    all: (F, L, K2, s) => { K.ledge(F, -0.05, F.W + 0.05, E - 0.5, E - 0.28, 0.12, tr, 0, null, 'e'); if (s === 'E') return; const n = Math.round(F.W / 4.3); row(K, F, 'wArch', n, 1.45, 2.3, 5.6, tr, 0.8); row(K, F, 'wPane', n, 1.0, 0.3, 1.05, tr, 0.8); },
    deco: { E: F => { for (const d of [3.4, 8.2, F.W - 8.2, F.W - 3.4]) { K.spr(F, 'wArch', d - 0.75, d + 0.75, 2.3, 5.6, 0.05, tr); K.spr(F, 'wPane', d - 0.5, d + 0.5, 0.3, 1.05, 0.05, tr); } } },
    roofUp: () => { for (const v of [v0 + 9, v1 - 9]) K.block(u0 + 7.4, v - 0.5, u0 + 8.4, v + 0.5, E + 2, E + 4.7, K.rgb('#d9d3c6')); } });
  hall(K, { box: [u1 - 0.5, vm - 4.5, u1 + 1.2, vm + 4.5], wall: 'brick', col: WH, trim: TR, sash: TR, eave: 7.7, rise: 2.5, ridge: 'u', ends: 'hg', roofCol: RF, over: 0.5, base: B, baseCol: '#c9c2b2',
    deco: { E: F => { const c = F.W / 2; K.spr(F, 'wSteel', c - 1.6, c + 1.6, 4.55, 6.6, 0.05, tr); K.spr(F, 'fan', c - 1.6, c + 1.6, 6.6, 8.2, 0.05, tr); K.ledge(F, c - 1.5, c + 1.5, B, B + 2.75, 0.1, tr); K.spr(F, 'door2', c - 1.05, c + 1.05, B, B + 2.5, 0.12, K.rgb('#55705f')); K.awning(F, c - 1.7, c + 1.7, B + 3.0, 1.3, K.rgb('#2f6b4a')); steps(K, F, c - 1.9, c + 1.9, 6, 0, '#cfc9bb', B / 6, 0.34); } } });
  K.block(u1 + 3.3, vm - 1.2, -96, vm + 1.2, 0, 0.06, K.rgb('#d6d1c6')); }

// The Post Office, 801 Bangs Ave at Main Street: pale stone, tall round-arched windows with small square ones above, and a red clay tile roof
// with a deep eave. (The red roof and the arches were seen from Main Street; the doorway on Bangs and the plain back are guesses.)
function postOffice(K) { const u0 = -544.5, v0 = -441, u1 = -504, v1 = -397, E = 9.0, bz = K.rgb('#5a4a38');
  K.building(K.box(u0, v0, u1, v1), { free: true, face: [0.7071, -0.7071], wall: 'ashlar', col: '#e6dfcd', trim: '#efe9da', sash: '#2a2d31', sf: 'none', g: 1.3, base: 1.3, fl: 2, fh: 2.6, top: 2.5, par: 0, cornice: 'none', giant: 'wBank', giantW: 2.3, giantY0: 1.75, bayW: 4.6, noUnits: true, rearLook: { wall: 'brick', col: '#b9a288' }, signY: 6.2,
    extra: (F, L) => { const nb = Math.max(1, Math.round(F.W / L.bayW)), bw = F.W / nb; K.ledge(F, -0.05, F.W + 0.05, 6.72, 6.92, 0.1, L.trimC, 0, null, 'e'); for (let j = 0; j < nb; j++) K.spr(F, 'w11p', (j + 0.5) * bw - 0.5, (j + 0.5) * bw + 0.5, 7.3, 8.45, 0.05, L.sashC);
      if (sideOf(F) === 'S') { const c = (Math.floor(nb / 2) + 0.5) * bw; K.ledge(F, c - 1.6, c + 1.6, 0, 4.45, 0.16, L.trimC); K.spr(F, 'doorArch', c - 1.15, c + 1.15, 1.3, 4.3, 0.18, bz); steps(K, F, c - 2.6, c + 2.6, 6, 0, '#d9d2c0', 1.3 / 6, 0.36); } },
    roofExtra: () => { roof(K, [u0, v0, u1, v0 + 17], E, 2.8, 'u', CLAY, { ends: 'hh', over: 0.75 }); roof(K, [u1 - 17, v0, u1, v1], E, 2.8, 'v', CLAY, { ends: 'hh', over: 0.75 }); } });
  flagpole(K, -500.5, -446.5, 9.5, [1, 0]); }

// The Municipal Complex, 1 Municipal Plaza (City Hall, the police, the court): two flat-roofed blocks of brown brick joined by a lower link
// with the way in, set back from Main Street behind the car park. Pairs of tall dark windows upstairs, a pale band between the floors,
// a teal wall painting by the door (a plain teal panel here: the real mural is not copied), a tall flagpole out front.
function municipal(K) { const BR = '#9a7355', BAND = '#d9d2c2', DK = '#2a2d31', TEAL = K.rgb('#2f9aa0'), T2 = K.rgb('#7fd0cf');
  const look = { free: true, rearLook: false, wall: 'brick', col: BR, trim: BAND, sash: DK, sf: 'none', g: 3.7, fl: 1, fh: 3.9, top: 0.9, cornice: 'coping', cornCol: DARK, belt: [0], win: '11', per: 2, bayW: 5.0, base: 0.5, baseCol: '#7d5d45', gWin: 'wChi', signY: 3.3 };
  const panel = (F, d0, d1) => { K.rect(K.S.plain, F, d0, d1, 0.7, 7.5, 0.06, TEAL); K.rect(K.S.plain, F, d0 + 0.5, d1 - 0.5, 3.1, 3.6, 0.08, T2); K.rect(K.S.plain, F, d0 + 0.5, d1 - 0.5, 4.6, 4.9, 0.08, T2); };
  K.building(K.box(-553.5, -516, -528.5, -486), look);
  K.building(K.box(-553.5, -576, -528.5, -532), { ...look, extra: F => { const s = sideOf(F); if (s === 'E') panel(F, F.W - 6.2, F.W - 0.5); if (s === 'N') panel(F, 0.5, 5.2); } });
  K.building(K.box(-551, -532.1, -534, -515.9), { free: true, rearLook: false, wall: 'brick', col: BR, trim: BAND, sash: DK, sf: 'none', g: 5.0, fl: 0, top: 0.5, cornice: 'coping', cornCol: DARK, base: 0.4, baseCol: '#7d5d45', gWin: 'wSteel', bayW: 3.3, doorAt: 0.5, doorW: 2.4, doorCol: '#8a8f94', signY: 3.75, noUnits: true });
  lot(K, -526.6, -574, -491.5, -489.5, [-521, -509.5, -506.5, -495]); K.block(-504.4, -525.4, -501.6, -522.6, 0, 0.1, K.rgb('#8fae6f')); flagpole(K, -503, -524, 11, [0, -1]); }

// The train station (NJ Transit, the James J. Howard Transportation Center, opened 1985), east of the tracks at the foot of Cookman Avenue, just south of
// City Hall. Checked on 1 Dec 2026 against an air picture and a written description with photographs (subwaynut.com): a brick building whose flat roof
// floats on a band of high windows; a short covered walk to the New York-bound platform beside it; two high side platforms, the east one roofed along
// its southern half; small shelters over the stairs of the tunnel under the tracks. Not seen from the street: colours of the steel and the roof are a guess.
function station(K) { const CONC = K.rgb('#b9b5aa'), ST = K.rgb('#3d4a4c'), YEL = K.rgb('#e2b93b'), GL = K.rgb('#8fa3ad'), u0 = -558, v0 = -646, u1 = -537, v1 = -615, yW = 4.2, yG = 5.4;
  K.building(K.box(u0, v0, u1, v1), { free: true, rearLook: false, wall: 'brick', col: '#9a6a52', trim: '#d9d2c2', sash: '#2a2d31', sf: 'none', g: yW, fl: 0, top: 0, par: 0, cornice: 'none', base: 0.5, baseCol: '#7d5d45', gWin: 'wSteel', bayW: 4.2, noUnits: true, signY: 2.45,
    extra: F => { const s = sideOf(F); if (s === 'E' || s === 'W') K.spr(F, 'door2', F.W / 2 - 1.1, F.W / 2 + 1.1, 0, 2.6, 0.07, K.rgb('#8a8f94')); } });
  const q = [[u0 + 0.3, v0 + 0.3], [u1 - 0.3, v0 + 0.3], [u1 - 0.3, v1 - 0.3], [u0 + 0.3, v1 - 0.3]];   // the band of high windows, then the roof that sails out over the walls
  for (let i = 0; i < 4; i++) { const F = K.frame(q[i], q[(i + 1) % 4]), n = Math.round(F.W / 2.4), w = F.W / n; K.rect(K.S.plain, F, 0, F.W, yW, yG, 0, K.rgb('#2f3d47')); for (let j = 0; j < n; j++) K.spr(F, 'wPane', j * w + 0.1, (j + 1) * w - 0.1, yW + 0.08, yG - 0.08, 0.03, K.rgb('#7f97a5')); }
  K.block(u0 - 1.1, v0 - 1.1, u1 + 1.1, v1 + 1.1, yG, yG + 0.42, K.rgb('#d9d6cc'));
  const PE = [-569.6, -722, -565.4, -612], PW = [-582.9, -722, -578.9, -612];   // the two platforms (the rails run at u = -572.5 and -576)
  for (const [P, edge] of [[PE, PE[0]], [PW, PW[2] - 0.45]]) { K.block(P[0], P[1], P[2], P[3], 0, 1.2, CONC); K.block(edge, P[1], edge + 0.45, P[3], 1.2, 1.23, YEL); K.town.addObstacle(K.box(P[0], P[1], P[2], P[3]), 'h', 1.2);
    const a = P[0] + 0.4, b = P[2] - 0.4; K.block(a, -622, b, -616.5, 1.2, 3.8, GL); K.block(a - 0.25, -622.25, b + 0.25, -616.25, 3.8, 4.0, ST); }   // (a shelter over the tunnel stairs on each)
  K.block(PE[0] - 0.3, -722, PE[2] + 0.5, -662, 4.3, 4.5, ST); for (let v = -719; v <= -664; v += 9) K.block(-567.62, v - 0.12, -567.38, v + 0.12, 1.2, 4.3, ST);   // the roof over the southern half of the east platform
  K.block(PE[2], -632.6, u0, -628.4, 3.0, 3.18, ST); for (const v of [-632.5, -628.7]) K.block(-561.9, v, -561.7, v + 0.2, 0, 3.0, ST);   // the covered walk from the building to the platform
  for (let k = 0; k < 3; k++) K.block(PE[2], -633, PE[2] + 0.9 * (3 - k), -628, 0, 0.3 * (k + 1), CONC);
  // the bus shelter across the drive, at the end of the walk from Main Street: a glass back, a thin dark roof on four posts, a bench (its shape is a guess: only its place is from the air view)
  { const a = -521.6, b = -519.4, c = -664, d = -659; K.block(b - 0.08, c, b, d, 0.25, 2.3, GL); K.block(a - 0.2, c - 0.2, b + 0.2, d + 0.2, 2.4, 2.52, ST); for (const [u, v] of [[a, c], [a, d - 0.1], [b - 0.1, c], [b - 0.1, d - 0.1]]) K.block(u, v, u + 0.1, v + 0.1, 0, 2.4, ST, false); K.block(b - 0.7, c + 0.6, b - 0.25, d - 0.6, 0.4, 0.5, K.rgb('#a77b4f')); K.town.addObstacle(K.box(b - 0.8, c, b, d), 'f', 2.5); } }

// ---------- the places of worship ----------
// Trinity Church (Episcopal), 503 Asbury Ave at Grand Ave: grey stone, a square tower with red doors toward Asbury Avenue, the nave's gable
// and great pointed window toward Grand Avenue, and a low red-brick parish hall with a white doorway to the west.
function trinity(K) { const ST = '#9b9a93', LT = '#d6d1c4', lt = K.rgb(LT), E = 8.2, BASE = '#84837c';
  hall(K, { box: [-147.5, -80, -109, -63.5], wall: 'rock', col: ST, trim: LT, eave: E, rise: 6.0, ridge: 'u', ends: 'gg', over: 0.4, base: 0.6, baseCol: BASE,
    deco: { E: (F, L) => { const c = F.W / 2; K.spr(F, 'wGothBig', c - 2.3, c + 2.3, 3.4, 10.3, 0.05, lt); for (const e of [0.4, F.W - 0.4]) K.ledge(F, e - 0.4, e + 0.4, 0, E, 0.5, L.wallC, 0, L); },
      N: (F, L) => { row(K, F, 'wGoth', 7, 1.25, 2.6, 6.2, lt, 1.2); butts(K, F, 7, E - 0.6, L, 1.2); }, S: (F, L) => { row(K, F, 'wGoth', 7, 1.25, 2.6, 6.2, lt, 1.2, i => i > 3); butts(K, F, 7, E - 0.6, L, 1.2); },
      W: F => K.spr(F, 'wRound', F.W / 2 - 1.3, F.W / 2 + 1.3, E + 0.8, E + 3.4, 0.05, lt) },
    roofUp: () => cross(K, -109, -71.75, E + 6.0, 1.5, DARK, false) });
  tower(K, { box: [-121.5, -97, -113.5, -89.2], h: 19.5, wall: 'rock', col: ST, trim: LT, baseCol: BASE, deco: { S: F => { const c = F.W / 2; K.ledge(F, c - 1.45, c + 1.45, 0, 4.4, 0.14, lt); K.spr(F, 'doorGoth', c - 1.1, c + 1.1, 0.36, 4.2, 0.16, K.rgb('#b3261e')); steps(K, F, c - 1.6, c + 1.6, 2, 0, '#a9a69c'); } } });
  hall(K, { box: [-127, -89.4, -111.5, -79.8], roofBox: [-127, -89.4, -111.5, -75], wall: 'rock', col: ST, trim: LT, eave: 7.0, rise: 4.6, ridge: 'v', ends: 'go', over: 0.3, base: 0.6, baseCol: BASE,
    deco: { W: F => row(K, F, 'wGoth', 2, 1.1, 2.4, 5.6, lt, 0.8), E: F => row(K, F, 'wGoth', 2, 1.1, 2.4, 5.6, lt, 0.8), S: F => K.spr(F, 'wGoth', 2.1, 3.3, 2.4, 5.8, 0.05, lt) } });
  hall(K, { box: [-160, -100.5, -147.2, -65], wall: 'brick', col: '#8f4a3c', trim: WHITE, sash: WHITE, eave: 4.6, rise: 3.6, ridge: 'v', ends: 'gg', over: 0.4, base: 0.5,
    all: (F, L, K2, s) => { if (s === 'W') row(K, F, 'w66', 7, 1.15, 1.5, 3.9, L.sashC, 1.5); if (s === 'E') row(K, F, 'w66', 7, 1.15, 1.5, 3.9, L.sashC, 1.5, i => i < 3); },
    deco: { S: (F, L) => { const c = F.W / 2; portico(K, F, c - 2, c + 2, 1.9, 2, 0.3, 3.2, { r: 0.2 }); K.spr(F, 'doorW', c - 0.75, c + 0.75, 0.3, 2.9, 0.06, L.sashC); for (const d of [c - 4, c + 4]) K.spr(F, 'w66', d - 0.6, d + 0.6, 1.5, 3.9, 0.05, L.sashC); K.spr(F, 'wRound', c - 0.6, c + 0.6, 5.6, 6.8, 0.05, L.sashC); steps(K, F, c - 1.6, c + 1.6, 2, 2.3, '#bdb7aa', 0.15); } },
    roofUp: () => steeple(K, -153.6, -83, 7.4, [[0.8, 1.9, WHITE, 'louvre']], [0.95, 1.5, SLATE, 4]) }); }

// First United Methodist Church, 906 Grand Ave at 1st Ave: warm brown brick. Broad steps to a porch of three round arches, a tall square
// middle behind it with three arched windows high up and a small green copper lantern, an apse toward 1st Avenue, a long wing to the north.
function methodist(K) { const BR = '#a67c50', LT = '#dcd2b9', lt = K.rgb(LT), E = 11, BASE = '#86603c', RF = '#6f5a48';
  hall(K, { box: [-69, 31, -45, 52], wall: 'brick', col: BR, trim: LT, eave: E, rise: 2.4, ridge: 'v', ends: 'hh', roofCol: RF, over: 0.5, base: 0.8, baseCol: BASE,
    all: (F, L, K2, s) => { K.ledge(F, -0.05, F.W + 0.05, E - 0.9, E - 0.62, 0.14, lt, 0, null, 'e'); if (s === 'E') row(K, F, 'wArch', 4, 1.5, 3.2, 7.4, lt, 1.5); if (s === 'S') for (const d of [2.8, F.W - 2.8]) K.spr(F, 'wArch', d - 0.7, d + 0.7, 3.2, 7.2, 0.05, lt); },
    deco: { W: F => { const c = F.W / 2; for (const k of [-1, 0, 1]) K.spr(F, 'wArch', c + k * 1.8 - 0.75, c + k * 1.8 + 0.75, 6.7, k ? 9.7 : 10.2, 0.05, lt); for (const d of [2.6, F.W - 2.6]) K.spr(F, 'wArch', d - 0.7, d + 0.7, 2.2, 5.4, 0.05, lt); } },
    roofUp: () => { drum(K, -57, 41.5, 1.25, E + 2.1, E + 4.1, COPPER, 8); spire(K, -57, 41.5, 1.5, E + 4.1, 1.5, COPPER, 8); K.block(-57.07, 41.43, -56.93, 41.57, E + 5.6, E + 6.5, K.rgb(DARK), false); } });
  hall(K, { box: [-73.2, 36.5, -68.8, 46.5], wall: 'brick', col: BR, trim: LT, eave: 5.6, top: 0.6, par: 0.3, cornice: 'coping', cornCol: LT,
    deco: { W: F => { const c = F.W / 2; for (const k of [-1, 0, 1]) K.spr(F, 'arcade', c + k * 3.1 - 1.25, c + k * 3.1 + 1.25, 0.9, 5.0, 0.05, K.WHITE); K.ledge(F, -0.05, F.W + 0.05, 0, 0.9, 0.06, K.rgb('#b9b2a2')); steps(K, F, 0.3, F.W - 0.3, 5, 0, '#b9b2a2'); } } });
  hall(K, { box: [-63, 23, -51, 31.3], wall: 'brick', col: BR, trim: LT, eave: 8, rise: 1.8, ridge: 'u', ends: 'hh', roofCol: RF, base: 0.8, baseCol: BASE, deco: { S: F => row(K, F, 'wArch', 3, 1.2, 3.0, 6.4, lt, 1), E: F => K.spr(F, 'wArch', F.W / 2 - 0.6, F.W / 2 + 0.6, 3.0, 6.4, 0.05, lt), W: F => K.spr(F, 'wArch', F.W / 2 - 0.6, F.W / 2 + 0.6, 3.0, 6.4, 0.05, lt) } });
  hall(K, { box: [-68, 51.7, -48.5, 69.5], wall: 'brick', col: BR, trim: LT, eave: 7.6, rise: 2.0, ridge: 'u', ends: 'hh', roofCol: RF, base: 0.8, baseCol: BASE,
    all: (F, L, K2, s) => { if (s === 'S') return; const n = Math.max(2, Math.round(F.W / 3.6)); row(K, F, 'wArch', n, 1.2, 4.4, 7.0, lt, 1); row(K, F, 'w11', n, 1.1, 1.3, 3.3, lt, 1); } }); }

// First Baptist Church, 508 3rd Ave at Grand Ave: grey rough stone. A gabled front to 3rd Avenue with one great pointed window,
// a square tower at the Grand Avenue corner, lower halls behind to the west. (The halls are shaped from the map outline, not seen.)
function firstBaptist(K) { const ST = '#8e8e87', LT = '#d3cec2', lt = K.rgb(LT), E = 8, BASE = '#7c7c75', side = skip => (F, L) => { row(K, F, 'wGoth', 5, 1.25, 2.6, 6.2, lt, 1.5, skip); butts(K, F, 5, E - 0.6, L, 1.5); };
  hall(K, { box: [-137.5, 190, -115.5, 219], wall: 'rock', col: ST, trim: LT, eave: E, rise: 6.4, ridge: 'v', ends: 'gg', over: 0.4, base: 0.6, baseCol: BASE,
    deco: { N: (F, L) => { const c = F.W / 2; K.spr(F, 'wGothBig', c - 2.6, c + 2.6, 3.0, 10.8, 0.05, lt); for (const d of [3.2, F.W - 3.2]) K.spr(F, 'wGoth', d - 0.65, d + 0.65, 2.4, 5.8, 0.05, lt); for (const e of [0.4, F.W - 0.4]) K.ledge(F, e - 0.4, e + 0.4, 0, E, 0.5, L.wallC, 0, L); },
      E: side(null), W: side(i => i < 4), S: F => K.spr(F, 'wRound', F.W / 2 - 1.4, F.W / 2 + 1.4, E + 0.8, E + 3.6, 0.05, lt) } });
  tower(K, { box: [-116.3, 218.5, -109.5, 226], h: 16.5, wall: 'rock', col: ST, trim: LT, baseCol: BASE, deco: { N: F => { const c = F.W / 2; K.ledge(F, c - 1.3, c + 1.3, 0, 3.9, 0.14, lt); K.spr(F, 'doorGoth', c - 1.0, c + 1.0, 0.36, 3.7, 0.16, K.rgb('#7a4a2c')); steps(K, F, c - 1.5, c + 1.5, 2, 0, '#a9a69c'); } } });
  hall(K, { box: [-152, 197, -137.2, 217], wall: 'rock', col: ST, trim: LT, eave: 5.6, rise: 3.6, ridge: 'v', ends: 'gg', over: 0.3, base: 0.6, baseCol: BASE, deco: { N: F => { row(K, F, 'wGoth', 3, 1.1, 1.8, 4.8, lt, 1.5); }, W: F => row(K, F, 'wGoth', 4, 1.1, 1.8, 4.8, lt, 1.5) } });
  hall(K, { box: [-170.5, 181.5, -142.5, 197.2], wall: 'rock', col: ST, trim: LT, eave: 5.6, rise: 4.2, ridge: 'u', ends: 'gg', over: 0.3, base: 0.6, baseCol: BASE, deco: { S: F => row(K, F, 'wGoth', 6, 1.1, 1.8, 4.8, lt, 1.5), N: F => row(K, F, 'wGoth', 6, 1.1, 1.8, 4.8, lt, 1.5, i => i < 2), W: F => K.spr(F, 'wRound', F.W / 2 - 1.0, F.W / 2 + 1.0, 5.6, 7.6, 0.05, lt) } }); }

// Atonement Lutheran Church, 308 1st Ave at Heck St: a low red-brick church with white trim, a grey roof, a white door under a slim
// dark spire, and a long wing of white-framed windows toward Heck Street.
function atonement(K) { const BR = '#8f4636', W = K.rgb(WHITE), E = 5.6, RF = '#55585e';
  hall(K, { box: [91, -52, 107.5, -24.5], wall: 'brick', col: BR, trim: WHITE, sash: WHITE, eave: E, rise: 4.6, ridge: 'v', ends: 'gg', roofCol: RF, over: 0.4, base: 0.5,
    deco: { N: F => { row(K, F, 'wArch', 3, 1.4, 1.5, 5.0, W, 2.4); K.spr(F, 'wRound', F.W / 2 - 0.9, F.W / 2 + 0.9, E + 1.2, E + 3.0, 0.05, W); }, E: F => row(K, F, 'wArch', 6, 1.3, 1.5, 4.7, W, 1.2), W: F => row(K, F, 'wArch', 6, 1.3, 1.5, 4.7, W, 1.2, i => i < 5), S: F => K.spr(F, 'wRound', F.W / 2 - 0.9, F.W / 2 + 0.9, E + 1.2, E + 3.0, 0.05, W) } });
  hall(K, { box: [67, -46, 91.2, -32], roofBox: [67, -46, 94, -32], wall: 'brick', col: BR, trim: WHITE, sash: WHITE, eave: 4.0, rise: 3.0, ridge: 'u', ends: 'go', roofCol: RF, over: 0.4, base: 0.5,
    deco: { N: F => row(K, F, 'w66', 6, 1.2, 1.2, 3.4, W, 1, i => i < 1), S: F => row(K, F, 'w66', 6, 1.2, 1.2, 3.4, W, 1), W: F => { row(K, F, 'w66', 3, 1.2, 1.2, 3.4, W, 1.5); K.spr(F, 'wRound', F.W / 2 - 0.7, F.W / 2 + 0.7, 4.5, 5.9, 0.05, W); } } });
  hall(K, { box: [87, -32.2, 91.3, -28.3], wall: 'brick', col: BR, trim: WHITE, sash: WHITE, eave: 6.2, top: 0.3, cornice: 'coping', cornCol: WHITE, base: 0.5,
    deco: { N: F => { const c = F.W / 2; K.ledge(F, c - 1.1, c + 1.1, 0, 3.3, 0.1, W); K.spr(F, 'doorW', c - 0.8, c + 0.8, 0.36, 3.1, 0.12, W); K.spr(F, 'wRound', c - 0.6, c + 0.6, 4.2, 5.4, 0.05, W); steps(K, F, c - 1.3, c + 1.3, 2, 0, '#bdb7aa'); } },
    roofUp: () => steeple(K, 89.15, -30.25, 6.5, [[1.2, 1.5, WHITE]], [0.8, 7.5, '#3f454c', 8]) }); }

// United Fellowship Baptist Church, 603 3rd Ave: red brick, a white porch of four columns toward 3rd Avenue under a white gable,
// a tall white steeple. (Seen through trees: the door, the side windows and the back are guesses.)
function unitedFellowship(K) { const BR = '#8f4838', W = K.rgb(WHITE), E = 6.4, u0 = -268, u1 = -256, v0 = 264, v1 = 292.5;
  hall(K, { box: [u0, v0, u1, v1], roofBox: [u0, v0 - 3.4, u1, v1], wall: 'brick', col: BR, trim: WHITE, sash: WHITE, eave: E, rise: 3.8, ridge: 'v', ends: 'gg', gab: [{ wall: 'clap', col: WHITE }, null], roofCol: '#55585e', over: 0.4, base: 0.5,
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'doorW', c - 0.85, c + 0.85, 0.5, 3.3, 0.06, W); for (const d of [c - 3.6, c + 3.6]) K.spr(F, 'w66', d - 0.55, d + 0.55, 1.5, 3.9, 0.05, W); portico(K, F, 0.5, F.W - 0.5, 3.1, 4, 0.5, E - 0.6, { r: 0.34 }); steps(K, F, c - 2.6, c + 2.6, 3, 3.5, '#bdb7aa', 0.167); },
      E: F => row(K, F, 'wArch', 6, 1.2, 1.6, 5.2, W, 1.5), W: F => row(K, F, 'wArch', 6, 1.2, 1.6, 5.2, W, 1.5) },
    roofUp: () => steeple(K, (u0 + u1) / 2, v0 + 0.6, E + 2.4, [[1.4, 2.6, WHITE], [1.05, 2.3, WHITE, 'louvre']], [1.1, 8, WHITE, 8]) }); }

// First French Speaking Baptist Church, 412 Asbury Ave: a flat-topped cream front with pilasters, and in the middle a red bay with red doors
// and a big many-paned window, up a broad flight of steps.
function frenchBaptist(K) { const RD = K.rgb('#b33a2e');
  K.building(K.box(-34, -163, -15, -142), { free: true, face: [0, 1], rearLook: { wall: 'stucco', col: '#d9c9ab' }, wall: 'stucco', col: '#ecd9b8', trim: '#f4ead2', sash: '#7a2a22', sf: 'none', g: 4.6, fl: 1, fh: 3.8, top: 0.9, cornice: 'coping', cornCol: '#d9c9ab', win: 'none', piers: true, pierUp: '#f3e6c8', pierW: 0.8, pierFrom: 0, bays: 5, base: 0.9, baseCol: '#cdbb98', noUnits: true,
    extra: (F, L) => { if (sideOf(F) !== 'N') return; const c = F.W / 2; K.rect(K.S.plain, F, c - 1.5, c + 1.5, 0.9, 8.3, 0.05, RD); K.spr(F, 'door2', c - 1.1, c + 1.1, 0.9, 3.7, 0.08, K.rgb('#d9564a')); K.spr(F, 'wSteel', c - 1.25, c + 1.25, 4.3, 7.9, 0.08, K.rgb('#ead9d0'));
      for (const d of [5.7, F.W - 5.7, 1.9, F.W - 1.9]) for (const y of [2.2, 5.6]) K.spr(F, 'wPane', d - 0.45, d + 0.45, y, y + 1.6, 0.05, L.sashC); steps(K, F, c - 4.5, c + 4.5, 5, 0, '#d8ccb2', 0.18, 0.36); } }); }

// Ministerio Internacional La Senda, 700 Grand Ave at Sewall Ave: a tan gabled front to Grand Avenue with one great round arch.
// (Mostly hidden by trees in the picture: the side halls come from the map outline.)
function laSenda(K) { const TN = '#cbb690', LT = '#e6dabd', lt = K.rgb(LT), E = 7.4, low = { free: true, rearLook: false, wall: 'stucco', col: TN, trim: LT, sf: 'none', g: 4.0, fl: 0, top: 0.4, cornice: 'coping', cornCol: LT, gWin: 'w11', bayW: 2.4, base: 0.6, baseCol: '#b09c78', noUnits: true };
  hall(K, { box: [-72.5, -191.5, -38, -174.5], wall: 'stucco', col: TN, trim: LT, eave: E, rise: 4.6, ridge: 'u', ends: 'gg', roofCol: '#6a5d50', over: 0.5, base: 0.6, baseCol: '#b09c78',
    deco: { W: F => { const c = F.W / 2; K.ledge(F, c - 2.5, c + 2.5, 0, 2.2, 0.1, lt); K.spr(F, 'wBank', c - 2.1, c + 2.1, 2.0, 9.6, 0.05, lt); K.spr(F, 'doorArch', c - 0.95, c + 0.95, 0.5, 3.6, 0.12, K.rgb('#7a4a2c')); for (const d of [2.6, F.W - 2.6]) K.spr(F, 'wArch', d - 0.6, d + 0.6, 2.2, 5.2, 0.05, lt); steps(K, F, c - 1.8, c + 1.8, 3, 0, '#bdb39a', 0.167); },
      N: F => row(K, F, 'wArch', 7, 1.2, 4.6, 6.9, lt, 2), S: F => row(K, F, 'wArch', 7, 1.2, 4.6, 6.9, lt, 2), E: F => K.spr(F, 'wRound', F.W / 2 - 1.1, F.W / 2 + 1.1, E + 0.8, E + 3.0, 0.05, lt) } });
  K.building(K.box(-62, -197, -28, -191.3), low); K.building(K.box(-62, -174.7, -28, -169), low); K.building(K.box(-38.2, -191.5, -28, -174.5), { ...low, g: 5.6 }); }

// Cathedral Assembly by the Shore, 1200 Grand Ave at 4th Ave: a red-brick church in the New England way: four tall white columns
// under a white gable, a red door, a white steeple with a dark spire.
function cathedralAssembly(K) { const BR = '#96463a', W = K.rgb(WHITE), E = 7.4, u0 = -60, u1 = -33, v0 = 390, v1 = 405;
  hall(K, { box: [u0, v0, u1, v1], roofBox: [u0 - 4.2, v0, u1, v1], wall: 'brick', col: BR, trim: WHITE, sash: WHITE, eave: E, rise: 3.4, ridge: 'u', ends: 'gg', gab: [{ wall: 'clap', col: WHITE }, null], roofCol: '#55585e', over: 0.4, base: 0.6,
    deco: { W: F => { const c = F.W / 2; K.ledge(F, c - 1.3, c + 1.3, 0, 3.75, 0.1, W); K.spr(F, 'doorW', c - 0.95, c + 0.95, 0.6, 3.5, 0.12, K.rgb('#b3261e')); for (const d of [c - 4.3, c + 4.3]) { K.spr(F, 'w66', d - 0.6, d + 0.6, 1.5, 3.7, 0.05, W); K.spr(F, 'w66', d - 0.6, d + 0.6, 4.7, 6.5, 0.05, W); } portico(K, F, 0.6, F.W - 0.6, 4.0, 4, 0.6, E - 0.5, { r: 0.42 }); steps(K, F, c - 3.5, c + 3.5, 4, 4.4, '#bdb7aa', 0.15, 0.36); },
      N: F => row(K, F, 'wArch', 6, 1.2, 1.8, 5.6, W, 1.5), S: F => row(K, F, 'wArch', 6, 1.2, 1.8, 5.6, W, 1.5) },
    roofUp: () => steeple(K, u0 + 1.2, (v0 + v1) / 2, E + 2.3, [[1.5, 2.6, WHITE], [1.15, 2.4, WHITE, 'louvre']], [1.2, 6.5, '#3a3f45', 8]) }); }

// Holy Spirit Roman Catholic Church, 705 2nd Ave at Bond St: pale buff stone. A tall gabled front to 2nd Avenue with a pointed doorway,
// a great pointed window over it and a cross on the gable; arms across the north end. (Listed as temporarily closed in late 2026.)
function holySpirit(K) { const ST = '#b9ac92', LT = '#ddd5c2', lt = K.rgb(LT), E = 9, BASE = '#a39678', side = skip => (F, L) => { row(K, F, 'wGoth', 6, 1.2, 3.0, 6.8, lt, 1.5, skip); butts(K, F, 6, E - 0.6, L, 1.5); };
  hall(K, { box: [-403.5, 144, -383.5, 189], wall: 'ashlar', col: ST, trim: LT, eave: E, rise: 7, ridge: 'v', ends: 'gg', over: 0.35, base: 0.7, baseCol: BASE,
    deco: { S: (F, L) => { const c = F.W / 2; K.spr(F, 'wGothBig', c - 2.1, c + 2.1, 7.9, 14.2, 0.05, lt); for (const d of [3.0, F.W - 3.0]) { K.spr(F, 'wGoth', d - 0.55, d + 0.55, 3.2, 6.2, 0.05, lt); K.spr(F, 'wGoth', d - 0.45, d + 0.45, 8.2, 10.4, 0.05, lt); } for (const e of [0.5, F.W - 0.5]) K.ledge(F, e - 0.5, e + 0.5, 0, E + 1.5, 0.6, L.wallC, 0, L); },
      E: side(i => i > 3), W: side(i => i < 2) },
    roofUp: () => cross(K, -393.5, 144, E + 7, 1.8, '#e3dccb', true) });
  hall(K, { box: [-398, 139.5, -389, 144.3], roofBox: [-398, 139.5, -389, 146], wall: 'ashlar', col: ST, trim: LT, eave: 5.2, rise: 2.5, ridge: 'v', ends: 'go', over: 0.25, base: 0.7, baseCol: BASE,
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'doorGoth', c - 1.3, c + 1.3, 0.54, 5.0, 0.07, K.rgb('#8a5632')); steps(K, F, c - 2.2, c + 2.2, 3, 0, '#bdb5a2'); } } });
  hall(K, { box: [-406, 171, -380.5, 191], wall: 'ashlar', col: ST, trim: LT, eave: E, rise: 6, ridge: 'u', ends: 'gg', over: 0.35, base: 0.7, baseCol: BASE,
    deco: { E: F => K.spr(F, 'wGothBig', F.W / 2 - 1.9, F.W / 2 + 1.9, 4.2, 9.9, 0.05, lt), W: F => K.spr(F, 'wGothBig', F.W / 2 - 1.9, F.W / 2 + 1.9, 4.2, 9.9, 0.05, lt), N: F => row(K, F, 'wGoth', 5, 1.1, 3.0, 6.4, lt, 2) } });
  hall(K, { box: [-383.7, 145.5, -378.5, 154.5], wall: 'ashlar', col: ST, trim: LT, eave: 4.6, rise: 1.5, ridge: 'v', ends: 'hh', over: 0.3, base: 0.7, baseCol: BASE, deco: { E: F => row(K, F, 'wGoth', 2, 1.0, 1.6, 4.0, lt, 1) } }); }

// Two churches west of the tracks. Seen only unsharp in street pictures (1 Dec 2026): shapes and colours, not details.
// Bethel AME Church, 1001 Cookman Ave at Langford St: buff brick under one gable, the door toward Cookman Avenue. The map has no outline here: it stands on OpenStreetMap's.
function bethel(K) { const TN = '#c9a877', LT = '#efe6d2', lt = K.rgb(LT), E = 7.0;
  hall(K, { box: [-758, -617, -742, -586], wall: 'brick', col: TN, trim: LT, eave: E, rise: 4.2, ridge: 'v', ends: 'gg', roofCol: '#5a4f48', over: 0.4, base: 0.7, baseCol: '#a88a5f',
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'doorArch', c - 1.1, c + 1.1, 0.5, 3.9, 0.08, K.rgb('#6a2a22')); K.spr(F, 'wRound', c - 1.2, c + 1.2, E + 0.4, E + 2.8, 0.05, lt); for (const d of [2.6, F.W - 2.6]) K.spr(F, 'wArch', d - 0.6, d + 0.6, 2.0, 5.2, 0.05, lt); steps(K, F, c - 1.8, c + 1.8, 3, 0, '#bdb39a', 0.167); },
      E: F => row(K, F, 'wArch', 6, 1.2, 2.2, 5.6, lt, 2), W: F => row(K, F, 'wArch', 6, 1.2, 2.2, 5.6, lt, 2) } }); }
// St. Stephen AME Zion Church, Springwood Ave at Prospect Ave (at the map's south-west corner): a steep brown roof that comes almost down to the ground, its brick gable toward Springwood Avenue,
// and a low flat-roofed brick wing with a cream band on the Prospect Avenue side. (Seen only unsharp, in two street pictures; the cross on the gable is a guess.)
function stStephen(K) { const BR = '#7a4a38', lt = K.rgb('#e9e2cf');
  hall(K, { box: [-768, -822, -750, -801], wall: 'brick', col: BR, trim: '#d9d0bd', eave: 2.4, rise: 8.2, ridge: 'v', ends: 'gg', roofCol: '#6a4a38', over: 0.5,
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'door2', c - 1.0, c + 1.0, 0, 2.5, 0.08, K.rgb('#5a3a2a')); const XB = K.rgb('#a0644b'); K.ledge(F, c - 0.2, c + 0.2, 3.0, 9.3, 0.18, XB); K.ledge(F, c - 1.1, c + 1.1, 7.3, 7.7, 0.18, XB);   /* (12 Dec 2026, Street View Oct 2025) a tall thin brick cross standing out from the gable */
      const g0 = c + 1.6, g1 = c + 2.1; K.rect(K.S.plain, F, g0 - 0.08, g1 + 0.08, 2.9, 8.1, 0.04, K.rgb('#d9d0bd')); K.rect(K.S.plain, F, g0, g1, 3.0, 8.0, 0.06, K.rgb('#3f6fb3')); for (let y = 3.3; y < 7.8; y += 0.55) K.rect(K.S.plain, F, g0 + 0.1, g1 - 0.1, y, y + 0.22, 0.07, K.rgb('#eef2f6')); } } });   /* and beside it a narrow stained-glass strip, blue with white panes (a plain pattern, not the real one) */
  K.building(K.box(-774, -800, -752, -779), { free: true, wall: 'brick', col: BR, trim: '#5a3a2a', g: 3.0, fl: 0, top: 1.5, cornice: 'coping', cornCol: '#5a3a2a', sf: 'none', noUnits: true, extra: (F, L) => { K.ledge(F, 0, F.W, 3.0, 4.2, 0.06, K.rgb('#e3d6a8'), 0, null, 'e'); if (F.n[0] > 0.7) { K.spr(F, 'door2', F.W / 2 - 0.95, F.W / 2 + 0.95, 0, 2.5, 0.08, K.rgb('#5a3a2a')); const bc = K.rgb('#6e4232'); [[0, 1.0, 1.1], [1.0, 2.0, 0.85], [2.0, 3.0, 0.6], [3.0, 4.0, 0.35]].forEach(([y0, y1, o]) => K.ledge(F, 1.0, 1.9, y0, y1, o, bc)); } } }); }   /* (12 Dec 2026) a slanted brick buttress at the corner of the wing */
// Friendship Baptist Church, 929 Mattison Ave: a white gabled church with steps up to its door.
function friendship(K) { const lt = K.rgb('#ffffff'), E = 6.2;
  hall(K, { box: [-698.5, -530, -684.5, -504.5], wall: 'clap', col: '#f1efe8', trim: '#ffffff', eave: E, rise: 3.8, ridge: 'v', ends: 'gg', roofCol: '#5d5f63', over: 0.4, base: 0.9, baseCol: '#b9b2a4',
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'doorArch', c - 1.0, c + 1.0, 0.9, 4.0, 0.08, K.rgb('#7a2a26')); K.spr(F, 'wRound', c - 1.0, c + 1.0, E + 0.3, E + 2.3, 0.05, lt); steps(K, F, c - 1.7, c + 1.7, 5, 0, '#bdb39a', 0.18); },
      E: F => row(K, F, 'wArch', 5, 1.1, 2.0, 5.0, lt, 2), W: F => row(K, F, 'wArch', 5, 1.1, 2.0, 5.0, lt, 2) } }); }

// ---------- three that look like houses (10 Dec 2026; Street View Oct 2025, shapes and colours only) ----------
// a window with dark shutters either side
const shut = (K, F, c, y0, y1, w, tint, sh) => { K.spr(F, 'w11p', c - w / 2, c + w / 2, y0, y1, 0.05, tint); for (const e of [-1, 1]) K.rect(K.S.plain, F, c + e * (w / 2 + 0.06) - (e > 0 ? 0 : 0.42), c + e * (w / 2 + 0.06) + (e > 0 ? 0.42 : 0), y0, y1, 0.06, sh); };
// The Community Affairs & Resource Center, 913 Sewall Ave: a two-storey house of beige siding under a hipped roof, a lower wing to the east, the door toward Sewall Avenue.
function communityAffairs(K) { const BE = '#e3d5b8', lt = K.rgb('#ffffff');
  hall(K, { box: [-720, -192, -710, -177.5], signY: 3.25, wall: 'clap', col: BE, trim: '#ffffff', eave: 6.0, rise: 2.6, ridge: 'v', ends: 'hh', roofCol: '#5d5f63', over: 0.45, base: 0.6, baseCol: '#a39a8a',
    all: (F, L, K2, s) => { const n = Math.max(1, Math.round(F.W / 3.4)); row(K, F, 'w11p', n, 1.0, 1.2, 2.6, lt, 0.8); row(K, F, 'w11p', n, 1.0, 3.9, 5.3, lt, 0.8); },
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'door1', c - 0.55, c + 0.55, 0.6, 2.8, 0.08, K.rgb('#5a3a2a')); K.ledge(F, c - 1.4, c + 1.4, 3.0, 3.2, 1.2, lt); steps(K, F, c - 1.1, c + 1.1, 3, 0, '#bdb7aa', 0.2); } } });
  hall(K, { box: [-710, -192, -704.5, -180], wall: 'clap', col: BE, trim: '#ffffff', eave: 3.4, rise: 1.6, ridge: 'u', ends: 'oh', roofCol: '#5d5f63', over: 0.4, base: 0.5, baseCol: '#a39a8a',
    all: (F, L, K2, s) => { if (F.W > 4) row(K, F, 'w11p', Math.round(F.W / 3), 0.9, 1.1, 2.5, lt, 0.6); } }); }
// Mahja Temple No. 47, 930 Cookman Ave: a white two-and-a-half-storey building, its gable toward Cookman Avenue, a porch across the front with white posts and rails, black shutters, two white chimneys.
function mahjaTemple(K) { const lt = K.rgb('#ffffff'), sh = K.rgb('#26282b'), E = 6.2;
  hall(K, { box: [-725.5, -659.5, -713, -640], signY: 3.75, signOut: [2.85, 0, 1], wall: 'clap', col: '#f2f0ea', trim: '#ffffff', eave: E, rise: 4.2, ridge: 'v', ends: 'gg', roofCol: '#4a4d52', over: 0.45, base: 0.9, baseCol: '#b9b2a4',
    all: (F, L, K2, s) => { const n = Math.max(2, Math.round(F.W / 3.2)); for (let i = 0; i < n; i++) { const c = 0.9 + (i + 0.5) * (F.W - 1.8) / n; if (!(s === 'N' && Math.abs(c - F.W / 2) < 1.2)) shut(K, F, c, 1.6, 3.2, 1.0, lt, sh); shut(K, F, c, 4.0, 5.6, 1.0, lt, sh); } },
    deco: { N: F => { const c = F.W / 2; K.spr(F, 'door1', c - 0.6, c + 0.6, 0.9, 3.2, 0.08, K.rgb('#26282b')); K.spr(F, 'w11p', c - 0.5, c + 0.5, E + 0.6, E + 2.0, 0.05, lt); portico(K, F, 0.4, F.W - 0.4, 2.6, 4, 0.9, 3.7, { col: '#ffffff', r: 0.14, floor: '#d9d6cf' });
      for (const [d0, d1] of [[0.4, c - 0.9], [c + 0.9, F.W - 0.4]]) { K.ledge(F, d0, d1, 1.75, 1.85, 0.08, lt, 2.4); for (let d = d0 + 0.15; d < d1; d += 0.22) K.ledge(F, d - 0.025, d + 0.025, 0.9, 1.75, 0.05, lt, 2.4); } steps(K, F, c - 0.9, c + 0.9, 5, 2.6, '#cfcac0', 0.18); } },
    roofUp: () => { for (const v of [-654, -645.5]) K.block(-715.5, v - 0.4, -714.7, v + 0.4, E + 1.0, E + 5.2, K.rgb('#f2f0ea')); } }); }
// 309 1st Ave: a brown-shingled bungalow with cream trim, its roof sloping toward the street with a gabled dormer, and a front porch on brick piers. (A Google listing puts St. James Memorial Episcopal Church here; the building is a house, so the listing wants checking.)
function bungalow309(K) { const BR = '#7a5a44', CR = K.rgb('#efe6cf'), RF = '#5a4a40', E = 3.4, BK = K.rgb('#9a4a3a');
  hall(K, { box: [65.5, 17.5, 78, 34], wall: 'clap', col: BR, trim: '#efe6cf', eave: E, rise: 3.6, ridge: 'u', ends: 'gg', roofCol: RF, over: 0.6, base: 0.7, baseCol: '#8a7a6a',
    all: (F, L, K2, s) => { if (s === 'S') return; const n = Math.max(1, Math.round(F.W / 3.6)); row(K, F, 'w11p', n, 1.0, 1.1, 2.7, CR, 1.0); },
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'door1', c - 0.55, c + 0.55, 0.7, 2.9, 0.08, K.rgb('#efe6cf')); for (const d of [2.2, F.W - 2.2]) K.spr(F, 'w22', d - 0.9, d + 0.9, 1.1, 2.7, 0.05, CR);
      K.ledge(F, 0.2, F.W - 0.2, 0, 0.7, 2.6, K.rgb('#a8a296')); for (const d of [0.6, F.W - 0.6]) K.ledge(F, d - 0.3, d + 0.3, 0.7, 2.9, 0.6, BK, 2.0); K.ledge(F, 0.1, F.W - 0.1, 2.9, 3.25, 2.75, CR); steps(K, F, c - 0.8, c + 0.8, 3, 2.6, '#bdb7aa', 0.23); } },
    roofUp: () => { const u0 = 69.5, u1 = 74, v0 = 18.1, v1 = 21.5, y = E + 0.8; K.block(u0, v0, u1, v0 + 0.15, y - 0.8, y + 1.4, K.rgb(BR)); K.spr(K.frame([u0, v0], [u1, v0]), 'w22', 0.9, u1 - u0 - 0.9, y - 0.3, y + 1.0, 0.05, CR); roof(K, [u0 - 0.2, v0, u1 + 0.2, v1], y + 1.4, 1.3, 'v', RF, { ends: 'go', over: 0.25, wall: 'clap', wallCol: BR }); K.block(76.2, 27, 77.1, 27.9, E + 1.5, E + 5.0, BK); } }); }

// El Rey Rosticeria, 708 Emory St (Street View Sep 2025): a small two-storey building of red-brown brick, its gable to the street, an orange-red awning over the shop window, a white side door.
function elRey(K) { const W = K.rgb('#f4f1ea');
  hall(K, { box: [-223, -168.5, -207, -161.5], col: '#8e4a38', trim: '#f4f1ea', eave: 6.0, rise: 2.6, ridge: 'u', ends: 'gg', roofCol: '#4a4d52', over: 0.35, base: 0.4, baseCol: '#6e3a30',
    all: (F, L, K2, s) => { if (s !== 'W' && F.W > 10) row(K, F, 'w11p', 3, 0.9, 3.7, 5.1, W, 1.5); },
    deco: { W: F => { K.spr(F, 'door1', 0.4, 1.4, 0, 2.4, 0.08, W); K.rect(K.S.plain, F, 1.8, F.W - 0.3, 0.4, 2.9, 0.04, K.rgb('#2b2f33')); K.spr(F, 'sfC', 2.0, F.W - 0.5, 0.5, 2.8, 0.06, K.rgb('#e8eef0')); K.awning(F, 1.6, F.W - 0.1, 3.4, 1.4, K.rgb('#d9531e')); row(K, F, 'w11p', 2, 0.9, 3.9, 5.3, W, 1.2); K.spr(F, 'w11p', F.W / 2 - 0.4, F.W / 2 + 0.4, 6.6, 7.6, 0.05, W); } } }); }
// The Asbury Inn, 305 7th Ave (Street View, blurred and from across the street): a white three-storey house with a porch along the front under a pitched roof.
function asburyInn(K) { const W = K.rgb('#ffffff');
  hall(K, { box: [172.5, 891.5, 186.5, 920.5], signY: 3.45, signOut: [2.55, 0, -1], wall: 'clap', col: '#f3f2ee', trim: '#ffffff', eave: 9.2, rise: 3.6, ridge: 'v', ends: 'gg', roofCol: '#5d6066', over: 0.45, base: 0.7, baseCol: '#b9b4aa',
    all: (F, L, K2, s) => { const n = Math.max(2, Math.round(F.W / 3.2)); for (const y of [1.3, 4.4, 7.4]) row(K, F, 'w11p', n, 1.0, y, y + 1.5, W, 0.9); },
    deco: { S: F => { const c = F.W / 2; K.spr(F, 'door1', c - 0.55, c + 0.55, 0.7, 2.9, 0.08, W); portico(K, F, 0.4, F.W - 0.4, 2.4, 4, 0.7, 3.4, { col: '#ffffff', r: 0.14, floor: '#d9d6cf' }); steps(K, F, c - 0.9, c + 0.9, 4, 2.4, '#cfcac0', 0.18); K.spr(F, 'w11p', c - 0.5, c + 0.5, 9.8, 11.2, 0.05, W); } } }); }

// ---------- Ocean Grove's camp meeting grounds round the Great Auditorium (step 5f, 11 Dec 2026; Street View Oct 2025 and the camp meeting association's walking tour; shapes and colours only) ----------
// a low roof over any outline: every eave rises to one point in the middle, pushed out by over (returns the middle)
function fanRoof(K, pts, y, rise, col, over = 0.45) { const n = pts.length / 2; let cu = 0, cv = 0; for (let i = 0; i < n; i++) { cu += pts[2 * i] / n; cv += pts[2 * i + 1] / n; }
  const c = K.rgb(col), top = K.P3(cu, cv, y + rise), out = (u, v) => { const du = u - cu, dv = v - cv, d = Math.hypot(du, dv) || 1; return K.P3(u + du / d * over, v + dv / d * over, y - 0.1); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; K.S.plain.tri(out(pts[2 * i], pts[2 * i + 1]), out(pts[2 * j], pts[2 * j + 1]), top, Z2, Z2, Z2, i % 2 ? c : K.mul(c, 0.93)); } return [cu, cv]; }
// The Bishop Janes Tabernacle (1877), the oldest house of worship in Ocean Grove: eight white wooden walls with tall pointed windows all round, an arched door to each path, a low roof with a lantern of windows in the middle (cut in a decade later, for air)
function bishopJanes(K) { const c = 6, u0 = 90, u1 = 110.5, v0 = -731, v1 = -705, oct = [u0 + c, v0, u1 - c, v0, u1, v0 + c, u1, v1 - c, u1 - c, v1, u0 + c, v1, u0, v1 - c, u0, v0 + c], eave = 4.4, W = K.rgb('#f6f4ee'), glass = K.rgb('#dfe7ea');
  K.building(oct, { free: true, rearLook: false, sf: 'none', fl: 0, g: eave, top: 0, par: 0, cornice: 'none', noUnits: true, wall: 'clap', col: '#f6f4ee', trim: '#ffffff', base: 0.45, baseCol: '#c9c4b8', roof: '#bdbab2', signY: 3.2,
    extra: (F, L) => { if (F.W < 3) return; const s = sideOf(F), door = (s === 'S' || s === 'E') && F.W > 8, n = Math.max(1, Math.round(F.W / 3.4)); row(K, F, 'wGoth', n, 1.05, 0.8, 3.6, glass, 0.5, door ? (i, m) => i === (m >> 1) : null); if (door) { const m = F.W / 2; K.spr(F, 'doorArch', m - 0.95, m + 0.95, 0, 3.0, 0.08, W); } },
    roofExtra: () => { const [cu, cv] = fanRoof(K, oct, eave, 2.6, '#bdbab2', 0.55), r = 3.2; drum(K, cu, cv, r, eave + 1.5, eave + 2.9, '#4a5560', 8); drum(K, cu, cv, r + 0.05, eave + 2.9, eave + 3.25, '#f6f4ee', 8); spire(K, cu, cv, r + 0.5, eave + 3.25, 1.3, '#bdbab2', 8); } }); }
// The Auditorium Pavilion (first the Jerusalem Pavilion, where a model of old Jerusalem stood): open on every side, brown timber posts and beams on a concrete floor, a brown shingled roof with a small second roof on top. You can walk in under it.
function pavilion(K, pts) { const us = [], vs = []; for (let i = 0; i < pts.length; i += 2) { us.push(pts[i]); vs.push(pts[i + 1]); } const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), y = 3.4, B = K.rgb('#7d4a33'), R = '#6e5a47';
  K.block(u0, v0, u1, v1, 0, 0.15, K.rgb('#c9c4b8'));
  const nu = Math.max(2, Math.round((u1 - u0) / 3.6)), nv = Math.max(2, Math.round((v1 - v0) / 3.6)), post = (u, v) => K.block(u - 0.16, v - 0.16, u + 0.16, v + 0.16, 0.15, y, B);
  for (let i = 0; i <= nu; i++) for (const v of [v0 + 0.3, v1 - 0.3]) post(u0 + 0.3 + i * (u1 - u0 - 0.6) / nu, v);
  for (let j = 1; j < nv; j++) for (const u of [u0 + 0.3, u1 - 0.3]) post(u, v0 + 0.3 + j * (v1 - v0 - 0.6) / nv);
  K.block(u0 + 0.1, v0 + 0.1, u1 - 0.1, v0 + 0.5, y - 0.35, y, B); K.block(u0 + 0.1, v1 - 0.5, u1 - 0.1, v1 - 0.1, y - 0.35, y, B); K.block(u0 + 0.1, v0 + 0.5, u0 + 0.5, v1 - 0.5, y - 0.35, y, B); K.block(u1 - 0.5, v0 + 0.5, u1 - 0.1, v1 - 0.5, y - 0.35, y, B);
  const [cu, cv] = fanRoof(K, [u0, v0, u1, v0, u1, v1, u0, v1], y, 3.4, R, 0.9), s = 3.2, up = y + 3.4 * 0.62; K.block(cu - s, cv - s, cu + s, cv + s, up - 0.2, up + 0.9, B, false); fanRoof(K, [cu - s, cv - s, cu + s, cv - s, cu + s, cv + s, cu - s, cv + s], up + 0.9, 1.4, R, 0.5); }
// The Youth Temple (1999), where the Young People's Temple of 1887 stood until it burned in 1975: cream clapboard with dark red trim, three pairs of green doors to Pilgrim Pathway under a row of upstairs windows, pointed arches at the north end, a square corner tower (it also holds public restrooms). The map had no outline: placed from the air view.
function youthTemple(K) { const G = K.rgb('#2f6b45'), W = K.rgb('#f7f1e1'), R = K.rgb('#7a2e24');
  hall(K, { box: [168, -735, 196, -704], wall: 'clap', col: '#efe2bd', trim: '#7a2e24', eave: 7.0, rise: 3.0, ridge: 'v', ends: 'hh', roofCol: '#5f6368', over: 0.5, base: 0.5, baseCol: '#7a2e24', signY: 3.0,
    all: (F, L, K2, s) => { const n = Math.max(2, Math.round(F.W / 3.4)); row(K, F, 'w11', n, 1.1, 4.3, 5.9, W, 0.8); if (s !== 'W') row(K, F, 'w11', n, 1.1, 1.0, 2.6, W, 0.8); K.ledge(F, -0.05, F.W + 0.05, 3.55, 3.75, 0.12, R); },
    deco: { W: F => { for (const t of [0.45, 0.62, 0.79]) { const c = F.W * t; K.spr(F, 'door2', c - 1.0, c + 1.0, 0, 2.7, 0.08, G); } for (let i = 0; i < 3; i++) { const a = 0.6 + i * 2.6; K.spr(F, 'arcade', a, a + 2.4, 0, 3.4, 0.05, W); } } } });
  tower(K, { box: [167.6, -735.4, 172.6, -730.4], h: 11.5, wall: 'clap', col: '#efe2bd', trim: '#7a2e24', base: 0.5, baseCol: '#7a2e24', spire: 3.6, spireCol: '#5f6368', mid: false }); }

// Tent City (step 6, 11 Dec 2026): the camp meeting's tents, in rows round the Great Auditorium as they have stood since the 1870s (114 of them today). Each is a white canvas room on a wooden
// platform with a narrow porch in front under a striped awning, joined to a small wooden cabin behind it that holds the kitchen and the bathroom; families rent them from May to September.
// The rows were read off the air view (Dec 2026), the ones the map leaves room for (a few stand where the town drew pavement): [along 'u' or 'v', from, to, the front (where the porch ends),
// the way it faces (+1 or -1), how many, the depth of the canvas room with its porch, the depth of the cabin, 1 = a row of little wooden cabins with no canvas (north of the Auditorium)]
export const TENTS6 = [['u', 51.0, 76.5, -628.6, -1, 5, 10.8, 7.0, 0], ['u', 95.8, 151.2, -628.6, -1, 11, 10.8, 7.0, 0], ['u', 85.2, 152.0, -595.4, 1, 12, 7.0, 6.5, 1], ['u', 20.0, 53.2, -647.9, 1, 6, 9.5, 6.0, 0], ['u', 26.6, 53.2, -686.8, -1, 5, 9.6, 6.0, 0], ['v', -686.0, -649.4, 67.6, 1, 7, 9.0, 4.0, 0], ['u', 17.6, 46.4, -698.6, 1, 5, 6.6, 8.0, 0], ['u', 52.0, 74.0, -698.6, 1, 4, 6.6, 8.0, 0], ['u', 31.0, 46.4, -730.8, -1, 3, 6.6, 8.5, 0], ['u', 52.0, 83.4, -730.8, -1, 6, 6.6, 8.5, 0], ['u', 66.8, 87.6, -753.8, 1, 4, 7.0, 5.0, 0], ['u', 91.5, 106.0, -753.8, 1, 3, 7.0, 5.0, 0], ['u', 63.0, 84.0, -783.6, -1, 4, 11.0, 4.0, 0], ['u', 168.8, 218.7, -636.5, -1, 9, 8.5, 5.0, 0]];
export function tentCity(K) { const H = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); }, CANVAS = K.rgb('#f4f1e8'), DECK = K.rgb('#9b7b59'), DARK = K.rgb('#5f5144'),
    STRIPE = ['#2f6b45', '#2c4f7c', '#9b2f2f', '#2f6b45', '#3f6f8f'], WOOD = ['#f1ede3', '#e9e3d3', '#d9e4d0', '#cfdbe3', '#f1e1b0', '#e5d2b8'], SHED = ['#5d6166', '#6e6a63', '#4f5b55'], CABIN = ['#7b4b36', '#8a5a40', '#6e4636', '#7f5a45'];
  for (const [ax, a0, a1, fr, fc, n, cv, sh, cabin] of TENTS6) { const p = (a1 - a0) / n, Q = ax === 'u' ? (x, s, h) => K.P3(x, fr - fc * s, h) : (x, s, h) => K.P3(fr - fc * s, x, h);
    const B = (x0, x1, s0, s1, y0, y1, col, cap) => { const b0 = fr - fc * s0, b1 = fr - fc * s1; if (ax === 'u') K.block(x0, Math.min(b0, b1), x1, Math.max(b0, b1), y0, y1, col, cap); else K.block(Math.min(b0, b1), x0, Math.max(b0, b1), x1, y0, y1, col, cap); };
    const gable = (x0, x1, s0, s1, y, rise, col, end, over) => { const xm = (x0 + x1) / 2, D = K.mul(col, 0.9); K.flat(Q(x0 - over, s0, y - 0.05), Q(x0 - over, s1, y - 0.05), Q(xm, s1, y + rise), Q(xm, s0, y + rise), col); K.flat(Q(x1 + over, s0, y - 0.05), Q(x1 + over, s1, y - 0.05), Q(xm, s1, y + rise), Q(xm, s0, y + rise), D); if (end) for (const s of end) K.flat(Q(x0, s, y), Q(x1, s, y), Q(xm, s, y + rise - 0.06), Q(xm, s, y + rise - 0.06), end.col); };
    for (let i = 0; i < n; i++) { const x0 = a0 + i * p + 0.2, x1 = a0 + (i + 1) * p - 0.2, xm = (x0 + x1) / 2, h = H(x0, fr), wood = K.rgb(WOOD[Math.floor(h * WOOD.length)]), deep = cv + sh;
      if (cabin) { const s0 = 1.6, roof = K.rgb(CABIN[Math.floor(H(fr, x0) * CABIN.length)]); B(x0, x1, 0, s0, 0, 0.3, DECK, true); B(x0, x1, s0, deep, 0, 2.9, wood, false); const ends = [s0, deep]; ends.col = wood; gable(x0, x1, s0 - 0.3, deep + 0.3, 2.9, 1.5, roof, ends, 0.25);
        K.flat(Q(xm - 0.5, s0 - 0.03, 0.3), Q(xm + 0.5, s0 - 0.03, 0.3), Q(xm + 0.5, s0 - 0.03, 2.3), Q(xm - 0.5, s0 - 0.03, 2.3), DARK); for (const x of [x0 + 0.12, x1 - 0.12]) B(x - 0.06, x + 0.06, 0.12, 0.24, 0.3, 2.45, wood, false); K.flat(Q(x0, s0, 2.5), Q(x1, s0, 2.5), Q(x1, 0.05, 2.3), Q(x0, 0.05, 2.3), K.mul(roof, 1.1)); }
      else { const s0 = 1.8, s1 = Math.min(cv, 9.6), stripe = K.rgb(STRIPE[Math.floor(H(x1, fr) * STRIPE.length)]), ends = [s0, s1]; ends.col = K.mul(CANVAS, 0.97);
        B(x0, x1, 0, s1, 0, 0.35, DECK, true); B(x0, x1, s0, s1, 0.35, 2.55, CANVAS, false); gable(x0, x1, 0.15, s1 + 0.15, 2.55, 1.35, CANVAS, ends, 0.12);   // the canvas room, its roof running out over the porch
        K.flat(Q(xm - 0.55, s0 - 0.03, 0.35), Q(xm + 0.55, s0 - 0.03, 0.35), Q(xm + 0.55, s0 - 0.03, 2.2), Q(xm - 0.55, s0 - 0.03, 2.2), DARK);   // the flaps tied back
        const m = Math.max(4, Math.round((x1 - x0) / 0.45)), d = (x1 - x0 + 0.24) / m; for (let j = 0; j < m; j++) K.flat(Q(x0 - 0.12 + j * d, 0.12, 2.12), Q(x0 - 0.12 + (j + 1) * d, 0.12, 2.12), Q(x0 - 0.12 + (j + 1) * d, 0.12, 2.5), Q(x0 - 0.12 + j * d, 0.12, 2.5), j % 2 ? CANVAS : stripe);   // the striped awning
        for (const x of [x0 + 0.1, x1 - 0.1]) B(x - 0.05, x + 0.05, 0.15, 0.25, 0.35, 2.12, CANVAS, false);
        if (deep - s1 > 0.6) { const ce = [s1, deep]; ce.col = wood; B(x0 + 0.1, x1 - 0.1, s1, deep, 0, 2.7, wood, false); gable(x0 + 0.1, x1 - 0.1, s1 - 0.1, deep + 0.2, 2.7, 0.9, K.rgb(SHED[Math.floor(H(fr, x1) * SHED.length)]), ce, 0.2); } }   // the wooden cabin behind
      const b0 = fr, b1 = fr - fc * deep, pts = ax === 'u' ? K.box(x0, Math.min(b0, b1), x1, Math.max(b0, b1)) : K.box(Math.min(b0, b1), x0, Math.max(b0, b1), x1); K.town.addObstacle(pts, 'h', 4.0); } } }

// each one stands on the map outline that holds its "at" point
export const civicRecipes = () => [
  { at: [-541, -540], make: municipal }, { at: [-548, -630], make: station }, { at: [-524, -419], make: postOffice }, { at: [-451, -90], make: fireHouse }, { at: [-118, -41], make: library },
  { at: [-135, -72], make: trinity }, { at: [-57, 41.5], make: methodist }, { at: [-126, 205], make: firstBaptist }, { at: [97, -38], make: atonement }, { at: [-262, 277], make: unitedFellowship },
  { at: [-24.5, -152.5], make: frenchBaptist }, { at: [-50, -183], make: laSenda }, { at: [-49, 397.5], make: cathedralAssembly }, { at: [-393, 165], make: holySpirit },
  { at: [-750, -602], rect: [-758, -617, -742, -586], make: bethel }, { at: [-759, -811], rect: [-768, -822, -750, -801], make: stStephen }, { at: [-691, -517], make: friendship },
  { at: [-712, -185], make: communityAffairs, late: true }, { at: [-719, -650], make: mahjaTemple, late: true }, { at: [72, 26], make: bungalow309, late: true }, { at: [-215, -165], make: elRey, late: true }, { at: [179.5, 905], make: asburyInn, late: true },
  { at: [100.2, -720.6], make: bishopJanes, late: true }, { at: [178.8, -653.5], make: pavilion, late: true }, { at: [182, -719.5], rect: [168, -735, 196, -704], make: youthTemple, late: true } ];   // (late: put up after everything else, so no building already standing changes; downtown.js)
