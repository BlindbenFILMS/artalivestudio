// ASBURY PARK · the fronts of the houses.
// Away from downtown the map's houses were plain boxes under a roof. This gives every house that looks onto a street what an Asbury Park house has:
//   a front porch (deck, posts, railing, its own roof), steps, a front door, a walk out to the sidewalk, and a gable or a dormer to the street.
// Nothing here was looked up house by house: it is one kind of house, the shore house with a porch, varied from the place each one stands on.
// No dice are rolled (spot() is a number that belongs to a place), so the rest of the town stays exactly as it is.
// The shrubs for the yards are only listed here (yards); props.js plants them, near the camera only.
//   const houses = buildHouses({ town });   scene.add(houses.group);   →   houses.yards for buildProps
import * as THREE from '../vendor/three/three.module.js';
import { Soup, P3, faceSun, polyArea } from './town.js';

const spot = (x, y, k = 0) => { const q = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), Z = [0, 0];
const WHITE = rgb('#f1eee6'), DECK = rgb('#a39d91'), STEP = rgb('#c6c1b5'), WALK = 0xdcd8cf, GLASS = rgb('#4f6a80'), DOORS = ['#7a2e2a', '#2f4f3f', '#27384f', '#2b2b2e', '#8a5a36', '#b8862f', '#5d2f4a'].map(rgb);

export function buildHouses({ town }) {
  const group = new THREE.Group(); group.name = 'houses'; const S = new Soup(), WK = new Soup(), yards = [], count = { porch: 0, stoop: 0, door: 0, gable: 0, dormer: 0, plain: 0 };
  // which wall looks onto a street: the one a street or its sidewalk lies straight in front of, nearest first
  const front = H => { const p = H.pts, n = p.length / 2, turn = polyArea(p) >= 0 ? 1 : -1; let best = null;
    for (let i = 0; i < n; i++) { const a = [p[2 * i], p[2 * i + 1]], b = [p[(2 * i + 2) % (2 * n)], p[(2 * i + 3) % (2 * n)]], W = Math.hypot(b[0] - a[0], b[1] - a[1]); if (W < 4.5) continue;
      const t = [(b[0] - a[0]) / W, (b[1] - a[1]) / W], nn = [t[1] * turn, -t[0] * turn], mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2; let d = 99;
      for (const w of town.ways) { const q = w.pts; for (let j = 0; j + 3 < q.length; j += 2) { const dx = q[j + 2] - q[j], dy = q[j + 3] - q[j + 1], k = clamp(((mu - q[j]) * dx + (mv - q[j + 1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), vx = q[j] + dx * k - mu, vy = q[j + 1] + dy * k - mv, L = Math.hypot(vx, vy);
        if (L > 1e-6 && L - w.half < d && (vx * nn[0] + vy * nn[1]) / L > 0.8) d = L - w.half; } }
      if (d < 32 && (!best || d < best.d - 0.5 || (Math.abs(d - best.d) <= 0.5 && W > best.W))) best = { a, W, t, n: nn, d }; }
    return best; };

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
    const clear = (e0, e1, deep) => { for (const dd of [e0, e1]) { const q = at(dd, deep); if (town.onWay(q[0], q[1], 0.3)) return false; } const m = at((e0 + e1) / 2, deep / 2);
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
      const yard = (dd, o, k) => { if (spot(mu + dd, mv, 7) > 0.72) return; const q = at(dd, o); yards.push({ u: q[0], v: q[1], nu: n[0], nv: n[1], kind: spot(mu + dd, mv, 8) < 0.34 ? 'hydrangea' : 'shrub', s: 0.78 + spot(mu + dd, mv, 9) * 0.45 }); };
      if (dc - 0.95 - d0 > 1.4) yard((d0 + dc - 0.95) / 2, out + 0.6); if (d1 - dc - 0.95 > 1.4) yard((d1 + dc + 0.95) / 2, out + 0.6);
      for (let dd = d0 - 1.1; dd > 0.8; dd -= 2.5) yard(dd, 0.7); for (let dd = d1 + 1.1; dd < W - 0.8; dd += 2.5) yard(dd, 0.7);
    } else if (tight) { count.door++; if (d >= 0.4) box(dc - 0.75, dc + 0.75, 0, yD, 0, 0.3, mul(STEP, 0.9), STEP);                                                // the wall is at the sidewalk: one step up to the door
    } else { count.stoop++; box(dc - 1.0, dc + 1.0, 0, yD, 0, 1.1, mul(STEP, 0.9), STEP);                                              // no porch: a landing at the door and a small roof over it
      S.quad(P(dc - 1.15, 0, yD + 2.75), P(dc + 1.15, 0, yD + 2.75), P(dc + 1.15, 1.05, yD + 2.45), P(dc - 1.15, 1.05, yD + 2.45), Z, Z, Z, Z, mul(rc, 1.06)); pane(dc - 1.15, dc + 1.15, yD + 2.33, yD + 2.45, 1.05, WHITE);
      town.addObstacle([...at(dc - 1.0, 0), ...at(dc + 1.0, 0), ...at(dc + 1.0, 1.1), ...at(dc - 1.0, 1.1)], 'h', 0.5); }
    // two steps down, and a walk out to the sidewalk
    if (!tight) for (let i = 0; i < 2; i++) { const o0 = deep + i * 0.3, y = yD * (2 - i) / 3, c = mul(STEP, 0.9 - i * 0.04); pane(dc - 0.85, dc + 0.85, 0, y, o0 + 0.3, c); S.quad(P(dc - 0.85, o0, y), P(dc + 0.85, o0, y), P(dc + 0.85, o0 + 0.3, y), P(dc - 0.85, o0 + 0.3, y), Z, Z, Z, Z, STEP); }
    if (!tight && d - deep > 1.0) WK.quad(P(dc - 0.65, deep + 0.58, 0), P(dc + 0.65, deep + 0.58, 0), P(dc + 0.65, d + 0.2, 0), P(dc - 0.65, d + 0.2, 0), Z, Z, Z, Z);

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

  if (S.p.length) { const m = new THREE.Mesh(faceSun(S).geo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.name = 'house-fronts'; m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); }
  // the front walks are part of the ground: drawn with the town's flat ground layers (after the sidewalks, before the roads), so shade and shadows fall on them like on any pavement
  if (WK.p.length) { const m = new THREE.Mesh(WK.geo(), new THREE.MeshBasicMaterial({ color: WALK, depthWrite: false, side: THREE.DoubleSide })); m.name = 'front-walks'; m.renderOrder = -23.3; m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); }
  return { group, yards, count, triangles: (S.p.length + WK.p.length) / 9 };
}
