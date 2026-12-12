// ASBURY PARK · street furniture: café tables under striped parasols, benches, bins, planters, bike racks.
// The pieces are the FOXGATE game's (worlds/meru2-market.js, meru2-plazadress.js and meru2-yardsdress.js in the 8 GATES project), brought down from
// fox size to people size and cut lighter for a phone: the bistro table with two chairs and a striped parasol, the slatted bench, the bin, the
// stone planter with shrubs, the bike rack with bikes.
// Where they stand:
//   café tables   outside every restaurant, café and bar that has room: at the kerb side where a street runs past, out on the deck on the boardwalk
//   benches       at the free kerb places downtown (facing the shops), along Sunset Lake and Wesley Lake (facing the water), round eight parks (facing in)
//   shrubs        in the yards of the houses: in front of the porch and along the front wall, some of them hydrangeas (houses.js says where)
//   swan boats    on Wesley Lake: a dock on the Lake Avenue shore between Heck Street and Grand Avenue, where the real pedal boats are hired out; some tied up, some out on the water
//   (planters: round tan concrete pots, as in street pictures of Cookman Avenue)
//   bins          beside every third bench (a bin can be walked through: no corner between it and the bench to get caught in) · planters: at the kerb downtown and at the ends of a row of café tables · bike racks: at the kerb downtown
// Whether a real business puts tables out was NOT looked up: it is a rule (food or drink + room on the sidewalk). Plain striped parasols, no brand names.
// The phone budget: the small pieces are drawn only near the camera (80 m on a phone, 160 m on a desktop), one draw for each kind. The parasols are
// one small mesh that is always drawn, so the map still shows them from above.
//   const props = buildProps({ town, places, kerb: downtown.kerb, touch });   scene.add(props.group);   every frame: props.tick(camera);
import * as THREE from '../vendor/three/three.module.js';
import { LAKES, PARKS, ROADS } from './town-data.js';
import { kit } from './trees.js';

const col = new THREE.Color(), M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), Eu = new THREE.Euler(), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), Cy = (a, b, h, n = 8, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
const INK = '#23262b', IRON = '#2a2d33', WOOD = '#a77b4f', TOP = '#d9cfbb', STONE = '#b9b3a9', STONED = '#9a958d', SOIL = '#4a3a2a', STEEL = '#8a9099', POLE = '#e6e2d8';
const STRIPES = [['#d8362a', '#f3f2f2'], ['#2e4a6b', '#f3f2f2'], ['#e0a020', '#f3f2f2'], ['#3f7a52', '#f3f2f2']];   // the game's four awning stripes
// one piece: a box, a cylinder or a ring, coloured (c = a colour, or a function of where each face is), set down at x, y, z and turned
function piece(list, geo, c, x, y, z, rx = 0, ry = 0, rz = 0) { const g = geo.index ? geo.toNonIndexed() : geo; if (g.attributes.uv) g.deleteAttribute('uv'); const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3);
  for (let t = 0; t < n; t += 3) { col.set(typeof c === 'function' ? c((P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3) : c); for (let k = 0; k < 3; k++) { a[(t + k) * 3] = col.r; a[(t + k) * 3 + 1] = col.g; a[(t + k) * 3 + 2] = col.b; } }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.applyMatrix4(M.compose(V3(x, y, z), Qn.setFromEuler(Eu.set(rx, ry, rz)), V3(1, 1, 1))); list.push(g); return list; }

// ---------- the pieces, each made once. x = along the kerb or the wall, z = the way it faces, y = up, standing on the ground at its middle ----------
function cafeSet() { const L = [];   // the bistro table and its two chairs
  piece(L, Cy(0.4, 0.4, 0.04, 10), TOP, 0, 0.74, 0); piece(L, Cy(0.035, 0.035, 0.72, 5, true), IRON, 0, 0.36, 0); piece(L, Cy(0.22, 0.26, 0.04, 8), IRON, 0, 0.02, 0);
  for (const s of [-1, 1]) { const cx = s * 0.72; piece(L, B(0.4, 0.04, 0.4), IRON, cx, 0.46, 0); piece(L, B(0.04, 0.42, 0.4), IRON, cx + s * 0.2, 0.68, 0); for (const [a, b] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) piece(L, Cy(0.018, 0.018, 0.46, 3, true), IRON, cx + a, 0.23, b); }
  return kit.merge(L); }
function bench() { const L = [];   // three seat slats, two back slats leaning back, dark ends
  for (let k = 0; k < 3; k++) piece(L, B(1.6, 0.05, 0.13), k === 1 ? '#9d7248' : WOOD, 0, 0.46, -0.16 + k * 0.16); for (let k = 0; k < 2; k++) piece(L, B(1.6, 0.12, 0.04), WOOD, 0, 0.72 + k * 0.17, -0.27 - k * 0.03, -0.18);
  for (const ox of [-0.7, 0.7]) { piece(L, B(0.06, 0.44, 0.42), INK, ox, 0.24, 0); piece(L, B(0.06, 0.5, 0.05), INK, ox, 0.72, -0.28, -0.18); } return kit.merge(L); }
function lamp() { const L = [];   // a park lamp: a dark post on a wider foot, a pale lantern under a small dark cap
  piece(L, Cy(0.09, 0.13, 0.55, 6, true), INK, 0, 0.275, 0); piece(L, Cy(0.045, 0.06, 2.95, 5, true), INK, 0, 2.02, 0); piece(L, Cy(0.2, 0.12, 0.44, 6), '#fff0c2', 0, 3.72, 0); piece(L, Cy(0.03, 0.25, 0.17, 6), INK, 0, 4.02, 0); return kit.merge(L); }
function bin() { const L = []; piece(L, Cy(0.26, 0.24, 0.85, 8, true), INK, 0, 0.43, 0); piece(L, Cy(0.28, 0.28, 0.07, 8), '#46524b', 0, 0.89, 0); return kit.merge(L); }
function planter() { const L = [];   /* (11 Dec 2026) the round tan concrete pot that stands at the kerb downtown, soil, three shrubs (the game's leaf blobs) and a few flower heads */
  piece(L, Cy(0.44, 0.36, 0.62, 12), STONE, 0, 0.31, 0); piece(L, Cy(0.47, 0.47, 0.07, 12), STONED, 0, 0.62, 0); piece(L, Cy(0.39, 0.39, 0.03, 10), SOIL, 0, 0.665, 0);
  L.push(kit.blob(true, 0.3, '#3f7a3a', -0.14, 0.9, 0.04, 1.1, 0.8, 0.75), kit.blob(true, 0.26, '#4c8a40', 0.15, 0.88, -0.06, 1.2, 0.8, 0.8), kit.blob(true, 0.2, '#5a9a48', 0.0, 0.86, 0.14, 1, 0.8, 0.9));
  ['#e23d3d', '#f2c230', '#f3f2f2', '#e86aa6', '#f2c230'].forEach((c, i) => { const a = i * 1.26; piece(L, new THREE.TetrahedronGeometry(0.075), c, Math.cos(a) * 0.3, 0.76 + (i % 2) * 0.05, Math.sin(a) * 0.3); });
  return kit.merge(L); }
function rack() { const L = [];   // three hoops and two bikes
  for (const x of [-0.9, 0, 0.9]) { piece(L, new THREE.TorusGeometry(0.36, 0.03, 3, 6, Math.PI), STEEL, x, 0.5, 0, 0, Math.PI / 2, 0); for (const z of [-0.36, 0.36]) piece(L, Cy(0.03, 0.03, 0.5, 3, true), STEEL, x, 0.25, z); }
  for (const [c, x] of [['#c8392f', -0.45], ['#2e4a6b', 0.45]]) { for (const z of [-0.5, 0.5]) piece(L, new THREE.TorusGeometry(0.31, 0.022, 3, 8), INK, x + 0.1, 0.33, z, 0, Math.PI / 2, 0);
    piece(L, B(0.04, 0.04, 0.92), c, x + 0.1, 0.62, 0, 0.3); piece(L, B(0.04, 0.42, 0.04), c, x + 0.1, 0.55, -0.22); piece(L, B(0.09, 0.04, 0.24), INK, x + 0.1, 0.79, -0.24); piece(L, B(0.46, 0.035, 0.035), INK, x + 0.1, 0.86, 0.44); }
  return kit.merge(L); }
// a garden shrub: three of the game's leaf blobs (the light version). A hydrangea: two, and a few heads of bloom in the blues and pinks of the Jersey Shore
function shrub() { return kit.merge([kit.blob(true, 0.55, '#3f7a3a', 0, 0.42, 0, 1.15, 0.8, 0.9), kit.blob(true, 0.42, '#4c8a40', 0.38, 0.36, 0.1, 1, 0.8, 1), kit.blob(true, 0.36, '#467f3c', -0.36, 0.33, -0.06, 1, 0.8, 1)]); }
function hydrangea() { const L = [kit.blob(true, 0.52, '#3f7a3a', 0, 0.4, 0, 1.2, 0.78, 0.95), kit.blob(true, 0.38, '#4a8540', -0.3, 0.34, 0.08, 1, 0.8, 1)];
  [['#8fa6e6', 0.05, 0.78, 0.2], ['#b79adf', 0.36, 0.62, 0.1], ['#e7a6c6', -0.3, 0.64, 0.22], ['#9db4ee', -0.08, 0.7, -0.28], ['#dfe6f7', 0.3, 0.56, -0.2], ['#8fa6e6', -0.48, 0.48, -0.05]].forEach(([c, x, y, z]) => piece(L, new THREE.OctahedronGeometry(0.17, 0), c, x, y, z, 0.4, x * 3, 0.2)); return kit.merge(L); }
// ---------- shapes made by hand, from points (the swan boats) ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const solid = T => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T), 3)); g.computeVertexNormals(); return g; };
// tri: one triangle, turned to face the way d points (so nothing is drawn inside out) · loft: a skin over rows of points, each row the same length
const tri = (T, a, b, c, d) => { const n = crs(sub(b, a), sub(c, a)); if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0) T.push(...a, ...c, ...b); else T.push(...a, ...b, ...c); };
const loft = (rows, closed) => { const T = []; for (let i = 0; i + 1 < rows.length; i++) { const A = rows[i], C = rows[i + 1], n = A.length; for (let j = 0; j < (closed ? n : n - 1); j++) { const k = (j + 1) % n; T.push(...A[j], ...A[k], ...C[k], ...A[j], ...C[k], ...C[j]); } } return solid(T); };
// a swan boat: a pedal boat shaped like a swan, as hired out on Wesley Lake. Plain, no lettering. x = the way it heads, y = up, the waterline at y = 0.
// About 2.8 m long and 1.6 m wide, the head 2.2 m up, the tail turned up between the two wings.
//   HULL: ten stations from tail to breast [x, half-width, deck height, how far the keel is lifted, 1 = the open cockpit]
//   NECK: a tube along [x, y, radius]: up from the breast, back a little, forward into the head, down the beak
//   WING: one wing seen from its own side [x, y, how far out], with a raised feather tip at the back
const HULL = [[-1.5, 0.03, 0.96, 0.82, 0], [-1.2, 0.27, 0.76, 0.3, 0], [-0.88, 0.56, 0.63, 0.03, 0], [-0.82, 0.6, 0.62, 0, 1], [-0.3, 0.78, 0.56, 0, 1], [0.24, 0.76, 0.56, 0, 1], [0.3, 0.75, 0.57, 0, 0], [0.78, 0.56, 0.63, 0, 0], [1.1, 0.28, 0.62, 0.08, 0], [1.25, 0.03, 0.5, 0.24, 0]];
const NECK = [[0.96, 0.46, 0.22], [1.17, 0.92, 0.175], [1.18, 1.36, 0.14], [1.06, 1.72, 0.118], [1.03, 1.95, 0.112], [1.11, 2.12, 0.14], [1.3, 2.15, 0.13], [1.46, 2.08, 0.075], [1.7, 1.98, 0.012]];
const WING = [[0.36, 0.55, 0.6], [0.14, 0.9, 0.64], [-0.4, 1, 0.62], [-0.95, 0.92, 0.5], [-1.3, 0.78, 0.3], [-1.05, 0.66, 0.42], [-0.84, 0.58, 0.5]];
const SWANS = {}, BEAK = '#e98a22', KNOB = '#2b2b30', PIT = '#3f4b57', SEAT = '#4f86ad';
function swanGeo(c) { if (SWANS[c]) return SWANS[c]; const body = new THREE.Color(c), dim = body.clone().multiplyScalar(0.84), low = body.clone().multiplyScalar(0.9), L = [];
  const rows = HULL.map(([x, w, h, y0, pit]) => { const wi = pit ? 0.8 * w - 0.09 : 0.42 * w, f = pit ? 0.2 : h + 0.03, wf = pit ? 0.8 * w - 0.16 : 0.2 * w, m = y0 + (h - y0) * 0.5; return [[x, y0, -0.88 * w], [x, m, -w], [x, h, -0.8 * w], [x, h, -wi], [x, f, -wf], [x, f, wf], [x, h, wi], [x, h, 0.8 * w], [x, m, w], [x, y0, 0.88 * w]]; });
  piece(L, loft(rows.map(r => [r[7], r[8], r[9], r[0], r[1], r[2]])), (x, y) => y < 0.14 ? low : body, 0, 0, 0);                                                    // the outside: both sides and the keel
  piece(L, loft(rows.map(r => r.slice(2, 8))), (x, y) => x > -0.9 && x < 0.32 && y < 0.5 ? (y < 0.24 ? PIT : dim) : body, 0, 0, 0);                                    // the deck, and the cockpit let into it
  piece(L, loft(NECK.map(([x, y, r], i) => { const a = NECK[Math.max(0, i - 1)], b = NECK[Math.min(NECK.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / d, ty = (b[1] - a[1]) / d, ring = []; for (let j = 0; j < 6; j++) { const an = (j + 0.5) * Math.PI / 3, co = Math.cos(an) * r, si = Math.sin(an) * r; ring.push([x - ty * co, y + tx * co, si]); } return ring; }), true),
    (x, y) => y > 1.9 && x > 1.52 ? BEAK : y > 1.9 && x > 1.37 ? KNOB : body, 0, 0, 0);                                                                                 // neck, head, the black knob and the orange beak
  const W = []; for (const s of [-1, 1]) { const P = WING.map(([x, y, z]) => [x, y, z * s]), mo = [-0.42, 0.76, 0.8 * s], mi = [-0.42, 0.74, 0.54 * s]; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; tri(W, mo, a, b, [0, 0.3, s]); tri(W, mi, a, b, [0, 0.2, -s]); }); }
  for (const [r, dx] of [[rows[0], -1], [rows[rows.length - 1], 1]]) { const m = [r[0][0], (r[0][1] + r[2][1]) / 2, 0]; r.forEach((a, j) => tri(W, m, a, r[(j + 1) % r.length], [dx, 0, 0])); }   // (and the two ends of the hull, closed)
  piece(L, solid(W), body, 0, 0, 0); piece(L, B(0.44, 0.1, 1), SEAT, -0.5, 0.33, 0); piece(L, B(0.08, 0.36, 1), SEAT, -0.76, 0.55, 0, 0, 0, 0.12);                   // the wings, and the bench for two
  return SWANS[c] = kit.merge(L); }
// a fire hydrant: the plain red post hydrant of an American street, its caps white. y = up from the sidewalk; the big outlet faces +z (the street)
export function hydrantGeo() { const L = [], RED = '#b8261f', CAP = '#ecebe6';
  piece(L, Cy(0.16, 0.16, 0.06, 8), RED, 0, 0.03, 0); piece(L, Cy(0.11, 0.12, 0.5, 8, true), RED, 0, 0.31, 0); piece(L, Cy(0.14, 0.14, 0.05, 8), RED, 0, 0.58, 0); piece(L, Cy(0.05, 0.125, 0.12, 8), RED, 0, 0.665, 0); piece(L, Cy(0.032, 0.032, 0.05, 5), CAP, 0, 0.75, 0);   // flange, barrel, rim, bonnet, the nut on top
  for (const s of [-1, 1]) { piece(L, Cy(0.042, 0.042, 0.1, 6, true), RED, s * 0.15, 0.43, 0, 0, 0, Math.PI / 2); piece(L, Cy(0.052, 0.052, 0.04, 6), CAP, s * 0.21, 0.43, 0, 0, 0, Math.PI / 2); }   // the two hose outlets and their caps
  piece(L, Cy(0.062, 0.062, 0.09, 6, true), RED, 0, 0.38, 0.15, Math.PI / 2, 0, 0); piece(L, Cy(0.072, 0.072, 0.04, 6), CAP, 0, 0.38, 0.21, Math.PI / 2, 0, 0);   // the big pumper outlet toward the street, and its cap
  return kit.merge(L); }
// a parasol, built in place (they are all one mesh): a thin pole and a canopy of eight gores in two colours
function parasol(list, x, y, z, [a, b], turn) { piece(list, Cy(0.022, 0.022, 2.3, 5, true), POLE, x, y + 1.15, z);
  piece(list, new THREE.ConeGeometry(1.15, 0.42, 8, 1, true), (px, py, pz) => (Math.floor((Math.atan2(pz, px) + Math.PI) / (Math.PI / 4) + 0.001) % 2 ? b : a), x, y + 2.42, z, 0, turn, 0); }

export function buildProps({ town, places = [], kerb = [], yards = [], touch = false }) {
  const group = new THREE.Group(); group.name = 'props';
  const items = { set: [], bench: [], bin: [], planter: [], rack: [], shrub: [], hydrangea: [], lamp: [] }, shades = [], X = new THREE.Vector3();
  // set one down: at (u, v) in the town frame, facing (nu, nv). half = [along, across] in metres: what the visitor walks round (nothing if left out)
  const put = (kind, u, v, nu, nv, half, s = 1, turn = 0) => { const y = town.groundY(u, v), ry = Math.atan2(nu, -nv) + turn; items[kind].push({ x: u, z: -v, on: false, m: new THREE.Matrix4().compose(V3(u, y, -v), Qn.setFromEuler(Eu.set(0, ry, 0)), V3(s, s, s)) });
    if (half) { const tu = -nv, tv = nu, [a, b] = half; town.addObstacle([u + tu * a, v + tv * a, u + nu * b + tu * 0.07, v + nv * b + tv * 0.07, u - tu * a, v - tv * a, u - nu * b - tu * 0.07, v - nv * b - tv * 0.07], 'f', 1).prop = kind; } return y; };   // (a diamond, a little lopsided, not a box: a visitor who walks straight into it slides round it and is never held)
  // room: is there r metres clear all round? Every piece asks for its own half-length and a walker's width more, so no corner is left to get caught in
  const room = (u, v, r) => !town.onRoad(u, v, 0.55) && !town.inLake(u, v) && town.clearance(u, v, 4) >= r, inTown = (u, v) => u > -755 && u < 440 && v > -765 && v < 1118;   // (inTown: where a visitor can walk, with a little to spare)

  // ---------- café tables: outside every place that serves food or drink and has the room ----------
  let nPlace = 0;
  for (const p of places) { const f = p.face; if (p.off || !f || f.nu == null || !['food', 'cafe', 'bar'].includes(p.c)) continue; const tu = -f.nv, tv = f.nu;
    let dk = 0; for (let d = 1.5; d <= 9; d += 0.25) if (town.onRoad(f.u + f.nu * d, f.v + f.nv * d, 0)) { dk = d; break; }   // how far out the kerb is, if a street runs past
    if (dk && dk < 3.5) continue;                                                                                            // a narrow sidewalk: leave it clear
    const out = dk ? dk - 1.0 : 3.2, offs = p.c === 'food' && (f.w || 0) >= 11 ? [-5, -2, 2, 5] : [-2, 2], sc = STRIPES[nPlace % STRIPES.length]; let got = 0, lo = 0, hi = 0;   // (never one in the middle: the way to the door stays open)
    for (const o of offs) { const u = f.u + f.nu * out + tu * o, v = f.v + f.nv * out + tv * o; if (!room(u, v, 1.95)) continue; const y = put('set', u, v, f.nu, f.nv, [1.0, 0.5]); parasol(shades, u, y, -v, sc, kit.hash(u, 5, v) * 0.8); if (!got++) lo = hi = o; lo = Math.min(lo, o); hi = Math.max(hi, o); }
    if (!got) continue; nPlace++;
    for (const o of [lo - 2.85, hi + 2.85]) { const u = f.u + f.nu * out + tu * o, v = f.v + f.nv * out + tv * o; if (room(u, v, 1.8)) put('planter', u, v, f.nu, f.nv, [0.48, 0.48]); } }   // a planter at each end of the row (far enough off that a visitor can walk between it and the chairs)

  // ---------- the free kerb places downtown: bench, planter, bench and bin, bike rack, planter … ----------
  kerb.forEach(([u, v, nu, nv, side], i) => { const k = i % 5, tu = -nv, tv = nu; if (side < 3.4 || !inTown(u, v) || !room(u, v, k === 3 ? 2.2 : 1.85)) return;   // (a narrow sidewalk is left clear)
    if (k === 1 || k === 4) put('planter', u, v, nu, nv, [0.48, 0.48]); else if (k === 3) put('rack', u, v, nu, nv, [1.25, 0.85]); else { put('bench', u, v, nu, nv, [0.9, 0.36]); if (k === 2 && room(u + tu * 1.35, v + tv * 1.35, 0.35)) put('bin', u + tu * 1.35, v + tv * 1.35, nu, nv); } });

  // ---------- benches by the water: Sunset Lake and Wesley Lake, every 45 m, facing the lake ----------
  let nBench = 0;
  const seat = (u, v, nu, nv) => { if (!inTown(u, v) || !room(u, v, 1.85) || town.onWay(u, v, 0.3)) return false; put('bench', u, v, nu, nv, [0.9, 0.36]); if (nBench++ % 3 === 1) { const bu = u - nv * 1.35, bv = v + nu * 1.35; if (room(bu, bv, 0.4)) put('bin', bu, bv, nu, nv); } return true; };
  for (const li of [2, 3, 4, 5]) { const p = LAKES[li]; if (!p) continue; let run = 18;
    for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], L = Math.hypot(dx, dy); if (L < 0.5) continue;
      for (; run < L; run += 45) { const qu = p[i] + dx * run / L, qv = p[i + 1] + dy * run / L; let nu = -dy / L, nv = dx / L; if (town.inLake(qu + nu * 3.4, qv + nv * 3.4)) { nu = -nu; nv = -nv; } if (town.inLake(qu + nu * 3.4, qv + nv * 3.4)) continue; seat(qu + nu * 3.4, qv + nv * 3.4, -nu, -nv); }
      run -= L; } }
  // ---------- benches round the parks, every 40 m just inside the edge (behind the sidewalk, where the outline takes that in), facing in ----------
  const inPoly = (u, v, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > v) !== (p[j + 1] > v) && u < (p[j] - p[i]) * (v - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
  for (const pi of [6, 15, 8, 7, 2, 10, 4, 5]) { const p = PARKS[pi]; if (!p) continue; let run = 12;
    for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], L = Math.hypot(dx, dy); if (L < 0.5) continue;
      for (; run < L; run += 40) { const qu = p[i] + dx * run / L, qv = p[i + 1] + dy * run / L; let nu = -dy / L, nv = dx / L; if (!inPoly(qu + nu * 2.6, qv + nv * 2.6, p)) { nu = -nu; nv = -nv; } if (!inPoly(qu + nu * 2.6, qv + nv * 2.6, p)) continue; for (const d of [2.6, 4.2, 5.8, 7.4]) if (seat(qu + nu * d, qv + nv * d, nu, nv)) break; }
      run -= L; } }

  // ---------- along the paths through the parks: a lamp every 30 m, two on one side and then two on the other, and a bench across the path from every second lamp, looking onto the path ----------
  // (the paths: the ones town.js lays through five parks, and the map's own footpaths wherever they run through a park. Not the bridges, not the sidewalks.)
  { const inPark = (u, v) => PARKS.some(p => inPoly(u, v, p)), runs = (town.parkPaths || []).map(q => [q[0], q.slice(1)]); for (const r of ROADS) if (r[1] === 'ff' && r[2].length >= 4) runs.push([1.6, r[2]]);
    let k = 0;
    for (const [half, p] of runs) { let d0 = 9;
      for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 1) continue; const tx = dx / L, ty = dy / L;
        for (; d0 < L; d0 += 15, k++) { const cu = p[i] + tx * d0, cv = p[i + 1] + ty * d0; if (!inTown(cu, cv) || !inPark(cu, cv)) continue; const sd = k % 8 < 4 ? 1 : -1, nu = -ty * sd, nv = tx * sd;
          if (k % 2 === 0) { const u = cu + nu * (half + 0.8), v = cv + nv * (half + 0.8); if (room(u, v, 0.7) && !town.onWay(u, v, 0.25)) put('lamp', u, v, -nu, -nv, [0.2, 0.2]); }
          else if (k % 4 === 1) seat(cu - nu * (half + 1.0), cv - nv * (half + 1.0), nu, nv); }
        d0 -= L; } }
    for (const [a, b, r] of town.parkRounds || []) { let n = 0;   // and up to four benches round each paved circle, between the paths, looking in
      for (let j = 0; j < 12 && n < 4; j++) { const an = j * Math.PI / 6 + 0.26, nu = Math.cos(an), nv = Math.sin(an), u = a + nu * (r + 1.1), v = b + nv * (r + 1.1); if (town.onWay(u, v, 1.0)) continue; if (seat(u, v, -nu, -nv)) { n++; j++; } } } }

  // ---------- Wesley Lake: the swan boats and their dock ----------
  // Pedal boats shaped like swans are hired out on the Asbury Park shore of the lake, on Lake Avenue between Grand Avenue and Heck Street (swan boats have been on this lake since 1889).
  // Here: a walk down from the sidewalk, a small paved quay with two shaded tables, a low dock out into the lake, six boats tied up, and five out on the water going slowly round.
  const harbour = [], fleet = [], quay = [], zones = []; let swans = 0, dock = null; { const L = LAKES[2], PIN = [60.7, -423.3]; let best = null;   // PIN: where the real dock is (the business's own pin on the map, 40.21646 N 74.00664 W, turned into the town's u, v): the middle of the block
    if (L) for (let i = 0; i < L.length; i += 2) { const j = (i + 2) % L.length, dx = L[j] - L[i], dy = L[j + 1] - L[i + 1], len = Math.hypot(dx, dy); if (len < 30) continue;   // the straight piece of shore nearest the pin, and the place on it nearest the pin (9 m or more from either end: the quay needs the room)
      const k = Math.max(9, Math.min(len - 9, ((PIN[0] - L[i]) * dx + (PIN[1] - L[i + 1]) * dy) / len)), dd = Math.hypot(L[i] + dx * k / len - PIN[0], L[i + 1] + dy * k / len - PIN[1]); if (!best || dd < best.dd) best = { dd, i, j, k, len }; }
    if (best && best.dd < 30) { const dx = L[best.j] - L[best.i], dy = L[best.j + 1] - L[best.i + 1], len = best.len, t = [dx / len, dy / len], s0 = [L[best.i] + t[0] * best.k, L[best.i + 1] + t[1] * best.k]; let n = [t[1], -t[0]]; if (!town.inLake(s0[0] + n[0] * 5, s0[1] + n[1] * 5)) n = [-n[0], -n[1]];
      { const od = (u, v) => [(u - s0[0]) * n[0] + (v - s0[1]) * n[1], (u - s0[0]) * t[0] + (v - s0[1]) * t[1]], trees = (town.trees || []).map(q => od(q.u, q.v)).filter(q => q[0] > -14 && q[0] < 1), seats = items.bench.map(q => od(q.x, -q.z)).filter(q => q[0] > -7 && q[0] < 1);
        const D = [0, 3, -3, 5, -5, 7, -7, 9, -9, 11, 13].find(D => best.k + D >= 9 && best.k + D <= len - 9 && trees.every(q => Math.abs(q[1] - D) >= 3.4) && seats.every(q => Math.abs(q[1] - D) >= 8.8)) || 0; s0[0] += t[0] * D; s0[1] += t[1] * D; }   // slide along the shore until the walk misses the street trees and the quay misses the benches
      // (o, d): o metres out from the shore into the lake, d metres along the shore. at() turns that into the town's u, v
      const at = (o, d) => [s0[0] + n[0] * o + t[0] * d, s0[1] + n[1] * o + t[1] * d], ry = Math.atan2(n[0], -n[1]), wet = (o, d, r = 4) => { const q = at(o, d); return town.inLake(q[0], q[1]) && town.inLake(q[0] + r, q[1]) && town.inLake(q[0] - r, q[1]) && town.inLake(q[0], q[1] + r) && town.inLake(q[0], q[1] - r); };
      if (wet(6, 0) && wet(12, 0)) { const P = (o, d, y) => { const q = at(o, d); return [q[0], y, -q[1]]; }, box = (w, h, dp, c, o, d, y) => { const q = at(o, d); piece(harbour, B(w, h, dp), c, q[0], y, -q[1], 0, ry, 0); };
        const pave = (o0, d0, o1, d1) => { const a = P(o0, d0, 0), b = P(o1, d0, 0), c = P(o1, d1, 0), e = P(o0, d1, 0); quay.push(...a, ...b, ...c, ...a, ...c, ...e); };
        let back = -6; while (back > -26 && !town.onWay(...at(back, 0), 0)) back -= 0.5;                                    // how far back the Lake Avenue sidewalk is
        pave(back - 0.3, -1.2, -4.4, 1.2); pave(-4.6, -7, -0.25, 7); for (const s of [-1, 1]) box(5.7, 0.2, 0.36, STONE, -0.2, s * 4.15, 0.1);   // the walk down, the quay, and a stone edge along the water (open at the dock)
        const R = [], a = P(-0.3, -0.95, 0.04), b = P(-0.3, 0.95, 0.04), c = P(1.3, 0.95, 0.3), e = P(1.3, -0.95, 0.3), mid = P(0.5, 0, 0.15); tri(R, a, b, c, [0, 1, 0]); tri(R, a, c, e, [0, 1, 0]);
        for (const [p, q] of [[a, e], [b, c]]) { const p0 = [p[0], 0, p[2]], q0 = [q[0], 0, q[2]], out = sub(p, mid); tri(R, p, q, q0, out); tri(R, p, q0, p0, out); } piece(harbour, solid(R), '#9d7248', 0, 0, 0);   // the gangway up onto the dock
        const TONE = [WOOD, '#9d7248', '#b0875a'], DARK = '#5a4632';
        for (let k = 0; k < 14; k++) box(2.2, 0.07, 0.445, TONE[(k * 7) % 3], 1.5285 + k * 0.457, 0, 0.265);                // the stem of the dock, boards across
        for (let k = 0; k < 20; k++) box(0.425, 0.07, 1.9, TONE[(k * 5 + 1) % 3], 8.65, -4.18 + k * 0.44, 0.265);            // the head of the dock, boards the other way
        box(1.8, 0.2, 6.4, DARK, 4.5, 0, 0.13); box(8.6, 0.2, 1.7, DARK, 8.65, 0, 0.13);                                       // the frames under them
        for (const [o, d] of [[1.6, -1.02], [1.6, 1.02], [4.6, -1.02], [4.6, 1.02], [7.85, -4.28], [7.85, 4.28], [9.45, -4.28], [9.45, 4.28], [9.45, 0]]) { const q = at(o, d); piece(harbour, Cy(0.1, 0.1, 1.5, 5, true), DARK, q[0], 0.45, -q[1]); piece(harbour, B(0.24, 0.05, 0.24), '#d8d2c4', q[0], 1.225, -q[1], 0, ry, 0); }   // the piles, with pale caps
        town.addDeck(...at(0.75, 0), n[0], n[1], 0.45, 1, 0.17); town.addDeck(...at(4.5, 0), n[0], n[1], 3.3, 1.15, 0.3); town.addDeck(...at(8.65, 0), n[0], n[1], 1, 4.45, 0.3);   // the visitor stands on the boards, not in them
        town.ways.push({ pts: [...at(-1, 0), ...at(8.4, 0)], half: 0.25 }, { pts: [...at(8.65, -3.55), ...at(8.65, 3.55)], half: 0.1 });                                       // and may walk out over the water here, as far as the boards go
        dock = { u: s0[0], v: s0[1], nu: n[0], nv: n[1], tu: t[0], tv: t[1], back };   // where the dock leaves the shore, the way out into the lake, the way along the shore, how far back the sidewalk is
        zones.push({ name: 'Wesley Lake', sub: 'The swan boat dock', t: (u, v) => { const du = u - s0[0], dv = v - s0[1], o = du * n[0] + dv * n[1]; return o > -4.8 && o < 10 && Math.abs(du * t[0] + dv * t[1]) < 7.2; } });
        [-4.4, 4.4].forEach((d, i) => { const q = at(-2.5, d); if (!room(q[0], q[1], 1.95)) return; const y = put('set', q[0], q[1], n[0], n[1], [1.0, 0.5]); parasol(shades, q[0], y, -q[1], STRIPES[i + 1], 0.3 + i); });   // two shaded tables on the quay
        const COL = ['#f4f2ee', '#f2d24a', '#f4f2ee', '#eea3bd', '#f4f2ee', '#f4f2ee', '#f2d24a', '#f4f2ee', '#eea3bd', '#f4f2ee', '#f2d24a'];   // white, yellow and pink, as on the lake
        const moor = (o, d, hu, hv, c) => { const q = at(o, d), g = swanGeo(c).clone(); g.applyMatrix4(M.compose(V3(q[0], 0, -q[1]), Qn.setFromEuler(Eu.set(0, Math.atan2(hv, hu), 0)), V3(1, 1, 1))); harbour.push(g); swans++; };
        [-3.3, -1.1, 1.1, 3.3].forEach((d, i) => moor(11.25, d, n[0], n[1], COL[i])); moor(4.35, -2.02, n[0], n[1], COL[4]); moor(4.35, 2.02, -n[0], -n[1], COL[5]);   // four at the head of the dock, bows out, and one each side of the stem
        // out on the water: each goes slowly round its own long oval [o, d, half-length along the shore, half-width, seconds a round, where it starts, which way round]
        [[25, -36, 14, 6, 95, 0.4, 1], [34, 6, 15, 7, 120, 2.1, -1], [21, 30, 9, 5, 80, 4, 1], [27, -82, 13, 5.5, 105, 5.2, -1], [41, -48, 14, 6, 110, 1.2, 1]].forEach(([o, d, ra, rb, secs, ph, dir], i) => {
          for (let k = 0; k < 16; k++) { const an = k * Math.PI / 8, oo = o + rb * Math.sin(an), dd = d + ra * Math.cos(an); if (!wet(oo, dd, 5) || town.onWay(...at(oo, dd), 3)) return; }   // the whole round must be open water, clear of both shores and of any bridge
          const q = at(o, d); fleet.push({ col: COL[6 + i], cu: q[0], cv: q[1], au: t[0] * ra, av: t[1] * ra, bu: n[0] * rb, bv: n[1] * rb, w: dir * 2 * Math.PI / secs, ph }); swans++; }); } } }

  // ---------- the shrubs in the yards: houses.js says where (in front of a porch, along a front wall). Nothing to walk round: they stand against the house ----------
  for (const y of yards) put(y.kind === 'hydrangea' ? 'hydrangea' : 'shrub', y.u, y.v, y.nu, y.nv, null, y.s || 1, kit.hash(y.u, 6, y.v) * 6.28);

  // ---------- make it drawable ----------
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), GEO = { set: cafeSet, bench, bin, planter, rack, shrub, hydrangea, lamp }, sets = [];
  for (const k in items) { const T = items[k]; if (!T.length) continue; const im = new THREE.InstancedMesh(GEO[k](), mat, T.length); im.name = 'props-' + k; im.count = 0; im.frustumCulled = false; im.matrixAutoUpdate = false; if (k === 'lamp') { im.userData.head = [0, 3.72, 0, 4, 1.6]; im.userData.all = T; } group.add(im); sets.push({ T, im }); }   /* (a park lamp's light, for the evening glow: every lamp, not only the ones drawn just now) */
  if (shades.length) { const m = new THREE.Mesh(kit.merge(shades), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.name = 'props-parasols'; m.matrixAutoUpdate = false; group.add(m); }
  if (harbour.length) { const m = new THREE.Mesh(kit.merge(harbour), mat); m.name = 'props-swan-boats'; m.matrixAutoUpdate = false; group.add(m); }   // the dock and the boats tied to it: one mesh that stands still
  if (quay.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(quay), 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xd6c8a4, depthWrite: false, side: THREE.DoubleSide })); g.computeBoundingSphere(); m.name = 'props-quay'; m.renderOrder = -23; m.matrixAutoUpdate = false; group.add(m); }   // flat ground, drawn with the footpaths
  // the boats out on the water: one small mesh each, moved every frame (they cast no shadow: the shadows are only redrawn when the view moves)
  const ONE = V3(1, 1, 1), SP = V3(), STILL = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;   // (someone who has asked their device for less motion gets boats that lie still)
  for (const b of fleet) { b.mesh = new THREE.Mesh(swanGeo(b.col), mat); b.mesh.name = 'props-swan-afloat'; b.mesh.matrixAutoUpdate = false; b.mesh.userData.moving = true; group.add(b.mesh); }
  const sail = now => { for (const b of fleet) { const th = b.ph + now * b.w, cs = Math.cos(th), sn = Math.sin(th), hu = (b.bu * cs - b.au * sn) * b.w, hv = (b.bv * cs - b.av * sn) * b.w;
    b.mesh.matrix.compose(SP.set(b.cu + b.au * cs + b.bu * sn, -0.02 + 0.014 * Math.sin(now * 1.3 + b.ph), -(b.cv + b.av * cs + b.bv * sn)), Qn.setFromEuler(Eu.set(0.018 * Math.sin(now * 0.9 + b.ph), Math.atan2(hv, hu), 0)), ONE); b.mesh.matrixWorldNeedsUpdate = true; } };
  sail(0);
  const R0 = touch ? 80 : 160, at = { x: 1e9, y: 1e9, z: 1e9 }; let R = R0, again = true;
  function tick(cam) { if (fleet.length && !STILL) sail(performance.now() / 1000); const c = cam.getWorldPosition(X); if (!again && (c.x - at.x) ** 2 + (c.y - at.y) ** 2 + (c.z - at.z) ** 2 < 25) return; at.x = c.x; at.y = c.y; at.z = c.z;
    const up = Math.max(0, c.y - 7), R2 = R * R - up * up;
    for (const s of sets) { let moved = again, n = 0; for (const t of s.T) { const on = (t.x - c.x) ** 2 + (t.z - c.z) ** 2 < R2; if (on !== t.on) { t.on = on; moved = true; } } if (!moved) continue;
      for (const t of s.T) if (t.on) s.im.setMatrixAt(n++, t.m); s.im.count = n; if (n) { const a = s.im.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, n * 16); a.needsUpdate = true; } }
    again = false; }
  const tris = () => { let t = 0; for (const s of sets) t += s.im.count * s.im.geometry.attributes.position.count / 3; return Math.round(t); };
  // a swan boat to ride (main.js steers it), and where the boats out on the water are now, so it can keep clear of them
  const swan = dock && { boat: () => { const m = new THREE.Mesh(swanGeo('#f2d24a'), mat); m.name = 'swan-ride'; m.matrixAutoUpdate = false; m.userData.moving = true; return m; }, others: () => fleet.map(b => [b.mesh.matrix.elements[12], -b.mesh.matrix.elements[14]]) };
  return { group, tick, zones, dock, swan, count: Object.fromEntries(Object.entries(items).map(([k, T]) => [k, T.length]).concat([['parasol', shades.length / 2], ['swan', swans]])),
    rich(on) { R = on ? R0 : 45; again = true; },
    more(name, geo, T) { if (!T.length) return; const im = new THREE.InstancedMesh(geo, mat, T.length); im.name = 'props-' + name; im.count = 0; im.frustumCulled = false; im.matrixAutoUpdate = false; group.add(im); sets.push({ T, im }); again = true; },   // furniture placed later (main.js: the hydrants), each { x, z, m }   // lighter work for a phone that cannot keep up: the small pieces only close by
    stats() { return { shown: Object.fromEntries(sets.map(s => [s.im.name.slice(6), s.im.count])), triangles: tris() }; } };
}
