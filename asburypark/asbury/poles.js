// ASBURY PARK · wooden utility poles and their wires along the house streets (1 Dec 2026).
// On one side of each street (which side is a number that belongs to the street), a pole about every 38 m at the edge of the sidewalk,
// with a crossarm and three wires sagging to the next pole, and a cobra-head street light on every second one (not on the main streets, which have their own lamps). Not downtown (its lines run underground there), not along Ocean Avenue
// and the boardwalk, and never in a corner, in front of a driveway, or within 1.3 m of a tree, lamp, bench or anything else.
// No dice (spot), so nothing else in town moves.
//   const poles = putUpPoles({ town, drives: houses.drives });   scene.add(poles.group);   poles.count
import * as THREE from '../vendor/three/three.module.js';
import { mergeGeometries } from '../vendor/three/addons/BufferGeometryUtils.js';

const spot = (x, y, k = 0) => { const q = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };
const segDist = (u, v, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / L2)); return Math.hypot(u - ax - t * dx, v - ay - t * dy); };

export function putUpPoles({ town, drives = [] }) {
  const group = new THREE.Group(); group.name = 'poles'; const H = 9.4, ARM = 8.7, poles = [], wires = [];
  const lines = town.streets.filter(s => s.pts && s.pts.length >= 4), downtown = (u, v) => u > -600 && u < -100 && v > -700 && v < -380;
  const mouths = drives.filter(r => r.length === 4 && r.H).map(r => [(r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2]);
  const nearCorner = (u, v, s0) => lines.some(s => s !== s0 && s.name !== s0.name && (() => { const p = s.pts; for (let i = 0; i + 3 < p.length; i += 2) if (segDist(u, v, p[i], p[i + 1], p[i + 2], p[i + 3]) < s.half + s.side + 3) return true; return false; })());
  for (const s of lines) { if (!s.name || s.fresh || s.k === 's' || s.half > 7.2 || /Ocean Avenue|Boardwalk|Pathway/.test(s.name)) continue; const p = s.pts, side = spot(p[0], p[1], 31) < 0.5 ? 1 : -1, off = s.half + 0.45; let acc = 12, prev = null;
    for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 0.5) continue; const tu = dx / L, tv = dy / L, nu = -tv * side, nv = tu * side;
      for (; acc < L; acc += 38) { const bad = (u, v) => downtown(u, v) || u > 380 || u < -762 || v < -770 || v > 1124 || town.inLake(u, v) || town.blocked(u, v, 1.3) || nearCorner(u, v, s) || mouths.some(m => Math.hypot(m[0] - u, m[1] - v) < 4.5);
        let u = null, v = null; for (const sh of [0, 2.5, -2.5, 5, -5, 7.5, -7.5]) { const d = acc + sh; if (d < 0 || d > L) continue; const uu = p[i] + tu * d + nu * off, vv = p[i + 1] + tv * d + nv * off; if (!bad(uu, vv)) { u = uu; v = vv; break; } }   /* a tree or a lamp in the way: try a little up or down the street */
        if (u == null) { prev = null; continue; }
        const gy = town.groundY(u, v), here = { u, v, gy, tu, tv, su: -nu, sv: -nv, lit: s.k !== 'p' && poles.length % 2 === 0 }; poles.push(here); const ob = town.addObstacle([u - 0.16, v - 0.16, u + 0.16, v - 0.16, u + 0.16, v + 0.16, u - 0.16, v + 0.16], 'f', H); ob.prop = true;
        if (prev && Math.hypot(prev.u - u, prev.v - v) < 46) wires.push([prev, here]); prev = here; } acc -= L; } }
  // the poles and their crossarms (instanced), the wires (one set of thin lines)
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  if (poles.length) { const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.15, H, 7).translate(0, H / 2, 0), new THREE.MeshLambertMaterial({ color: 0x6e5d4b }), poles.length), am = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 2.2).translate(0, ARM, 0), new THREE.MeshLambertMaterial({ color: 0x5a4a3a }), poles.length);
    poles.forEach((q, i) => { Q.setFromAxisAngle(Y, Math.atan2(q.tv, q.tu)); M.compose(new THREE.Vector3(q.u, q.gy, -q.v), Q, one); pm.setMatrixAt(i, M); am.setMatrixAt(i, M); }); for (const m of [pm, am]) { m.frustumCulled = false; group.add(m); } }
  /* (11 Dec 2026) a street light on every second pole, as on Asbury Park's house streets: a short curved arm out over the street and a cobra head */
  { const lit = poles.filter(q => q.lit); if (lit.length) { const g = mergeGeometries([new THREE.BoxGeometry(0.9, 0.07, 0.07).rotateZ(0.42).translate(0.42, 7.75, 0), new THREE.BoxGeometry(1.0, 0.07, 0.07).translate(1.3, 7.94, 0), new THREE.BoxGeometry(0.66, 0.16, 0.3).translate(2.05, 7.88, 0)]), lm = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0x8f969c }), lit.length);
      lit.forEach((q, i) => { Q.setFromAxisAngle(Y, Math.atan2(q.sv, q.su)); M.compose(new THREE.Vector3(q.u, q.gy, -q.v), Q, one); lm.setMatrixAt(i, M); }); lm.frustumCulled = false; lm.name = 'pole-lights'; lm.userData.head = [2.05, 7.78, 0, 7, 2.8]; group.add(lm); } }   // (the crossarm stands across the street's line, the wires run along it)
  const W = []; for (const [a, b] of wires) { const na = [-a.tv, a.tu], nb = [-b.tv, b.tu]; for (const k of [-0.95, 0, 0.95]) { const p0 = [a.u + na[0] * k, a.v + na[1] * k, a.gy + ARM + 0.1], p1 = [b.u + nb[0] * k, b.v + nb[1] * k, b.gy + ARM + 0.1], N = 6, sag = 0.55 + Math.abs(k) * 0.1;
      for (let j = 0; j < N; j++) { const t0 = j / N, t1 = (j + 1) / N, y0 = p0[2] + (p1[2] - p0[2]) * t0 - sag * 4 * t0 * (1 - t0), y1 = p0[2] + (p1[2] - p0[2]) * t1 - sag * 4 * t1 * (1 - t1); W.push(p0[0] + (p1[0] - p0[0]) * t0, y0, -(p0[1] + (p1[1] - p0[1]) * t0), p0[0] + (p1[0] - p0[0]) * t1, y1, -(p0[1] + (p1[1] - p0[1]) * t1)); } } }
  if (W.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x2a2c2f })); l.frustumCulled = false; l.name = 'wires'; group.add(l); }
  return { group, count: poles.length, spans: wires.length };
}
