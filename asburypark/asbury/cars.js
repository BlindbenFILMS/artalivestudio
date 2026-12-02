// ASBURY PARK · cars parked along the curbs (1 Dec 2026).
// Every street wide enough for it gets a parking lane on each side, spaces 6.4 m apart. A space is left empty near a corner, in front of a
// driveway, at the firehouse doors, or where anything else already stands. Whether a space is taken, and the car's kind and colour, come from
// a number that belongs to the space (spot), not from the town's dice, so nothing else in town moves.
// Three kinds of car (sedan, small hatchback, SUV), each drawn twice: the painted body (one colour per car) and the dark parts (glass, tyres).
//   const cars = parkCars({ town, drives: houses.drives, touch });   scene.add(cars.group);   every frame: cars.tick(camera);   cars.rich(on)
import * as THREE from '../vendor/three/three.module.js';

const spot = (x, y, k = 0) => { const q = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };
const segDist = (u, v, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / L2)); return Math.hypot(u - ax - t * dx, v - ay - t * dy); };
export const PAINT = [['#e9e9e6', 24], ['#1d1f22', 20], ['#b9bcc0', 18], ['#6d7277', 14], ['#24375d', 8], ['#8f1e1e', 8], ['#c7b79a', 3], ['#2f4b3a', 3], ['#6f8fae', 2]];
const NO_PARKING = [[-468, -87, 15], [-409, -617, 5]];   // [u, v, radius]: the engine doors of the firehouse on Main Street; the way into the vacant lot at 715 Cookman

// a car's two parts as geometry: x along the car (front at +x), z across it, y up, standing on the ground at the origin
export function carParts(L, W, y0, y1, cab) { const P = [], C = [], B = [], body = (a, b, c, d) => B.push(...a, ...b, ...c, ...a, ...c, ...d), dark = (a, b, c, d, col) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) C.push(...col); };
  const x0 = -L / 2, x1 = L / 2, z0 = -W / 2, z1 = W / 2, G = [0.13, 0.15, 0.18], T = [0.07, 0.07, 0.08], [cb0, cb1, ct0, ct1, top, zi] = cab;
  body([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); body([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); body([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); body([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); body([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);   // the lower body: sides, nose, tail, the top of the bonnet and boot
  const zb = W / 2 - 0.08, zt = W / 2 - zi;
  dark([cb0, y1, zb], [cb1, y1, zb], [ct1, top, zt], [ct0, top, zt], G); dark([cb1, y1, -zb], [cb0, y1, -zb], [ct0, top, -zt], [ct1, top, -zt], G); dark([cb1, y1, zb], [cb1, y1, -zb], [ct1, top, -zt], [ct1, top, zt], G); dark([cb0, y1, -zb], [cb0, y1, zb], [ct0, top, zt], [ct0, top, -zt], G);   // the glasshouse: windscreen, back window, side windows
  body([ct0, top, zt], [ct1, top, zt], [ct1, top, -zt], [ct0, top, -zt]);   // the roof, in the car's colour
  const r = Math.min(0.34, y0 + 0.02), wx = L / 2 - 0.78; for (const sx of [-wx, wx]) for (const sz of [z1 + 0.01, z0 - 0.01]) dark([sx - r, 0, sz], [sx + r, 0, sz], [sx + r, r * 1.9, sz], [sx - r, r * 1.9, sz], T);   // the tyres, seen from the side
  const g = (arr, col) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); if (col) geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo; };
  return { body: g(B), dark: g(P, C) }; }

export function parkCars({ town, drives = [], places = [], touch = false }) {
  const group = new THREE.Group(); group.name = 'cars';
  const KINDS = [
    { name: 'sedan', L: 4.6, W: 1.82, parts: carParts(4.6, 1.82, 0.34, 0.98, [-1.25, 0.95, -0.95, 0.5, 1.44, 0.18]) },
    { name: 'hatchback', L: 4.0, W: 1.76, parts: carParts(4.0, 1.76, 0.32, 0.98, [-1.85, 0.75, -1.75, 0.3, 1.48, 0.16]) },
    { name: 'suv', L: 4.8, W: 1.92, parts: carParts(4.8, 1.92, 0.42, 1.12, [-2.15, 1.05, -2.05, 0.75, 1.78, 0.14]) } ];
  const lots = KINDS.map(() => []);
  // the street lines near a point, for the corners
  const CELL = 40, grid = new Map(), key = (i, j) => i * 100003 + j, lines = town.streets.filter(s => s.pts && s.pts.length >= 4);
  lines.forEach((s, si) => { const p = s.pts; for (let i = 0; i + 3 < p.length; i += 2) { const r = s.half + 8; for (let a = Math.floor((Math.min(p[i], p[i + 2]) - r) / CELL); a <= Math.floor((Math.max(p[i], p[i + 2]) + r) / CELL); a++) for (let b = Math.floor((Math.min(p[i + 1], p[i + 3]) - r) / CELL); b <= Math.floor((Math.max(p[i + 1], p[i + 3]) + r) / CELL); b++) { const k = key(a, b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([si, i]); } } });
  const nearCorner = (u, v, si) => { const c = grid.get(key(Math.floor(u / CELL), Math.floor(v / CELL))); if (!c) return false; for (const [sj, i] of c) { if (sj === si) continue; const s = lines[sj], p = s.pts; if (segDist(u, v, p[i], p[i + 1], p[i + 2], p[i + 3]) < s.half + 7.5) return true; } return false; };
  const mouths = drives.filter(r => r.length === 4).map(r => [(r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2]);
  const MG = new Map(); mouths.forEach(m => { const k = key(Math.floor(m[0] / CELL), Math.floor(m[1] / CELL)); if (!MG.has(k)) MG.set(k, []); MG.get(k).push(m); });
  const nearMouth = (u, v, r) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = MG.get(key(Math.floor(u / CELL) + a, Math.floor(v / CELL) + b)); if (c) for (const m of c) if (Math.hypot(u - m[0], v - m[1]) < r) return true; } return false; };
  // is the car's own ground free? (no tree, lamp, bench, wall or another car inside it or touching it)
  const tmp = [], free = (pts) => { let cu = 0, cv = 0, b0 = 1e9, b1 = 1e9, b2 = -1e9, b3 = -1e9; for (let i = 0; i < 8; i += 2) { cu += pts[i] / 4; cv += pts[i + 1] / 4; b0 = Math.min(b0, pts[i]); b2 = Math.max(b2, pts[i]); b1 = Math.min(b1, pts[i + 1]); b3 = Math.max(b3, pts[i + 1]); } for (const i of town.near(cu, cv, 4, tmp)) { const o = town.obstacles[i], p = o.pts; if (!p || !p.length || o.bb[0] > b2 + 1.1 || o.bb[2] < b0 - 1.1 || o.bb[1] > b3 + 1.1 || o.bb[3] < b1 - 1.1) continue; const pad = o.car ? 0.5 : o.kind === 'f' ? 1.0 : 0.25; for (let j = 0; j < p.length; j += 2) if (inQuad(p[j], p[j + 1], pts, pad)) return false; if (inQuad(cu, cv, p, 0)) return false; for (let j = 0; j < 8; j += 2) if (inQuad(pts[j], pts[j + 1], p, 0)) return false; } return true; };
  const ARRIVE = places.filter(p => p.arrive).map(p => [p.arrive.u, p.arrive.v]);   // where GO THERE sets you down: never in a car
  let count = 0;
  lines.forEach((s, si) => { if (!s.name || s.half < 4.4 || s.fresh || /Boardwalk|Pathway/.test(s.name)) return; const p = s.pts, off = s.half - 1.15;
    let acc = 3.2; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 0.5) continue; const tu = dx / L, tv = dy / L, nu = -tv, nv = tu;
      for (; acc < L; acc += 6.4) { const bu = p[i] + tu * acc, bv = p[i + 1] + tv * acc;
        for (const side of [1, -1]) { const u = bu + nu * off * side, v = bv + nv * off * side, h = spot(Math.round(u * 2), Math.round(v * 2), 3);
          if (h > 0.5 || nearCorner(u, v, si) || nearMouth(u, v, s.side + 3.4) || NO_PARKING.some(([a, b, r]) => Math.hypot(u - a, v - b) < r) || ARRIVE.some(([a, b]) => Math.abs(u - a) < 4 && Math.abs(v - b) < 4 && Math.hypot(u - a, v - b) < 3.6) || town.inLake(u, v)) continue;
          const k = spot(u, v, 5), kind = k < 0.52 ? 0 : k < 0.74 ? 1 : 2, K = KINDS[kind], fu = tu * side, fv = tv * side, hl = K.L / 2, hw = K.W / 2, j = (spot(u, v, 9) - 0.5) * 0.7, cu = u + fu * j, cv = v + fv * j;   /* on each side the cars face the way the traffic runs there; j: not every car stops on the same mark */
          const pts = [cu - fu * hl - nu * side * hw, cv - fv * hl - nv * side * hw, cu + fu * hl - nu * side * hw, cv + fv * hl - nv * side * hw, cu + fu * hl + nu * side * hw, cv + fv * hl + nv * side * hw, cu - fu * hl + nu * side * hw, cv - fv * hl + nv * side * hw];
          if (!free(pts)) continue; const ob = town.addObstacle(pts, 'f', 1.5); ob.car = true; count++;
          let w = spot(u, v, 7) * 100, c = PAINT[0][0]; for (const [col, n] of PAINT) { if (w < n) { c = col; break; } w -= n; }
          lots[kind].push({ u: cu, v: cv, yaw: Math.atan2(fv, fu), col: c }); } } acc -= L; } });
  // and in the painted stalls of the car parks (civic.js lists them in town.stalls): nose in, one way or the other
  for (const [u, v] of town.stalls || []) { if (spot(Math.round(u * 2), Math.round(v * 2), 4) > 0.72 || ARRIVE.some(([a, b]) => Math.hypot(u - a, v - b) < 3.6)) continue; const k = spot(u, v, 5), kind = k < 0.52 ? 0 : k < 0.74 ? 1 : 2, K = KINDS[kind], fu = spot(u, v, 6) < 0.5 ? 1 : -1, hl = K.L / 2, hw = K.W / 2;
    const pts = [u - fu * hl, v - hw, u + fu * hl, v - hw, u + fu * hl, v + hw, u - fu * hl, v + hw]; if (!free(pts)) continue; const ob = town.addObstacle(pts, 'f', 1.5); ob.car = true; count++;
    let w = spot(u, v, 7) * 100, c = PAINT[0][0]; for (const [col, n] of PAINT) { if (w < n) { c = col; break; } w -= n; } lots[kind].push({ u, v, yaw: Math.atan2(0, fu), col: c }); }
  // draw them: two instanced meshes per kind (the paint and the dark parts), sharing each car's place. Only the cars near the camera are drawn:
  // the list is made again when the camera has moved 8 m (R: how near, smaller on a phone and with "Shadows and fine detail" off)
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), col = new THREE.Color(), meshes = [];
  KINDS.forEach((K, i) => { const list = lots[i]; if (!list.length) return; const body = new THREE.InstancedMesh(K.parts.body, new THREE.MeshLambertMaterial({ color: 0xffffff }), list.length), dark = new THREE.InstancedMesh(K.parts.dark, new THREE.MeshLambertMaterial({ vertexColors: true }), list.length);
    list.forEach(c => { Q.setFromAxisAngle(Y, c.yaw); M.compose(new THREE.Vector3(c.u, town.groundY(c.u, c.v), -c.v), Q, one); c.m = M.toArray(); c.c = col.set(c.col).toArray(); });
    body.setColorAt(0, col.set('#ffffff')); for (const m of [body, dark]) { m.name = 'cars-' + K.name; m.frustumCulled = false; m.count = 0; group.add(m); } meshes.push({ list, body, dark }); });
  const R0 = touch ? [170, 90] : [280, 130], at = { x: 1e9, y: 1e9, z: 1e9 }; let R = R0[0], again = true;
  const sort = cam => { const p = cam.position; if (!again && Math.hypot(p.x - at.x, p.y - at.y, p.z - at.z) < 8) return; again = false; at.x = p.x; at.y = p.y; at.z = p.z;
    for (const { list, body, dark } of meshes) { let n = 0; for (const c of list) { const dx = c.u - p.x, dz = -c.v - p.z; if (dx * dx + dz * dz + p.y * p.y > R * R) continue; M.fromArray(c.m); body.setMatrixAt(n, M); dark.setMatrixAt(n, M); body.setColorAt(n, col.fromArray(c.c)); n++; }
      body.count = dark.count = n; body.instanceMatrix.needsUpdate = dark.instanceMatrix.needsUpdate = true; if (body.instanceColor) body.instanceColor.needsUpdate = true; } };
  return { group, count, kinds: KINDS.map((K, i) => K.name + ' ' + lots[i].length).join(', '), tick: sort, rich(on) { R = on ? R0[0] : R0[1]; again = true; }, get drawn() { return meshes.reduce((a, m) => a + m.body.count, 0); } };
}

function inQuad(u, v, p, pad) { let c = false; for (let i = 0, n = p.length, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > v) !== (p[j + 1] > v) && u < (p[j] - p[i]) * (v - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; if (c || !pad) return c;
  for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n; if (segDist(u, v, p[i], p[i + 1], p[k], p[k + 1]) < pad) return true; } return false; }
