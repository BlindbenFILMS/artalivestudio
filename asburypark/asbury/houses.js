// ASBURY PARK · the fronts of the houses.
// Away from downtown the map's houses were plain boxes under a roof. This gives every house that looks onto a street what an Asbury Park house has:
//   a front porch (deck, posts, railing, its own roof), steps, a front door, a walk out to the sidewalk, and a gable or a dormer to the street.
// Nothing here was looked up house by house: it is one kind of house, the shore house with a porch, varied from the place each one stands on.
// No dice are rolled (spot() is a number that belongs to a place), so the rest of the town stays exactly as it is.
// The shrubs for the yards are only listed here (yards); props.js plants them, near the camera only.
//   const houses = buildHouses({ town });   scene.add(houses.group);   →   houses.yards for buildProps
import * as THREE from '../vendor/three/three.module.js';
import { Soup, P3, faceSun, polyArea, canvasTex, inPoly as inside } from './town.js';

const spot = (x, y, k = 0) => { const q = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), Z = [0, 0];
const WHITE = rgb('#f1eee6'), DECK = rgb('#a39d91'), STEP = rgb('#c6c1b5'), WALK = 0xdcd8cf, GLASS = rgb('#4f6a80'), DOORS = ['#7a2e2a', '#2f4f3f', '#27384f', '#2b2b2e', '#8a5a36', '#b8862f', '#5d2f4a'].map(rgb);

export function buildHouses({ town }) {
  const group = new THREE.Group(); group.name = 'houses'; const S = new Soup(), WK = new Soup(), yards = [], count = { porch: 0, stoop: 0, door: 0, gable: 0, dormer: 0, plain: 0, drive: 0, garage: 0, fence: 0, hedge: 0 }, DR = new Soup(), DRIVES = [], LATER = [], FENCES = [], FY = [], FN = { picket: new Soup(), iron: new Soup() };   /* FN: the front fences (see-through, from a picture) */   // DR: the driveways (ground, like the walks) · DRIVES: each driveway and garage as a box, for the checking tools · LATER: driveways and garages, put in once every porch stands · FY: each house's front yard
  // which wall looks onto a street: the one a street or its sidewalk lies straight in front of, nearest first
  const front = H => { const p = H.pts, n = p.length / 2, turn = polyArea(p) >= 0 ? 1 : -1; let best = null;
    for (let i = 0; i < n; i++) { const a = [p[2 * i], p[2 * i + 1]], b = [p[(2 * i + 2) % (2 * n)], p[(2 * i + 3) % (2 * n)]], W = Math.hypot(b[0] - a[0], b[1] - a[1]); if (W < 4.5) continue;
      const t = [(b[0] - a[0]) / W, (b[1] - a[1]) / W], nn = [t[1] * turn, -t[0] * turn], mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2; let d = 99;
      for (const w of town.ways) { const q = w.pts; for (let j = 0; j + 3 < q.length; j += 2) { const dx = q[j + 2] - q[j], dy = q[j + 3] - q[j + 1], k = clamp(((mu - q[j]) * dx + (mv - q[j + 1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), vx = q[j] + dx * k - mu, vy = q[j + 1] + dy * k - mv, L = Math.hypot(vx, vy);
        if (L > 1e-6 && L - w.half < d && (vx * nn[0] + vy * nn[1]) / L > 0.8) d = L - w.half; } }
      if (d < 32 && (!best || d < best.d - 0.5 || (Math.abs(d - best.d) <= 0.5 && W > best.W))) best = { a, W, t, n: nn, d }; }
    return best; };

  const CELL = 30, ck = (u, v) => Math.floor(u / CELL) * 100003 + Math.floor(v / CELL), WG = new Map(), cellsOf = (u0, v0, u1, v1, f) => { for (let i = Math.floor(u0 / CELL); i <= Math.floor(u1 / CELL); i++) for (let j = Math.floor(v0 / CELL); j <= Math.floor(v1 / CELL); j++) f(i * 100003 + j); };
  for (const w of town.ways) { const q = w.pts; for (let j = 0; j + 3 < q.length; j += 2) { const seg = [q[j], q[j + 1], q[j + 2], q[j + 3], w.half]; cellsOf(Math.min(q[j], q[j + 2]) - w.half - 1, Math.min(q[j + 1], q[j + 3]) - w.half - 1, Math.max(q[j], q[j + 2]) + w.half + 1, Math.max(q[j + 1], q[j + 3]) + w.half + 1, k => { if (!WG.has(k)) WG.set(k, []); WG.get(k).push(seg); }); } }
  const onWayQ = (u, v, pad) => { const c = WG.get(ck(u, v)); if (c) for (const [ax, ay, bx, by, hf] of c) { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, k = clamp(((u - ax) * dx + (v - ay) * dy) / L2, 0, 1); if (Math.hypot(u - ax - k * dx, v - ay - k * dy) < hf + pad) return true; } return false; };   // town.onWay, from a grid: the driveways ask it often
  const FYG = new Map(), DRG = new Map(), put = (G, poly, item) => { let b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < poly.length; i += 2) { b = [Math.min(b[0], poly[i]), Math.min(b[1], poly[i + 1]), Math.max(b[2], poly[i]), Math.max(b[3], poly[i + 1])]; } cellsOf(b[0], b[1], b[2], b[3], k => { if (!G.has(k)) G.set(k, []); G.get(k).push(item); }); }, gotAt = (G, u, v) => G.get(ck(u, v)) || [];
  for (const H of town.houses) { const F = front(H); if (!F) { count.plain++; continue; }
    const { a, W, t, n, d } = F, at = (dd, o) => [a[0] + t[0] * dd + n[0] * o, a[1] + t[1] * dd + n[1] * o], P = (dd, o, y) => { const q = at(dd, o); return P3(q[0], q[1], y); };
    const mu = a[0] + t[0] * W / 2, mv = a[1] + t[1] * W / 2, k1 = spot(mu, mv, 1), k2 = spot(mu, mv, 2), k3 = spot(mu, mv, 3), k4 = spot(mu, mv, 4), k5 = spot(mu, mv, 5), wc = H.wall, rc = H.roofC, h = H.h;
    // a box standing against the wall from d0 to d1: its front, its top and its two ends
    const box = (d0, d1, y0, y1, o0, o1, col, top = col) => { S.quad(P(d0, o1, y0), P(d1, o1, y0), P(d1, o1, y1), P(d0, o1, y1), Z, Z, Z, Z, col); S.quad(P(d0, o0, y1), P(d1, o0, y1), P(d1, o1, y1), P(d0, o1, y1), Z, Z, Z, Z, top);
      for (const e of [d0, d1]) S.quad(P(e, o0, y0), P(e, o1, y0), P(e, o1, y1), P(e, o0, y1), Z, Z, Z, Z, mul(col, 0.88)); };
    const pane = (d0, d1, y0, y1, o, col) => S.quad(P(d0, o, y0), P(d1, o, y0), P(d1, o, y1), P(d0, o, y1), Z, Z, Z, Z, col);
    // the walls are papered with one window to a bay: the door takes a whole bay, so its surround covers that bay's window
    const tight = d < 1.5, fl = Math.max(1, Math.round(h / 3.1)), fh = h / fl, bays = Math.max(1, Math.round(W / 3.4)), bw = W / bays, yD = tight ? 0.15 : 0.45, out = 2.3;   // tight: the wall stands at the sidewalk: a door and one step, nothing more
    let PW = Math.min(clamp(W * (0.5 + k1 * 0.4), 4.4, 9.6), W - 0.3), pc = W / 2 + (k2 < 0.3 ? -1 : k2 < 0.6 ? 1 : 0) * Math.max(0, (W - PW) / 2 - 0.4);
    const dc = (clamp(Math.round(pc / bw - 0.5), 0, bays - 1) + 0.5) * bw; let d0 = pc - PW / 2, d1 = pc + PW / 2; if (dc < d0 + 1.3) { d0 = dc - 1.3; d1 = d0 + PW; } if (dc > d1 - 1.3) { d1 = dc + 1.3; d0 = d1 - PW; } d0 = Math.max(0.1, d0); d1 = Math.min(W - 0.1, d1);
    // is the ground in front free? (another building, a tree or a lamp standing where the porch would go; a sidewalk under its corners)
    const clear = (e0, e1, deep) => { for (const dd of [e0, e1]) { const q = at(dd, deep); if (onWayQ(q[0], q[1], 0.3)) return false; } const m = at((e0 + e1) / 2, deep / 2);
      for (const i of town.near(m[0], m[1], (e1 - e0) / 2 + deep + 2, [])) { const o = town.obstacles[i]; if (o === H.ob) continue; const p = o.pts; for (let j = 0; j < p.length; j += 2) { const x = p[j] - a[0], y = p[j + 1] - a[1], dd = x * t[0] + y * t[1], oo = x * n[0] + y * n[1]; if (dd > e0 - 0.5 && dd < e1 + 0.5 && oo > -0.3 && oo < deep + 0.5) return false; }
        if (p.length > 8 || (o.bb[2] - o.bb[0]) > 3) for (const [dd, oo] of [[e0, deep], [e1, deep], [(e0 + e1) / 2, deep]]) { const q = at(dd, oo); if (q[0] > o.bb[0] && q[0] < o.bb[2] && q[1] > o.bb[1] && q[1] < o.bb[3]) return false; } }
      return true; };
    const porch = d >= 3.4 && W >= 5 && k3 < 0.86 && d1 - d0 >= 3.6 && clear(d0, d1, out + 0.7), stoop = !porch && !tight && clear(dc - 1.1, dc + 1.1, 1.8), deep = porch ? out : stoop ? 1.1 : 0;
    if (!porch && !stoop && !tight) { count.plain++; continue; }
    // the door: a white surround over the bay's window, the door itself, a strip of glass each side
    const sw = Math.max(0.95, bw * 0.25 + 0.1), door = DOORS[Math.floor(k4 * DOORS.length) % DOORS.length];
    pane(dc - sw, dc + sw, yD, yD + 2.3, 0.05, WHITE); pane(dc - 0.5, dc + 0.5, yD, yD + 2.06, 0.08, door); for (const sg of [-1, 1]) pane(dc + sg * 0.62, dc + sg * 0.86, yD + 0.3, yD + 1.95, 0.08, GLASS);
    if (porch) { count.porch++; const yB = clamp(fh * 1.2 - 0.05, 3.0, 3.5), yT = yB - 0.35, yU = yT - 0.18, po = out - 0.22, r0 = d0 - 0.3, r1 = d1 + 0.3, ro = out + 0.35, pcol = mul(rc, 1.06);
      box(d0, d1, 0, yD, 0, out, mul(DECK, 0.86), DECK);                                                                             // the deck
      const np = Math.max(2, Math.round((d1 - d0) / 2.7) + 1), posts = []; for (let i = 0; i < np; i++) posts.push(d0 + 0.12 + (d1 - d0 - 0.24) * i / (np - 1));
      // the way in: between the two posts either side of the door; a post that would stand in the doorway is moved aside
      for (let i = 0; i < np; i++) if (Math.abs(posts[i] - dc) < 0.8) posts[i] = dc + (posts[i] < dc ? -0.95 : 0.95);
      for (const pd of posts) { pane(pd - 0.09, pd + 0.09, yD, yU, po, WHITE); S.quad(P(pd, po - 0.09, yD), P(pd, po + 0.09, yD), P(pd, po + 0.09, yU), P(pd, po - 0.09, yU), Z, Z, Z, Z, mul(WHITE, 0.9)); }   // posts: two crossed boards, solid from any side
      const rail = mul(WHITE, 0.94); for (let i = 0; i + 1 < np; i++) { const p0 = posts[i], p1 = posts[i + 1]; if (p0 < dc && p1 > dc) continue; pane(p0, p1, yD + 0.1, yD + 0.82, po, rail); }   // the railing, open at the steps
      for (const e of [d0 + 0.03, d1 - 0.03]) S.quad(P(e, 0, yD + 0.1), P(e, po, yD + 0.1), P(e, po, yD + 0.82), P(e, 0, yD + 0.82), Z, Z, Z, Z, rail);
      S.quad(P(r0, 0, yB), P(r1, 0, yB), P(r1, ro, yT), P(r0, ro, yT), Z, Z, Z, Z, pcol); pane(r0, r1, yU, yT, ro, WHITE);                                                // the porch roof and its white edge
      for (const e of [r0, r1]) S.quad(P(e, 0, yB - 0.18), P(e, ro, yU), P(e, ro, yT), P(e, 0, yB), Z, Z, Z, Z, mul(WHITE, 0.92));
      town.addObstacle([...at(d0 - 0.05, 0), ...at(d1 + 0.05, 0), ...at(d1 + 0.05, out + 0.05), ...at(d0 - 0.05, out + 0.05)], 'h', 3.2);
      // shrubs: in front of the railing either side of the steps, and along the wall beyond the porch
      const yard = (dd, o, k) => { if (spot(mu + dd, mv, 7) > 0.72) return; const q = at(dd, o); yards.push({ H, u: q[0], v: q[1], nu: n[0], nv: n[1], kind: spot(mu + dd, mv, 8) < 0.34 ? 'hydrangea' : 'shrub', s: 0.78 + spot(mu + dd, mv, 9) * 0.45 }); };
      if (dc - 0.95 - d0 > 1.4) yard((d0 + dc - 0.95) / 2, out + 0.6); if (d1 - dc - 0.95 > 1.4) yard((d1 + dc + 0.95) / 2, out + 0.6);
      for (let dd = d0 - 1.1; dd > 0.8; dd -= 2.5) yard(dd, 0.7); for (let dd = d1 + 1.1; dd < W - 0.8; dd += 2.5) yard(dd, 0.7);
    } else if (tight) { count.door++; if (d >= 0.4) box(dc - 0.75, dc + 0.75, 0, yD, 0, 0.3, mul(STEP, 0.9), STEP);                                                // the wall is at the sidewalk: one step up to the door
    } else { count.stoop++; box(dc - 1.0, dc + 1.0, 0, yD, 0, 1.1, mul(STEP, 0.9), STEP);                                              // no porch: a landing at the door and a small roof over it
      S.quad(P(dc - 1.15, 0, yD + 2.75), P(dc + 1.15, 0, yD + 2.75), P(dc + 1.15, 1.05, yD + 2.45), P(dc - 1.15, 1.05, yD + 2.45), Z, Z, Z, Z, mul(rc, 1.06)); pane(dc - 1.15, dc + 1.15, yD + 2.33, yD + 2.45, 1.05, WHITE);
      town.addObstacle([...at(dc - 1.0, 0), ...at(dc + 1.0, 0), ...at(dc + 1.0, 1.1), ...at(dc - 1.0, 1.1)], 'h', 0.5); }
    // two steps down, and a walk out to the sidewalk
    if (!tight) for (let i = 0; i < 2; i++) { const o0 = deep + i * 0.3, y = yD * (2 - i) / 3, c = mul(STEP, 0.9 - i * 0.04); pane(dc - 0.85, dc + 0.85, 0, y, o0 + 0.3, c); S.quad(P(dc - 0.85, o0, y), P(dc + 0.85, o0, y), P(dc + 0.85, o0 + 0.3, y), P(dc - 0.85, o0 + 0.3, y), Z, Z, Z, Z, STEP); }
    if (!tight && d - deep > 1.0) WK.quad(P(dc - 0.65, deep + 0.58, 0), P(dc + 0.65, deep + 0.58, 0), P(dc + 0.65, d + 0.2, 0), P(dc - 0.65, d + 0.2, 0), Z, Z, Z, Z);
    // a driveway down one side of the house to the back, where there is room, and at its end a garage when there is room for one too (no dice: the side, the paving and the garage come from spot())
    if (!tight) { const y = { H, poly: [...at(0, 0), ...at(W, 0), ...at(W, d), ...at(0, d)] }; FY.push(y); put(FYG, y.poly, y); }
    // a front fence or hedge along the property line, for some houses with a deep enough front yard: a gap at the walk, stopping short of the driveway (no dice: spot() decides)
    if (!tight && d >= 4.2 && spot(mu, mv, 21) < 0.42) FENCES.push(() => { const kind = spot(mu, mv, 22) < 0.45 ? 'picket' : spot(mu, mv, 22) < 0.75 ? 'hedge' : 'iron', of = d - 0.35, drv = DRIVES.find(r => r.H === H), lo = drv && drv.side < 0 ? -0.2 : -0.9, hi = drv && drv.side > 0 ? W + 0.2 : W + 0.9, gaps = [[dc - 0.9, dc + 0.9]];
      const mine = yards.filter(y => y.H === H); if (mine.some(y => { const x = y.u - a[0], z = y.v - a[1], oo = x * n[0] + z * n[1]; return Math.abs(oo - of) < 1.1; })) return;   /* never closer than a metre to its own shrubs */
      const runs = []; let x0 = lo; for (const [g0, g1] of gaps) { if (g0 > x0 + 0.6) runs.push([x0, g0]); x0 = Math.max(x0, g1); } if (hi > x0 + 0.6) runs.push([x0, hi]);
      const clearRun = (r0, r1) => { for (let dd = r0; dd <= r1 + 1e-6; dd += 0.5) { const q = at(Math.min(dd, r1), of); if (onWayQ(q[0], q[1], 0.05) || town.blocked(q[0], q[1], 0.25)) return false; } return true; };
      const hk = kind === 'hedge' ? rgb(spot(mu, mv, 23) < 0.5 ? '#3f6f3a' : '#4a7a3f') : null; let any = false;
      for (const [r0, r1] of runs) { if (!clearRun(r0, r1)) continue; any = true; const t0 = 0.12;
        if (kind === 'hedge') { const ho = 0.32, hh = 0.85 + spot(mu, mv, 24) * 0.25; S.quad(P(r0, of + ho, 0), P(r1, of + ho, 0), P(r1, of + ho, hh), P(r0, of + ho, hh), Z, Z, Z, Z, hk); S.quad(P(r1, of - ho, 0), P(r0, of - ho, 0), P(r0, of - ho, hh), P(r1, of - ho, hh), Z, Z, Z, Z, mul(hk, 0.9)); S.quad(P(r0, of - ho, hh), P(r1, of - ho, hh), P(r1, of + ho, hh), P(r0, of + ho, hh), Z, Z, Z, Z, mul(hk, 1.12)); for (const e of [r0, r1]) S.quad(P(e, of - ho, 0), P(e, of + ho, 0), P(e, of + ho, hh), P(e, of - ho, hh), Z, Z, Z, Z, mul(hk, 0.85));
          town.addObstacle([...at(r0, of - ho), ...at(r1, of - ho), ...at(r1, of + ho), ...at(r0, of + ho)], 'w', hh); }
        else { const hh = kind === 'picket' ? 0.95 : 1.05, L = r1 - r0; FN[kind].quad(P(r0, of, 0), P(r1, of, 0), P(r1, of, hh), P(r0, of, hh), [0, 0], [L, 0], [L, 1], [0, 1]); town.addObstacle([...at(r0, of - t0), ...at(r1, of - t0), ...at(r1, of + t0), ...at(r0, of + t0)], 'w', hh); } }
      if (any) count[kind === 'hedge' ? 'hedge' : 'fence']++; });
    if (!tight && d > 2.2) LATER.push(() => { const p = H.pts, m = p.length / 2; let back = 0; for (let i = 0; i < m; i++) { const x = p[2 * i] - a[0], y = p[2 * i + 1] - a[1]; back = Math.max(back, -(x * n[0] + y * n[1])); }
      const ok = (f0, f1, g0, g1, street) => { for (let fi = 0; fi <= 2; fi++) for (let gi = 0; gi <= 5; gi++) { const dd = f0 + (f1 - f0) * fi / 2, oo = g0 + (g1 - g0) * gi / 5, q = at(dd, oo); if (oo > d - 0.6 && street) continue; if (onWayQ(q[0], q[1], 0.25) || town.inLake(q[0], q[1])) return false; }
          const mq = at((f0 + f1) / 2, (g0 + g1) / 2); for (const i of town.near(mq[0], mq[1], Math.hypot(f1 - f0, g1 - g0) / 2 + 3, [])) { const o = town.obstacles[i], op = o.pts; for (let j = 0; j < op.length; j += 2) { const x = op[j] - a[0], y = op[j + 1] - a[1], dd = x * t[0] + y * t[1], oo = x * n[0] + y * n[1]; if (dd > f0 - 0.35 && dd < f1 + 0.35 && oo > g0 - 0.35 && oo < g1 + 0.35) return false; }
            if (op.length > 8 || (o.bb[2] - o.bb[0]) > 3 || (o.bb[3] - o.bb[1]) > 3) for (let fi = 0; fi <= 2; fi++) for (let gi = 0; gi <= 2; gi++) { const q = at(f0 + (f1 - f0) * fi / 2, g0 + (g1 - g0) * gi / 2); if (q[0] > o.bb[0] && q[0] < o.bb[2] && q[1] > o.bb[1] && q[1] < o.bb[3] && inside(q[0], q[1], op)) return false; } }
          for (let fi = 0; fi <= 3; fi++) for (let gi = 0; gi <= 3; gi++) { const q = at(f0 + (f1 - f0) * fi / 3, g0 + (g1 - g0) * gi / 3); if (gotAt(FYG, q[0], q[1]).some(y => y.H !== H && inside(q[0], q[1], y.poly))) return false; }   /* nor in another house's front yard */
          if (!street) for (let fi = 0; fi <= 3; fi++) for (let gi = 0; gi <= 3; gi++) { const q = at(f0 + (f1 - f0) * fi / 3, g0 + (g1 - g0) * gi / 3); if (gotAt(DRG, q[0], q[1]).some(r => inside(q[0], q[1], r))) return false; }   /* a garage never stands on a neighbour's driveway */
          return true; };
      const dw = 2.8, gap = 0.6, oBack = -Math.max(3.5, back - 1.2); let e0 = null;
      for (const sd of (k5 < 0.5 ? [1, -1] : [-1, 1])) { const f0 = sd > 0 ? W + gap : -gap - dw; if (back > 6 && ok(f0, f0 + dw, oBack, d, true)) { e0 = f0; break; } }
      if (e0 != null) { const e1 = e0 + dw, pave = spot(mu, mv, 11) < 0.55 ? rgb('#cfcbc1') : rgb('#64676b'), y = 0.0; count.drive++;
        DR.quad(P(e0, oBack, y), P(e1, oBack, y), P(e1, d, y), P(e0, d, y), Z, Z, Z, Z, pave);
        const gw = 3.2, gd = 6.0, gh = 2.75, g0 = (e0 + e1) / 2 - gw / 2, g1 = g0 + gw, gwall = spot(mu, mv, 12) < 0.5 ? wc : rgb('#ece8de'), want = spot(mu, mv, 13) < 0.8;
        let gf = oBack, gOk = want && ok(g0, g1, gf - gd - 0.4, gf + 0.1, false); if (want && !gOk && -oBack >= gd + 3.5) { gf = oBack + gd; gOk = ok(g0, g1, gf - gd - 0.1, gf + 0.1, false); }   /* behind the house at the end of the driveway, or else over the driveway's far end, beside the back of the house */
        const o0 = gf - gd; { const r = [at(e0, oBack), at(e1, oBack), at(e1, d), at(e0, d)]; r.H = H; r.side = e0 > W / 2 ? 1 : -1; DRIVES.push(r); put(DRG, r.flat(), r.flat()); }   /* (listed after the garage's check, so that its own driveway does not stop it) */
        if (gOk) { count.garage++; DRIVES.push([at(g0, o0), at(g1, o0), at(g1, gf), at(g0, gf)]);
          const rh = 1.15, cl = (g0 + g1) / 2; for (const [p0, p1] of [[[g0, gf], [g1, gf]], [[g1, gf], [g1, o0]], [[g1, o0], [g0, o0]], [[g0, o0], [g0, gf]]]) S.quad(P(p0[0], p0[1], 0), P(p1[0], p1[1], 0), P(p1[0], p1[1], gh), P(p0[0], p0[1], gh), Z, Z, Z, Z, p0[1] === p1[1] ? gwall : mul(gwall, 0.9));   /* the walls */
          for (const oo of [gf, o0]) S.tri(P(g0, oo, gh), P(g1, oo, gh), P(cl, oo, gh + rh), Z, Z, Z, mul(gwall, 0.95));   /* the gable ends, front and back */
          S.quad(P(g0 - 0.2, gf + 0.25, gh - 0.08), P(g0 - 0.2, o0 - 0.25, gh - 0.08), P(cl, o0 - 0.25, gh + rh), P(cl, gf + 0.25, gh + rh), Z, Z, Z, Z, rc); S.quad(P(g1 + 0.2, gf + 0.25, gh - 0.08), P(g1 + 0.2, o0 - 0.25, gh - 0.08), P(cl, o0 - 0.25, gh + rh), P(cl, gf + 0.25, gh + rh), Z, Z, Z, Z, mul(rc, 0.9));   /* the roof, ridge running back from the street */
          pane(g0 + 0.45, g1 - 0.45, 0, 2.2, gf + 0.04, rgb('#f4f2ec')); for (let k = 1; k < 4; k++) pane(g0 + 0.45, g1 - 0.45, k * 0.55 - 0.02, k * 0.55 + 0.02, gf + 0.06, rgb('#c9c6be'));   /* the garage door, in four panels */
          town.addObstacle([...at(g0, o0), ...at(g1, o0), ...at(g1, gf), ...at(g0, gf)], 'h', gh + rh); } } });

    // the roof's face to the street: a window in the gable, a cross gable, or a dormer
    const R = H.roof; if (!R || !R.c) continue; const { c, ax, a: ra, b: rb, rh, B, form } = R, bx = [-ax[1], ax[0]], pt = (s, tt, y) => P3(c[0] + ax[0] * s + bx[0] * tt, c[1] + ax[1] * s + bx[1] * tt, h + y), ns = n[0] * ax[0] + n[1] * ax[1], nt = n[0] * bx[0] + n[1] * bx[1], gc = mul(wc, 0.93);
    const q4 = (p0, p1, p2, p3, col) => S.quad(p0, p1, p2, p3, Z, Z, Z, Z, col), dq = at(dc, 0), sc0 = (dq[0] - c[0]) * ax[0] + (dq[1] - c[1]) * ax[1];
    if (Math.abs(ns) > 0.7) { if (form !== 'gable' || rh < 2.4) continue; const sg = Math.sign(ns), wy = rh * 0.2, wh = Math.min(1.25, rh * 0.42); count.gable++;                    // the gable end looks onto the street: a window in it
      q4(pt(sg * (ra + 0.04), -0.62, wy - 0.1), pt(sg * (ra + 0.04), 0.62, wy - 0.1), pt(sg * (ra + 0.04), 0.62, wy + wh + 0.1), pt(sg * (ra + 0.04), -0.62, wy + wh + 0.1), WHITE); q4(pt(sg * (ra + 0.07), -0.48, wy), pt(sg * (ra + 0.07), 0.48, wy), pt(sg * (ra + 0.07), 0.48, wy + wh), pt(sg * (ra + 0.07), -0.48, wy + wh), GLASS); continue; }
    if (Math.abs(nt) < 0.7 || rh < 2.25) continue; const sg = Math.sign(nt);
    if (form !== 'low' && k5 < 0.6) { count.gable++; const g = Math.min(2.3, ra * 0.5), sc = clamp(sc0, -(ra - g - 0.3), ra - g - 0.3), rg = Math.min(g * 0.95, rh * 0.82), tw = sg * (rb + 0.03), tf = sg * (rb + 0.38), tk = sg * Math.max(0, B * (1 - rg / rh));   // a cross gable over the door
      S.tri(pt(sc - g, tw, 0), pt(sc + g, tw, 0), pt(sc, tw, rg), Z, Z, Z, gc); S.tri(pt(sc - g - 0.28, tf, -0.12), pt(sc, tf, rg + 0.03), pt(sc, tk, rg), Z, Z, Z, rc); S.tri(pt(sc + g + 0.28, tf, -0.12), pt(sc, tf, rg + 0.03), pt(sc, tk, rg), Z, Z, Z, mul(rc, 0.92));
      if (rg >= 1.9) { const wh = Math.min(1.15, rg * 0.5), tx = sg * (rb + 0.06), ty = sg * (rb + 0.09); q4(pt(sc - 0.58, tx, 0.15), pt(sc + 0.58, tx, 0.15), pt(sc + 0.58, tx, 0.35 + wh), pt(sc - 0.58, tx, 0.35 + wh), WHITE); q4(pt(sc - 0.45, ty, 0.25), pt(sc + 0.45, ty, 0.25), pt(sc + 0.45, ty, 0.25 + wh), pt(sc - 0.45, ty, 0.25 + wh), GLASS); } }
    else { count.dormer++; const sc = clamp(sc0, -(ra - 1.6), ra - 1.6), yb = rh * 0.5, tf = sg * B * 0.5, tt = sg * B * Math.max(0.05, 0.5 - 1.1 / rh), tb = sg * B * Math.max(0.02, 0.5 - 1.4 / rh);                                      // a dormer on the slope that faces the street
      q4(pt(sc - 0.85, tf, yb), pt(sc + 0.85, tf, yb), pt(sc + 0.85, tf, yb + 1.1), pt(sc - 0.85, tf, yb + 1.1), gc); q4(pt(sc - 0.55, tf + sg * 0.03, yb + 0.2), pt(sc + 0.55, tf + sg * 0.03, yb + 0.2), pt(sc + 0.55, tf + sg * 0.03, yb + 0.95), pt(sc - 0.55, tf + sg * 0.03, yb + 0.95), GLASS);
      for (const e of [-0.85, 0.85]) S.tri(pt(sc + e, tf, yb), pt(sc + e, tf, yb + 1.1), pt(sc + e, tt, yb + 1.1), Z, Z, Z, mul(gc, 0.9));
      q4(pt(sc - 1.02, tf + sg * 0.25, yb + 1.12), pt(sc + 1.02, tf + sg * 0.25, yb + 1.12), pt(sc + 1.02, tb, yb + 1.4), pt(sc - 1.02, tb, yb + 1.4), mul(rc, 0.95)); } }

  for (const f of LATER) f();   // the driveways and garages, now that every porch and front yard is known
  for (const f of FENCES) f();   // then the front fences and hedges, which stop short of the driveways
  // (12 Dec 2026) every house: white corner boards up each corner, a frieze board along the top of each wall under the eaves, and a grey foundation band at the foot, as the town's shore houses have
  { const TB = mul(WHITE, 0.98), FD = rgb('#9b968d'); let nTrim = 0; for (const H of town.houses) { const p = H.pts, n = p.length / 2, turn = polyArea(p) >= 0 ? 1 : -1, h = H.h; if (!h || n < 3) continue;
      for (let i = 0; i < n; i++) { const a = [p[2 * i], p[2 * i + 1]], b = [p[(2 * i + 2) % (2 * n)], p[(2 * i + 3) % (2 * n)]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1.2) continue; const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, nx = ty * turn, ny = -tx * turn, o = 0.03, Q = (d, y) => P3(a[0] + tx * d + nx * o, a[1] + ty * d + ny * o, y);
        S.quad(Q(0, 0.42), Q(0.17, 0.42), Q(0.17, h), Q(0, h), Z, Z, Z, Z, TB); S.quad(Q(L - 0.17, 0.42), Q(L, 0.42), Q(L, h), Q(L - 0.17, h), Z, Z, Z, Z, TB);   /* the corner boards, one each side of every corner */
        { const oF = 0.045, F = (d, y) => P3(a[0] + tx * d + nx * oF, a[1] + ty * d + ny * oF, y); S.quad(F(-0.02, 0), F(L + 0.02, 0), F(L + 0.02, 0.42), F(-0.02, 0.42), Z, Z, Z, Z, FD); }   /* the foundation: a band of grey parged block under the siding, as high as a porch floor */
        S.quad(Q(0, h - 0.26), Q(L, h - 0.26), Q(L, h - 0.02), Q(0, h - 0.02), Z, Z, Z, Z, TB); nTrim++; } } count.trim = nTrim; }
  if (S.p.length) { const m = new THREE.Mesh(faceSun(S).geo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.name = 'house-fronts'; m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); }
  // the front walks are part of the ground: drawn with the town's flat ground layers (after the sidewalks, before the roads), so shade and shadows fall on them like on any pavement
  if (WK.p.length) { const m = new THREE.Mesh(WK.geo(), new THREE.MeshBasicMaterial({ color: WALK, depthWrite: false, side: THREE.DoubleSide })); m.name = 'front-walks'; m.renderOrder = -23.3; m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); }
  { const draw = { picket: (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(244,242,236,0.004)'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f2ec'; for (let x = 4; x < w; x += 21) { g.beginPath(); g.moveTo(x, h); g.lineTo(x, 9); g.lineTo(x + 5, 2); g.lineTo(x + 10, 9); g.lineTo(x + 10, h); g.fill(); } g.fillRect(0, 17, w, 6); g.fillRect(0, h - 15, w, 6); },
      iron: (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1f2226'; for (let x = 3; x < w; x += 12) { g.fillRect(x, 6, 3, h - 6); g.beginPath(); g.arc(x + 1.5, 6, 3, 0, 7); g.fill(); } g.fillRect(0, 12, w, 4); g.fillRect(0, h - 10, w, 4); } };
    for (const k of ['picket', 'iron']) if (FN[k].p.length) { const tex = canvasTex(128, 64, draw[k]), m = new THREE.Mesh(FN[k].geo(), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })); m.name = 'fences-' + k; m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.ground = true; group.add(m); } }   // (userData.ground: they take shadows but cast none, as a see-through picture would cast a solid one. Blended, not just cut out: far off, the thin bars fade to a see-through band instead of vanishing and leaving the rails as black dashes)
  if (DR.p.length) { const m = new THREE.Mesh(DR.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false, side: THREE.DoubleSide })); m.name = 'driveways'; m.renderOrder = -23.28; m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); }   // the driveways: ground too, just after the walks
  return { group, yards, count, drives: DRIVES, triangles: (S.p.length + WK.p.length + DR.p.length) / 9 };
}
