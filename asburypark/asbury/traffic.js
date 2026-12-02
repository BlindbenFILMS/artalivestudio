// ASBURY PARK · cars on the move along the main roads (2 Dec 2026).
// Main Street, Ocean Avenue, Grand Avenue, Memorial Drive, Kingsley Street and the main avenues carry a few cars each way, in the lane on the
// right, between the parked cars and the middle of the road. A car keeps its distance from the car ahead, stops for you if you stand in its
// lane, stops at a red light (the main crossings have traffic lights, on a pole at one corner, the two roads taking turns) and still waits
// at a crossing while a car on the other road is going through it. At the end of its road it goes back to the start, but only
// where you cannot see it happen (both ends at least 150 m from the camera). Kinds and colours as the parked cars (cars.js), from where each
// car starts, never from the town's dice.
//   const traffic = startTraffic({ town, canStand });   scene.add(traffic.group);   every frame traffic.tick(dt, camera, u, v)   (u, v = where you stand; canStand(u, v): may a pole stand there)
import * as THREE from '../vendor/three/three.module.js';
import { carParts, PAINT } from './cars.js';

export const ROADS = ['Main Street', 'Ocean Avenue', 'Grand Avenue', 'Memorial Drive', 'Kingsley Street', 'Asbury Avenue', 'Bangs Avenue', 'Sunset Avenue', 'Deal Lake Drive', 'Cookman Avenue', 'Monroe Avenue', '1st Avenue', '4th Avenue'];
const STEP = 2, GAP = 7.5, HIDE = 150;
const spot = (x, y, k = 0) => { const q = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };
const KINDS = [carParts(4.6, 1.82, 0.34, 0.98, [-1.25, 0.95, -0.95, 0.5, 1.44, 0.18]), carParts(4.0, 1.76, 0.32, 0.98, [-1.85, 0.75, -1.75, 0.3, 1.48, 0.16]), carParts(4.8, 1.92, 0.42, 1.12, [-2.15, 1.05, -2.05, 0.75, 1.78, 0.14])];

export function startTraffic({ town, canStand = () => true }) {
  const group = new THREE.Group(); group.name = 'traffic';
  // 1. each road as one line: the pieces of a street that meet end to end are joined
  const chains = [];
  for (const name of ROADS) { const parts = town.streets.filter(s => s.name === name && s.half >= 5.5 && !s.fresh && s.pts.length >= 4).map(s => ({ p: s.pts.slice(), half: s.half }));
    while (parts.length) { const c = parts.shift(); let grew = true;
      while (grew) { grew = false; for (let k = 0; k < parts.length; k++) { const q = parts[k].p, n = c.p.length, m = q.length, d = (a, b, x, y) => Math.hypot(a - x, b - y);
          const flip = a => { const r = []; for (let i = a.length - 2; i >= 0; i -= 2) r.push(a[i], a[i + 1]); return r; };
          if (d(c.p[n - 2], c.p[n - 1], q[0], q[1]) < 12) c.p.push(...q.slice(2)); else if (d(c.p[n - 2], c.p[n - 1], q[m - 2], q[m - 1]) < 12) c.p.push(...flip(q).slice(2)); else if (d(c.p[0], c.p[1], q[m - 2], q[m - 1]) < 12) c.p = q.slice(0, m - 2).concat(c.p); else if (d(c.p[0], c.p[1], q[0], q[1]) < 12) c.p = flip(q).slice(0, m - 2).concat(c.p); else continue;
          c.half = Math.min(c.half, parts[k].half); parts.splice(k, 1); grew = true; break; } }
      let L = 0; for (let i = 0; i + 3 < c.p.length; i += 2) L += Math.hypot(c.p[i + 2] - c.p[i], c.p[i + 3] - c.p[i + 1]); if (L > 150) chains.push({ name, p: c.p, half: c.half, L, id: chains.length }); } }
  // 2. the lanes: points every 2 m on the right of the way (US), cut where anything stands in the lane
  const lanes = [], pointAt = (p, s) => { for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy); if (s <= l || i + 4 >= p.length) { const t = l ? Math.min(1, s / l) : 0; return [p[i] + dx * t, p[i + 1] + dy * t, dx / (l || 1), dy / (l || 1)]; } s -= l; } };
  const onOther = (u, v, id) => chains.some(o => { if (o.id === id) return false; const p = o.p; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((u - p[i]) * dx + (v - p[i + 1]) * dy) / l2)); if (Math.hypot(u - p[i] - dx * t, v - p[i + 1] - dy * t) < o.half - 0.3) return true; } return false; });
  const HG = new Map(), hk = (u, v) => Math.floor(u / 4) * 100003 + Math.floor(v / 4), taken = (u, v, du, dv, li, s) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = HG.get(hk(u + a * 4, v + b * 4)); if (c) for (const q of c) if (Math.hypot(q[0] - u, q[1] - v) < 3.2 && Math.abs(q[2] * du + q[3] * dv) > 0.7 && (q[4] !== li || Math.abs(q[5] - s) > 16)) return true; } return false; };
  for (const c of chains) { const lane = Math.max(1.7, Math.min(2.7, c.half - 3.4));
    for (const dir of [1, -1]) { let cur = [], keep = [];
      const cut = () => { if (cur.length / 2 * STEP >= 90) { const li = lanes.length; lanes.push({ chain: c.id, pts: cur, L: (cur.length / 2 - 1) * STEP, cross: [] }); keep.forEach(q => { q[4] = li; const k = hk(q[0], q[1]); if (!HG.has(k)) HG.set(k, []); HG.get(k).push(q); }); } cur = []; keep = []; };
      for (let k = 0; k * STEP <= c.L; k++) { const s = dir > 0 ? k * STEP : c.L - k * STEP, [u0, v0, tu, tv] = pointAt(c.p, s), u = u0 + tv * lane * dir, v = v0 - tu * lane * dir, end = s < 25 || s > c.L - 25;
        if (u < -795 || u > 640 || v < -790 || v > 1140 || (town.blocked(u, v, 1.05) && town.clearance(u, v, 1.6) < 1.05) || town.inLake(u, v) || (end && onOther(u, v, c.id)) || taken(u, v, tu, tv, lanes.length, k * STEP)) { cut(); continue; }   // off the map, something in the lane, the end of a road that runs into another, or a stretch another lane already drives
        cur.push(u, v); keep.push([u, v, tu, tv, -1, k * STEP]); }
      cut(); } }
  // 3. where two roads cross: each lane learns how far along it the crossing comes
  const crossings = [];
  for (let a = 0; a < chains.length; a++) for (let b = a + 1; b < chains.length; b++) { const P = chains[a].p, Q = chains[b].p;
    for (let i = 0; i + 3 < P.length; i += 2) for (let j = 0; j + 3 < Q.length; j += 2) { const x1 = P[i], y1 = P[i + 1], x2 = P[i + 2], y2 = P[i + 3], x3 = Q[j], y3 = Q[j + 1], x4 = Q[j + 2], y4 = Q[j + 3], den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(den) < 1e-6) continue;
      const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den, w = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den; if (t < 0 || t > 1 || w < 0 || w > 1) continue;
      const cu = x1 + t * (x2 - x1), cv = y1 + t * (y2 - y1); if (crossings.some(o => o.roads[0] === a && o.roads[1] === b && Math.hypot(o.u - cu, o.v - cv) < 4)) continue;   // the same crossing found twice (where it falls on a corner of either line)
      const la = Math.hypot(x2 - x1, y2 - y1) || 1, lb = Math.hypot(x4 - x3, y4 - y3) || 1; crossings.push({ u: x1 + t * (x2 - x1), v: y1 + t * (y2 - y1), hold: -1, roads: [a, b], ta: [(x2 - x1) / la, (y2 - y1) / la], tb: [(x4 - x3) / lb, (y4 - y3) / lb] }); } }
  for (const ln of lanes) for (const [xi, x] of crossings.entries()) { if (!x.roads.includes(ln.chain)) continue; let best = 1e9, at = -1; for (let k = 0; k < ln.pts.length; k += 2) { const d = Math.hypot(ln.pts[k] - x.u, ln.pts[k + 1] - x.v); if (d < best) { best = d; at = k / 2; } } if (best < 9) ln.cross.push({ s: at * STEP, x: xi }); }
  // 3b. traffic lights: a pole at one corner of each crossing (1.3 m clear of anything else, on the sidewalk), a head for each road. The two
  // roads take turns: green 10 s, yellow 2.5 s, then red while the other road has its turn (with half a second of red both ways between)
  const lit = [], CYCLE = 24, phase = (x, road, T) => { const t = (T + x.off) % CYCLE, first = road === x.roads[0]; if (first) return t < 10 ? 'g' : t < 12.5 ? 'y' : 'r'; return t >= 13 && t < 21 ? 'g' : t >= 21 && t < 23.5 ? 'y' : 'r'; };
  for (const x of crossings) { x.off = spot(x.u, x.v, 81) * CYCLE; if (x.u < -770 || x.u > 470 || x.v < -760 || x.v > 1120 || lit.some(o => Math.hypot(o.u - x.u, o.v - x.v) < 20)) continue;
    const ha = chains[x.roads[0]].half, hb = chains[x.roads[1]].half; let at = null;
    for (const [sa, sb] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) for (const d of [1.6, 2.3]) { if (at) break; const u = x.u + x.ta[0] * sa * (hb + d) + x.tb[0] * sb * (ha + d), v = x.v + x.ta[1] * sa * (hb + d) + x.tb[1] * sb * (ha + d);
      if (town.onRoad(u, v, 0.3) || !town.onWay(u, v, 0) || town.blocked(u, v, 1.3) || town.inLake(u, v) || !canStand(u, v)) continue; at = [u, v]; }
    if (!at) continue; const o = { u: at[0], v: at[1], x, state: ['', ''] }; lit.push(o); x.lit = o; const ob = town.addObstacle([o.u - 0.14, o.v - 0.14, o.u + 0.14, o.v - 0.14, o.u + 0.14, o.v + 0.14, o.u - 0.14, o.v + 0.14], 'f', 5); ob.prop = true; }
  // 4. the cars: one for every 200 m of lane, spread along it
  const cars = [];
  lanes.forEach((ln, li) => { const n = Math.max(1, Math.floor(ln.L / 200));
    for (let k = 0; k < n; k++) { const s = (k + spot(li, k, 3) * 0.6) * ln.L / n, u = ln.pts[Math.floor(s / STEP) * 2], v = ln.pts[Math.floor(s / STEP) * 2 + 1], h = spot(u, v, 5);
      let w = spot(u, v, 7) * 100, col = PAINT[0][0]; for (const [c, m] of PAINT) { if (w < m) { col = c; break; } w -= m; }
      cars.push({ lane: li, s, sp: 0, top: 7.5 + spot(u, v, 11) * 3.5, kind: h < 0.52 ? 0 : h < 0.74 ? 1 : 2, col, u, v }); } });
  // 5. drawn as the parked cars are: per kind, the paint and the dark parts, every car moved every frame
  const meshes = KINDS.map((K, i) => { const list = cars.filter(c => c.kind === i), body = new THREE.InstancedMesh(K.body, new THREE.MeshLambertMaterial({ color: 0xffffff }), Math.max(1, list.length)), dark = new THREE.InstancedMesh(K.dark, new THREE.MeshLambertMaterial({ vertexColors: true }), Math.max(1, list.length)), col = new THREE.Color();
    list.forEach((c, j) => body.setColorAt(j, col.set(c.col))); for (const m of [body, dark]) { m.count = list.length; m.frustumCulled = false; m.userData.moving = true; m.name = 'traffic'; group.add(m); } return { list, body, dark }; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  // the lights as drawn: a pole, two heads (one along each road) at 4.0 and 5.1 m, and on both faces of each head red, yellow and green lamps
  const NL = Math.max(1, lit.length), poleM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 5.8, 6).translate(0, 2.9, 0), new THREE.MeshLambertMaterial({ color: 0x2b3034 }), NL), headM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 1.02, 0.24), new THREE.MeshLambertMaterial({ color: 0x23272a }), NL * 2), lampM = new THREE.InstancedMesh(new THREE.CircleGeometry(0.105, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), NL * 12);
  for (const m of [poleM, headM, lampM]) { m.frustumCulled = false; m.name = 'traffic-lights'; m.count = lit.length * (m === poleM ? 1 : m === headM ? 2 : 12); group.add(m); }
  const ON = { r: new THREE.Color(0xff2a1a), y: new THREE.Color(0xffc21a), g: new THREE.Color(0x2bf06a) }, OFF = new THREE.Color(0x2c2c2c), E2 = new THREE.Euler();
  lit.forEach((o, i) => { const y0 = town.groundY(o.u, o.v), tow = [o.x.u - o.u, o.x.v - o.v], tl = Math.hypot(...tow) || 1; M.makeTranslation(o.u, y0, -o.v); poleM.setMatrixAt(i, M);
    [o.x.ta, o.x.tb].forEach((t, k) => { const yaw = Math.atan2(t[0], -t[1]), hu = o.u + tow[0] / tl * 0.32, hv = o.v + tow[1] / tl * 0.32, hy = y0 + (k ? 5.1 : 4.0); Q.setFromAxisAngle(Y, yaw); M.compose(P3.set(hu, hy, -hv), Q, one); headM.setMatrixAt(i * 2 + k, M);
      for (let f = 0; f < 2; f++) for (let j = 0; j < 3; j++) { Q.setFromEuler(E2.set(0, yaw + f * Math.PI, 0)); const fz = f ? -0.125 : 0.125; P3.set(0, 0.3 - j * 0.3, fz).applyAxisAngle(Y, yaw).add(new THREE.Vector3(hu, hy, -hv)); M.compose(P3, Q, one); lampM.setMatrixAt(i * 12 + k * 6 + f * 3 + j, M); lampM.setColorAt(i * 12 + k * 6 + f * 3 + j, OFF); } }); });
  let clock = 0;
  const showLights = () => { let changed = false; lit.forEach((o, i) => { for (let k = 0; k < 2; k++) { const st = phase(o.x, o.x.roads[k], clock); if (st === o.state[k]) continue; o.state[k] = st; changed = true; for (let f = 0; f < 2; f++) ['r', 'y', 'g'].forEach((c, j) => lampM.setColorAt(i * 12 + k * 6 + f * 3 + j, c === st ? ON[c] : OFF)); } }); if (changed && lampM.instanceColor) lampM.instanceColor.needsUpdate = true; };
  showLights();
  const at = (ln, s) => { const n = ln.pts.length / 2 - 1, f = Math.max(0, Math.min(n, s / STEP)), i = Math.min(n - 1, Math.floor(f)), t = f - i, p = ln.pts; return [p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * t, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * t]; };
  function tick(dt, camera, pu = 1e9, pv = 1e9) { dt = Math.min(dt, 0.1); clock += dt; showLights(); const cx = camera.position.x, cv = -camera.position.z;
    for (const x of crossings) if (x.hold >= 0 && !cars.some(c => lanes[c.lane].chain === x.hold && Math.hypot(c.u - x.u, c.v - x.v) < 11)) x.hold = -1;   // the crossing is free again once the road holding it is clear of it
    for (const c of cars) { const ln = lanes[c.lane]; let room = c.top * 3, gap = 1e9;
      for (const o of cars) if (o !== c && o.lane === c.lane && o.s > c.s) gap = Math.min(gap, o.s - c.s); room = Math.min(room, gap - GAP);   // the car ahead
      for (let d = 2; d <= 14; d += 2) { const [u, v] = at(ln, c.s + d); if (Math.hypot(u - pu, v - pv) < 2.1) { room = Math.min(room, d - 4.5); break; } }   // you, in the lane
      for (const k of ln.cross) { const ahead = k.s - c.s; if (ahead < 0 || ahead > 30) continue; const x = crossings[k.x];
        if (x.lit) { const st = phase(x, ln.chain, clock); if ((st === 'r' && ahead > 7) || (st === 'y' && ahead > 10)) { room = Math.min(room, ahead - 8.5); continue; } }   // red: stop at the line; yellow: stop if there is room to
        if (ahead > 13) continue; if (ahead > 6 && gap < ahead + 12) { room = Math.min(room, ahead - 8.5); continue; }   // no room on the far side: wait before the crossing, not in it
        if (x.hold < 0) x.hold = ln.chain; if (x.hold !== ln.chain) room = Math.min(room, ahead - 8.5); }
      if (c.s >= ln.L - 0.5) { const [eu, ev] = at(ln, ln.L), [su, sv] = at(ln, 0), crowded = cars.some(o => o !== c && o.lane === c.lane && o.s < 12);
        if (!crowded && Math.hypot(eu - cx, ev - cv) > HIDE && Math.hypot(su - cx, sv - cv) > HIDE) { c.s = 0; c.sp = c.top * 0.6; } else room = 0; }
      const want = room <= 0 ? 0 : Math.min(c.top, room * 0.9); c.sp += Math.max(-7 * dt, Math.min(2.6 * dt, want - c.sp)); if (room <= 0.2) c.sp = Math.min(c.sp, Math.max(0, room)); c.s = Math.min(ln.L, c.s + Math.max(0, c.sp) * dt);
      const [u, v] = at(ln, c.s), [bu, bv] = at(ln, c.s - 2), [fu, fv] = at(ln, c.s + 2); c.u = u; c.v = v; c.yaw = Math.atan2(fv - bv, fu - bu); }
    for (const { list, body, dark } of meshes) { list.forEach((c, j) => { Q.setFromAxisAngle(Y, c.yaw); M.compose(P3.set(c.u, 0, -c.v), Q, one); body.setMatrixAt(j, M); dark.setMatrixAt(j, M); }); body.instanceMatrix.needsUpdate = dark.instanceMatrix.needsUpdate = true; } }
  const nearest = (x, z) => { let best = 1e9, bx = 0, bz = 0; for (const c of cars) { const dx = c.u - x, dz = -c.v - z, d = dx * dx + dz * dz; if (d < best) { best = d; bx = dx; bz = dz; } } return [Math.sqrt(best), bx, bz]; };   // the moving car nearest a point (world x, z): [distance, dx, dz]
  const lightNear = (u, v, max = 45) => { let best = null, bd = max; for (const o of lit) { const d = Math.hypot(o.x.u - u, o.x.v - v); if (d < bd) { bd = d; best = o; } } if (!best) return null; const [a, b] = best.x.roads; const t = (clock + best.x.off) % CYCLE; return { d: bd, u: best.x.u, v: best.x.v, roads: [chains[a].name, chains[b].name], states: [phase(best.x, a, clock), phase(best.x, b, clock)], dirs: [best.x.ta, best.x.tb], walk: [t < 6, t >= 13 && t < 19] }; };   // walk: the first 6 s of a road's green, when people may start to walk beside it (across the other)   // the nearest crossing with a light, and what it shows each road now
  return { group, tick, nearest, lightNear, lights: lit.length, count: cars.length, lanes: lanes.length, crossings: crossings.length, _dbg: { cars, lanes, chains, crossings, lit } };   // (_dbg: for the tests)
}
