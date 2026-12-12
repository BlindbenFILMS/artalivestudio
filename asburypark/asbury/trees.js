// ASBURY PARK · the trees.
// The leaf shapes, the bark and the wind are the FOXGATE game's flora kit (worlds/meru2-flora.js in the 8 GATES project): canopies of lumpy leaf
// blobs with the shading baked into their colours (dark underneath, sunlit on top), tapered trunks with bark, one wind shader that sways a tree
// more the higher up it is. Here they are cut and sized to the trees Asbury Park really has:
//   shade    the tall old maples and oaks of the avenues, of Sunset Park and of Kennedy Park: a clear trunk, a high broad crown
//   plane    London planes: taller still, pale flaking bark, a lighter and looser crown
//   street   the round-headed kerb trees of Cookman Avenue and of Library Square: a long clear trunk, so the shopfronts show underneath
//   cherry   the small flowering cherries round Sunset Lake (in leaf: the map is in summer)
//   locust   honey locusts, the commonest street tree of the Jersey Shore towns: a thin trunk, an open, airy crown of small yellow-green leaves (11 Dec 2026)
//   pine     the game's evergreen, kept in the kit for a yard or a park that really has one. None is planted yet.
// The phone budget: every tree exists three times. NEAR = the full tree (about 2,000 triangles) · MID = the same tree in about 250 ·
// FAR = one leaf blob on a stick, 26. Which of the three a tree shows is settled again only when the camera has moved 4 m.
//   const forest = plantTrees(asburyTrees(town.trees, downtown.trees), { touch });   scene.add(forest.group);   every frame: forest.tick(camera);
//   plantTrees(list): list = [{ u, v, s, kind, rot, w, h }]   u, v = the town frame (world x = u, z = -v) · s = size · w = how wide, h = how tall for that size
import * as THREE from '../vendor/three/three.module.js';
import { LAKES } from './town-data.js';

const uT = { value: 0 }, STILL = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;   // (someone who has asked their device for less motion gets trees that stand still)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (x, y, z) => { const s = Math.sin(Math.round(x * 1000) * 12.9898 + Math.round(y * 1000) * 78.233 + Math.round(z * 1000) * 37.719) * 43758.5453; return s - Math.floor(s); };
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), TC = new THREE.Color(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- the wind (from the FOXGATE kit): the trunk stands, the crown sways more with height, the leaves flutter ----------
// near = see-through distance: leaves closer to the camera than this dissolve, so the camera never sits blind inside a crown
function windMat(base, amp, freq, flutter, near = 0) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = sh => { sh.uniforms.uT = uT;
    if (near) sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float cd = length(vViewPosition), dd = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if ((cd - ${(near * 0.35).toFixed(2)}) / ${(near * 0.65).toFixed(2)} < dd) discard; }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 nV = normalize(vNormal); float rim = pow(1.0 - abs(dot(nV, normalize(vViewPosition))), 3.0); float leaf = step(diffuseColor.r * 1.08, diffuseColor.g); totalEmissiveRadiance += diffuseColor.rgb * vec3(0.9, 1.0, 0.55) * rim * leaf * 0.4; }`);
    sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float h = max(position.y - ${base.toFixed(3)}, 0.0); vec2 ip = vec2(0.0);
      #ifdef USE_INSTANCING
      ip = instanceMatrix[3].xz;
      #endif
      float ph = uT * ${freq.toFixed(3)} + ip.x * 0.21 + ip.y * 0.17;
      float w = (sin(ph) + 0.45 * sin(ph * 2.3 + 1.7)) * ${amp.toFixed(5)} * h * h;
      float f = ${flutter.toFixed(4)} * h * sin(uT * 6.0 + position.x * 4.0 + position.z * 3.0 + ip.x);
      transformed.x += w + f; transformed.z += w * 0.5 + f * 0.7; }`); };
  m.customProgramCacheKey = () => 'asburyWind' + base + amp + freq + flutter + near;
  return m;
}

// ---------- the parts (from the FOXGATE kit) ----------
let LO = false;   // LO = the MID tree: leaf blobs of 20 triangles instead of 80, fewer sides to the trunk, no small clumps, no roots
function place(g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { if (g.index) { const n = g.toNonIndexed(); g.dispose(); g = n; }
  E.set(rx, ry, rz, 'YXZ'); M4.compose(V(x, y, z), Q.setFromEuler(E), V(sx, sy, sz)); g.applyMatrix4(M4); return g; }
function paint(g, fn) { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), TC); a[i * 3] = TC.r; a[i * 3 + 1] = TC.g; a[i * 3 + 2] = TC.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
function lumpy(g, amt, xzOnly) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 + (hash(x, y, z) - 0.5) * 2 * amt; p.setXYZ(i, x * r, xzOnly ? y : y * r, z * r); } return g; }
function merge(list) { let n = 0; for (const g of list) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of list) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += c; g.dispose(); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.BufferAttribute(col, 3)); G.computeBoundingSphere(); return G; }
// a leaf blob: a lumpy ball, shaded dark underneath → lighter and warmer on top, with leaf noise
const GRADE = [0.02, -0.07, -0.005];   // the game's greens, turned a little cooler and calmer: they sit better with this map's lawns and soft house colours
function blob(r, col, x, y, z, sx = 1, sy = 1, sz = 1, lump = 0.2) {
  const base = new THREE.Color(col).offsetHSL(GRADE[0], GRADE[1], GRADE[2]), top = base.clone().offsetHSL(-0.022, 0.05, 0.13), g = lumpy(new THREE.IcosahedronGeometry(r, LO ? 0 : 1), lump);
  paint(g, (px, py, pz, c) => { const t = clamp((py / r + 1) / 2), k = 0.68 + 0.5 * t * t + (hash(px + 3, py, pz) - 0.5) * 0.24; c.copy(base).lerp(top, t).multiplyScalar(k); });
  return place(g, x, y, z, 0, 0, 0, sx, sy, sz); }
// a trunk or a branch: a tapered cylinder from its foot, bark noise, darker at the foot. flaky = the pale patchwork bark of a plane tree
function wood(r0, r1, h, col, x, y, z, rx = 0, rz = 0, flaky = false) {
  const g = new THREE.CylinderGeometry(r1, r0, h, LO ? 5 : 7, flaky ? (LO ? 3 : 7) : LO ? 1 : 2); g.translate(0, h / 2, 0); const base = new THREE.Color(col);
  paint(g, (px, py, pz, c) => { const n = hash(px, py, pz); if (flaky) { const patch = hash(Math.floor(py * 2.3), 5, Math.floor(Math.atan2(pz, px) * 1.5)) > 0.52; c.set(patch ? 0x86836c : 0xc6c3b3).multiplyScalar(0.86 + n * 0.16); } else c.copy(base).multiplyScalar(0.72 + 0.28 * clamp(py / h) + (n - 0.5) * 0.16); });
  return place(g, x, y, z, rx, 0, rz); }
// a pine tier: a lumpy cone with a ragged, drooping skirt, the tips lighter
function tier(r, h, col, y, ry = 0) { const base = new THREE.Color(col), g = lumpy(new THREE.ConeGeometry(r, h, LO ? 7 : 13, LO ? 1 : 3), 0.24, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, z) / r; if (rr > 0.6) p.setY(i, yy - (rr - 0.6) * h * (0.25 + hash(x, 0, z) * 0.35)); }
  paint(g, (px, py, pz, c) => { const t = clamp(Math.hypot(px, pz) / r), u = clamp(py / h + 0.5); c.copy(base).offsetHSL(-0.02 * t, 0.05 * t, 0.1 * t + 0.06 * u).multiplyScalar(0.7 + 0.4 * Math.max(t, u * 0.8) + (hash(px, py, pz) - 0.5) * 0.18); });
  return place(g, 0, y + h / 2, 0, 0, ry); }
const BARK = '#5e4330', PALE = '#b3b09f';
const ring = (n, R, y, r, cols, dy = 0, out = []) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.4; out.push(blob(r * (0.9 + hash(i, R, y) * 0.25), cols[i % cols.length], Math.sin(a) * R, y + (i % 2) * dy, Math.cos(a) * R, 1, 0.82, 1)); } return out; };
const roots = (r, n = 5, col = BARK) => { const L = []; if (LO) return L; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3; L.push(place(wood(r * 0.15, r * 0.56, 0.5, col, 0, 0, 0), Math.sin(a) * r * 0.5, -0.04, Math.cos(a) * r * 0.5, Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2)); } return L; };
const clumps = (n, R, y0, y1, cols, r = 0.55) => { const L = []; if (LO) return L; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + hash(i, R, 3) * 0.6, rr = R * (0.92 + hash(i, R, 4) * 0.2); L.push(blob(r * (0.8 + hash(i, R, 5) * 0.5), cols[i % cols.length], Math.sin(a) * rr, y0 + hash(i, R, 6) * (y1 - y0), Math.cos(a) * rr, 1, 0.85, 1, 0.3)); } return L; };

// the same parts, lent to props.js for the shrubs in its planters (light = the 20-triangle blob)
export const kit = { hash, merge, blob: (light, ...a) => { const was = LO; LO = light; try { return blob(...a); } finally { LO = was; } } };

// ---------- the five kinds ----------
export const TREE_KINDS = ['shade', 'plane', 'street', 'cherry', 'locust', 'pine'];
function parts(kind) {
  if (kind === 'shade') return [wood(0.18, 0.3, 3.4, BARK, 0, 0, 0), wood(0.07, 0.15, 2.5, BARK, 0, 2.8, 0, 0, -0.62), wood(0.07, 0.14, 2.4, BARK, 0, 3.0, 0, 0.35, 0.58), wood(0.06, 0.13, 2.2, BARK, 0, 3.1, 0, -0.62, 0.1),
    blob(1.6, '#3a6629', 0, 4.4, 0, 1.3, 0.6, 1.3), blob(2.0, '#4f7d35', 0, 5.6, 0, 1.15, 0.8, 1.1), ...ring(6, 1.9, 4.9, 1.45, ['#5a8a3b', '#46722f', '#527f36'], 0.6), blob(1.3, '#679845', 0.3, 6.9, 0.2), blob(1.0, '#5f9040', -0.9, 6.5, -0.6), ...roots(0.3), ...clumps(11, 2.75, 4.3, 6.4, ['#5f8f3e', '#4b7832', '#6a9a46'])];
  if (kind === 'plane') return [wood(0.19, 0.31, 4.7, PALE, 0, 0, 0, 0, 0, true), wood(0.08, 0.16, 2.7, PALE, 0, 4.0, 0, 0, -0.55, true), wood(0.08, 0.15, 2.6, PALE, 0, 4.2, 0, 0.4, 0.5, true), wood(0.07, 0.14, 2.4, PALE, 0, 4.3, 0, -0.55, 0.12, true),
    blob(1.6, '#4a7a30', 0, 5.6, 0, 1.3, 0.6, 1.3), blob(2.0, '#5f8f3c', 0, 6.9, 0, 1.15, 0.85, 1.1), ...ring(6, 1.95, 6.1, 1.4, ['#6a9a44', '#578636', '#63933f'], 0.7), blob(1.3, '#76a84e', 0.3, 8.3, 0.2), blob(1.0, '#6c9f47', -0.9, 7.8, -0.6), ...clumps(11, 2.8, 5.5, 7.8, ['#6c9c45', '#5a8a39', '#78a84f'])];
  if (kind === 'street') return [wood(0.17, 0.28, 3.9, '#56402f', 0, 0, 0), wood(0.06, 0.12, 1.9, '#56402f', 0, 3.3, 0, 0.5, 0.4), wood(0.06, 0.11, 1.8, '#56402f', 0, 3.4, 0, -0.45, -0.45),
    blob(2.1, '#3d6c31', 0, 6.1, 0, 1, 1.2, 1), ...ring(8, 1.75, 5.0, 1.2, ['#3a672f', '#447536']), ...ring(5, 1.25, 7.1, 1.1, ['#4b7d39', '#548a3f']), blob(0.95, '#5c9244', 0, 8.2, 0), ...clumps(10, 2.35, 4.7, 7.4, ['#4a7a37', '#3d6a30', '#568c40'], 0.48)];
  if (kind === 'cherry') return [wood(0.13, 0.22, 1.7, '#4a3328', 0, 0, 0), wood(0.05, 0.11, 1.9, '#4a3328', 0, 1.45, 0, 0, -0.7), wood(0.05, 0.1, 1.8, '#4a3328', 0, 1.5, 0, 0.6, 0.45), wood(0.05, 0.1, 1.7, '#4a3328', 0, 1.5, 0, -0.55, 0.4),
    blob(1.45, '#4b8438', 0, 3.3, 0, 1.3, 0.72, 1.3), ...ring(6, 1.4, 2.95, 0.95, ['#5a9645', '#4a8438', '#54903f'], 0.4), blob(0.9, '#66a04c', 0.2, 4.1, 0.1), ...roots(0.22, 4, '#4a3328'), ...clumps(7, 1.95, 2.7, 3.8, ['#5f9a48', '#4f8a3c'], 0.42)];
  if (kind === 'locust') return [wood(0.14, 0.24, 3.5, '#4b3b2e', 0, 0, 0), wood(0.05, 0.11, 2.4, '#4b3b2e', 0, 2.9, 0, 0, -0.75), wood(0.05, 0.1, 2.3, '#4b3b2e', 0, 3.0, 0, 0.5, 0.65), wood(0.05, 0.1, 2.2, '#4b3b2e', 0, 3.1, 0, -0.7, 0.2),
    blob(1.25, '#7a9b3f', 0, 5.7, 0, 1.3, 0.55, 1.3), ...ring(7, 2.3, 5.3, 0.95, ['#82a242', '#71923a', '#8cab4a'], 0.5), ...ring(5, 1.4, 6.4, 0.9, ['#8aaa47', '#7a9b3f']), blob(1.05, '#93b250', 0.1, 7.0, 0.1), ...roots(0.24, 4, '#4b3b2e'), ...clumps(9, 2.8, 4.9, 6.7, ['#86a645', '#77983d', '#90af4c'], 0.44)];   /* an open crown: small blobs with sky between them */
  const L = [wood(0.16, 0.26, 2.4, '#4d3626', 0, 0, 0)]; for (let i = 0; i < 5; i++) L.push(tier(2.3 - i * 0.42, 2.1 - i * 0.12, i % 2 ? '#2f5a35' : '#2a5230', 1.7 + i * 1.08, i * 0.7)); L.push(tier(0.35, 1.0, '#3a6a3e', 6.9)); return L; }
const GEO = {}, FARG = {};
function geo(kind, lo) { const key = kind + (lo ? '_lo' : ''); if (GEO[key]) return GEO[key]; LO = lo; let G; try { G = merge(parts(kind)); } finally { LO = false; }
  // one more pass over the leaves: deeper in the crown and lower down is darker, the outside and the top catch the light
  const p = G.attributes.position, c = G.attributes.color, leaf = i => c.getY(i) > c.getX(i) * 1.08 && c.getY(i) > c.getZ(i) * 1.2; let maxR = 0, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < p.count; i++) { if (!leaf(i)) continue; maxR = Math.max(maxR, Math.hypot(p.getX(i), p.getZ(i))); y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
  const lo3 = [0, 0, 0, 0], hi3 = [0, 0, 0, 0], bk = [0, 0, 0, 0]; let tr = 0, tn = 0;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), rr0 = Math.hypot(p.getX(i), p.getZ(i));
    if (!leaf(i)) { if (y > 0.8 && y < 2.2) { bk[0] += c.getX(i); bk[1] += c.getY(i); bk[2] += c.getZ(i); bk[3]++; tr += rr0; tn++; } continue; }
    const rr = clamp(rr0 / (maxR * 0.9)), hh = clamp((y - y0) / (y1 - y0 || 1)), k = (0.62 + 0.42 * rr) * (0.82 + 0.26 * hh); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
    if (rr > 0.45) { const m = hh < 0.5 ? lo3 : hi3; m[0] += c.getX(i); m[1] += c.getY(i); m[2] += c.getZ(i); m[3]++; } }
  // what the far tree needs to stand in for this one: where the crown sits, how wide it is, its colours underneath and on top, the trunk
  G.userData = { R: maxR, y0, y1, lo: lo3.slice(0, 3).map(v => v / (lo3[3] || 1)), hi: hi3.slice(0, 3).map(v => v / (hi3[3] || 1)), bark: bk.slice(0, 3).map(v => v / (bk[3] || 1)), tr: tr / (tn || 1) };
  return GEO[key] = G; }
// the far tree: one faceted leaf blob (a cone for the pine) on a three-sided stick, coloured from the real tree it stands in for
const TAPER = { shade: 0.2, plane: 0.2, street: 0.06, cherry: 0.12, locust: 0.16 };
function farGeo(kind) { if (FARG[kind]) return FARG[kind]; const B = geo(kind, false).userData, C = (B.y0 + B.y1) / 2, H = (B.y1 - B.y0) / 2, tp = TAPER[kind] || 0;
  const tone = (c, t, n) => c.setRGB(Math.max(0.004, B.lo[0] + (B.hi[0] - B.lo[0]) * (t * 2 - 0.5)) * n, Math.max(0.004, B.lo[1] + (B.hi[1] - B.lo[1]) * (t * 2 - 0.5)) * n, Math.max(0.004, B.lo[2] + (B.hi[2] - B.lo[2]) * (t * 2 - 0.5)) * n);
  let crown;
  if (kind === 'pine') { crown = new THREE.ConeGeometry(B.R * 0.86, H * 2, 6, 1).toNonIndexed(); paint(crown, (px, py, pz, c) => tone(c, clamp(py / (H * 2) + 0.5), 0.94 + hash(px, py, pz) * 0.12)); crown.translate(0, C, 0); }
  else { crown = lumpy(new THREE.IcosahedronGeometry(1, 0), 0.25); const q = crown.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1 - tp * q.getY(i); q.setXYZ(i, q.getX(i) * k, q.getY(i), q.getZ(i) * k); }
    paint(crown, (px, py, pz, c) => tone(c, clamp((py + 1) / 2), 0.88 + hash(px, py, pz) * 0.12)); crown.scale(B.R * 0.9, H * 1.02, B.R * 0.9).translate(0, C - H * tp * 0.25, 0); }
  crown.computeVertexNormals();
  const trunk = new THREE.CylinderGeometry(B.tr * 0.95, B.tr * 1.3, C, 3, 1, true).toNonIndexed(); trunk.translate(0, C / 2, 0); trunk.computeVertexNormals(); paint(trunk, (px, py, pz, c) => c.setRGB(B.bark[0], B.bark[1], B.bark[2]).multiplyScalar(0.82 + 0.22 * py / C));
  return FARG[kind] = merge([crown, trunk]); }

// ---------- which tree stands where ----------
// town = the map's own tree places: [{ u, v, s, rot, street, park }]  (s = the size its dice gave: 0.8 to 1.3 along a street, 0.9 to 1.6 in a park ·
// street = the street's name · park = which outline of PARKS, or -1) · kerb = the downtown kerb trees: [{ u, v, s, rot }]
// A street is planted mostly with one kind, as real streets are (the avenues with the big ones: shade trees or planes). Which kind a street gets is
// not looked up tree by tree in the real town: it is worked out from the street's name, so it is always the same. Nothing here rolls the map's dice.
const SUNSET_LAKE = [3, 5], word = n => { let h = 2166136261; for (let i = 0; i < n.length; i++) h = Math.imul(h ^ n.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
function shore(u, v, which) { let best = 99; for (const li of which) { const p = LAKES[li]; if (!p) continue; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], t = clamp(((u - p[i]) * dx + (v - p[i + 1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(u - p[i] - dx * t, v - p[i + 1] - dy * t); if (d < best) best = d; } } return best; }
export function asburyTrees(town = [], kerb = []) { const out = [];
  for (const t of town) { const a = hash(t.u, 7, t.v), b = hash(t.v, 8, t.u), c = hash(t.u + 1, 9, t.v), big = clamp((t.s - 0.8) / 0.8); let kind, w = 0.94 + b * 0.14, h = 1;
    if (t.park >= 0) { const p = t.park, lake = p === 2 || p === 3 ? shore(t.u, t.v, SUNSET_LAKE) : 99;
      if (lake < 15 && a < 0.7) kind = 'cherry';                                  // the cherries along Sunset Lake
      else if (p === 2) { kind = a < 0.55 ? 'shade' : 'plane'; h = 1.16; }         // Sunset Park: tall old shade trees, high canopies
      else if (p === 6) kind = a < 0.75 ? 'street' : 'shade';                      // Library Square: round, dense crowns on the lawn
      else if (p === 15) kind = 'shade';                                           // Kennedy Park
      else if (p === 7) kind = 'street';                                           // Bradley Park: a few small trees round the open lawn
      else kind = a < 0.38 ? 'shade' : a < 0.6 ? 'plane' : a < 0.76 ? 'locust' : a < 0.9 ? 'street' : 'cherry'; }
    else { const r = word(t.street || ''), main = /Avenue$/.test(t.street || '') ? (r < 0.5 ? 'shade' : 'plane') : r < 0.34 ? 'shade' : r < 0.6 ? 'plane' : r < 0.8 ? 'locust' : 'street'; kind = a < 0.8 ? main : a < 0.87 ? (main === 'shade' ? 'plane' : 'shade') : a < 0.93 ? (main === 'locust' ? 'street' : 'locust') : a < 0.97 ? 'street' : 'cherry'; }
    let s = kind === 'cherry' ? 0.92 + big * 0.3 : kind === 'street' ? 0.95 + big * 0.4 : kind === 'locust' ? 0.96 + big * 0.45 : kind === 'plane' ? 0.98 + big * 0.55 : 1.02 + big * 0.6;
    if (kind !== 'cherry' && c < 0.2) { s *= 0.62; w *= 1.05; }                    // a young tree, planted where an old one came down
    if (t.u > 300) s *= t.park === 7 ? 0.7 : 0.82;                                 // in the sea wind, by the beach, nothing grows as tall
    out.push({ u: t.u, v: t.v, s, kind, rot: t.rot, w, h }); }
  for (const t of kerb) out.push({ u: t.u, v: t.v, s: 0.8 + (t.s - 0.78) * 0.5, kind: 'street', rot: t.rot, w: 0.78, h: 1 });   // downtown: slimmer, so the fronts stay readable
  return out; }

export function plantTrees(list, { touch = false } = {}) {
  const group = new THREE.Group(); group.name = 'trees';
  const K = TREE_KINDS.map(() => []), X = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const t of list) { const k = Math.max(0, TREE_KINDS.indexOf(t.kind)), x = t.u, z = -t.v, s = t.s || 1, w = t.w || 1, h = t.h || 1, r = hash(x, 1, z); Q.setFromEuler(E.set(0, t.rot ?? r * 6.28, 0));
    K[k].push({ x, z, lv: 2, slot: K[k].length, m: new THREE.Matrix4().compose(V(x, 0, z), Q, V(s * w, s * h * (0.94 + hash(z, 2, x) * 0.12), s * w)), c: new THREE.Color().setHSL(0.17 + r * 0.15, 0.36, 0.8 + hash(x, 3, z) * 0.2) });   /* (11 Dec 2026) a wider spread of greens from tree to tree: some maples brighter and yellower, some oaks deeper */ }
  const leafM = windMat(1.6, 0.0032, 1.05, 0.012, 3.4), farM = new THREE.MeshLambertMaterial({ vertexColors: true });
  const mesh = (g, m, n, name) => { const im = new THREE.InstancedMesh(g, m, n); im.name = name; im.frustumCulled = false; im.matrixAutoUpdate = false; group.add(im); return im; };
  // FAR: every tree keeps its own place in the list, and is shrunk to nothing while a better version of it is showing. NEAR and MID: short lists, written again when a tree changes over.
  const L = TREE_KINDS.map((kind, k) => { const T = K[k], n = T.length; if (!n) return null; const far = mesh(farGeo(kind), farM, n, 'trees-far-' + kind), mid = mesh(geo(kind, true), leafM, n, 'trees-mid-' + kind), near = mesh(geo(kind, false), leafM, n, 'trees-near-' + kind);
    T.forEach((t, i) => { far.setMatrixAt(i, t.m); far.setColorAt(i, t.c); }); mid.setColorAt(0, T[0].c); near.setColorAt(0, T[0].c); mid.count = near.count = 0; return { T, far, mid, near }; });
  const R0 = touch ? [30, 140] : [70, 250], at = { x: 1e9, y: 1e9, z: 1e9 }; let NEAR = R0[0], MID = R0[1], again = true;
  const put = (m, n) => { m.count = n; if (!n) return; for (const a of [m.instanceMatrix, m.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } };
  function sort(cam) { const c = cam.getWorldPosition(X); if (!again && (c.x - at.x) ** 2 + (c.y - at.y) ** 2 + (c.z - at.z) ** 2 < 16) return; at.x = c.x; at.y = c.y; at.z = c.z; again = false;
    const up = Math.max(0, c.y - 7), up2 = up * up, N2 = NEAR * NEAR, M2 = MID * MID;
    for (const l of L) { if (!l) continue; const fm = l.far.instanceMatrix; let moved = 0, far = 0;
      for (const t of l.T) { const d2 = (t.x - c.x) ** 2 + (t.z - c.z) ** 2 + up2, lv = d2 < N2 ? 0 : d2 < M2 ? 1 : 2; if (lv === t.lv) continue;
        if (lv === 2 || t.lv === 2) { (lv === 2 ? t.m : ZERO).toArray(fm.array, t.slot * 16); fm.addUpdateRange(t.slot * 16, 16); far++; } t.lv = lv; moved++; }
      if (far) { if (far > 48) fm.clearUpdateRanges(); fm.needsUpdate = true; }   // (a great many at once, after a jump across town: send the whole list rather than piece by piece)
      if (!moved) continue; let a = 0, b = 0;
      for (const t of l.T) { if (t.lv === 0) { l.near.setMatrixAt(a, t.m); l.near.setColorAt(a++, t.c); } else if (t.lv === 1) { l.mid.setMatrixAt(b, t.m); l.mid.setColorAt(b++, t.c); } }
      put(l.near, a); put(l.mid, b); } }
  const tris = m => m.count * m.geometry.attributes.position.count / 3;
  return { group, count: list.length, kinds: Object.fromEntries(TREE_KINDS.map((k, i) => [k, K[i].length])),
    tick(cam) { if (!STILL) uT.value = performance.now() / 1000; sort(cam); },
    // lighter work for a phone that cannot keep up: no full trees, and the simple ones only close by
    rich(on) { NEAR = on ? R0[0] : 0; MID = on ? R0[1] : 60; again = true; },
    lod(near, mid) { NEAR = near; MID = mid; again = true; },   // for testing: where the full tree and the simple tree stop
    stats() { let near = 0, mid = 0, far = 0, t = 0; for (const l of L) { if (!l) continue; near += l.near.count; mid += l.mid.count; far += l.T.length - l.near.count - l.mid.count; t += tris(l.near) + tris(l.mid) + (l.T.length - l.near.count - l.mid.count) * l.far.geometry.attributes.position.count / 3; } return { near, mid, far, triangles: Math.round(t) }; } };
}
