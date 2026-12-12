// ASBURY PARK · games along the way. Every one is an existing FOXGATE game, opened in a panel over the map (nothing in the games is changed).
// A game can stand in a striped booth on the boardwalk (kind 'booth'), under a flag on the sand or by the water (kind 'flag'),
// in a booth inside the Casino (kind 'booth' with u given), at a stone table in Kennedy Park (kind 'table'), or belong to a real place (at: place id — it shows on that place's card).
//   sponsor: the business that backs it (shown on the booth, the card and over the game) — null = the slot is open
//   one: true = this game is sold to ONE business only (the pizza game, the burger game)
//   file: the game's page, written from this file's folder (3D/asbury/) · todo: true = the game exists but is not on the live site yet
//   sign: the lines on its sign box, when the name reads better on two lines than as it is split by itself
// Each game stands out the way the games by Meru's arena do (Ben, 10 Dec 2026): a lit sign box on a pole with the name on all four sides, so it reads
// from any way you come, with bulbs that chase round it; bulbs along the booth's edge; the booth dressed for its own game (a wall of balloons, coconuts on
// posts, a dunk tank with someone on the seat, a pizza oven…); plush prizes; and a keeper behind the counter. All of it is one mesh a cluster, the bulbs one draw.
import * as THREE from '../vendor/three/three.module.js';
import { Soup, P3, faceSun, SEA_Y } from './town.js';

export const GAMES = [
  // ---- carnival booths on the boardwalk, 1st Avenue up to 2nd ----
  { id: 'balloon-pop', n: 'Balloon Pop', w: 'Darts and a wall of balloons. Pop the gold ones for the big prizes.', file: '../../Carnival Balloon Pop.dc.html', kind: 'booth', v: -14, color: '#ec3013' },
  { id: 'coconut-shy', n: 'Coconut Shy', w: 'Three balls, a row of coconuts. Knock them clean off.', file: '../../Carnival Coconut Shy.dc.html', kind: 'booth', v: 8, color: '#1f6fd6' },
  { id: 'whack-a-mole', n: 'Whack-a-Mole', w: 'Sixty seconds, nine holes. Bonk the moles, leave the hedgehog alone.', file: '../../Whack-a-Mole.dc.html', kind: 'booth', v: 30, color: '#2f9a48', sign: ['WHACK-A-', 'MOLE'] },
  { id: 'dunk-tank', n: 'Dunk Tank', w: 'Hit the bullseye and whoever is on the seat goes in the water.', file: '../../Meru Dunk Tank.dc.html', kind: 'booth', v: 52, color: '#0f8f86', open: true },
  { id: 'basketball', n: 'Hoops', w: 'Beat the clock at the basket.', file: '../../Basketball.dc.html', kind: 'booth', v: 124, color: '#f28c0f' },
  // ---- the three restaurant games, 2nd Avenue up to 3rd: each is for ONE business ----
  { id: 'pizza', n: 'The Pizza Game', short: 'the pizza game', w: 'Run the pizza counter: take the order, build the pie, bake it, box it.', file: '../../minigames/13-foxy-pies/index.html', kind: 'booth', v: 220, color: '#b9281a', one: 'pizza place', sign: ['PIZZA', 'GAME'] },
  { id: 'burger', n: 'The Burger Game', short: 'the burger game', w: 'Work the grill: stack the burger the way the customer asked, before they give up.', file: '../../Meru Burgers.dc.html', kind: 'booth', v: 233, color: '#c9780a', one: 'burger place', sign: ['BURGER', 'GAME'] },
  { id: 'ice-cream', n: 'The Ice Cream Game', short: 'the ice cream game', w: 'Scoop to order on a hot day. Get the flavours right.', file: '../../minigames/16-fox-gelato/index.html', kind: 'booth', v: 263, color: '#d6218f', one: 'ice cream shop', sign: ['ICE CREAM', 'GAME'] },
  // ---- inside the Casino, in its prime ----
  { id: 'claw-crane', n: 'Claw Crane', w: 'Three tries to grab a prize.', file: '../../Arcade Claw Crane.dc.html', kind: 'booth', u: 478.2, v: -191, face: [1, 0], color: '#7a3ff2', where: 'The Casino' },
  { id: 'shooting-gallery', n: 'Shooting Gallery', w: 'Ducks, cans, stars and birds. The gold bell is worth the most.', file: '../../Shooting Gallery.dc.html', kind: 'booth', u: 478.2, v: -181, face: [1, 0], color: '#ec3013', where: 'The Casino' },
  { id: 'treasure-wheel', n: 'Treasure Wheel', w: 'Spin the big wheel.', file: '../../Meru Treasure Wheel.dc.html', kind: 'booth', u: 478.2, v: -150, face: [1, 0], color: '#f2b90f', where: 'The Casino' },
  // ---- on the sand and in the water ----
  { id: 'volleyball', n: 'Beach Volleyball', w: 'Two against two on the sand. Pass, set, spike. First to 11.', file: '../../Volleyball.dc.html', kind: 'flag', u: 545, v: 84, color: '#f2b90f', where: 'The beach', prop: 'court' },
  { id: 'frisbee', n: 'Beach Frisbee', w: 'Throw long, catch clean.', file: '../../Frisbee.dc.html', kind: 'flag', u: 548, v: 196, color: '#2f9a48', where: 'The beach', prop: 'discs' },
  { id: 'surf', n: 'Surf Contest', w: 'Carve, trick and jump for the judges.', file: '../../Jidda Surf.dc.html', kind: 'flag', shore: -14, v: 300, color: '#1f6fd6', where: 'The beach', prop: 'boards' },
  { id: 'swim', n: 'Swim Race', w: 'Out to the buoy and back.', file: '../../Jidda Swim.dc.html', kind: 'flag', shore: -9, v: 425, color: '#0f8f86', where: 'The beach', prop: 'buoys' },
  { id: 'jetski', n: 'Jet Ski Run', w: 'Open water, tight turns.', file: '../../Jidda Jetski.dc.html', kind: 'flag', shore: -9, v: 20, color: '#ec3013', where: 'The beach', prop: 'jetski', sign: ['JET SKI', 'RUN'] },
  // ---- game tables in Kennedy Park, downtown at Cookman and Grand: stone park tables round its paved circle, as round Meru's fountain (ang: degrees round the circle, r: metres out) ----
  { id: 'chess', n: 'Chess', w: 'A board on a stone table under the trees. Beat the computer, or play a friend.', file: '../../Chess Club.dc.html', kind: 'table', ang: 0, r: 11, top: 'chess', color: '#3f6b4f', where: 'Kennedy Park' },
  { id: 'checkers', n: 'Checkers', w: 'Jump them all and get crowned. Play the computer or a friend.', file: '../../Checkers Club.dc.html', kind: 'table', ang: 150, r: 10, top: 'checkers', color: '#b3261e', where: 'Kennedy Park' },
  { id: 'dominoes', n: 'Dominoes', w: 'Two to four at the table. Match the ends, and knock when nothing fits.', file: '../../Dominoes Club.dc.html', kind: 'table', ang: 195, r: 10, top: 'dominoes', color: '#201e1d', where: 'Kennedy Park' },
  { id: 'liars-dice', n: "Liar's Dice", w: 'Shake your dice under a cup, bid high, and call out a liar.', file: '../../Liars Dice.dc.html', kind: 'table', ang: 250, r: 10, top: 'dice', color: '#7a3ff2', where: 'Kennedy Park' },
  { id: 'shut-the-box', n: 'Shut the Box', w: 'Roll two dice and shut the tiles that add up. Lowest total wins.', file: '../../Shut the Box.dc.html', kind: 'table', ang: 285, r: 10, top: 'box', color: '#2e4a6b', where: 'Kennedy Park' },
  // ---- games that belong to a real place: they show on its card (sign: a sign box on a post out in front, side metres to one side of the door; front: the wall it stands out from, when the place has none of its own) ----
  { id: 'pinball', n: 'Pinball', w: 'Gate Rush: open all eight gates. Both thumbs on the flippers.', file: '../../pinball.dc.html', at: 'silverball', sign: ['PINBALL'] },
  { id: 'bowling', n: 'Bowling', w: 'Ten pins, ten frames.', file: '../../minigames/meru/tenpin.html', at: 'asbury-lanes', sign: ['BOWLING', 'DINER GAME'], front: [247.5, 381.6, 0, -1], side: 6.3 },
  { id: 'diner', n: 'The Diner Game', short: 'the diner game', w: 'Breakfast all day: take the orders, work the griddle, keep the counter happy.', file: '../../minigames/20-breakfast-all-day-diner/index.html', at: 'asbury-lanes' },
];
for (const g of GAMES) g.short = g.short || g.n;
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, WHITE = rgb('#f6f3ea'), DARK = rgb('#23272c'), WOOD = rgb('#b98a55'), GOLD = rgb('#e6b45a');
const KP = [-70, -468.8];   // Kennedy Park's paved circle (town.js PARK_ROUNDS): the game tables stand round it
const SIGN = { bg: '#1a1220', fg: '#ffd23a', border: false, pad: 10, px: 54 };   // the sign box: Meru's colours, yellow on a near-black, lit (the lettering is unlit, so it glows by day too)
const BULB = ['#ffd23a', '#ff6b6b', '#7dd3fc', '#86efac', '#fff4d0'];
const SKINS = ['#f1c9a5', '#d9a57e', '#b07a55', '#8a5a3c', '#6b4430'];
// a name split onto two lines at the space nearest its middle (one line when short)
const linesOf = g => { if (g.sign) return g.sign; const t = g.n.toUpperCase(); if (t.length <= 7 || t.indexOf(' ') < 0) return [t]; let best = -1; for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2))) best = i; return [t.slice(0, best), t.slice(best + 1)]; };

export function placeGames({ town, letters, games, places = [], foxKeepers = false }) {
  const group = new THREE.Group(), soups = {}, glasses = {}, bulbs = [], late = [], pending = [], spin = [], byId = Object.fromEntries(places.map(p => [p.id, p])); group.name = 'games';
  let S = null, G = null; const use = k => { S = soups[k] || (soups[k] = new Soup()); G = glasses[k] || (glasses[k] = new Soup()); };
  // ---------- little shapes, in world points (P3) or in a frame: P(f, s, y) = f metres along the facing, s across it, y up ----------
  const frame = (c, n) => { const t = [-n[1], n[0]], P = (f, s, y) => P3(c[0] + n[0] * f + t[0] * s, c[1] + n[1] * f + t[1] * s, y); P.uv = (f, s) => [c[0] + n[0] * f + t[0] * s, c[1] + n[1] * f + t[1] * s]; P.n = n; P.t = t; P.c = c; return P; };
  const quad = (a, b, c, d, k, into = S) => into.quad(a, b, c, d, [0, 0], [1, 0], [1, 1], [0, 1], k);
  const box = (P, f0, f1, s0, s1, y0, y1, col, top, into = S, under = false) => { const q = (a, b, c, d, k) => quad(a, b, c, d, k, into);
    q(P(f1, s0, y0), P(f1, s1, y0), P(f1, s1, y1), P(f1, s0, y1), col); q(P(f0, s1, y0), P(f0, s0, y0), P(f0, s0, y1), P(f0, s1, y1), col); q(P(f0, s0, y0), P(f1, s0, y0), P(f1, s0, y1), P(f0, s0, y1), col); q(P(f1, s1, y0), P(f0, s1, y0), P(f0, s1, y1), P(f1, s1, y1), col); q(P(f0, s0, y1), P(f1, s0, y1), P(f1, s1, y1), P(f0, s1, y1), top || col);
    if (under) q(P(f0, s1, y0), P(f1, s1, y0), P(f1, s0, y0), P(f0, s0, y0), col); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const basis = d => { const w = unit(d), h = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = unit(crs(w, h)); return [u, crs(w, u)]; };
  const on = (C, u, v, a, r) => [C[0] + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * r, C[1] + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * r, C[2] + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * r];
  // a round rod from A to B, radius r0 at A and r1 at B (r1 = 0: a cone), both ends closed
  const rod = (A, B, r0, col, n = 6, r1 = r0) => { const [u, v] = basis(sub(B, A)); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, p0 = on(A, u, v, a0, r0), p1 = on(A, u, v, a1, r0);
    if (r1 > 0) { const q0 = on(B, u, v, a0, r1), q1 = on(B, u, v, a1, r1); quad(p0, p1, q1, q0, col); S.tri(B, q0, q1, [0, 0], [1, 0], [0, 1], col); } else S.tri(p0, p1, B, [0, 0], [1, 0], [0.5, 1], col); S.tri(A, p1, p0, [0, 0], [1, 0], [0, 1], col); } };
  const ball = (C, r, col, sy = 1, n = 8, m = 5) => { const pt = (i, j) => { const a = i / n * Math.PI * 2, b = j / m * Math.PI, sb = Math.sin(b); return [C[0] + Math.cos(a) * sb * r, C[1] + Math.cos(b) * r * sy, C[2] + Math.sin(a) * sb * r]; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); if (j === 0) S.tri(a, c, d, [0, 0], [1, 1], [0, 1], col); else if (j === m - 1) S.tri(a, b, c, [0, 0], [1, 0], [1, 1], col); else quad(a, b, c, d, col); } };
  // a flat disc (or ring, r0 > 0) centred on C, facing N
  const disc = (C, N, r, col, n = 12, r0 = 0) => { const [u, v] = basis(N); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; if (r0 > 0) quad(on(C, u, v, a0, r0), on(C, u, v, a1, r0), on(C, u, v, a1, r), on(C, u, v, a0, r), col); else S.tri(C, on(C, u, v, a0, r), on(C, u, v, a1, r), [0.5, 0.5], [1, 0], [1, 1], col); } };
  const hoop = (C, N, R, r, col, n = 14) => { const [u, v] = basis(N); for (let i = 0; i < n; i++) rod(on(C, u, v, i / n * Math.PI * 2, R), on(C, u, v, (i + 1) / n * Math.PI * 2, R), r, col, 4); };
  const UP = [0, 1, 0];
  const bulbRow = (pts, marq) => pts.forEach((p, i) => bulbs.push({ p, col: rgb(BULB[i % BULB.length]), marq, ph: i }));
  // a stand-in person (like the strollers), feet at P(0, 0, y0), facing +f. sit: the seat height (legs out, then down); arms: 'down' | 'counter' | 'table' | 'wave'
  function person(P, y0, o) { const shirt = rgb(o.shirt), skin = rgb(o.skin || SKINS[1]), pants = rgb(o.pants || '#2c3446'), sit = o.sit, hip = sit ? y0 + sit : y0 + 0.86, top = hip + 0.6;
    if (sit) for (const s of [-0.1, 0.1]) { rod(P(-0.02, s, hip + 0.07), P(0.42, s, hip + 0.07), 0.075, pants, 6); rod(P(0.42, s, hip + 0.06), P(0.45, s, y0 + (o.feet || 0) + 0.05), 0.065, pants, 6); box(P, 0.4, 0.58, s - 0.055, s + 0.055, y0 + (o.feet || 0), y0 + (o.feet || 0) + 0.07, rgb('#2a2522')); }
    else for (const s of [-0.1, 0.1]) { rod(P(0, s, y0 + 0.05), P(0, s, hip + 0.04), 0.075, pants, 6); box(P, -0.06, 0.14, s - 0.055, s + 0.055, y0, y0 + 0.07, rgb('#2a2522')); }
    // the body: a squashed tube, a shirt-coloured top and the trousers' waist
    { const n = 8; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, pt = (a, y, k) => P(Math.cos(a) * 0.13 * k, Math.sin(a) * 0.2 * k, y); quad(pt(a0, hip, 0.95), pt(a1, hip, 0.95), pt(a1, top - 0.06, 1), pt(a0, top - 0.06, 1), shirt); quad(pt(a0, top - 0.06, 1), pt(a1, top - 0.06, 1), pt(a1, top + 0.02, 0.62), pt(a0, top + 0.02, 0.62), shirt); }
      if (o.apron) box(P, 0.125, 0.15, -0.15, 0.15, hip - 0.25, top - 0.12, WHITE); }
    rod(P(0, 0, top), P(0, 0, top + 0.09), 0.055, skin, 6); ball(P(0, 0, top + 0.21), 0.13, skin, 1.08, 8, 5);
    if (o.hair) ball(P(-0.02, 0, top + 0.25), 0.128, rgb(o.hair), 0.8, 8, 4);
    if (o.hat) { disc(P(0, 0, top + 0.31), UP, 0.2, rgb(o.hat), 10); rod(P(0, 0, top + 0.31), P(0, 0, top + 0.4), 0.12, rgb(o.hat), 8); if (o.band) rod(P(0, 0, top + 0.315), P(0, 0, top + 0.345), 0.123, rgb(o.band), 8); }
    const arm = (s, hand) => { rod(P(0, s, top - 0.05), hand, 0.05, shirt, 5); ball(hand, 0.05, skin, 1, 6, 4); };
    for (const k of [-1, 1]) { const s = 0.25 * k;
      if (o.arms === 'counter') arm(s, P(0.48, s * 0.75, o.at || top - 0.42)); else if (o.arms === 'table') arm(s, P(0.5, s * 0.55, o.at || top - 0.38));
      else if (o.arms === 'wave' && k > 0) arm(s, P(0.08, s + 0.18, top + 0.32)); else arm(s, P(0.03, s * 1.08, top - 0.55)); } }
  // ---------- the sign box (Ben, in Meru): a lit box with the name on all four sides, and a row of bulbs along the top and the bottom of each side ----------
  const PANEL = letters.add(' ', SIGN);   // a blank of the sign's colour, stretched over each side of the box
  function signBox(c, n, lines, y0, { fw = 2.6, fh = 1.1, chase = true, pole = 0 } = {}) {
    const P = frame(c, n), hw = fw / 2, y1 = y0 + fh, gy0 = y0 - 0.08, gy1 = y1 + 0.08, L = letters.soup, [u0, v0, u1, v1] = PANEL.uv, du = (u1 - u0) * 0.3, dv = (v1 - v0) * 0.3;
    if (pole > 0) rod(P(0, 0, gy0 - pole), P(0, 0, gy0), 0.07, DARK, 8);
    box(P, -hw - 0.08, hw + 0.08, -hw - 0.08, hw + 0.08, gy0, y0, GOLD, null, S, true); box(P, -hw - 0.08, hw + 0.08, -hw - 0.08, hw + 0.08, y1, gy1, GOLD);
    const asp = lines.map(t => letters.add(t, SIGN).aspect), room = fw - 0.2, lh = Math.min(lines.length > 1 ? fh * 0.5 : fh * 0.82, room / Math.max(...asp)), yc = (y0 + y1) / 2;   // (a line of lettering carries its own space above and below)
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, nn = [n[0] * Math.cos(a) - n[1] * Math.sin(a), n[0] * Math.sin(a) + n[1] * Math.cos(a)], tu = -nn[1], tv = nn[0], cu = c[0] + nn[0] * (hw + 0.004), cv = c[1] + nn[1] * (hw + 0.004);
      L.quad(P3(cu - tu * hw, cv - tv * hw, y0), P3(cu + tu * hw, cv + tv * hw, y0), P3(cu + tu * hw, cv + tv * hw, y1), P3(cu - tu * hw, cv - tv * hw, y1), [u0 + du, v0 + dv], [u1 - du, v0 + dv], [u1 - du, v1 - dv], [u0 + du, v1 - dv]);
      lines.forEach((t, i) => letters.board(t, c, nn, lines.length > 1 ? (i === 0 ? yc : yc - lh) : yc - lh / 2, lh, { ...SIGN, off: hw + 0.012 }));
      const row = []; for (let x = -hw + 0.1; x <= hw - 0.09; x += 0.22) for (const yy of [gy1 + 0.08, gy0 - 0.08]) row.push(P3(c[0] + nn[0] * (hw + 0.06) + tu * x, c[1] + nn[1] * (hw + 0.06) + tv * x, yy)); bulbRow(row, chase); }
    return P; }
  const plate = g => 'SPONSORED BY: ' + (g.sponsor ? g.sponsor.toUpperCase() : 'YOUR BUSINESS HERE');
  // ---------- each booth's own look: what it shows, built in the booth's frame (the counter's front at f 1.15, the back wall at f −1.0, the sides at s ±1.9) ----------
  const plush = (P, f, s, y, col, k = 1) => { const c = rgb(col); ball(P(f, s, y + 0.13 * k), 0.13 * k, c, 1, 6, 4); ball(P(f, s, y + 0.32 * k), 0.095 * k, c, 1, 6, 4); for (const e of [-1, 1]) ball(P(f, s + e * 0.065 * k, y + 0.41 * k), 0.032 * k, c, 1, 5, 3); ball(P(f + 0.085 * k, s, y + 0.31 * k), 0.025 * k, rgb('#201e1d'), 1, 4, 3); };
  const prizes = (P, cols, y = 2.12) => { box(P, -0.98, -0.72, -1.75, 1.75, y - 0.05, y, WOOD); cols.forEach((col, i) => plush(P, -0.85, -1.5 + 3.0 * i / (cols.length - 1), y, col, 0.82)); };
  const PLUSH = ['#f472b6', '#38bdf8', '#facc15', '#a855f7', '#22c55e', '#fb923c', '#f3f2f2'];
  const DRESS = {
    'balloon-pop': (P) => { box(P, -0.99, -0.94, -1.65, 1.65, 1.08, 2.0, rgb('#c9a26b'));
      const cs = ['#ec3013', '#facc15', '#1f6fd6', '#22c55e', '#f472b6', '#fb923c', '#a855f7', '#f3f2f2', '#ffcc33']; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const gold = (r === 1 && i === 6) || (r === 3 && i === 2); ball(P(-0.86, -1.45 + i * 0.3625, 1.22 + r * 0.24), 0.1, rgb(gold ? '#e6b030' : cs[(i + r * 2) % 9]), 1.18, 7, 5); }
      for (let i = 0; i < 3; i++) { const s = -0.75 + i * 0.16; rod(P(0.82, s, 1.07), P(0.98, s + 0.03, 1.07), 0.008, DARK, 4); box(P, 0.78, 0.83, s - 0.025, s + 0.025, 1.06, 1.09, rgb(['#ec3013', '#1f6fd6', '#facc15'][i])); }
      prizes(P, PLUSH.slice(0, 6)); },
    'coconut-shy': (P) => { for (const s of [-0.95, 0, 0.95]) { rod(P(-0.45, s, 0), P(-0.45, s, 1.42), 0.035, rgb('#e8d9b8'), 6); disc(P(-0.45, s, 1.43), UP, 0.08, rgb('#e8d9b8'), 8); ball(P(-0.45, s, 1.57), 0.13, rgb('#5a3a22'), 0.95, 8, 5); }
      rod(P(0.85, -1.2, 1.05), P(0.85, -1.2, 1.27), 0.16, rgb('#2e4a6b'), 10); for (let i = 0; i < 3; i++) ball(P(0.85 + (i - 1) * 0.07, -1.2 + (i % 2) * 0.05, 1.33), 0.06, WHITE, 1, 6, 4); prizes(P, PLUSH.slice(1, 7)); },
    'whack-a-mole': (P) => { box(P, 0.6, 1.12, -0.75, 0.75, 1.05, 1.38, rgb('#7a4a2a'), rgb('#ffd23a'));
      for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const f = 0.74 + r * 0.24, s = -0.45 + i * 0.45; disc(P(f, s, 1.384), UP, 0.075, rgb('#201e1d'), 10); if ((r + i) % 2 === 0) { ball(P(f, s, 1.44), 0.07, rgb('#8a5a3c'), 1.15, 7, 5); ball(P(f + 0.06, s, 1.45), 0.02, rgb('#f2a1a8'), 1, 4, 3); } }
      rod(P(0.86, 1.0, 1.08), P(0.86, 1.36, 1.08), 0.02, WOOD, 5); rod(P(0.79, 1.4, 1.1), P(0.93, 1.4, 1.1), 0.06, rgb('#ec3013'), 8); prizes(P, PLUSH.slice(0, 6)); },
    'dunk-tank': (P) => { const T = rgb('#2b6f86'); box(P, -0.95, 0.85, -0.85, 0.85, 0.98, 1.02, T); for (const f of [-0.95, 0.85]) for (const s of [-0.85, 0.85]) rod(P(f, s, 0), P(f, s, 2.2), 0.035, T, 6); box(P, -0.95, 0.85, -0.85, 0.85, 2.16, 2.22, T);
      box(P, -0.93, 0.83, -0.83, 0.83, 0, 0.62, rgb('#3fb5d6'), null, G); box(P, -0.6, -0.12, -0.55, 0.55, 1.3, 1.36, WOOD);
      person(frame(P.uv(-0.42, 0), P.n), 0, { sit: 1.36, feet: 0.74, shirt: '#ffd23a', skin: SKINS[2], hair: '#2a1d14', arms: 'wave' });
      rod(P(0.35, 1.38, 0), P(0.35, 1.38, 1.62), 0.04, DARK, 6); rod(P(0.35, 1.38, 1.62), P(0.35, 1.38, 1.72), 0.03, DARK, 5); [[0.28, '#ec3013'], [0.2, '#f6f3ea'], [0.12, '#ec3013'], [0.05, '#f6f3ea']].forEach(([r, k], i) => disc(P(0.39 + i * 0.004, 1.38, 1.9), [P.n[0], 0, -P.n[1]], r, rgb(k), 16));
      box(P, 1.0, 1.15, -1.9, 1.9, 0, 0.52, WHITE, WOOD); },
    'basketball': (P) => { box(P, -0.98, -0.93, -0.6, 0.6, 1.55, 2.3, WHITE); for (const [s0, s1, y0, y1] of [[-0.2, 0.2, 1.68, 1.71], [-0.2, 0.2, 1.95, 1.98], [-0.2, -0.17, 1.68, 1.98], [0.17, 0.2, 1.68, 1.98]]) box(P, -0.93, -0.925, s0, s1, y0, y1, rgb('#ec3013'));
      rod(P(-0.93, 0, 1.68), P(-0.75, 0, 1.68), 0.015, rgb('#ec3013'), 4); hoop(P(-0.55, 0, 1.68), UP, 0.22, 0.014, rgb('#ec3013'));
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i + 1.5) / 10 * Math.PI * 2; rod(P(-0.55 + Math.cos(a) * 0.21, Math.sin(a) * 0.21, 1.67), P(-0.55 + Math.cos(b) * 0.13, Math.sin(b) * 0.13, 1.38), 0.006, WHITE, 3); }
      for (let i = 0; i < 4; i++) ball(P(0.85, -1.45 + i * 0.27, 1.17), 0.12, rgb('#e2701a'), 1, 8, 5); prizes(P, ['#f472b6', '#38bdf8', '#facc15', '#22c55e'], 2.42); },
    'pizza': (P) => { const BR = rgb('#9c3f2b'); box(P, -0.98, 0.05, -1.75, 0.1, 0, 1.0, rgb('#7d6a5c'), BR); ball(P(-0.45, -0.82, 1.0), 0.55, BR, 0.85, 10, 5); disc(P(0.075, -0.82, 1.16), [P.n[0], 0, -P.n[1]], 0.22, rgb('#201e1d'), 12); disc(P(0.08, -0.82, 1.16), [P.n[0], 0, -P.n[1]], 0.15, rgb('#ff8a2a'), 12);
      rod(P(-0.55, -0.82, 1.4), P(-0.55, -0.82, 2.45), 0.09, rgb('#5c5650'), 8);
      disc(P(0.85, 0.75, 1.07), UP, 0.24, rgb('#e0a85a'), 16); disc(P(0.85, 0.75, 1.075), UP, 0.2, rgb('#c0392b'), 16); disc(P(0.85, 0.75, 1.08), UP, 0.18, rgb('#f5d26b'), 16); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; disc(P(0.85 + Math.cos(a) * 0.1, 0.75 + Math.sin(a) * 0.1, 1.085), UP, 0.03, rgb('#a5281b'), 8); }
      for (let i = 0; i < 4; i++) box(P, 0.62, 1.05, -1.65, -1.2, 1.05 + i * 0.06, 1.1 + i * 0.06, i % 2 ? WHITE : rgb('#e9e2d0'), rgb('#f6f3ea')); },
    'burger': (P) => { const ST = rgb('#8c9196'); box(P, -0.85, -0.2, -1.35, 0.35, 0, 0.94, ST, rgb('#2b2b2b')); box(P, -0.98, -0.9, -1.35, 0.35, 0.94, 1.6, ST);
      for (let i = 0; i < 6; i++) disc(P(-0.68 + (i % 2) * 0.3, -1.1 + Math.floor(i / 2) * 0.42, 0.95), UP, 0.09, rgb('#5a3220'), 10);
      const B = (f, s, y0) => { const bun = rgb('#d99a4e'); rod(P(f, s, y0), P(f, s, y0 + 0.08), 0.26, bun, 14); rod(P(f, s, y0 + 0.08), P(f, s, y0 + 0.14), 0.27, rgb('#5a3220'), 14); box(P, f - 0.2, f + 0.2, s - 0.2, s + 0.2, y0 + 0.14, y0 + 0.16, rgb('#f2c230')); rod(P(f, s, y0 + 0.16), P(f, s, y0 + 0.19), 0.29, rgb('#5aa83c'), 14); ball(P(f, s, y0 + 0.19), 0.26, bun, 0.55, 12, 4); for (let i = 0; i < 6; i++) { const a = i * 1.05; ball(P(f + Math.cos(a) * 0.13, s + Math.sin(a) * 0.13, y0 + 0.31), 0.015, WHITE, 1, 4, 3); } };
      B(0.85, -1.25, 1.05); },
    'ice-cream': (P) => { box(P, -0.85, -0.25, -1.4, 0.55, 0, 0.9, WHITE); box(P, -0.83, -0.27, -1.38, 0.53, 0.9, 1.05, rgb('#cfe9f2'), null, G);
      ['#f4a3c4', '#6b3e26', '#fff1d6', '#a8e6c2', '#ffd966', '#ff9a52'].forEach((k, i) => disc(P(-0.7 + (i % 2) * 0.3, -1.15 + Math.floor(i / 2) * 0.55, 0.91), UP, 0.12, rgb(k), 10));
      rod(P(0.85, -1.25, 1.62), P(0.85, -1.25, 1.06), 0.17, rgb('#d9a35a'), 10, 0);
      ball(P(0.85, -1.25, 1.74), 0.18, rgb('#f4a3c4'), 1, 10, 6); ball(P(0.85, -1.25, 2.0), 0.155, rgb('#a8e6c2'), 1, 10, 6); ball(P(0.85, -1.25, 2.18), 0.04, rgb('#c8102e'), 1, 6, 4); },
    'claw-crane': (P) => { const PU = rgb('#5b2bbf'); box(P, -0.9, 0.25, -0.65, 0.65, 0, 0.9, PU); box(P, -0.88, 0.23, -0.63, 0.63, 0.9, 2.0, rgb('#d8ecff'), null, G); box(P, -0.9, 0.25, -0.65, 0.65, 2.0, 2.25, PU); box(P, 0.25, 0.27, -0.6, 0.6, 2.06, 2.19, rgb('#ffd23a'));
      for (const f of [-0.9, 0.25]) for (const s of [-0.65, 0.65]) box(P, f - 0.02, f + 0.02, s - 0.02, s + 0.02, 0.9, 2.0, PU);
      for (let i = 0; i < 14; i++) ball(P(-0.75 + (i % 4) * 0.27, -0.45 + Math.floor(i / 4) * 0.3, 0.98 + (i % 3) * 0.06), 0.1 + (i % 2) * 0.02, rgb(PLUSH[i % 7]), 1, 7, 4);
      rod(P(-0.3, 0.1, 1.99), P(-0.3, 0.1, 1.62), 0.012, rgb('#c0c4c8'), 4); for (let k = 0; k < 3; k++) { const a = k / 3 * 6.28; rod(P(-0.3, 0.1, 1.62), P(-0.3 + Math.cos(a) * 0.09, 0.1 + Math.sin(a) * 0.09, 1.5), 0.012, rgb('#c0c4c8'), 4); } },
    'shooting-gallery': (P) => { box(P, -0.99, -0.94, -1.75, 1.75, 1.08, 2.45, rgb('#1f3a5c'));
      box(P, -0.94, -0.8, -1.7, 1.7, 1.12, 1.26, rgb('#2f8fd6')); for (let i = 0; i < 6; i++) { const s = -1.45 + i * 0.58, Y = rgb('#ffd23a'); ball(P(-0.85, s, 1.34), 0.085, Y, 0.8, 7, 4); ball(P(-0.85, s + 0.08, 1.46), 0.05, Y, 1, 6, 4); rod(P(-0.85, s + 0.12, 1.45), P(-0.85, s + 0.18, 1.45), 0.018, rgb('#f28c0f'), 4, 0.004); }
      box(P, -0.94, -0.78, -1.7, 1.7, 1.56, 1.6, WOOD); for (let i = 0; i < 7; i++) rod(P(-0.86, -1.5 + i * 0.5, 1.6), P(-0.86, -1.5 + i * 0.5, 1.75), 0.045, rgb(i % 2 ? '#c0c4c8' : '#ec3013'), 8);
      for (let i = 0; i < 5; i++) disc(P(-0.92, -1.3 + i * 0.65, 2.0), [P.n[0], 0, -P.n[1]], 0.1, rgb(i % 2 ? '#ffffff' : '#ffd23a'), 5);
      rod(P(-0.88, 0, 2.2), P(-0.88, 0, 2.38), 0.1, rgb('#e6b030'), 10, 0); ball(P(-0.88, 0, 2.17), 0.03, rgb('#e6b030'), 1, 5, 3); prizes(P, PLUSH.slice(0, 5), 2.55); },
    'treasure-wheel': (P) => { box(P, -0.99, -0.94, -1.0, 1.0, 0.85, 2.55, rgb('#4a1a6b')); const tip = [P(-0.84, 0, 2.42), P(-0.84, -0.07, 2.56), P(-0.84, 0.07, 2.56)]; S.tri(tip[0], tip[1], tip[2], [0, 0], [1, 0], [0, 1], rgb('#ec3013'));
      // the wheel itself turns slowly (its own small mesh, see below)
      const W = new Soup(), keep = S; S = W; const R = 0.78, cs = ['#ec3013', '#ffd23a', '#1f6fd6', '#22c55e', '#f472b6', '#fb923c', '#a855f7', '#f6f3ea'];
      for (let i = 0; i < 16; i++) { const a0 = i / 16 * 6.283, a1 = (i + 1) / 16 * 6.283; S.tri([0, 0, 0.01], [Math.cos(a0) * R, Math.sin(a0) * R, 0.01], [Math.cos(a1) * R, Math.sin(a1) * R, 0.01], [0, 0], [1, 0], [0, 1], rgb(cs[i % 8])); ball([Math.cos(a0) * (R + 0.03), Math.sin(a0) * (R + 0.03), 0.03], 0.025, WHITE, 1, 4, 3); }
      disc([0, 0, 0.0], [0, 0, 1], R + 0.07, rgb('#e6b030'), 24, R - 0.005); disc([0, 0, 0.02], [0, 0, 1], 0.12, rgb('#e6b030'), 12); S = keep;
      const m = new THREE.Mesh(faceSun(W).geo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), pv = new THREE.Object3D(), w = P(-0.9, 0, 1.68), tw = P(0.1, 0, 1.68); pv.position.set(w[0], w[1], w[2]); pv.lookAt(tw[0], tw[1], tw[2]); pv.add(m); group.add(pv); spin.push({ m, sp: 0.55, at: w }); },
  };
  const KEEPER = { 'dunk-tank': -1.4, 'pizza': 1.05, 'burger': 0.95, 'ice-cream': 0.95, 'claw-crane': 1.25, 'treasure-wheel': 1.3 };
  // ---------- the booths, the flags, the tables and the places ----------
  let bi = 0;
  for (const g of games) {
    if (g.kind === 'booth') { use(g.where === 'The Casino' ? 'casino' : 'boardwalk'); const n = g.face || [1, 0], v = g.v, u = g.u != null ? g.u : town.bwCentre(v) - 9 - 1.15, c = [u, v], col = rgb(g.color), W = 1.9, t = [-n[1], n[0]], P = frame(c, n);
      if (!g.open) box(P, 0.55, 1.15, -W, W, 0, 1.05, WHITE, WOOD); box(P, -1.15, -1.0, -W, W, 0, 2.6, col); for (const s of [-W, W - 0.12]) { box(P, -1.15, 1.15, s, s + 0.12, 0, 1.05, col); for (const f of [-1.15, 1.03]) box(P, f, f + 0.12, s, s + 0.12, 1.05, 2.6, DARK); }
      // the striped top, and its rim of bulbs
      const E = 0.4, apex = P(0, 0, 3.55), rim = []; for (let i = 0; i <= 6; i++) rim.push([1.15 + E, -W - E + (2 * W + 2 * E) * i / 6]); for (let i = 1; i <= 4; i++) rim.push([1.15 + E - (2.3 + 2 * E) * i / 4, W + E]); for (let i = 1; i <= 6; i++) rim.push([-1.15 - E, W + E - (2 * W + 2 * E) * i / 6]); for (let i = 1; i <= 4; i++) rim.push([-1.15 - E + (2.3 + 2 * E) * i / 4, -W - E]);
      for (let i = 0; i + 1 < rim.length; i++) { const a = rim[i], b = rim[i + 1], k = i % 2 ? WHITE : col; S.tri(P(a[0], a[1], 2.6), P(b[0], b[1], 2.6), apex, [0, 0], [1, 0], [0.5, 1], k); quad(P(a[0], a[1], 2.6), P(b[0], b[1], 2.6), P(b[0], b[1], 2.3), P(a[0], a[1], 2.3), i % 2 ? col : WHITE); }
      { const vb = []; for (let i = 0; i + 1 < rim.length; i++) { const a = rim[i], b = rim[i + 1]; for (const q of [0, 0.5]) vb.push(P((a[0] + (b[0] - a[0]) * q) * 1.012, (a[1] + (b[1] - a[1]) * q) * 1.012, 2.27)); } bulbRow(vb, false); }
      const front = [c[0] + n[0] * (1.15 + E), c[1] + n[1] * (1.15 + E)]; letters.board(g.n.toUpperCase(), front, n, 2.62, 0.6, { bg: '#ffd43b', fg: '#141312', off: 0.04, maxW: 2 * W + 0.6 }); letters.board(plate(g), [c[0] + n[0] * 1.15, c[1] + n[1] * 1.15], n, g.open ? 0.1 : 0.3, 0.38, { bg: '#ffffff', fg: '#141312', off: 0.03, maxW: 2 * W - 0.3, px: 34 });
      town.addObstacle([c[0] - n[0] * 1.15 - t[0] * W, c[1] - n[1] * 1.15 - t[1] * W, c[0] + n[0] * 1.15 - t[0] * W, c[1] + n[1] * 1.15 - t[1] * W, c[0] + n[0] * 1.15 + t[0] * W, c[1] + n[1] * 1.15 + t[1] * W, c[0] - n[0] * 1.15 + t[0] * W, c[1] - n[1] * 1.15 + t[1] * W], 'w', 3);
      // the sign box on a pole up from the peak, the booth's own look, and its keeper
      signBox(c, n, linesOf(g), 4.3, { pole: 0.67, fw: 3.0, fh: 1.2 }); if (DRESS[g.id]) DRESS[g.id](P);
      const ks = KEEPER[g.id] != null ? KEEPER[g.id] : 1.25, kp = P.uv(0.12, ks); if (foxKeepers) g.keeper = { u: kp[0], v: kp[1], n, lift: g.open ? 0 : 0.15 }; else person(frame(kp, n), 0, { shirt: g.color, skin: SKINS[bi % 5], hat: '#e8d9a8', band: g.color, apron: !!g.one, arms: g.open ? 'down' : 'counter', at: 1.1 }); bi++;   /* (Step 1, Dec 2026) with foxKeepers the keeper is a game fox, made by wander.js when you come near */
      g.spot = { u: front[0], v: front[1], y: 6.2 }; g.arrive = { u: c[0] + n[0] * 4.2, v: c[1] + n[1] * 4.2 }; g.reach = 8; g.where = g.where || 'The boardwalk'; }
    else if (g.kind === 'flag') { use('beach'); const v = g.v, u = g.u != null ? g.u : town.shore(v) + g.shore, y = town.groundY(u, v), col = rgb(g.color), c = [u, v], n = [-1, 0], P = frame(c, n);   // a tall flag facing the boardwalk, its sign box half way up
      rod(P3(u, v, y), P3(u, v, y + 6.9), 0.07, WHITE, 6); S.tri(P3(u, v + 0.08, y + 6.9), P3(u, v + 2.3, y + 6.45), P3(u, v + 0.08, y + 6.0), [0, 0], [1, 0.5], [0, 1], col); S.tri(P3(u, v + 0.08, y + 6.0), P3(u, v + 2.3, y + 6.45), P3(u, v + 0.08, y + 6.9), [0, 0], [1, 0.5], [0, 1], col);
      signBox(c, n, linesOf(g), y + 4.5, { fw: 2.8, fh: 1.05 });
      letters.board(g.n.toUpperCase(), c, n, y + 2.7, 0.62, { bg: '#ffd43b', fg: '#141312', both: true, off: 0.09 }); letters.board(plate(g), c, n, y + 2.2, 0.36, { bg: '#ffffff', fg: '#141312', both: true, off: 0.09, px: 34 });
      if (g.prop === 'court') { const cu = u + 13, L = 8, Wd = 4, gy = (a, b) => town.groundY(a, b) + 0.05, ln = (a, b, d, e) => { const dx = d - a, dy = e - b, l = Math.hypot(dx, dy), px = -dy / l * 0.07, py = dx / l * 0.07; quad(P3(a - px, b - py, gy(a, b)), P3(d - px, e - py, gy(d, e)), P3(d + px, e + py, gy(d, e)), P3(a + px, b + py, gy(a, b)), WHITE); };
          ln(cu - Wd, v - L, cu + Wd, v - L); ln(cu + Wd, v - L, cu + Wd, v + L); ln(cu + Wd, v + L, cu - Wd, v + L); ln(cu - Wd, v + L, cu - Wd, v - L); const ny = gy(cu, v);
          for (const s of [-Wd - 0.6, Wd + 0.6]) box(frame([cu + s, v], [1, 0]), -0.07, 0.07, -0.07, 0.07, ny, ny + 2.55, DARK); for (let k = 0; k < 6; k++) { const y0 = ny + 1.45 + k * 0.17; quad(P3(cu - Wd - 0.6, v, y0), P3(cu + Wd + 0.6, v, y0), P3(cu + Wd + 0.6, v, y0 + 0.035), P3(cu - Wd - 0.6, v, y0 + 0.035), WHITE); } for (let k = 0; k <= 20; k++) { const x = cu - Wd - 0.6 + (2 * Wd + 1.2) * k / 20; quad(P3(x, v, ny + 1.45), P3(x + 0.03, v, ny + 1.45), P3(x + 0.03, v, ny + 2.45), P3(x, v, ny + 2.45), WHITE); }
          quad(P3(cu - Wd - 0.6, v, ny + 2.43), P3(cu + Wd + 0.6, v, ny + 2.43), P3(cu + Wd + 0.6, v, ny + 2.52), P3(cu - Wd - 0.6, v, ny + 2.52), col); ball(P3(cu + 1.6, v - 2.4, gy(cu + 1.6, v - 2.4) + 0.11), 0.11, rgb('#fff6d8'), 1, 8, 5); }
      if (g.prop === 'boards') [['#ec3013', 1.6, 0.25], ['#f2b90f', 2.5, -0.2], ['#17a7a0', 3.4, 0.15], ['#ffffff', 4.3, -0.1]].forEach(([k, dv, lean]) => { const b = rgb(k), x = u + lean; quad(P3(x - 0.02, v + dv - 0.27, y - 0.1), P3(x - 0.02, v + dv + 0.27, y - 0.1), P3(x + lean * 0.6, v + dv + 0.2, y + 2.05), P3(x + lean * 0.6, v + dv - 0.2, y + 2.05), b); S.tri(P3(x + lean * 0.6, v + dv - 0.2, y + 2.05), P3(x + lean * 0.6, v + dv + 0.2, y + 2.05), P3(x + lean * 0.72, v + dv, y + 2.45), [0, 0], [1, 0], [0.5, 1], b); });
      if (g.prop === 'discs') { const Q = frame([u + 1.4, v + 1.3], n); box(Q, -0.25, 0.25, -0.38, 0.38, y, y + 0.4, rgb('#1f6fd6'), WHITE); ['#ec3013', '#ffd23a', '#2f9a48', '#7a3ff2'].forEach((k, i) => rod(Q(0, -0.1 + (i % 2) * 0.12, y + 0.4 + i * 0.025), Q(0, -0.1 + (i % 2) * 0.12, y + 0.42 + i * 0.025), 0.13, rgb(k), 12)); rod(P3(u + 3.6, v - 1.8, y + 0.01), P3(u + 3.6, v - 1.8, y + 0.04), 0.13, rgb('#ffd23a'), 12); late.push([[u + 1.12, v + 0.88, u + 1.68, v + 0.88, u + 1.68, v + 1.72, u + 1.12, v + 1.72], 'f', 0.5]); }
      if (g.prop === 'buoys') { const s0 = town.shore(v), Y = SEA_Y + 0.02; let prev = null; for (let i = 0; i < 6; i++) { const bu = s0 + 5 + i * 7, last = i === 5, p = P3(bu, v, Y); ball(p, last ? 0.42 : 0.22, rgb(last ? '#ffd23a' : '#f28c0f'), 0.8, 8, 4); if (prev) rod([prev[0], Y + 0.06, prev[2]], [p[0], Y + 0.06, p[2]], 0.02, rgb('#f6f3ea'), 3); prev = p; } }
      if (g.prop === 'jetski') { const ju = town.shore(v) - 3.4, jv = v + 4.5, jy = town.groundY(ju, jv), Q = frame([ju, jv], [1, 0]), R = rgb('#ec3013'), Wh = WHITE;
        box(Q, -1.2, 0.9, -0.45, 0.45, jy, jy + 0.42, Wh, R); S.tri(Q(0.9, -0.45, jy + 0.42), Q(1.55, 0, jy + 0.36), Q(0.9, 0.45, jy + 0.42), [0, 0], [1, 0.5], [0, 1], R); quad(Q(0.9, -0.45, jy), Q(1.55, 0, jy + 0.12), Q(1.55, 0, jy + 0.36), Q(0.9, -0.45, jy + 0.42), Wh); quad(Q(1.55, 0, jy + 0.12), Q(0.9, 0.45, jy), Q(0.9, 0.45, jy + 0.42), Q(1.55, 0, jy + 0.36), Wh);
        box(Q, -1.0, 0.1, -0.2, 0.2, jy + 0.42, jy + 0.62, rgb('#201e1d')); box(Q, 0.25, 0.65, -0.3, 0.3, jy + 0.42, jy + 0.68, R); rod(Q(0.45, -0.32, jy + 0.82), Q(0.45, 0.32, jy + 0.82), 0.025, DARK, 5); rod(Q(0.55, 0, jy + 0.66), Q(0.45, 0, jy + 0.82), 0.03, DARK, 5);
        late.push([[ju - 1.3, jv - 0.55, ju + 1.6, jv - 0.55, ju + 1.6, jv + 0.55, ju - 1.3, jv + 0.55], 'f', 1]); }
      town.addObstacle([u - 0.2, v - 0.2, u + 0.2, v - 0.2, u + 0.2, v + 0.2, u - 0.2, v + 0.2], 'f', 5);
      g.spot = { u, v, y: y + 7.4 }; g.arrive = { u: u - 4, v }; g.reach = 7; g.where = g.where || 'The beach'; }
    else if (g.kind === 'table') { use('park'); const a = g.ang * Math.PI / 180, c = [KP[0] + Math.cos(a) * g.r, KP[1] + Math.sin(a) * g.r], n = [-Math.cos(a), -Math.sin(a)], gy = town.groundY(c[0], c[1]);
      const P = table(c, n, gy, g.top); const sc = P.uv(-1.15, 0); rod(P3(sc[0], sc[1], gy), P3(sc[0], sc[1], gy + 2.02), 0.045, DARK, 6); signBox(sc, n, [g.n.toUpperCase()], gy + 2.06, { fw: 1.3, fh: 0.4, chase: false });
      letters.board(plate(g), sc, n, gy + 1.15, 0.26, { bg: '#ffffff', fg: '#141312', both: true, off: 0.06, px: 34, maxW: 1.25 });
      late.push([[sc[0] - 0.12, sc[1] - 0.12, sc[0] + 0.12, sc[1] - 0.12, sc[0] + 0.12, sc[1] + 0.12, sc[0] - 0.12, sc[1] + 0.12], 'f', 2.5]);
      g.spot = { u: c[0], v: c[1], y: gy + 3.1 }; const ar = P.uv(2.3, 0); g.arrive = { u: ar[0], v: ar[1] }; g.reach = 4.2; g.where = g.where || 'Kennedy Park'; }
    else if (g.at && g.sign && byId[g.at]) { const f = g.front ? { u: g.front[0], v: g.front[1], nu: g.front[2], nv: g.front[3] } : byId[g.at].face; if (!f || f.nu == null) continue; const n = [f.nu, f.nv], sd = g.side || 4.4;   // a sign box on a post out in front of the place, to one side of its door: picked in late(), once the benches and planters stand, so it is never squeezed in beside one
      pending.push(() => { use('places'); let c = null; for (const [o, s] of [[2.4, sd], [2.4, -sd], [1.8, sd + 1], [1.8, -sd - 1], [3.2, sd], [3.2, -sd]]) { const q = [f.u + n[0] * o - n[1] * s, f.v + n[1] * o + n[0] * s]; if (!town.blocked(q[0], q[1], 1.1)) { c = q; break; } } if (!c) return;
        const gy = town.groundY(c[0], c[1]); rod(P3(c[0], c[1], gy), P3(c[0], c[1], gy + 3.32), 0.06, DARK, 6); signBox(c, n, g.sign, gy + 3.4, { fw: 1.9, fh: g.sign.length > 1 ? 0.95 : 0.7 });
        town.addObstacle([c[0] - 0.14, c[1] - 0.14, c[0] + 0.14, c[1] - 0.14, c[0] + 0.14, c[1] + 0.14, c[0] - 0.14, c[1] + 0.14], 'f', 4); }); }
  }
  // ---------- festoons along the front of the booths on the boardwalk, as along Meru's festival row: posts on the deck's edge between the booths, strings of bulbs from post to post ----------
  pending.push(() => { use('boardwalk'); for (const vs of [[-25, -3, 19, 41, 63], [113, 135], [209, 226.5, 248, 274]]) { let prev = null; for (const v of vs) { const u = town.bwCentre(v) - 9 + 0.5; if (town.blocked(u, v, 0.9)) continue; const gy = town.groundY(u, v), top = [u, gy + 4.3, -v]; rod(P3(u, v, gy), P3(u, v, gy + 4.36), 0.05, DARK, 6); town.addObstacle([u - 0.1, v - 0.1, u + 0.1, v - 0.1, u + 0.1, v + 0.1, u - 0.1, v + 0.1], 'f', 4);
    if (prev) { const n = Math.max(6, Math.round(Math.hypot(top[0] - prev[0], top[2] - prev[2]) / 0.75)), row = [prev]; for (let i = 1; i <= n; i++) { const t = i / n; row.push([prev[0] + (top[0] - prev[0]) * t, prev[1] + (top[1] - prev[1]) * t - Math.sin(t * Math.PI) * 0.6, prev[2] + (top[2] - prev[2]) * t]); } for (let i = 1; i < row.length; i++) rod(row[i - 1], row[i], 0.008, DARK, 3); bulbRow(row.slice(1, -1).map(q => [q[0], q[1] - 0.06, q[2]]), false); } prev = top; } } });
  // ---------- Kennedy Park: the sign box over the circle, and a table where two are already playing (chess, with someone watching) ----------
  function table(c, n, gy, top) { const P = frame(c, n), ST = rgb('#bdb3a3'), SL = rgb('#d9cfbd'), SD = rgb('#a39a8c');
    rod(P(0, 0, gy), P(0, 0, gy + 0.06), 0.42, SD, 14); rod(P(0, 0, gy + 0.06), P(0, 0, gy + 0.7), 0.16, ST, 10); box(P, -0.55, 0.55, -0.55, 0.55, gy + 0.68, gy + 0.71, SD); box(P, -0.53, 0.53, -0.53, 0.53, gy + 0.71, gy + 0.78, SL);
    for (const s of [-0.95, 0.95]) { rod(P(0, s, gy), P(0, s, gy + 0.42), 0.13, ST, 8); rod(P(0, s, gy + 0.42), P(0, s, gy + 0.48), 0.22, SL, 12); }
    const Y = gy + 0.782, sq = 0.1, grid = (a, b) => { box(P, -0.47, 0.47, -0.47, 0.47, Y - 0.002, Y + 0.004, rgb('#5a3d26')); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const f = -0.4 + i * sq, s = -0.4 + j * sq; quad(P(f, s, Y + 0.006), P(f + sq, s, Y + 0.006), P(f + sq, s + sq, Y + 0.006), P(f, s + sq, Y + 0.006), rgb((i + j) % 2 ? b : a)); } }, sqAt = (i, j) => [-0.35 + i * sq, -0.35 + j * sq];
    if (top === 'chess') { grid('#efe3c4', '#3f6b4f'); const W = rgb('#f3efe2'), K = rgb('#26221f'), piece = (i, j, col, tall) => { const [f, s] = sqAt(i, j); rod(P(f, s, Y + 0.006), P(f, s, Y + 0.02), 0.032, col, 8); rod(P(f, s, Y + 0.02), P(f, s, Y + 0.02 + tall), 0.019, col, 6); ball(P(f, s, Y + 0.03 + tall), 0.022, col, 1, 6, 4); };
      [[0, 1], [1, 1], [2, 2], [4, 3], [5, 1], [6, 1], [7, 2]].forEach(([i, j]) => piece(i, j, W, 0.03)); [[0, 6], [1, 5], [3, 4], [5, 6], [6, 6], [7, 6]].forEach(([i, j]) => piece(i, j, K, 0.03)); piece(4, 0, W, 0.08); piece(3, 0, W, 0.07); piece(4, 7, K, 0.08); piece(2, 5, K, 0.06); piece(6, 0, W, 0.05); piece(1, 7, K, 0.05); }
    else if (top === 'checkers') { grid('#efe3c4', '#b3261e'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { if ((i + j) % 2 === 0) continue; const ok = (j < 3 && (i * 3 + j) % 5 !== 0) || (j > 4 && (i * 7 + j) % 4 !== 1); if (!ok) continue; const [f, s] = sqAt(i, j); rod(P(f, s, Y + 0.006), P(f, s, Y + 0.022), 0.038, rgb(j < 4 ? '#b3261e' : '#201e1d'), 10); } }
    else if (top === 'dominoes') { const T = (f, s, along, pips) => { const L = along ? [0.06, 0.03] : [0.03, 0.06]; box(P, f - L[0], f + L[0], s - L[1], s + L[1], Y, Y + 0.014, rgb('#f6f1e4')); quad(P(f - (along ? 0.002 : L[0]), s - (along ? L[1] : 0.002), Y + 0.0145), P(f + (along ? 0.002 : L[0]), s - (along ? L[1] : 0.002), Y + 0.0145), P(f + (along ? 0.002 : L[0]), s + (along ? L[1] : 0.002), Y + 0.0145), P(f - (along ? 0.002 : L[0]), s + (along ? L[1] : 0.002), Y + 0.0145), rgb('#201e1d'));
          for (const [df, ds] of pips) quad(P(f + df - 0.006, s + ds - 0.006, Y + 0.015), P(f + df + 0.006, s + ds - 0.006, Y + 0.015), P(f + df + 0.006, s + ds + 0.006, Y + 0.015), P(f + df - 0.006, s + ds + 0.006, Y + 0.015), rgb('#201e1d')); };
      const pp = [[[-0.03, 0], [0.03, 0]], [[-0.04, -0.012], [-0.02, 0.012], [0.03, 0]], [[0.03, -0.012], [0.03, 0.012], [-0.03, 0]], [[-0.03, 0], [0.04, -0.012], [0.02, 0.012]]];
      for (let i = 0; i < 6; i++) T(-0.3 + i * 0.125, 0, true, pp[i % 4]); T(0.38, 0.1, false, [[0, 0.03], [0, -0.03]]); T(-0.38, -0.1, false, [[0, 0.03]]);
      for (const side of [-1, 1]) for (let i = 0; i < 5; i++) box(P, -0.16 + i * 0.075, -0.13 + i * 0.075, side * 0.4 - 0.007, side * 0.4 + 0.007, Y, Y + 0.06, rgb('#f6f1e4')); }
    else if (top === 'dice') { const die = (f, s, k) => { box(P, f - 0.018, f + 0.018, s - 0.018, s + 0.018, Y, Y + 0.036, WHITE); const pts = { 1: [[0, 0]], 2: [[-0.009, -0.009], [0.009, 0.009]], 3: [[-0.009, -0.009], [0, 0], [0.009, 0.009]], 4: [[-0.009, -0.009], [0.009, -0.009], [-0.009, 0.009], [0.009, 0.009]], 5: [[-0.009, -0.009], [0.009, -0.009], [0, 0], [-0.009, 0.009], [0.009, 0.009]], 6: [[-0.01, -0.009], [0, -0.009], [0.01, -0.009], [-0.01, 0.009], [0, 0.009], [0.01, 0.009]] }[k];
          for (const [a, b] of pts) quad(P(f + a - 0.003, s + b - 0.003, Y + 0.0365), P(f + a + 0.003, s + b - 0.003, Y + 0.0365), P(f + a + 0.003, s + b + 0.003, Y + 0.0365), P(f + a - 0.003, s + b + 0.003, Y + 0.0365), rgb('#201e1d')); };
      [[-0.05, -0.02, 3], [0.02, 0.04, 5], [0.06, -0.05, 3], [-0.02, 0.09, 6], [0.1, 0.05, 1]].forEach(([f, s, k]) => die(f, s, k)); for (const side of [-1, 1]) { rod(P(0.05, side * 0.36, Y), P(0.05, side * 0.36, Y + 0.13), 0.075, rgb('#5a3a22'), 10, 0.06); } }
    else if (top === 'box') { const WB = rgb('#8a5a34'); box(P, -0.2, 0.2, -0.3, 0.3, Y, Y + 0.06, WB); quad(P(-0.17, -0.27, Y + 0.062), P(0.17, -0.27, Y + 0.062), P(0.17, 0.27, Y + 0.062), P(-0.17, 0.27, Y + 0.062), rgb('#1f6b45'));
      for (let i = 0; i < 9; i++) { const s = -0.24 + i * 0.06, down = i === 2 || i === 5 || i === 8; box(P, down ? -0.17 : -0.2, down ? -0.11 : -0.19, s - 0.024, s + 0.024, Y + 0.06, Y + (down ? 0.075 : 0.13), rgb('#efe3c4')); }
      for (const [f, s] of [[0.04, -0.05], [0.09, 0.06]]) box(P, f - 0.016, f + 0.016, s - 0.016, s + 0.016, Y + 0.062, Y + 0.094, WHITE); }
    late.push([[...P.uv(-0.6, -1.25), ...P.uv(0.6, -1.25), ...P.uv(0.6, 1.25), ...P.uv(-0.6, 1.25)], 'f', 1]); return P; }
  if (games.some(g => g.kind === 'table')) { use('park'); const gy = town.groundY(KP[0], KP[1]); rod(P3(KP[0], KP[1], gy), P3(KP[0], KP[1], gy + 3.62), 0.08, DARK, 8); signBox(KP, [Math.cos(0.75), Math.sin(0.75)], ['GAME', 'TABLES'], gy + 3.7, { fw: 2.2, fh: 1.05 });
    late.push([[KP[0] - 0.16, KP[1] - 0.16, KP[0] + 0.16, KP[1] - 0.16, KP[0] + 0.16, KP[1] + 0.16, KP[0] - 0.16, KP[1] + 0.16], 'f', 5]);
    const a = 78 * Math.PI / 180, c = [KP[0] + Math.cos(a) * 9.5, KP[1] + Math.sin(a) * 9.5], n = [-Math.cos(a), -Math.sin(a)], tg = town.groundY(c[0], c[1]), P = table(c, n, tg, 'chess');
    person(frame(P.uv(0, -0.95), [-n[1], n[0]]), tg, { sit: 0.48, shirt: '#2f6fb3', skin: SKINS[3], hair: '#1b1410', arms: 'table', at: tg + 0.83 });
    person(frame(P.uv(0, 0.95), [n[1], -n[0]]), tg, { sit: 0.48, shirt: '#e9dcc2', skin: SKINS[0], hair: '#9a9a9a', hat: '#4a5a3c', arms: 'table', at: tg + 0.83 });
    person(frame(P.uv(-0.85, 0.35), n), tg, { shirt: '#c0392b', skin: SKINS[2], hair: '#2a1d14', arms: 'down' });
    late.push([[...P.uv(-1.1, -0.4), ...P.uv(-0.6, -0.4), ...P.uv(-0.6, 0.7), ...P.uv(-1.1, 0.7)], 'f', 1.8]); }
  // ---------- one mesh a cluster (so a cluster out of sight is skipped), the water and the glass, then the bulbs: made in late(), when the last posts are in ----------
  let bg = null, marq = []; function build() { const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), glassM = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  for (const k in soups) { if (soups[k].p.length) { const m = new THREE.Mesh(faceSun(soups[k]).geo(), mat); m.matrixAutoUpdate = false; m.name = 'games-' + k; group.add(m); }
    if (glasses[k].p.length) { const m = new THREE.Mesh(glasses[k].geo(), glassM); m.matrixAutoUpdate = false; m.name = 'games-glass-' + k; group.add(m); } }
  const dot = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const q = cv.getContext('2d'), r = q.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#ffffff'); r.addColorStop(0.55, '#ffffff'); r.addColorStop(0.75, 'rgba(255,255,255,0.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const pos = new Float32Array(bulbs.length * 3), colA = new Float32Array(bulbs.length * 3); bulbs.forEach((b, i) => { pos.set(b.p, i * 3); colA.set(b.col, i * 3); });
  bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.BufferAttribute(colA, 3));
  const lights = new THREE.Points(bg, new THREE.PointsMaterial({ size: 0.26, sizeAttenuation: true, vertexColors: true, map: dot, alphaTest: 0.5, transparent: false })); lights.frustumCulled = false; lights.name = 'game-bulbs'; group.add(lights); marq = bulbs.map((b, i) => b.marq ? i : -1).filter(i => i >= 0); }
  // the marquee chase: every third bulb of a sign row lit, stepping along; the rest a little dimmer. The wheel in the Casino turns.
  let step = 0, k3 = 0;
  group.tick = (T, dt, camera) => { if (bg && (step += dt) > 0.16) { step = 0; k3 = (k3 + 1) % 3; const a = bg.attributes.color.array; for (const i of marq) { const b = bulbs[i], lit = (b.ph + k3) % 3 === 0, m = lit ? 1 : 0.42; a[i * 3] = b.col[0] * m; a[i * 3 + 1] = b.col[1] * m; a[i * 3 + 2] = b.col[2] * m; } bg.attributes.color.needsUpdate = true; }
    if (camera) for (const s of spin) if (Math.abs(camera.position.x - s.at[0]) + Math.abs(camera.position.z - s.at[2]) < 160) s.m.rotation.z += s.sp * dt; };
  // what must not move anything else in town: the tables, the new posts and the jet ski only become things you walk round once the rest of the town stands (main.js calls late(), which also makes the meshes)
  group.late = () => { for (const [pts, kind, h] of late) town.addObstacle(pts, kind, h); for (const f of pending) f(); build(); return late.length + pending.length; };
  return group;
}
