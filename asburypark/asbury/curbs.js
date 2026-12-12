// ASBURY PARK · curbs and gutters along every street (11 Dec 2026). Nothing moves: each curb follows the edge of a street the map already has,
// open where another street meets it, where a house's driveway crosses it, and where the map gives a street no sidewalk.
// A low concrete curb, pale on top, with a darker strip of gutter on the road side. Only looks: nothing to walk round, and the walk stays level.
//   const curbs = buildCurbs({ town, drives: houses.drives });   scene.add(curbs.group)
import * as THREE from '../vendor/three/three.module.js';

const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, CURB_FACE = lin('#b3b0a9'), CURB_TOP = lin('#cbc7be'), GUTTER = lin('#4d5055');   // light concrete, a paler top, a gutter a shade darker than the road
const H = 0.12, IN = 0.05, OUT = 0.17, BACK = 0.28, GW = 0.42, GY = 0.018;   // the curb's height; how far it reaches onto the road and back onto the sidewalk; where its back meets the walk; the gutter's width; how far the gutter sits over the road

export function buildCurbs({ town, drives = [] }) {
  const P = [], N = [], C = [], push = (p, n, c) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2]); };
  const quad = (a, b, c, d, n, col) => { push(a, n, col); push(b, n, col); push(c, n, col); push(a, n, col); push(c, n, col); push(d, n, col); };
  // driveway mouths, in 20 m cells: [u, v, half its width]
  const cells = new Map(), key = (u, v) => Math.floor(u / 20) * 10007 + Math.floor(v / 20);
  for (const r of drives) { if (!r || r.length !== 4) continue; const u = (r[2][0] + r[3][0]) / 2, v = (r[2][1] + r[3][1]) / 2, w = Math.hypot(r[2][0] - r[3][0], r[2][1] - r[3][1]) / 2; const k = key(u, v); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([u, v, w]); }
  const atDrive = (u, v, tu, tv, reach) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = cells.get(key(u + a * 20, v + b * 20)); if (!L) continue; for (const [du, dv, w] of L) { const x = u - du, y = v - dv, along = Math.abs(x * tu + y * tv), across = Math.abs(x * tv - y * tu); if (along < w + 0.6 && across < reach) return true; } } return false; };
  let metres = 0, runs = 0;
  for (const s of town.streets) {
    if (s.bare || !s.pts || s.pts.length < 4 || !(s.half > 1.5)) continue; const p = s.pts, half = s.half, side = s.side || 2;
    for (let i = 0; i + 3 < p.length; i += 2) { const du = p[i + 2] - p[i], dv = p[i + 3] - p[i + 1], L = Math.hypot(du, dv); if (L < 1.5) continue; const tu = du / L, tv = dv / L, nu = -tv, nv = tu;
      for (const sd of [-1, 1]) {
        const ok = d => { const cu = p[i] + tu * d, cv = p[i + 1] + tv * d, qu = cu + nu * sd * (half + 0.7), qv = cv + nv * sd * (half + 0.7);
          if (town.onRoad(qu, qv, 0) || town.inLake(qu, qv) || qu < -790 || qu > 700 || qv < -790 || qv > 1290) return false;
          return !atDrive(cu + nu * sd * half, cv + nv * sd * half, tu, tv, side + 3); };
        const STEP = 1, n = Math.max(1, Math.floor(L / STEP)); let start = null;
        const emit = (d0, d1) => { if (d1 - d0 < 1.2) return; d0 += 0.15; d1 -= 0.15; metres += d1 - d0; runs++;
          const at = (d, o, y) => [p[i] + tu * d + nu * sd * o, y, -(p[i + 1] + tv * d + nv * sd * o)];   // o: metres from the street's centre line, toward this side
          const up = [0, 1, 0], face = [-nu * sd, 0, nv * sd], back = [nu * sd * 0.6, 0.8, -nv * sd * 0.6];
          quad(at(d0, half - IN, H), at(d1, half - IN, H), at(d1, half + OUT, H), at(d0, half + OUT, H), up, CURB_TOP);   // the top
          quad(at(d0, half - IN, 0), at(d1, half - IN, 0), at(d1, half - IN, H), at(d0, half - IN, H), face, CURB_FACE);   // the face to the road
          quad(at(d0, half + OUT, H), at(d1, half + OUT, H), at(d1, half + BACK, 0.01), at(d0, half + BACK, 0.01), back, CURB_FACE);   // the back, sloping down to the walk
          for (const [d, f] of [[d0, -1], [d1, 1]]) { const e = [tu * f, 0, -tv * f]; quad(at(d, half - IN, 0), at(d, half + BACK, 0.01), at(d, half + OUT, H), at(d, half - IN, H), e, CURB_FACE); }   // the two ends
          quad(at(d0, half - IN - GW, GY), at(d0, half - IN, GY), at(d1, half - IN, GY), at(d1, half - IN - GW, GY), up, GUTTER); };   // the gutter
        for (let k = 0; k <= n; k++) { const d = Math.min(L, k * STEP + STEP / 2), good = ok(d); if (good && start === null) start = Math.max(0, d - STEP / 2); if ((!good || k === n) && start !== null) { emit(start, good ? L : d - STEP / 2); start = null; } }
      } } }
  // each quad was written with corners in order round it; make every triangle face the way its normal says (some sides wind the other way)
  for (let t = 0; t < P.length; t += 9) { const ax = P[t + 3] - P[t], ay = P[t + 4] - P[t + 1], az = P[t + 5] - P[t + 2], bx = P[t + 6] - P[t], by = P[t + 7] - P[t + 1], bz = P[t + 8] - P[t + 2], cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    if (cx * N[t] + cy * N[t + 1] + cz * N[t + 2] < 0) for (let k = 0; k < 3; k++) { const a = P[t + 3 + k]; P[t + 3 + k] = P[t + 6 + k]; P[t + 6 + k] = a; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.name = 'curbs'; m.receiveShadow = true; m.matrixAutoUpdate = false;
  const group = new THREE.Group(); group.name = 'curbs'; group.add(m);
  /* high contrast (11 Dec 2026): the curb turns near-white and the gutter near-black, so the road's edge reads as a bold line */
  const day = Float32Array.from(C), hc = Float32Array.from(C), W = lin('#f4f2ea'), K = lin('#1c1d20'); for (let i = 0; i < hc.length; i += 3) { const gut = Math.abs(hc[i] - GUTTER[0]) < 1e-4 && Math.abs(hc[i + 1] - GUTTER[1]) < 1e-4; hc[i] = gut ? K[0] : W[0]; hc[i + 1] = gut ? K[1] : W[1]; hc[i + 2] = gut ? K[2] : W[2]; }
  const contrast = on => { const at = g.attributes.color; at.array.set(on ? hc : day); at.needsUpdate = true; };
  return { group, contrast, metres: Math.round(metres), runs, tris: P.length / 9 };
}
