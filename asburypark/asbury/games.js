// ASBURY PARK · games along the way. Every one is an existing FOXGATE game, opened in a panel over the map (nothing in the games is changed).
// A game can stand in a striped booth on the boardwalk (kind 'booth'), under a flag on the sand or by the water (kind 'flag'),
// in a booth inside the Casino (kind 'booth' with u given), or belong to a real place (at: place id — it shows on that place's card).
//   sponsor: the business that backs it (shown on the booth, the card and over the game) — null = the slot is open
//   one: true = this game is sold to ONE business only (the pizza game, the burger game)
//   file: the game's page, written from this file's folder (3D/asbury/) · todo: true = the game exists but is not on the live site yet
import * as THREE from '../vendor/three/three.module.js';
import { Soup, P3, faceSun } from './town.js';

export const GAMES = [
  // ---- carnival booths on the boardwalk, 1st Avenue up to 2nd ----
  { id: 'balloon-pop', n: 'Balloon Pop', w: 'Darts and a wall of balloons. Pop the gold ones for the big prizes.', file: '../../Carnival Balloon Pop.dc.html', kind: 'booth', v: -14, color: '#ec3013' },
  { id: 'coconut-shy', n: 'Coconut Shy', w: 'Three balls, a row of coconuts. Knock them clean off.', file: '../../Carnival Coconut Shy.dc.html', kind: 'booth', v: 8, color: '#1f6fd6' },
  { id: 'whack-a-mole', n: 'Whack-a-Mole', w: 'Sixty seconds, nine holes. Bonk the moles, leave the hedgehog alone.', file: '../../Whack-a-Mole.dc.html', kind: 'booth', v: 30, color: '#2f9a48' },
  { id: 'dunk-tank', n: 'Dunk Tank', w: 'Hit the bullseye and whoever is on the seat goes in the water.', file: '../../Meru Dunk Tank.dc.html', kind: 'booth', v: 52, color: '#0f8f86' },
  { id: 'basketball', n: 'Hoops', w: 'Beat the clock at the basket.', file: '../../Basketball.dc.html', kind: 'booth', v: 124, color: '#f28c0f' },
  // ---- the three restaurant games, 2nd Avenue up to 3rd: each is for ONE business ----
  { id: 'pizza', n: 'The Pizza Game', short: 'the pizza game', w: 'Run the pizza counter: take the order, build the pie, bake it, box it.', file: '../../minigames/13-foxy-pies/index.html', kind: 'booth', v: 220, color: '#b9281a', one: 'pizza place' },
  { id: 'burger', n: 'The Burger Game', short: 'the burger game', w: 'Work the grill: stack the burger the way the customer asked, before they give up.', file: '../../Meru Burgers.dc.html', kind: 'booth', v: 233, color: '#c9780a', one: 'burger place' },
  { id: 'ice-cream', n: 'The Ice Cream Game', short: 'the ice cream game', w: 'Scoop to order on a hot day. Get the flavours right.', file: '../../minigames/16-fox-gelato/index.html', kind: 'booth', v: 263, color: '#d6218f', one: 'ice cream shop' },
  // ---- inside the Casino, in its prime ----
  { id: 'claw-crane', n: 'Claw Crane', w: 'Three tries to grab a prize.', file: '../../Arcade Claw Crane.dc.html', kind: 'booth', u: 478.2, v: -191, face: [1, 0], color: '#7a3ff2', where: 'The Casino' },
  { id: 'shooting-gallery', n: 'Shooting Gallery', w: 'Ducks, cans, stars and birds. The gold bell is worth the most.', file: '../../Shooting Gallery.dc.html', kind: 'booth', u: 478.2, v: -181, face: [1, 0], color: '#ec3013', where: 'The Casino' },
  { id: 'treasure-wheel', n: 'Treasure Wheel', w: 'Spin the big wheel.', file: '../../Meru Treasure Wheel.dc.html', kind: 'booth', u: 478.2, v: -150, face: [1, 0], color: '#f2b90f', where: 'The Casino' },
  // ---- on the sand and in the water ----
  { id: 'volleyball', n: 'Beach Volleyball', w: 'Two against two on the sand. Pass, set, spike. First to 11.', file: '../../Volleyball.dc.html', kind: 'flag', u: 545, v: 84, color: '#f2b90f', where: 'The beach', prop: 'court' },
  { id: 'frisbee', n: 'Beach Frisbee', w: 'Throw long, catch clean.', file: '../../Frisbee.dc.html', kind: 'flag', u: 548, v: 196, color: '#2f9a48', where: 'The beach' },
  { id: 'surf', n: 'Surf Contest', w: 'Carve, trick and jump for the judges.', file: '../../Jidda Surf.dc.html', kind: 'flag', shore: -14, v: 300, color: '#1f6fd6', where: 'The beach', prop: 'boards' },
  { id: 'swim', n: 'Swim Race', w: 'Out to the buoy and back.', file: '../../Jidda Swim.dc.html', kind: 'flag', shore: -9, v: 425, color: '#0f8f86', where: 'The beach' },
  { id: 'jetski', n: 'Jet Ski Run', w: 'Open water, tight turns.', file: '../../Jidda Jetski.dc.html', kind: 'flag', shore: -9, v: 20, color: '#ec3013', where: 'The beach' },
  // ---- games that belong to a real place: they show on its card ----
  { id: 'pinball', n: 'Pinball', w: 'Gate Rush: open all eight gates. Both thumbs on the flippers.', file: '../../pinball.dc.html', at: 'silverball' },
  { id: 'bowling', n: 'Bowling', w: 'Ten pins, ten frames.', file: '../../minigames/meru/tenpin.html', at: 'asbury-lanes' },
  { id: 'diner', n: 'The Diner Game', short: 'the diner game', w: 'Breakfast all day: take the orders, work the griddle, keep the counter happy.', file: '../../minigames/20-breakfast-all-day-diner/index.html', at: 'asbury-lanes' },
];
for (const g of GAMES) g.short = g.short || g.n;
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, WHITE = rgb('#f6f3ea'), DARK = rgb('#23272c'), WOOD = rgb('#b98a55');

export function placeGames({ town, letters, games }) {
  const group = new THREE.Group(), S = new Soup(); group.name = 'games';
  // a box turned to face (nu, nv): f0…f1 metres along the facing, s0…s1 across it
  const rbox = (c, n, f0, f1, s0, s1, y0, y1, col, top) => { const t = [-n[1], n[0]], P = (f, s, y) => P3(c[0] + n[0] * f + t[0] * s, c[1] + n[1] * f + t[1] * s, y), q = (a, b, cc, d, k) => S.quad(a, b, cc, d, [0, 0], [1, 0], [1, 1], [0, 1], k);
    q(P(f1, s0, y0), P(f1, s1, y0), P(f1, s1, y1), P(f1, s0, y1), col); q(P(f0, s1, y0), P(f0, s0, y0), P(f0, s0, y1), P(f0, s1, y1), col); q(P(f0, s0, y0), P(f1, s0, y0), P(f1, s0, y1), P(f0, s0, y1), col); q(P(f1, s1, y0), P(f0, s1, y0), P(f0, s1, y1), P(f1, s1, y1), col); q(P(f0, s0, y1), P(f1, s0, y1), P(f1, s1, y1), P(f0, s1, y1), top || col); };
  const plate = g => 'SPONSORED BY: ' + (g.sponsor ? g.sponsor.toUpperCase() : 'YOUR BUSINESS HERE');
  for (const g of games) { if (g.at) continue;
    if (g.kind === 'booth') { const n = g.face || [1, 0], v = g.v, u = g.u != null ? g.u : town.bwCentre(v) - 9 - 1.15, c = [u, v], col = rgb(g.color), W = 1.9, t = [-n[1], n[0]];
      rbox(c, n, 0.55, 1.15, -W, W, 0, 1.05, WHITE, WOOD); rbox(c, n, -1.15, -1.0, -W, W, 0, 2.6, col); for (const s of [-W, W - 0.12]) { rbox(c, n, -1.15, 1.15, s, s + 0.12, 0, 1.05, col); for (const f of [-1.15, 1.03]) rbox(c, n, f, f + 0.12, s, s + 0.12, 1.05, 2.6, DARK); }
      // the striped top
      const P = (f, s, y) => P3(c[0] + n[0] * f + t[0] * s, c[1] + n[1] * f + t[1] * s, y), E = 0.4, apex = P(0, 0, 3.55), rim = []; for (let i = 0; i <= 6; i++) rim.push([1.15 + E, -W - E + (2 * W + 2 * E) * i / 6]); for (let i = 1; i <= 4; i++) rim.push([1.15 + E - (2.3 + 2 * E) * i / 4, W + E]); for (let i = 1; i <= 6; i++) rim.push([-1.15 - E, W + E - (2 * W + 2 * E) * i / 6]); for (let i = 1; i <= 4; i++) rim.push([-1.15 - E + (2.3 + 2 * E) * i / 4, -W - E]);
      for (let i = 0; i + 1 < rim.length; i++) { const a = rim[i], b = rim[i + 1], k = i % 2 ? WHITE : col; S.tri(P(a[0], a[1], 2.6), P(b[0], b[1], 2.6), apex, [0, 0], [1, 0], [0.5, 1], k); S.quad(P(a[0], a[1], 2.6), P(b[0], b[1], 2.6), P(b[0], b[1], 2.3), P(a[0], a[1], 2.3), [0, 0], [1, 0], [1, 1], [0, 1], i % 2 ? col : WHITE); }
      const front = [c[0] + n[0] * (1.15 + E), c[1] + n[1] * (1.15 + E)]; letters.board(g.n.toUpperCase(), front, n, 2.62, 0.6, { bg: '#ffd43b', fg: '#141312', off: 0.04, maxW: 2 * W + 0.6 }); letters.board(plate(g), [c[0] + n[0] * 1.15, c[1] + n[1] * 1.15], n, 0.3, 0.38, { bg: '#ffffff', fg: '#141312', off: 0.03, maxW: 2 * W - 0.3, px: 34 });
      town.addObstacle([c[0] - n[0] * 1.15 - t[0] * W, c[1] - n[1] * 1.15 - t[1] * W, c[0] + n[0] * 1.15 - t[0] * W, c[1] + n[1] * 1.15 - t[1] * W, c[0] + n[0] * 1.15 + t[0] * W, c[1] + n[1] * 1.15 + t[1] * W, c[0] - n[0] * 1.15 + t[0] * W, c[1] - n[1] * 1.15 + t[1] * W], 'w', 3);
      g.spot = { u: front[0], v: front[1], y: 4.4 }; g.arrive = { u: c[0] + n[0] * 4.2, v: c[1] + n[1] * 4.2 }; g.reach = 8; g.where = g.where || 'The boardwalk'; }
    else { const v = g.v, u = g.u != null ? g.u : town.shore(v) + g.shore, y = town.groundY(u, v), col = rgb(g.color), c = [u, v], n = [-1, 0];   // a tall flag facing the boardwalk
      rbox(c, n, -0.07, 0.07, -0.07, 0.07, y, y + 5.2, WHITE); S.tri(P3(u, v + 0.08, y + 5.2), P3(u, v + 2.3, y + 4.75), P3(u, v + 0.08, y + 4.3), [0, 0], [1, 0.5], [0, 1], col); S.tri(P3(u, v + 0.08, y + 4.3), P3(u, v + 2.3, y + 4.75), P3(u, v + 0.08, y + 5.2), [0, 0], [1, 0.5], [0, 1], col);
      letters.board(g.n.toUpperCase(), c, n, y + 2.7, 0.62, { bg: '#ffd43b', fg: '#141312', both: true, off: 0.09 }); letters.board(plate(g), c, n, y + 2.2, 0.36, { bg: '#ffffff', fg: '#141312', both: true, off: 0.09, px: 34 });
      if (g.prop === 'court') { const cu = u + 13, L = 8, Wd = 4, gy = (a, b) => town.groundY(a, b) + 0.05, ln = (a, b, d, e) => { const dx = d - a, dy = e - b, l = Math.hypot(dx, dy), px = -dy / l * 0.07, py = dx / l * 0.07; S.quad(P3(a - px, b - py, gy(a, b)), P3(d - px, e - py, gy(d, e)), P3(d + px, e + py, gy(d, e)), P3(a + px, b + py, gy(a, b)), [0, 0], [1, 0], [1, 1], [0, 1], WHITE); };
          ln(cu - Wd, v - L, cu + Wd, v - L); ln(cu + Wd, v - L, cu + Wd, v + L); ln(cu + Wd, v + L, cu - Wd, v + L); ln(cu - Wd, v + L, cu - Wd, v - L); const ny = gy(cu, v);
          for (const s of [-Wd - 0.6, Wd + 0.6]) rbox([cu + s, v], [1, 0], -0.07, 0.07, -0.07, 0.07, ny, ny + 2.55, DARK); for (let k = 0; k < 6; k++) { const y0 = ny + 1.45 + k * 0.17; S.quad(P3(cu - Wd - 0.6, v, y0), P3(cu + Wd + 0.6, v, y0), P3(cu + Wd + 0.6, v, y0 + 0.035), P3(cu - Wd - 0.6, v, y0 + 0.035), [0, 0], [1, 0], [1, 1], [0, 1], WHITE); } for (let k = 0; k <= 20; k++) { const x = cu - Wd - 0.6 + (2 * Wd + 1.2) * k / 20; S.quad(P3(x, v, ny + 1.45), P3(x + 0.03, v, ny + 1.45), P3(x + 0.03, v, ny + 2.45), P3(x, v, ny + 2.45), [0, 0], [1, 0], [1, 1], [0, 1], WHITE); }
          S.quad(P3(cu - Wd - 0.6, v, ny + 2.43), P3(cu + Wd + 0.6, v, ny + 2.43), P3(cu + Wd + 0.6, v, ny + 2.52), P3(cu - Wd - 0.6, v, ny + 2.52), [0, 0], [1, 0], [1, 1], [0, 1], rgb(g.color)); }
      if (g.prop === 'boards') [['#ec3013', 1.6, 0.25], ['#f2b90f', 2.5, -0.2], ['#17a7a0', 3.4, 0.15], ['#ffffff', 4.3, -0.1]].forEach(([k, dv, lean]) => { const b = rgb(k), x = u + lean; S.quad(P3(x - 0.02, v + dv - 0.27, y - 0.1), P3(x - 0.02, v + dv + 0.27, y - 0.1), P3(x + lean * 0.6, v + dv + 0.2, y + 2.05), P3(x + lean * 0.6, v + dv - 0.2, y + 2.05), [0, 0], [1, 0], [1, 1], [0, 1], b); S.tri(P3(x + lean * 0.6, v + dv - 0.2, y + 2.05), P3(x + lean * 0.6, v + dv + 0.2, y + 2.05), P3(x + lean * 0.72, v + dv, y + 2.45), [0, 0], [1, 0], [0.5, 1], b); });
      town.addObstacle([u - 0.2, v - 0.2, u + 0.2, v - 0.2, u + 0.2, v + 0.2, u - 0.2, v + 0.2], 'f', 5);
      g.spot = { u, v, y: y + 6 }; g.arrive = { u: u - 4, v }; g.reach = 7; g.where = g.where || 'The beach'; } }
  const m = new THREE.Mesh(faceSun(S).geo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m);
  return group;
}
