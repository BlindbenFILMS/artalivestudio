// ASBURY PARK · Wesley Lake, closer to the real one: the two concrete footbridges, the wall round the water, the floating islands.
// Sources (11 Dec 2026): photos on komoot's "Wesley Lake Bridge" page (reference only, nothing copied), the Historical Society of Ocean Grove
// and blogfinger.net (the two bridges are the concrete ones of 1932, at the foot of New Jersey Avenue and of Pilgrim Pathway), News 12 (26 Sep 2025:
// the iron gates of 1995 on the Ocean Grove end of each bridge are being unlocked) and the Wesley Lake Commission's minutes of July 2025 (floating islands).
// What the photos show: a low grey concrete bridge on several low arches; a concrete curb with square piers and a dark iron picket rail between them;
// tall grey lamp posts on the piers; at the Ocean Grove end two tall iron gate leaves with a fan of iron rays beside each gate post (drawn open);
// a concrete wall round the lake with a dark top; small planted islands floating near the bridges.
// The map's water lies level with the ground, so each deck rises from the bank to about 1.2 m over the middle; the arches show between deck and water.
//   const lake = buildLake({ town, dock: props.dock });   scene.add(lake.group);   lake.island(u, v) → true on an island (the swan boat keeps off)
import * as THREE from '../vendor/three/three.module.js';
import { LAKES, ROADS } from './town-data.js';
import { kit } from './trees.js';

const col = new THREE.Color(), M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), Eu = new THREE.Euler(), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const CONC = '#a29f97', DECK = '#bab6ad', SOFFIT = '#7d7a73', COPE = '#c3bfb6', IRON = '#2a2d33', POLE = '#8f959c', WALL = '#9f9b93', WALLTOP = '#6e5a4e';
const W = 3.8, HD = 1.2, RAMP = 6;   // the bridge's width (a 3.2 m walk between two 0.3 m curbs), how high the deck rises over the water, how far in from each bank it takes to get there

// one piece: a geometry coloured (c = a colour, or a function of each face's middle in the piece's own frame), then moved by the matrix m
function piece(list, geo, c, m) { const g = geo.index ? geo.toNonIndexed() : geo; if (g.attributes.uv) g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals(); const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3);
  for (let t = 0; t < n; t += 3) { col.set(typeof c === 'function' ? c((P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3) : c); for (let k = 0; k < 3; k++) { a[(t + k) * 3] = col.r; a[(t + k) * 3 + 1] = col.g; a[(t + k) * 3 + 2] = col.b; } }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (m) g.applyMatrix4(m); list.push(g); return list; }
const box = (w, h, d, x, y, z, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.applyMatrix4(M.compose(V3(x, y, z), Qn.setFromEuler(Eu.set(0, 0, rz)), V3(1, 1, 1))); return g; };
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

// the two footbridges: the map's footway bridges ('ffb') that cross Wesley Lake, with where each meets the water
export function wesleyBridges() { const L = LAKES[2], out = []; if (!L) return out; const P = []; for (let i = 0; i < L.length; i += 2) P.push([L[i], L[i + 1]]);
  const inside = (u, v) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [x, y] = P[j]; if ((b > v) !== (y > v) && u < (x - a) * (v - b) / (y - b) + a) c = !c; } return c; };
  for (const r of ROADS) { const [, code, p] = r; if (code !== 'ffb' || p.length !== 4) continue; const a = [p[0], p[1]], b = [p[2], p[3]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); let s0 = null, s1 = null;
    for (let s = 0; s <= len; s += 0.25) { const u = a[0] + (b[0] - a[0]) * s / len, v = a[1] + (b[1] - a[1]) * s / len; if (inside(u, v)) { if (s0 === null) s0 = s; s1 = s; } }
    if (s0 !== null && s1 - s0 > 10) out.push({ a, b, len, t: [(b[0] - a[0]) / len, (b[1] - a[1]) / len], s0, s1 }); }
  return out; }

export function buildLake({ town, dock }) {
  const group = new THREE.Group(); group.name = 'wesley-lake'; const stone = [], iron = [], lampAt = [], islands = [], obs = [];
  const bridges = wesleyBridges();
  for (const br of bridges) {
    const S = br.s1 - br.s0, t = br.t, n = [t[1], -t[0]], A = [br.a[0] + t[0] * br.s0, br.a[1] + t[1] * br.s0];   // span over the water; along, across; the bank where it starts
    const at = (x, z) => [A[0] + t[0] * x + n[0] * z, A[1] + t[1] * x + n[1] * z];                                  // (x along the bridge from the first bank, z across) → the town's u, v
    const FR = new THREE.Matrix4().set(t[0], 0, n[0], A[0], 0, 1, 0, 0, -t[1], 0, -n[1], -A[1], 0, 0, 0, 1);        // the bridge's own frame → the world (x = u, z = -v)
    const dy = x => 0.18 + (HD - 0.18) * (x < RAMP ? smooth(x / RAMP) : x > S - RAMP ? smooth((S - x) / RAMP) : 1);   // the walk's height along the bridge: up from the bank, level, down to the far bank
    // the arches: as many as fit about 9.5 m each, on piers 1.2 m thick, 1.2 m of solid bank at each end
    const N = Math.max(2, Math.round(S / 9.5)), AB = 1.2, PR = 1.2, AW = (S - 2 * AB - (N - 1) * PR) / N, arches = [], piers = [-0.15];
    for (let k = 0; k < N; k++) { const cx = AB + AW / 2 + k * (AW + PR), rise = dy(cx) - 0.5 - 0.05; if (rise > 0.3) arches.push([cx, rise]); if (k < N - 1) piers.push(AB + AW + PR / 2 + k * (AW + PR)); } piers.push(S + 0.15);
    // the body: the side view (deck on top, arches cut out) pushed through the whole width, so each arch is a low tunnel
    const sh = new THREE.Shape(); sh.moveTo(-0.3, -0.3); sh.lineTo(S + 0.3, -0.3); for (let x = S + 0.3; x > -0.3 - 1e-6; x -= 0.5) sh.lineTo(x, dy(x)); sh.lineTo(-0.3, -0.3);
    for (const [cx, rise] of arches) { const h = new THREE.Path(); h.moveTo(cx - AW / 2, -0.25); h.lineTo(cx + AW / 2, -0.25); h.lineTo(cx + AW / 2, 0.05); for (let i = 1; i < 16; i++) { const th = i * Math.PI / 16; h.lineTo(cx + AW / 2 * Math.cos(th), 0.05 + rise * Math.sin(th)); } h.lineTo(cx - AW / 2, 0.05); h.lineTo(cx - AW / 2, -0.25); sh.holes.push(h); }
    const body = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false, curveSegments: 2 }); body.translate(0, 0, -W / 2);
    piece(stone, body, (x, y, z) => Math.abs(z) > W / 2 - 0.02 ? CONC : y > dy(x) - 0.06 ? DECK : SOFFIT, FR);       // grey sides, a paler walk, darker under the arches
    // the curbs along both sides, following the walk up and down, with a pale top
    for (const s of [-1, 1]) { const c = new THREE.Shape(); c.moveTo(-0.3, dy(-0.3) - 0.05); for (let x = -0.3; x < S + 0.3 + 1e-6; x += 0.5) c.lineTo(x, dy(x) - 0.05); for (let x = S + 0.3; x > -0.3 - 1e-6; x -= 0.5) c.lineTo(x, dy(x) + 0.42);
      const g = new THREE.ExtrudeGeometry(c, { depth: 0.3, bevelEnabled: false, curveSegments: 2 }); g.translate(0, 0, s > 0 ? W / 2 - 0.3 : -W / 2); piece(stone, g, (x, y) => y > dy(x) + 0.38 ? COPE : CONC, FR);
      for (const x of piers) { const y0 = dy(x); piece(stone, box(0.55, 1.3, 0.55, x, y0 + 0.6, s * (W / 2 - 0.15)), CONC, FR); piece(stone, box(0.66, 0.08, 0.66, x, y0 + 1.29, s * (W / 2 - 0.15)), COPE, FR); }   // square piers with a cap
      for (let i = 0; i + 1 < piers.length; i++) { const x0 = piers[i] + 0.3, x1 = piers[i + 1] - 0.3; if (x1 - x0 < 0.4) continue; const z = s * (W / 2 - 0.15);      // the iron picket rail between two piers
        for (let x = x0 + 0.11; x < x1; x += 0.22) piece(iron, box(0.03, 0.74, 0.03, x, dy(x) + 0.79, z), IRON, FR);
        for (let x = x0; x < x1 - 1e-6; x += 1) { const xb = Math.min(x1, x + 1), ya = dy(x), yb = dy(xb), L = Math.hypot(xb - x, yb - ya), a = Math.atan2(yb - ya, xb - x); for (const hh of [0.47, 1.15]) piece(iron, box(L, 0.05, 0.05, (x + xb) / 2, (ya + yb) / 2 + hh, z, a), IRON, FR); } }
      piers.forEach((x, i) => { if (i % 2 === (s > 0 ? 0 : 1) || i === 0 || i === piers.length - 1) { const q = at(x, s * (W / 2 - 0.15)); lampAt.push([q[0], dy(x) + 1.33, q[1]]); } });   // tall lamps on the end piers and every other pier, staggered side to side
      const L0 = at(-0.3, s * (W / 2 - 0.15)), L1 = at(S + 0.3, s * (W / 2 - 0.15)), nn = [n[0] * 0.17, n[1] * 0.17]; obs.push([L0[0] - nn[0], L0[1] - nn[1], L1[0] - nn[0], L1[1] - nn[1], L1[0] + nn[0], L1[1] + nn[1], L0[0] + nn[0], L0[1] + nn[1]]); }   // the curb is a wall to the visitor
    // the walk is a floor: level in the middle, steps of 1 m up each ramp (the visitor glides over them)
    town.addDeck(...at(S / 2, 0), t[0], t[1], S / 2 - RAMP, W / 2 - 0.3, dy(S / 2));
    for (let k = 0; k < RAMP; k++) for (const x of [k + 0.5, S - k - 0.5]) town.addDeck(...at(x, 0), t[0], t[1], 0.5, W / 2 - 0.3, dy(x));
    // the gates at the Ocean Grove end (the south bank): a tall post at each side, the leaf swung open back along the curb onto the bank, and a fan of iron rays beside the post
    const og = at(0, 0)[1] < at(S, 0)[1] ? 0 : S, out = og === 0 ? -1 : 1, ex = og + out * 0.45;
    for (const s of [-1, 1]) { const z = s * (W / 2 - 0.32), y0 = dy(og);
      piece(iron, box(0.1, 2.6, 0.1, ex, y0 + 1.3, z), IRON, FR); piece(iron, box(0.16, 0.12, 0.16, ex, y0 + 2.62, z), IRON, FR);
      const x0 = ex + out * 0.1, x1 = ex + out * 1.6; for (const yy of [0.15, 1.05, 1.95]) piece(iron, box(1.5, 0.05, 0.04, (x0 + x1) / 2, y0 + yy, z), IRON, FR);       // the open leaf: three rails, a stile at the far end, bars with points
      piece(iron, box(0.05, 2.0, 0.05, x1, y0 + 1.05, z), IRON, FR); for (let k = 1; k < 12; k++) { const x = x0 + (x1 - x0) * k / 12; piece(iron, box(0.025, 2.0, 0.025, x, y0 + 1.1, z), IRON, FR); piece(iron, new THREE.ConeGeometry(0.035, 0.12, 4).translate(x, y0 + 2.16, z), IRON, FR); }
      const zf = s * (W / 2 + 0.02); for (let k = 0; k <= 8; k++) { const an = -0.15 + k * (Math.PI / 2 + 0.15) / 8, R = 1.65, ca = Math.cos(an), sa = Math.sin(an);    // the fan: rays from low on the post, out over the bank edge
        const g = new THREE.BoxGeometry(0.03, R, 0.03); g.translate(0, R / 2, 0); g.applyMatrix4(M.compose(V3(ex, y0 + 0.35, zf), Qn.setFromEuler(Eu.set(s * (Math.PI / 2 - an), 0, 0)), V3(1, 1, 1))); piece(iron, g, IRON, FR);
        if (k < 8) { const a2 = -0.15 + (k + 1) * (Math.PI / 2 + 0.15) / 8, p0 = [R * ca, R * sa], p1 = [R * Math.cos(a2), R * Math.sin(a2)], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
          const r = new THREE.BoxGeometry(0.03, 0.03, L); r.applyMatrix4(M.compose(V3(ex, y0 + 0.35 + (p0[1] + p1[1]) / 2, zf + s * (p0[0] + p1[0]) / 2), Qn.setFromEuler(Eu.set(-s * Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), 0, 0)), V3(1, 1, 1))); piece(iron, r, IRON, FR); } } }
    br.og = og; br.arches = arches.length; br.at = at; br.n = n; }

  // ---------- the wall round the water: grey concrete with a dark top, a little above the ground. Open where a bridge or the swan boat dock meets it ----------
  { const L = LAKES[2]; if (L) { const gaps = [];
      for (const br of bridges) for (const s of [br.s0, br.s1]) gaps.push({ u: br.a[0] + br.t[0] * s, v: br.a[1] + br.t[1] * s, r: W / 2 + 0.6 });
      if (dock) gaps.push({ u: dock.u, v: dock.v, r: 7.6 });   // (the quay has its own stone edge, open at the dock)
      for (let i = 0; i < L.length; i += 2) { const j = (i + 2) % L.length, a = [L[i], L[i + 1]], b = [L[j], L[j + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.5) continue;
        const tt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; let nn = [tt[1], -tt[0]]; const mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2; if (town.inLake(mu + nn[0], mv + nn[1])) nn = [-nn[0], -nn[1]];   // nn points onto the land
        const open = s => { const u = a[0] + tt[0] * s, v = a[1] + tt[1] * s; return gaps.some(g => Math.hypot(g.u - u, g.v - v) < g.r); };
        let s = 0; while (s < len) { while (s < len && open(s)) s += 0.25; if (s >= len) break; const s0 = s; while (s < len && !open(s)) s += 0.25; const s1 = Math.min(len, s), l = s1 - s0 + 0.25; if (l < 0.4) continue;
          const cu = a[0] + tt[0] * (s0 + s1) / 2 + nn[0] * 0.22, cv = a[1] + tt[1] * (s0 + s1) / 2 + nn[1] * 0.22, ry = Math.atan2(tt[1], tt[0]), m = new THREE.Matrix4().compose(V3(cu, 0, -cv), Qn.setFromEuler(Eu.set(0, ry, 0)), V3(1, 1, 1));
          piece(stone, box(l, 0.36, 0.44, 0, 0.08, 0), WALL, m); piece(stone, box(l, 0.05, 0.5, 0, 0.285, 0), WALLTOP, m); } } } }

  // ---------- floating islands: low mats of reeds and grasses, away from the banks, the bridges and the swan boats' water ----------
  { const L = LAKES[2]; if (L) { let bb = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < L.length; i += 2) { bb[0] = Math.min(bb[0], L[i]); bb[1] = Math.min(bb[1], L[i + 1]); bb[2] = Math.max(bb[2], L[i]); bb[3] = Math.max(bb[3], L[i + 1]); }
      const clear = (u, v, r) => { for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6; if (!town.inLake(u + Math.cos(an) * r, v + Math.sin(an) * r)) return false; } return true; };
      const nearBridge = (u, v) => bridges.some(br => { const du = u - br.a[0], dv = v - br.a[1], along = du * br.t[0] + dv * br.t[1]; return along > -6 && along < br.len + 6 && Math.abs(du * br.t[1] - dv * br.t[0]) < 14; });
      const cand = []; for (let u = bb[0]; u < bb[2]; u += 3) for (let v = bb[1]; v < bb[3]; v += 3) { if (!town.inLake(u, v) || !clear(u, v, 7) || nearBridge(u, v) || town.onWay(u, v, 4)) continue; if (dock && Math.hypot(u - dock.u, v - dock.v) < 105) continue; cand.push([u, v, kit.hash(u, 3, v)]); }
      cand.sort((p, q) => p[2] - q[2]); for (const c of cand) { if (islands.length >= 3) break; if (islands.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 35)) continue; islands.push([c[0], c[1], 2.4 + kit.hash(c[0], 5, c[1]) * 1.6]); } } }
  for (const [u, v, r] of islands) { const seed = kit.hash(u, 9, v), mat = new THREE.CylinderGeometry(r, r * 1.04, 0.16, 10); mat.translate(u, 0.05, -v); piece(stone, mat, (x, y) => y > 0.1 ? '#5f6b3a' : '#4a4232');
    for (let k = 0; k < 9; k++) { const an = k * 2.4 + seed * 6, d = r * 0.75 * Math.sqrt((k + 0.5) / 9), h = 0.55 + kit.hash(u + k, 2, v) * 0.7, g = new THREE.ConeGeometry(0.32 + kit.hash(u, k, v) * 0.2, h, 5); g.translate(u + Math.cos(an) * d, 0.12 + h / 2, -(v + Math.sin(an) * d)); piece(stone, g, ['#6f8a3c', '#56743a', '#879a48'][k % 3]); } }

  // ---------- make it drawable ----------
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (stone.length) { const m = new THREE.Mesh(kit.merge(stone), mat); m.name = 'lake-stone'; m.matrixAutoUpdate = false; m.castShadow = true; m.receiveShadow = true; group.add(m); }
  if (iron.length) { const m = new THREE.Mesh(kit.merge(iron), mat); m.name = 'lake-iron'; m.matrixAutoUpdate = false; group.add(m); }
  if (lampAt.length) { const P = [];   // the bridge lamp: a tall grey pole on the pier, a lantern on top (the light 3.9 m over the walk). Its base is at the walk, so the evening's pool of light falls on the walk
    piece(P, new THREE.CylinderGeometry(0.055, 0.075, 3.5, 7).translate(0, 1.33 + 1.75, 0), POLE); piece(P, new THREE.CylinderGeometry(0.2, 0.14, 0.5, 6).translate(0, 1.33 + 3.75, 0), '#e8e2cf'); piece(P, new THREE.ConeGeometry(0.26, 0.22, 6).translate(0, 1.33 + 4.11, 0), POLE);
    const g = kit.merge(P), im = new THREE.InstancedMesh(g, mat, lampAt.length), Mi = new THREE.Matrix4(); lampAt.forEach(([u, y, v], i) => { im.setMatrixAt(i, Mi.makeTranslation(u, y - 1.33, -v)); }); im.name = 'lamps-lake'; im.userData.head = [0, 1.33 + 3.75, 0, 5, 2.0]; im.matrixAutoUpdate = false; im.castShadow = true; group.add(im); }
  for (const p of obs) town.addObstacle(p, 'f', 1.3).tight = 1;   // (tight: the bridge runs at an angle, so its curb counts only near itself)
  const island = (u, v) => islands.some(([a, b, r]) => Math.hypot(u - a, v - b) < r + 0.6);
  return { group, island, islands, bridges: bridges.map(b => ({ arches: b.arches, span: +(b.s1 - b.s0).toFixed(1) })), lamps: lampAt.length };
}
