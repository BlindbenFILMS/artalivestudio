// ASBURY PARK · the town itself, built from asbury/town-data.js (© OpenStreetMap contributors, ODbL — baked 29 Nov 2026):
// ground, wide streets with sidewalks, lakes, parks, the beach + ocean, the boardwalk deck, every building as a simple block,
// trees and boardwalk furniture. Frame: u = metres toward the ocean, v = metres up the boardwalk. World: x = u, z = -v, y up. True scale.
//   const town = buildTown({ skip })     skip(u, v) = true where a hand-built landmark stands (no plain block there)
//   town.group · town.obstacles [{ pts:[u,v,…], bb, kind, h }] closed outlines you cannot walk through · town.near(u, v, r, out) → indices
//   town.addObstacle(pts, kind, h) · town.addFlat(u0, v0, u1, v1, y) (a floor over the sand) · addDeck(cu, cv, au, av, hl, hw, y) (a floor at any angle: the swan boat dock) · town.groundY(u, v)
//   town.bwCentre(v) · town.bwEdge(v) (the deck's beach side) · town.shore(v) · town.inLake(u, v) · town.onWay(u, v) · town.streetAt(u, v) · town.tick(t)
import * as THREE from '../vendor/three/three.module.js';
import { mergeGeometries } from '../vendor/three/addons/BufferGeometryUtils.js';
import * as D from './town-data.js';

export const BOUNDS = { u0: -765, u1: 700, v0: -775, v1: 1128 };   // where you can walk
export const DECK_HALF = 9;                                        // the boardwalk deck is 18 m wide
export const SUN = [0.557, 0.616, 0.557];                          // toward the sun (world x, y, z): mid-morning, from the south-east, 38 degrees up
export const SEA_Y = -1.35;

// ---------- small helpers ----------
const dice = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
let rnd = dice(20261129);   // (let: a few houses borrow their own dice for a moment, see putUp below)
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export function canvasTex(w, h, draw, opt = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = opt.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = opt.aniso || 4; return t; }
function speckle(base, dots, n = 900, size = 128) { return canvasTex(size, size, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = dots[(Math.random() * dots.length) | 0]; const s = 1 + Math.random() * 2; g.fillRect(Math.random() * w, Math.random() * h, s, s); } }); }
export const polyArea = p => { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a / 2; };
export const bbOf = p => { const a = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 2) { a[0] = Math.min(a[0], p[i]); a[1] = Math.min(a[1], p[i + 1]); a[2] = Math.max(a[2], p[i]); a[3] = Math.max(a[3], p[i + 1]); } return a; };
export function inPoly(u, v, p) { let c = false; for (let i = 0, n = p.length, j = n - 2; i < n; j = i, i += 2) { if ((p[i + 1] > v) !== (p[j + 1] > v) && u < (p[j] - p[i]) * (v - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; } return c; }
const segDist = (u, v, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = clamp(((u - ax) * dx + (v - ay) * dy) / L2, 0, 1); return Math.hypot(u - ax - t * dx, v - ay - t * dy); };

// a growing triangle soup (position / uv / colour), turned into one BufferGeometry at the end
export class Soup { constructor() { this.p = []; this.uv = []; this.c = []; }
  tri(a, b, c, ua, ub, uc, col) { this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); this.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]); if (col) for (let i = 0; i < 3; i++) this.c.push(col[0], col[1], col[2]); }
  quad(a, b, c, d, ua, ub, uc, ud, col) { this.tri(a, b, c, ua, ub, uc, col); this.tri(a, c, d, ua, uc, ud, col); }
  quadG(a, b, c, d, ua, ub, uc, ud, c0, c1) { this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); this.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1], ua[0], ua[1], uc[0], uc[1], ud[0], ud[1]); this.c.push(...c0, ...c0, ...c1, ...c0, ...c1, ...c1); }   // a and b carry c0, c and d carry c1
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); if (this.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; } }
export const P3 = (u, v, y = 0) => [u, y, -v];
// Hand-built pieces are drawn two-sided and wound any old way. Shadows need each face's normal to point at its lit side, so turn every triangle to face the sun.
export function faceSun(S) { const p = S.p, uv = S.uv, c = S.c, sw = (a, i, j, n) => { for (let k = 0; k < n; k++) { const t = a[i + k]; a[i + k] = a[j + k]; a[j + k] = t; } };
  for (let i = 0, t = 0; i < p.length; i += 9, t++) { const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    if ((ay * bz - az * by) * SUN[0] + (az * bx - ax * bz) * SUN[1] + (ax * by - ay * bx) * SUN[2] < 0) { sw(p, i + 3, i + 6, 3); sw(uv, t * 6 + 2, t * 6 + 4, 2); if (c.length) sw(c, i + 3, i + 6, 3); } } return S; }

// a flat ribbon along a (u, v) polyline (mitred corners); uv runs along the ribbon in metres / uvLen
export function ribbon(S, pts, half, y, uvLen = 6, col) { const n = pts.length / 2; if (n < 2) return; const L = [], R = []; let dist = 0; const ds = [0];
  for (let i = 0; i < n; i++) { const x = pts[2 * i], z = pts[2 * i + 1]; let ax = 0, az = 0, bx = 0, bz = 0;
    if (i > 0) { ax = x - pts[2 * i - 2]; az = z - pts[2 * i - 1]; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l; }
    if (i < n - 1) { bx = pts[2 * i + 2] - x; bz = pts[2 * i + 3] - z; const l = Math.hypot(bx, bz) || 1; bx /= l; bz /= l; }
    if (i === 0) { ax = bx; az = bz; } if (i === n - 1) { bx = ax; bz = az; }
    let tx = ax + bx, tz = az + bz; const tl = Math.hypot(tx, tz); if (tl < 1e-6) { tx = ax; tz = az; } else { tx /= tl; tz /= tl; }
    const nx = -tz, nz = tx, k = Math.min(2.2, 1 / Math.max(0.35, nx * -az + nz * ax));   // mitre length
    L.push([x + nx * half * k, z + nz * half * k]); R.push([x - nx * half * k, z - nz * half * k]);
    if (i > 0) { dist += Math.hypot(x - pts[2 * i - 2], z - pts[2 * i - 1]); ds.push(dist); } }
  for (let i = 0; i < n - 1; i++) { const a = L[i], b = R[i], c = R[i + 1], d = L[i + 1], u0 = ds[i] / uvLen, u1 = ds[i + 1] / uvLen;
    S.quad(P3(a[0], a[1], y), P3(b[0], b[1], y), P3(c[0], c[1], y), P3(d[0], d[1], y), [u0, 1], [u0, 0], [u1, 0], [u1, 1], col); } }
// a flat filled outline; uv = world metres / uvLen
export function fill(S, pts, y, uvLen = 8, col) { const c = []; for (let i = 0; i < pts.length; i += 2) c.push(new THREE.Vector2(pts[i], pts[i + 1])); const tris = THREE.ShapeUtils.triangulateShape(c, []);
  for (const [a, b, d] of tris) S.tri(P3(c[a].x, c[a].y, y), P3(c[b].x, c[b].y, y), P3(c[d].x, c[d].y, y), [c[a].x / uvLen, c[a].y / uvLen], [c[b].x / uvLen, c[b].y / uvLen], [c[d].x / uvLen, c[d].y / uvLen], col); }
function disc(S, u, v, r, y, uvLen = 7) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, b = (i + 1) / 10 * 6.2832, p = [u + Math.cos(a) * r, v + Math.sin(a) * r], q = [u + Math.cos(b) * r, v + Math.sin(b) * r]; S.tri(P3(u, v, y), P3(p[0], p[1], y), P3(q[0], q[1], y), [u / uvLen, v / uvLen], [p[0] / uvLen, p[1] / uvLen], [q[0] / uvLen, q[1] / uvLen]); } }

export function buildTown({ skip = () => false, claim = null } = {}) {   // claim(cu, cv, pts, h) = true where a facade kit (downtown.js) builds the outline itself
  const group = new THREE.Group(); group.name = 'town';
  const names = D.STREET_NAMES, nameOf = r => (r[0] >= 0 ? names[r[0]] : null);

  // ---------- every building footprint, as a counter-clockwise outline ----------
  const FOOT = [], CLAIM = [], ORDER = [];   // [{ pts, h, bb, area }] · CLAIM = the outlines a facade kit asked for (no plain block is made for those) · ORDER = all of them, as the data lists them
  const addFoot = (pts, h) => { if (polyArea(pts) < 0) { const r = []; for (let i = pts.length - 2; i >= 0; i -= 2) r.push(pts[i], pts[i + 1]); pts = r; } const bb = bbOf(pts); if (skip((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, pts)) return; if (claim && claim((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, pts, h)) { const c = { pts, h, bb, area: Math.abs(polyArea(pts)), ghost: true }; CLAIM.push(c); ORDER.push(c); return; } const f = { pts, h, bb, area: Math.abs(polyArea(pts)) }; FOOT.push(f); ORDER.push(f); };
  for (const a of D.RECTS) addFoot([a[0], a[1], a[0] + a[2], a[1], a[0] + a[2], a[1] + a[3], a[0], a[1] + a[3]], a[4]);
  for (const q of D.QRECTS) { const c = Math.cos(q[4] * Math.PI / 180), s = Math.sin(q[4] * Math.PI / 180), hw = q[2] / 2, hd = q[3] / 2, pt = (x, y) => [q[0] + x * c - y * s, q[1] + x * s + y * c]; addFoot([...pt(-hw, -hd), ...pt(hw, -hd), ...pt(hw, hd), ...pt(-hw, hd)], q[5]); }
  for (const [h, p] of D.POLYS) addFoot(p.slice(), h);

  // ---------- a grid so "what is near me" is quick ----------
  const CELL = 30, grid = new Map(), key = (i, j) => (i + 2048) * 4096 + j + 2048, obstacles = [];
  const index = (o, idx) => { for (let i = Math.floor(o.bb[0] / CELL); i <= Math.floor(o.bb[2] / CELL); i++) for (let j = Math.floor(o.bb[1] / CELL); j <= Math.floor(o.bb[3] / CELL); j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(idx); } };
  const addObstacle = (pts, kind = 'b', h = 8) => { const o = { pts, bb: bbOf(pts), kind, h }; obstacles.push(o); index(o, obstacles.length - 1); return o; };
  const near = (u, v, r, out) => { out.length = 0; for (let i = Math.floor((u - r) / CELL); i <= Math.floor((u + r) / CELL); i++) for (let j = Math.floor((v - r) / CELL); j <= Math.floor((v + r) / CELL); j++) { const c = grid.get(key(i, j)); if (c) for (const x of c) if (!out.includes(x)) out.push(x); } return out; };
  const tmp = [], blocked = (u, v, r) => { for (const i of near(u, v, r, tmp)) { const o = obstacles[i]; if (u > o.bb[0] - r && u < o.bb[2] + r && v > o.bb[1] - r && v < o.bb[3] + r) return true; } return false; };
  const clearance = (u, v, max = 40) => { let best = max; for (const i of near(u, v, max, tmp)) { const p = obstacles[i].pts; for (let a = 0, n = p.length; a < n; a += 2) { const b = (a + 2) % n, d = segDist(u, v, p[a], p[a + 1], p[b], p[b + 1]); if (d < best) best = d; } } return best; };

  // ---------- the boardwalk line: centre u for any v ----------
  const bwPts = []; for (const r of D.ROADS) { const p = r[2]; if (!r[1].startsWith('fp') || p[0] < 450) continue; const bb = bbOf(p); if (bb[2] - bb[0] > 9 && bb[1] > -210 && bb[3] < -125) continue;   /* the path round the Casino */ for (let i = 0; i < p.length; i += 2) bwPts.push([p[i + 1], p[i]]); }
  bwPts.sort((a, b) => a[0] - b[0]); const bw = []; for (const q of bwPts) { if (bw.length && q[0] - bw[bw.length - 1][0] < 6) continue; bw.push(q); }
  const bwCentre = v => { if (v <= bw[0][0]) return bw[0][1]; for (let i = 0; i + 1 < bw.length; i++) if (v <= bw[i + 1][0]) return lerp(bw[i][1], bw[i + 1][1], (v - bw[i][0]) / (bw[i + 1][0] - bw[i][0])); return bw[bw.length - 1][1]; };
  const bwEdge = v => bwCentre(v) + DECK_HALF;
  // ---------- the waterline: the sand's far side ----------
  const shoreAt = v => { let m = -1e9; for (const p of D.SAND) for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n, v0 = p[i + 1], v1 = p[j + 1]; if ((v0 > v) !== (v1 > v)) m = Math.max(m, p[i] + (p[j] - p[i]) * (v - v0) / (v1 - v0)); } return m; };
  const SH0 = -800, SHN = 204, shoreTab = new Float32Array(SHN); for (let i = 0; i < SHN; i++) { const v = SH0 + i * 10; shoreTab[i] = Math.max(bwEdge(v) + 42, shoreAt(v), 578); }
  for (let k = 0; k < 3; k++) for (let i = 1; i < SHN - 1; i++) shoreTab[i] = (shoreTab[i - 1] + shoreTab[i] * 2 + shoreTab[i + 1]) / 4;
  const shore = v => { const f = clamp((v - SH0) / 10, 0, SHN - 1.001), i = Math.floor(f); return lerp(shoreTab[i], shoreTab[i + 1], f - i); };
  const beachY = (d, dsh) => d <= 0 ? 0 : d < 5 ? -1.0 * smooth(d / 5) : d < dsh ? -1.0 - 0.35 * (d - 5) / Math.max(1, dsh - 5) : SEA_Y - Math.min(3.2, (d - dsh) * 0.055);
  const flats = [], decks = [], addFlat = (u0, v0, u1, v1, y = 0) => flats.push([u0, v0, u1, v1, y]), addDeck = (cu, cv, au, av, hl, hw, y) => decks.push([cu, cv, au, av, hl, hw, y]);   // (a deck: a floor at any angle. Centre, the way its length runs, half its length, half its width, height)
  const groundY = (u, v) => { for (const f of flats) if (u >= f[0] && u <= f[2] && v >= f[1] && v <= f[3]) return f[4]; for (const d of decks) { const du = u - d[0], dv = v - d[1]; if (Math.abs(du * d[2] + dv * d[3]) <= d[4] && Math.abs(dv * d[2] - du * d[3]) <= d[5]) return d[6]; } const e = bwEdge(v); return u <= e ? 0 : beachY(u - e, shore(v) - e); };

  // ---------- flat ground layers (drawn in order, no depth writes: no flicker between them) ----------
  const layer = (S, mat, order) => { if (!S.p.length) return null; const m = new THREE.Mesh(S.geo(), mat); m.renderOrder = order; m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); return m; };
  const flat = (color, map, extra = {}) => new THREE.MeshBasicMaterial({ color, map: map || null, depthWrite: false, side: THREE.DoubleSide, ...extra });
  const texGrass = speckle('#a6c784', ['#9abd78', '#b0cf8f', '#94b572']), texLot = speckle('#d5cfc1', ['#ccc6b7', '#dcd7ca', '#c5bfb0'], 500), texRoad = speckle('#63666c', ['#5c6066', '#6a6e74', '#707379'], 700), texWalk = speckle('#dedad1', ['#d4d0c6', '#e7e4dc'], 400);
  const landTo = (u0, v0, v1) => { const p = [u0, v0]; for (let v = v0; v < v1; v += 20) p.push(bwCentre(v), v); p.push(bwCentre(v1), v1, u0, v1); return p; };   // from u0 east to the middle of the boardwalk (the deck covers the seam)
  { const S = new Soup(); fill(S, landTo(-1100, -1100, 1500), 0, 9); layer(S, flat(0xffffff, speckle('#bdcb9f', ['#b1c192', '#c6d2aa', '#b5c498'], 700)), -30); }   // yards and lots
  { const S = new Soup(); fill(S, landTo(322, -130, 1010), 0, 9); fill(S, [-500, -735, -88, -735, -88, -385, -500, -385], 0, 9); layer(S, flat(0xffffff, texLot), -29); }   // the paved beachfront + downtown
  { const S = new Soup(); for (const p of D.PARKS) fill(S, p, 0, 7); layer(S, flat(0xffffff, texGrass), -28); }
  const lakes = D.LAKES.map(p => ({ pts: p, bb: bbOf(p) })), inLake = (u, v) => { for (const l of lakes) if (u > l.bb[0] && u < l.bb[2] && v > l.bb[1] && v < l.bb[3] && inPoly(u, v, l.pts)) return true; return false; };
  { const S = new Soup(); for (const p of D.LAKES) fill(S, p, 0, 30); layer(S, flat(0x62aed2), -27); }

  // ---------- streets: as wide as the buildings really leave room for, sidewalks both sides ----------
  FOOT.forEach(f => { f.ob = addObstacle(f.pts, 'b', f.h || 0); });   // (heights are settled below; this is only the outline)
  for (const f of CLAIM) f.ob = addObstacle(f.pts, 'b', f.h || 0);   // a claimed outline still shapes the streets and keeps trees out; the kit swaps it for its own walls (release, below)
  const release = f => { const o = f.ob; if (!o) return; o.kind = 'x'; o.off = true; o.pts = []; o.bb = [1e9, 1e9, -1e9, -1e9]; f.ob = null; };
  const DES = { p: 8.5, s: 8, t: 7.5, m: 7 }, groups = new Map(), ways = [], streets = [];
  const WIDE = [['Cookman Avenue', 'm', -500, -100, 5.9, 4.6]];   // [name, class, u from, u to, half roadway, sidewalk]: the main shopping street is as wide as it really is, its sidewalks reach the shopfronts (downtown.js sets every front on that line)
  for (const r of D.ROADS) { const [, code, pts] = r, k = code[0], name = nameOf(r); if (pts.length < 4 || k === 'r' || k === 'f') continue; const gk = name ? name + '|' + k : 'way' + groups.size; if (!groups.has(gk)) groups.set(gk, { k, name, lines: [], cl: [] }); const g = groups.get(gk); g.lines.push(pts);
    for (let i = 0; i + 3 < pts.length; i += 2) { const dx = pts[i + 2] - pts[i], dy = pts[i + 3] - pts[i + 1], L = Math.hypot(dx, dy); for (let d = 0; d < L; d += 8) { const u = pts[i] + dx * d / L, v = pts[i + 1] + dy * d / L; if (u < -790 || u > 700 || v < -790 || v > 1290) continue; g.cl.push(clearance(u, v)); } } }
  { const SW = new Soup(), RD = new Soup(), MK = new Soup(), PATH = new Soup(), RAIL = new Soup();
    for (const g of groups.values()) { g.cl.sort((a, b) => a - b); const c = g.cl.length ? g.cl[Math.floor(g.cl.length * 0.1)] : 40, side0 = clamp(c * 0.32, 2.4, 4.6), half0 = clamp(c - side0, 3.6, DES[g.k] || 6.5);
      for (const pts of g.lines) { const wd = WIDE.find(w => w[0] === g.name && w[1] === g.k && pts[0] > w[2] && pts[0] < w[3]), half = wd ? wd[4] : half0, side = wd ? wd[5] : side0; streets.push({ name: g.name, half, side, pts, k: g.k }); ways.push({ pts, half: half + side });
        ribbon(SW, pts, half + side, 0, 5); ribbon(RD, pts, half, 0, 7); if (half > 4.4) ribbon(MK, pts, 0.14, 0, 6);
        for (const i of [0, pts.length - 2]) { disc(SW, pts[i], pts[i + 1], half + side, 0, 5); disc(RD, pts[i], pts[i + 1], half, 0, 7); } } }
    for (const r of D.ROADS) { const [, code, pts] = r, k = code[0]; if (pts.length < 4) continue; if (k === 'r') { ribbon(RAIL, pts, 1.1, 0, 3); continue; } if (k !== 'f' || (code[1] === 'p' && pts[0] > 450)) continue; const half = code[1] === 'p' ? 3 : 1.6; ribbon(PATH, pts, half, 0, 4); ways.push({ pts, half: half + 0.4 }); }
    layer(SW, flat(0xffffff, texWalk), -24); layer(PATH, flat(0xd6c8a4), -23); layer(RD, flat(0xffffff, texRoad), -22);
    layer(MK, flat(0xffffff, canvasTex(64, 8, (g, w, h) => { g.fillStyle = '#63666c'; g.fillRect(0, 0, w, h); g.fillStyle = '#ecd04f'; g.fillRect(0, 0, w * 0.55, h); })), -21);
    layer(RAIL, flat(0xffffff, canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#8d8778'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b4a3a'; g.fillRect(0, 0, 10, h); g.fillStyle = '#3d4046'; g.fillRect(0, 5, w, 3); g.fillRect(0, 24, w, 3); })), -21); }
  const onWay = (u, v, pad = 0) => { for (const s of ways) { const p = s.pts, lim = s.half + pad; for (let i = 0; i + 3 < p.length; i += 2) if (segDist(u, v, p[i], p[i + 1], p[i + 2], p[i + 3]) < lim) return true; } return false; };
  const onRoad = (u, v, pad = 0) => { for (const s of streets) { const p = s.pts, lim = s.half + pad; for (let i = 0; i + 3 < p.length; i += 2) { if (Math.min(p[i], p[i + 2]) - lim > u || Math.max(p[i], p[i + 2]) + lim < u || Math.min(p[i + 1], p[i + 3]) - lim > v || Math.max(p[i + 1], p[i + 3]) + lim < v) continue; if (segDist(u, v, p[i], p[i + 1], p[i + 2], p[i + 3]) < lim) return true; } } return false; };
  // the nearest named street: { name, d, u, v (the closest point on its centre line), tu, tv (its direction), half, side }
  const streetAt = (u, v, max = 60, not = null) => { let best = null; for (const s of streets) { if (!s.name || s.name === not) continue; const p = s.pts; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], ay = p[i + 1], dx = p[i + 2] - ax, dy = p[i + 3] - ay, L2 = dx * dx + dy * dy || 1, t = clamp(((u - ax) * dx + (v - ay) * dy) / L2, 0, 1), d = Math.hypot(u - ax - t * dx, v - ay - t * dy); if (d < max && (!best || d < best.d)) { const L = Math.sqrt(L2); best = { name: s.name, d, u: ax + t * dx, v: ay + t * dy, tu: dx / L, tv: dy / L, half: s.half, side: s.side }; } } } return best; };

  // ---------- the beach (a real sloping strip of sand) and the ocean ----------
  const V0 = -800, V1 = 1230, STEP = 10; let sea, foam;
  { const S = new Soup(), cols = dsh => [0, 2.5, 5, 5 + (dsh - 5) * 0.5, dsh, dsh + 14, dsh + 60, dsh + 260];
    const row = v => { const e = bwEdge(v), dsh = shore(v) - e; return cols(dsh).map(d => [e + d, v, beachY(d, dsh)]); };
    let a = row(V0); for (let v = V0; v < V1; v += STEP) { const b = row(v + STEP);
      for (let i = 0; i + 1 < a.length; i++) S.quad(P3(a[i][0], a[i][1], a[i][2]), P3(a[i + 1][0], a[i + 1][1], a[i + 1][2]), P3(b[i + 1][0], b[i + 1][1], b[i + 1][2]), P3(b[i][0], b[i][1], b[i][2]), [a[i][0] / 6, a[i][1] / 6], [a[i + 1][0] / 6, a[i + 1][1] / 6], [b[i + 1][0] / 6, b[i + 1][1] / 6], [b[i][0] / 6, b[i][1] / 6]); a = b; }
    const m = new THREE.Mesh(faceSun(S).geo(), new THREE.MeshLambertMaterial({ map: speckle('#efddab', ['#e6d39f', '#f5e6b9', '#dfcc97'], 1100), side: THREE.DoubleSide })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.ground = true; group.add(m);
    const seaG = new THREE.PlaneGeometry(1700, 2900, 12, 1).rotateX(-Math.PI / 2); { const p = seaG.attributes.position, c = new Float32Array(p.count * 3), near = new THREE.Color(0x5cc3d2), far = new THREE.Color(0x1c6a9a), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { k.copy(near).lerp(far, smooth((p.getX(i) + 850) / 800)); c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } seaG.setAttribute('color', new THREE.BufferAttribute(c, 3)); }   // pale by the shore, deep blue further out
    sea = new THREE.Mesh(seaG, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.87 }));
    { const WS = new Soup(), wp = []; for (let v = V0; v <= V1; v += STEP) wp.push(shore(v) - 4.2, v); ribbon(WS, wp, 5.2, -1.27, 9); const wet = new THREE.Mesh(WS.geo(), new THREE.MeshBasicMaterial({ color: 0x7f6a48, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })); wet.renderOrder = 1; wet.frustumCulled = false; group.add(wet); }   // wet sand at the water's edge sea.position.set(520 + 850, SEA_Y, -215); sea.renderOrder = 2; group.add(sea);
    const F = new Soup(), fp = []; for (let v = V0; v <= V1; v += STEP) fp.push(shore(v) + 1.2, v); ribbon(F, fp, 2.6, SEA_Y + 0.03, 9);
    const foamTex = canvasTex(128, 32, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + Math.random() * 0.75) + ')'; g.beginPath(); g.ellipse(Math.random() * w, h * 0.5 + (Math.random() - 0.5) * h * 0.7, 3 + Math.random() * 9, 1.5 + Math.random() * 2.5, 0, 0, 7); g.fill(); } });
    foam = new THREE.Mesh(F.geo(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, map: foamTex })); foam.renderOrder = 3; foam.frustumCulled = false; group.add(foam);
    const W2 = new Soup(); for (const off of [26, 58, 100]) { const wp = []; for (let v = V0; v <= V1; v += STEP * 2) wp.push(shore(v) + off + Math.sin(v * 0.021 + off) * 5, v); ribbon(W2, wp, 0.9, SEA_Y + 0.05, 14); }
    const swell = new THREE.Mesh(W2.geo(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide, map: foamTex })); swell.renderOrder = 3; swell.frustumCulled = false; group.add(swell); foam.userData.swell = swell; }

  // ---------- the boardwalk deck ----------
  { const deckLine = []; for (let v = V0; v <= 1125; v += 12) deckLine.push(bwCentre(v), v); const S = new Soup(); ribbon(S, deckLine, DECK_HALF, 0, 2.4);
    const planks = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { const t = 150 + Math.random() * 34; g.fillStyle = `rgb(${t + 24},${t - 2},${t - 42})`; g.fillRect(i * 16, 0, 16, h); g.fillStyle = 'rgba(70,45,20,.5)'; g.fillRect(i * 16, 0, 1.4, h); for (let k = 0; k < 2; k++) { g.fillStyle = 'rgba(70,45,20,.35)'; g.fillRect(i * 16, Math.random() * h, 16, 1.2); } } });
    layer(S, flat(0xffffff, planks), -18);
    // the flat layers above write no depth, so the sea and the sand's underside could show through them at a low angle: one unseen sheet over all the ground closes that off
    const C = new Soup(); fill(C, landTo(-1100, -1100, 1500), 0, 9); ribbon(C, deckLine, DECK_HALF, 0, 2.4); const cap = new THREE.Mesh(faceSun(C).geo(), new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })); cap.renderOrder = -17; cap.frustumCulled = false; cap.matrixAutoUpdate = false; group.add(cap);
    // …and the same sheet again, drawn as nothing but the shadows that fall on it (the flat layers are unlit colour, so they cannot take shadows themselves)
    { const V = new Soup(); fill(V, landTo(-1100, -1100, 1500), 0, 83); ribbon(V, deckLine, DECK_HALF, 0, 61); const tex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); let seed = 77; const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
        for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, rad = 18 + r() * 60, dark = i % 2 === 0; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad); gr.addColorStop(0, dark ? 'rgba(70,52,26,.11)' : 'rgba(255,250,232,.10)'); gr.addColorStop(1, dark ? 'rgba(70,52,26,0)' : 'rgba(255,250,232,0)'); g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2); } } });
      const m = new THREE.Mesh(V.geo(), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.renderOrder = -17; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'mottle'; group.add(m); }
    const shade = new THREE.Mesh(cap.geometry, new THREE.ShadowMaterial({ opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); shade.receiveShadow = true; shade.renderOrder = -16; shade.frustumCulled = false; shade.matrixAutoUpdate = false; shade.name = 'shade'; group.add(shade); }

  // ---------- buildings: every footprint as a block (houses get a pitched roof) ----------
  const HOUSES = [];   // every house as it was built: outline, eaves height, colours, roof. houses.js adds the porch, the door and the dormer
  const spot = (x, y, k = 0) => { const q = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };   // a number that belongs to a place: always the same there, and no turn of the dice
  // a low pitched roof over any outline: a ridge along the middle of the house, and every wall's eave rising to it. False if the outline has no clear middle (it keeps its flat lid)
  const pitched = (RF, pts, h, rc) => { const n = pts.length / 2, z = [0, 0]; let ax = [1, 0], Lmax = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, dx = pts[2 * j] - pts[2 * i], dy = pts[2 * j + 1] - pts[2 * i + 1], L = Math.hypot(dx, dy); if (L > Lmax) { Lmax = L; ax = [dx / L, dy / L]; } }
    let bx = [-ax[1], ax[0]], s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (let i = 0; i < n; i++) { const s = pts[2 * i] * ax[0] + pts[2 * i + 1] * ax[1], t = pts[2 * i] * bx[0] + pts[2 * i + 1] * bx[1]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    let c = [ax[0] * (s0 + s1) / 2 + bx[0] * (t0 + t1) / 2, ax[1] * (s0 + s1) / 2 + bx[1] * (t0 + t1) / 2]; if (!inPoly(c[0], c[1], pts)) { c = [0, 0]; for (let i = 0; i < n; i++) { c[0] += pts[2 * i] / n; c[1] += pts[2 * i + 1] / n; } if (!inPoly(c[0], c[1], pts)) return false; }
    const reach = d => { let r = 0; while (r < 40 && inPoly(c[0] + d[0] * (r + 0.5), c[1] + d[1] * (r + 0.5), pts)) r += 0.5; return r; }; let aL = Math.min(reach(ax), reach([-ax[0], -ax[1]])), bL = Math.min(reach(bx), reach([-bx[0], -bx[1]]));
    if (bL > aL) { [ax, bx] = [bx, ax]; [aL, bL] = [bL, aL]; } if (bL < 1.5) return false; const rh = Math.min(bL * 0.5, 3.4), rl = Math.max(0, aL - bL * 0.9), turn = polyArea(pts) >= 0 ? 1 : -1, O = [];
    for (let i = 0; i < n; i++) { const p = (i + n - 1) % n, q = (i + 1) % n, ux = pts[2 * i] - pts[2 * p], uy = pts[2 * i + 1] - pts[2 * p + 1], vx = pts[2 * q] - pts[2 * i], vy = pts[2 * q + 1] - pts[2 * i + 1], ul = Math.hypot(ux, uy) || 1, vl = Math.hypot(vx, vy) || 1, n0 = [uy / ul * turn, -ux / ul * turn], n1 = [vy / vl * turn, -vx / vl * turn], m = [n0[0] + n1[0], n0[1] + n1[1]], ml = Math.hypot(m[0], m[1]) || 1, k = 0.35 / Math.max(0.35, (m[0] * n0[0] + m[1] * n0[1]) / ml); O.push([pts[2 * i] + m[0] / ml * k, pts[2 * i + 1] + m[1] / ml * k]); }   // the eaves: the outline pushed out a little
    const top = q => { const t = clamp((q[0] - c[0]) * ax[0] + (q[1] - c[1]) * ax[1], -rl, rl); return [t, P3(c[0] + ax[0] * t, c[1] + ax[1] * t, h + rh)]; };
    for (let i = 0; i < n; i++) { const A = O[i], B = O[(i + 1) % n], [ta, Ra] = top(A), [tb, Rb] = top(B), end = Math.abs((B[0] - A[0]) * ax[0] + (B[1] - A[1]) * ax[1]) < Math.abs((B[0] - A[0]) * bx[0] + (B[1] - A[1]) * bx[1]), col = end ? rc.map(x => x * 0.9) : rc;
      if (Math.abs(ta - tb) < 1e-4) RF.tri(P3(A[0], A[1], h), P3(B[0], B[1], h), Ra, z, z, z, col); else RF.quad(P3(A[0], A[1], h), P3(B[0], B[1], h), Rb, Ra, z, z, z, z, col); } return true; };
  const WALL = { house: new Soup(), brick: new Soup(), modern: new Soup(), store: new Soup() }, ROOF = new Soup();
  const PAL = { house: ['#f1e9d8', '#e9dcc2', '#dfe6e3', '#cfdfe6', '#e7d3c0', '#d9e2cc', '#f3e7c7', '#e4cdc4', '#c9d3d9', '#efe9e1', '#d8c9b0', '#bfcfc4'], brick: ['#b9694f', '#a85c44', '#c27a5c', '#9c5a48', '#c9a57e', '#b88a66', '#8f5445', '#d2b48c', '#a36a52'], modern: ['#dfe3e6', '#c9d2d8', '#e8e2d6', '#b9c4cc', '#d6cdbf', '#f0ece4'], roof: ['#6b6e74', '#7a6a60', '#5f6468', '#8a5d50', '#73787a', '#665a52'] };
  const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, pick = a => a[(rnd() * a.length) | 0], AWNINGS = ['#b9281a', '#1f4f8f', '#2f6b5e', '#23272c', '#c98a1b', '#7a2d5e', '#0f6f86', '#e9dcc2'];
  const TALL = [[392, 302, 58, 'modern'], [257, 450, 27, 'brick'], [386, 650, 31, 'brick'], [428, -68, 15, 'modern'], [400, 993, 62, 'modern'], [300, 76, 7, 'brick'], [247, 404, 9, 'brick']];   // known ones: [u, v, height, look]
  const SCRAP = { house: new Soup(), brick: new Soup(), modern: new Soup(), store: new Soup() }, SCRAPR = new Soup();   // a claimed outline (see CLAIM) is still worked through here, into these throw-away piles: that keeps every random choice for the REST of the town exactly as it was before the kit existed
  // west = 1: worked through as before, into the throw-away piles (so the dice fall as they always did) · west = 2: built for real, as a house, on dice of its own
  const putUp = (f, west) => { const ghost = f.ghost || west === 1, WL = ghost ? SCRAP : WALL, RF = ghost ? SCRAPR : ROOF, ob = ghost ? {} : f.ob, pts = f.pts, bb = f.bb, cu = (bb[0] + bb[2]) / 2, cv = (bb[1] + bb[3]) / 2, area = f.area;
    const downtown = cu < -60 && cv < -330 && cu > -700 && west !== 2, front = cu > 322, isRect = pts.length === 8; let style = downtown ? 'brick' : front ? 'modern' : area > 700 ? 'brick' : 'house', h = f.h || 0;
    if (!h) h = style === 'house' ? 5.6 + rnd() * 3.2 : downtown ? 8 + Math.floor(rnd() * 3) * 3.2 : area > 2500 ? 13 : area > 900 ? 10 : 6.5 + rnd() * 3;
    for (const [tu, tv, th, ts] of TALL) if (inPoly(tu, tv, pts)) { h = th; style = ts; }
    ob.h = h;
    const wc = hex(pick(PAL[style])), W = WL[style], n = pts.length / 2, shop = (downtown || front) && h > 5.5, sc = wc.map(x => 0.45 + x * 0.55), turn = polyArea(pts) >= 0 ? 1 : -1, SHOP = 4.3, trim = wc.map(x => 0.5 + x * 0.46), z2 = [0, 0];
    if (shop) { h = Math.max(h, SHOP + 3.1); ob.h = h; ob.signY = SHOP + 0.15; }
    // a band standing proud of a wall from a to b (n = the way out): its face, its top and its underside
    const ledge = (a, b, nx, ny, y0, y1, out, col) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L * out, ty = (b[1] - a[1]) / L * out, a0 = [a[0] - tx, a[1] - ty], b0 = [b[0] + tx, b[1] + ty], a1 = [a0[0] + nx * out, a0[1] + ny * out], b1 = [b0[0] + nx * out, b0[1] + ny * out], lo = col.map(x => x * 0.78);
      RF.quad(P3(a1[0], a1[1], y0), P3(b1[0], b1[1], y0), P3(b1[0], b1[1], y1), P3(a1[0], a1[1], y1), z2, z2, z2, z2, col); RF.quad(P3(a0[0], a0[1], y1), P3(b0[0], b0[1], y1), P3(b1[0], b1[1], y1), P3(a1[0], a1[1], y1), z2, z2, z2, z2, col); RF.quad(P3(a1[0], a1[1], y0), P3(b1[0], b1[1], y0), P3(b0[0], b0[1], y0), P3(a0[0], a0[1], y0), z2, z2, z2, z2, lo); };
    for (let i = 0; i < n; i++) { const a = [pts[2 * i], pts[2 * i + 1]], b = [pts[(2 * i + 2) % (2 * n)], pts[(2 * i + 3) % (2 * n)]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3) continue; const bays = Math.max(1, Math.round(len / 3.4)), y0 = shop ? SHOP : 0, fl = Math.max(1, Math.round((h - y0) / 3.1)), nx = (b[1] - a[1]) / len * turn, ny = -(b[0] - a[0]) / len * turn;
      W.quadG(P3(a[0], a[1], y0), P3(b[0], b[1], y0), P3(b[0], b[1], h), P3(a[0], a[1], h), [0, 0], [bays, 0], [bays, fl], [0, fl], wc.map(x => x * (shop ? 0.94 : 0.8)), wc.map(x => Math.min(1, x * 1.04)));   // a little darker toward the ground
      if (style !== 'house' && h > 6 && len > 1.2) ledge(a, b, nx, ny, h - 0.12, h + 0.3, 0.32, trim);
      if (shop) { const nb = Math.max(1, Math.round(len / 6)); WL.store.quad(P3(a[0], a[1], 0), P3(b[0], b[1], 0), P3(b[0], b[1], y0), P3(a[0], a[1], y0), [0, 0], [nb, 0], [nb, 1], [0, 1], sc); if (len > 1.2) ledge(a, b, nx, ny, y0 - 0.04, y0 + 0.2, 0.16, trim);
        // an awning over each shop bay, where the wall looks onto a street or the boardwalk
        const mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2; if (len >= 5 && onWay(mu + nx * 5, mv + ny * 5, 3)) { const bl = len / nb, tx = (b[0] - a[0]) / len, ty = (b[1] - a[1]) / len, at = (d, o) => [a[0] + tx * d + nx * o, a[1] + ty * d + ny * o];
          for (let j = 0; j < nb; j++) { if (rnd() < 0.3) continue; const col = hex(pick(AWNINGS)), s0 = j * bl + bl * 0.1, s1 = (j + 1) * bl - bl * 0.1, yW = 3.6, yE = 3.08, yV = 2.82, out = 1.5, P = (d, o, y) => { const q = at(d, o); return P3(q[0], q[1], y); }, dk = col.map(x => x * 0.8);
            RF.quad(P(s0, 0.05, yW), P(s1, 0.05, yW), P(s1, out, yE), P(s0, out, yE), z2, z2, z2, z2, col); RF.quad(P(s0, out, yE), P(s1, out, yE), P(s1, out, yV), P(s0, out, yV), z2, z2, z2, z2, dk); for (const e of [s0, s1]) RF.tri(P(e, 0.05, yW), P(e, out, yE), P(e, 0.05, yE), z2, z2, z2, dk); } } } }
    const rc = hex(pick(PAL.roof));
    let roofInfo = null;
    if (style === 'house' && isRect && area < 330) {   // a roof over the box: gabled, hipped, or a low hip with wide eaves. Which one is worked out from where the house stands, not rolled, so the dice fall as they always did
      const e0 = [pts[2] - pts[0], pts[3] - pts[1]], e1 = [pts[4] - pts[2], pts[5] - pts[3]], l0 = Math.hypot(...e0), l1 = Math.hypot(...e1), longFirst = l0 >= l1, a = (longFirst ? l0 : l1) / 2, b = (longFirst ? l1 : l0) / 2, ax = longFirst ? [e0[0] / l0, e0[1] / l0] : [e1[0] / l1, e1[1] / l1];
      const k = spot(cu, cv, 1), form = k < 0.5 ? 'gable' : k < 0.8 ? 'hip' : 'low', ov = form === 'low' ? 0.55 : 0.35, rh = form === 'gable' ? Math.min(b * 0.85, 4.6) : form === 'low' ? b * 0.46 : b * 0.62, rl = form === 'gable' ? a + ov : Math.max(0, a - b * 0.9);
      const c = [cu, cv], bx = [-ax[1], ax[0]], pt = (s, t, y) => P3(c[0] + ax[0] * s + bx[0] * t, c[1] + ax[1] * s + bx[1] * t, y), A = a + ov, B = b + ov;
      const e = [pt(-A, -B, h), pt(A, -B, h), pt(A, B, h), pt(-A, B, h)], r0 = pt(-rl, 0, h + rh), r1 = pt(rl, 0, h + rh), z = [0, 0];
      RF.quad(e[0], e[1], r1, r0, z, z, z, z, rc); RF.quad(e[2], e[3], r0, r1, z, z, z, z, rc);
      if (form === 'gable') { const gc = wc.map(x => x * 0.93); for (const sg of [-1, 1]) RF.tri(pt(sg * a, -b, h), pt(sg * a, b, h), pt(sg * a, 0, h + rh), z, z, z, gc); }   // the two gable ends, in the wall's colour
      else { RF.tri(e[1], e[2], r1, z, z, z, rc.map(x => x * 0.9)); RF.tri(e[3], e[0], r0, z, z, z, rc.map(x => x * 0.9)); }
      roofInfo = { form, c, ax, a, b, rh, B };
      if (rnd() < 0.7) { const s = rl * (rnd() < 0.5 ? 0.6 : -0.6), t = b * 0.22, k0 = hex('#8a4b3a'), k1 = k0.map(x => x * 0.8), y0c = h + rh * 0.5, y1c = h + rh + 0.75, q = [pt(s - 0.32, t - 0.32, 0), pt(s + 0.32, t - 0.32, 0), pt(s + 0.32, t + 0.32, 0), pt(s - 0.32, t + 0.32, 0)], up = (p3, y) => [p3[0], y, p3[2]];   // a brick chimney
        for (let i = 0; i < 4; i++) RF.quad(up(q[i], y0c), up(q[(i + 1) % 4], y0c), up(q[(i + 1) % 4], y1c), up(q[i], y1c), z, z, z, z, i % 2 ? k0 : k1); RF.quad(up(q[0], y1c), up(q[1], y1c), up(q[2], y1c), up(q[3], y1c), z, z, z, z, k1); }
    } else if (style === 'house' && pitched(RF, pts, h, rc)) { roofInfo = { form: 'fan' };
    } else { const c = []; for (let i = 0; i < pts.length; i += 2) c.push(new THREE.Vector2(pts[i], pts[i + 1])); const flatc = style === 'house' ? rc : hex(pick(['#8f9296', '#a09a90', '#7f8488', '#b3ada2'])); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(c, [])) RF.tri(P3(c[i].x, c[i].y, h), P3(c[j].x, c[j].y, h), P3(c[k].x, c[k].y, h), [0, 0], [0, 0], [0, 0], flatc);
      if (style !== 'house' && h > 6) { const pc = wc.map(x => x * 0.82); for (let i = 0; i < n; i++) { const a = [pts[2 * i], pts[2 * i + 1]], b = [pts[(2 * i + 2) % (2 * n)], pts[(2 * i + 3) % (2 * n)]]; RF.quad(P3(a[0], a[1], h), P3(b[0], b[1], h), P3(b[0], b[1], h + 0.7), P3(a[0], a[1], h + 0.7), [0, 0], [0, 0], [0, 0], [0, 0], pc); }
        // things on the roof: air handlers and stair heads, so the skyline is not a row of lids
        for (let k = area > 1500 ? 3 : area > 600 ? 2 : area > 220 ? 1 : 0, tries = 0; k > 0 && tries < 14; tries++) { const w2 = 0.9 + rnd() * 1.1, d2 = 0.8 + rnd() * 0.8, x = lerp(bb[0], bb[2], 0.15 + rnd() * 0.7), y = lerp(bb[1], bb[3], 0.15 + rnd() * 0.7), hh = 1 + rnd() * 1.6; if (![[-w2, -d2], [w2, -d2], [w2, d2], [-w2, d2]].every(([dx, dy]) => inPoly(x + dx * 1.6, y + dy * 1.6, pts))) continue; k--;
          const g0 = hex(pick(['#9aa0a6', '#7d8388', '#b8b2a7', '#6f7377'])), g1 = g0.map(v => v * 0.8), q = [[x - w2, y - d2], [x + w2, y - d2], [x + w2, y + d2], [x - w2, y + d2]]; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; RF.quad(P3(a[0], a[1], h), P3(b[0], b[1], h), P3(b[0], b[1], h + hh), P3(a[0], a[1], h + hh), z2, z2, z2, z2, i % 2 ? g0 : g1); } RF.quad(P3(q[0][0], q[0][1], h + hh), P3(q[1][0], q[1][1], h + hh), P3(q[2][0], q[2][1], h + hh), P3(q[3][0], q[3][1], h + hh), z2, z2, z2, z2, g0); } } } 
    if (!ghost && style === 'house') HOUSES.push({ pts, bb, h, area, wall: wc, roofC: rc, roof: roofInfo, ob }); };
  // west of the tracks, the house-sized outlines inside the downtown box are houses, not shops (1 Dec 2026)
  ORDER.forEach(f => { const cu = (f.bb[0] + f.bb[2]) / 2, cv = (f.bb[1] + f.bb[3]) / 2; if (!f.ghost && cu < -598 && cu > -700 && cv < -330 && f.area < 420) { putUp(f, 1); const keep = rnd; rnd = dice(((Math.round(cu * 7) * 73856093) ^ (Math.round(cv * 7) * 19349663)) >>> 0); putUp(f, 2); rnd = keep; } else putUp(f); });
  const win = (wall, frame, glass, sill) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); if (sill) { g.fillStyle = sill; for (let y = 8; y < h; y += 12) g.fillRect(0, y, w, 1); } g.fillStyle = frame; g.fillRect(34, 26, 60, 72); g.fillStyle = glass; g.fillRect(39, 31, 50, 62); g.fillStyle = frame; g.fillRect(62, 31, 4, 62); g.fillRect(39, 59, 50, 4); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(41, 33, 18, 24); });
  const TEX = { house: win('#e9e7e2', '#ffffff', '#5b7890', 'rgba(0,0,0,.07)'),   // (the wall a shade under white, so the white window trim shows on a painted house)
    brick: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#f2ece6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.09)'; for (let y = 0; y < h; y += 8) { g.fillRect(0, y, w, 1); for (let x = (y / 8) % 2 ? 0 : 8; x < w; x += 16) g.fillRect(x, y, 1, 8); } g.fillStyle = '#e9e2d6'; g.fillRect(36, 28, 56, 70); g.fillStyle = '#44586b'; g.fillRect(40, 32, 48, 62); g.fillStyle = '#e9e2d6'; g.fillRect(62, 32, 3, 62); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(42, 34, 18, 22); }),
    modern: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#6f8fa6'; g.fillRect(8, 30, 112, 66); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(8, 30, 112, 16); g.fillStyle = '#ffffff'; g.fillRect(62, 30, 4, 66); }),
    store: canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f4efe8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f3a44'; g.fillRect(14, 34, 150, 86); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(14, 34, 150, 30); g.fillStyle = '#3a2c22'; g.fillRect(186, 40, 52, 88); g.fillStyle = '#58697a'; g.fillRect(193, 48, 38, 50); g.fillStyle = '#23272c'; g.fillRect(0, 6, w, 20); }) };
  for (const k of Object.keys(WALL)) if (WALL[k].p.length) { const m = new THREE.Mesh(WALL[k].geo(), new THREE.MeshLambertMaterial({ map: TEX[k], vertexColors: true })); m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); }
  { const m = new THREE.Mesh(faceSun(ROOF).geo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); }

  // ---------- crosswalks: zebra stripes where a street ends at another one ----------
  { const Z = new Soup(); for (const s of streets) { if (s.half < 3.4) continue; const p = s.pts, n = p.length; for (const end of [0, 1]) { const i0 = end ? n - 2 : 0, i1 = end ? n - 4 : 2; if (i1 < 0 || i1 >= n) continue; const ex = p[i0], ey = p[i0 + 1]; let dx = p[i1] - ex, dy = p[i1 + 1] - ey; const L = Math.hypot(dx, dy); if (L < 12) continue; dx /= L; dy /= L; if (ex < BOUNDS.u0 || ex > 505 || ey < BOUNDS.v0 || ey > BOUNDS.v1) continue;
        let cross = null; for (const t of streets) { if (t === s) continue; const q = t.pts; for (let j = 0; j + 3 < q.length; j += 2) { if (segDist(ex, ey, q[j], q[j + 1], q[j + 2], q[j + 3]) > t.half * 0.5 + 1.5) continue; const tx = q[j + 2] - q[j], ty = q[j + 3] - q[j + 1], tl = Math.hypot(tx, ty) || 1; if (Math.abs((tx * dx + ty * dy) / tl) > 0.82) continue; if (!cross || t.half > cross.half) cross = t; break; } }   // (a street running the same way is this road carrying on, not a crossing)
        if (!cross) continue; const d0 = cross.half + 1.3, cx = ex + dx * (d0 + 1.25), cy = ey + dy * (d0 + 1.25), nx = -dy, ny = dx; if (d0 + 3 > L) continue;
        for (let w = -s.half + 0.55; w <= s.half - 0.55; w += 0.95) { const a = [cx + nx * w, cy + ny * w]; Z.quad(P3(a[0] - dx * 1.25 - nx * 0.24, a[1] - dy * 1.25 - ny * 0.24, 0.02), P3(a[0] + dx * 1.25 - nx * 0.24, a[1] + dy * 1.25 - ny * 0.24, 0.02), P3(a[0] + dx * 1.25 + nx * 0.24, a[1] + dy * 1.25 + ny * 0.24, 0.02), P3(a[0] - dx * 1.25 + nx * 0.24, a[1] - dy * 1.25 + ny * 0.24, 0.02), [0, 0], [1, 0], [1, 1], [0, 1]); } } }
    layer(Z, flat(0xe9e7df), -20); }

  // ---------- trees: along the residential streets and in the parks ----------
  // Only their places are settled here (and that the visitor walks round the trunks). The trees themselves are grown in trees.js.
  const TREES = [];
  { const spots = [], CLEAR = [[247.5, 379, 13]], OPEN = [[317.8, 78, 1.5], [-599.2, 513.1, 1.5], [-57.3, 868.6, 3], [-75.8, 38.7, 1.5], [-127, 229.9, 1.5]];   // [u, v, radius]: no trees here (CLEAR: the Asbury Lanes marquee · OPEN: in front of Porta's door, the Memorial Drive shop signs, the St. Laurent's porch, the Methodist church's steps and the Baptist church's great window)
    const LAWN = [[7, 13]];   // [park, metres]: an open lawn, where only the trees within that distance of its edge stay (Bradley Park, in front of Convention Hall)
    const toEdge = (u, v, p) => { let best = 1e9; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], t = clamp(((u - p[i]) * dx + (v - p[i + 1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); best = Math.min(best, Math.hypot(u - p[i] - dx * t, v - p[i + 1] - dy * t)); } return best; };
    for (const s of streets) { if (s.k !== 'm' && s.k !== 't') continue; const p = s.pts; let carry = 5 + rnd() * 6;
      for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 1) continue; const tx = dx / L, ty = dy / L, off = s.half + s.side - 0.9;
        for (let d = carry; d < L; d += 17 + rnd() * 5) for (const sd of [-1, 1]) { const u = p[i] + tx * d - ty * sd * off, v = p[i + 1] + ty * d + tx * sd * off; if (u > 318 || u < BOUNDS.u0 - 30 || v < -790 || v > 1150 || (u < -60 && v < -380 && u > -650)) continue; if (blocked(u, v, 2.2) || inLake(u, v) || onRoad(u, v, 0.4)) continue; spots.push([u, v, 0.8 + rnd() * 0.5, s.name || '', -1]); }
        carry = 6; } }
    D.PARKS.forEach((p, pi) => { const bb = bbOf(p), n = Math.min(60, Math.abs(polyArea(p)) / 420); for (let got = 0, tries = 0; got < n && tries < n * 8; tries++) { const u = lerp(bb[0], bb[2], rnd()), v = lerp(bb[1], bb[3], rnd()); if (!inPoly(u, v, p) || inLake(u, v) || blocked(u, v, 3) || onRoad(u, v, 3) || u > 440) continue; spots.push([u, v, 0.9 + rnd() * 0.7, '', pi]); got++; } });
    for (let i = spots.length - 1; i >= 0; i--) if (CLEAR.some(([cu, cv, r]) => Math.hypot(spots[i][0] - cu, spots[i][1] - cv) < r)) spots.splice(i, 1);   // keep a landmark's front open
    const greens = [0x5d9a4e, 0x6aa85a, 0x4f8c47, 0x79b262, 0x5b9e63];
    spots.forEach(([u, v, s, street, park]) => { const rot = rnd() * 6.28; pick(greens); if (OPEN.some(([cu, cv, r]) => Math.hypot(u - cu, v - cv) < r) || LAWN.some(([pi, m]) => park === pi && toEdge(u, v, D.PARKS[pi]) > m)) return; TREES.push({ u, v, s, rot, street, park }); addObstacle([u - 0.25, v - 0.25, u + 0.25, v - 0.25, u + 0.25, v + 0.25, u - 0.25, v + 0.25], 'f', 3); }); }   // (every place still takes its two turns of the dice, an OPEN or a LAWN one too, so the rest of town comes out as it always did)

  // ---------- street lamps along the main streets ----------
  { const spots = []; for (const s of streets) { if (s.k !== 'p' && s.k !== 's') continue; const p = s.pts; let d0 = 14, side = 1;
      for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 1) continue; const tx = dx / L, ty = dy / L, off = s.half + 0.75;
        for (; d0 < L; d0 += 36, side = -side) { const u = p[i] + tx * d0 - ty * side * off, v = p[i + 1] + ty * d0 + tx * side * off; if (u > 470 || u < BOUNDS.u0 || v < BOUNDS.v0 || v > BOUNDS.v1 || blocked(u, v, 0.7) || inLake(u, v) || onRoad(u, v, 0.2)) continue; spots.push([u, v, Math.atan2(-ty * side, -tx * side)]); } d0 -= L; } }
    const g = mergeGeometries([new THREE.CylinderGeometry(0.07, 0.11, 6.2, 6).translate(0, 3.1, 0), new THREE.BoxGeometry(0.09, 0.09, 1.7).translate(0, 6.15, -0.8), new THREE.BoxGeometry(0.26, 0.12, 0.6).translate(0, 6.08, -1.5)]);
    const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0x3a3f45 }), spots.length), M = new THREE.Matrix4(); spots.forEach(([u, v, a], i) => { M.makeRotationY(a).setPosition(u, 0, -v); m.setMatrixAt(i, M); addObstacle([u - 0.2, v - 0.2, u + 0.2, v - 0.2, u + 0.2, v + 0.2, u - 0.2, v + 0.2], 'f', 6); }); m.frustumCulled = false; group.add(m); }

  // ---------- boardwalk furniture: the beach rail (open at every avenue), lamps, benches ----------
  const railGaps = [];   // [v] where the rail opens onto the sand
  { const ends = new Set(); for (const s of streets) { if (!s.name || !/Avenue/.test(s.name)) continue; const p = s.pts; for (const i of [0, p.length - 2]) if (p[i] > 420 && p[i + 1] > -160 && p[i + 1] < 1120) ends.add(Math.round(p[i + 1] / 15) * 15); }
    for (const v of [...ends].sort((a, b) => a - b)) if (!railGaps.some(g => Math.abs(g - v) < 25)) railGaps.push(v); for (const v of [-560, -470, -320, -255, 60, 200, 300, 430, 660, 720, 800, 930, 1050]) if (!railGaps.some(g => Math.abs(g - v) < 40)) railGaps.push(v); }
  const closed = v => (v > 503 && v < 588) || (v > -207 && v < -130);   // Convention Hall + the Casino stand on the beach side there
  { const posts = [], rails = []; let run = null;
    for (let v = -700; v <= 1118; v += 3) { const open = closed(v) || railGaps.some(g => Math.abs(g - v) < 5), u = bwEdge(v) - 0.25;
      if (!open) { posts.push([u, v]); if (!run) run = [u, v, u, v]; run[2] = u; run[3] = v; } else if (run) { if (run[3] > run[1]) rails.push(run); run = null; } } if (run && run[3] > run[1]) rails.push(run);
    const M = new THREE.Matrix4(), white = new THREE.MeshLambertMaterial({ color: 0xeef0f1, side: THREE.DoubleSide });
    const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1.15, 0.14).translate(0, 0.575, 0), white, posts.length); posts.forEach(([u, v], i) => { M.makeTranslation(u, 0, -v); pm.setMatrixAt(i, M); }); pm.frustumCulled = false; group.add(pm);
    const RS = new Soup(); for (const [u0, v0, u1, v1] of rails) { for (const y of [0.55, 1.1]) RS.quad(P3(u0, v0, y), P3(u1, v1, y), P3(u1, v1, y + 0.08), P3(u0, v0, y + 0.08), [0, 0], [1, 0], [1, 1], [0, 1]); RS.quad(P3(u0 - 0.07, v0, 1.18), P3(u1 - 0.07, v1, 1.18), P3(u1 + 0.07, v1, 1.18), P3(u0 + 0.07, v0, 1.18), [0, 0], [1, 0], [1, 1], [0, 1]);
      addObstacle([u0 - 0.15, v0, u0 + 0.15, v0, u1 + 0.15, v1, u1 - 0.15, v1], 'f', 1.2); }
    const rm = new THREE.Mesh(RS.geo(), white); rm.frustumCulled = false; rm.matrixAutoUpdate = false; group.add(rm);
    const lamps = [], benches = []; for (let v = -690; v <= 1110; v += 26) { if (closed(v)) continue; lamps.push([bwEdge(v) - 0.75, v]); if (!railGaps.some(g => Math.abs(g - (v + 13)) < 8) && !closed(v + 13)) benches.push([bwEdge(v + 13) - 1.5, v + 13]); }
    const lampG = mergeGeometries([new THREE.CylinderGeometry(0.08, 0.12, 4.0, 6).translate(0, 2.0, 0), new THREE.BoxGeometry(0.1, 0.1, 1.5).translate(0, 4.0, 0), new THREE.CylinderGeometry(0.2, 0.1, 0.22, 8).translate(0, 4.1, 0.7), new THREE.CylinderGeometry(0.2, 0.1, 0.22, 8).translate(0, 4.1, -0.7)]);
    const lm = new THREE.InstancedMesh(lampG, new THREE.MeshLambertMaterial({ color: 0x2f5a52 }), lamps.length); lamps.forEach(([u, v], i) => { M.makeTranslation(u, 0, -v); lm.setMatrixAt(i, M); }); lm.frustumCulled = false; group.add(lm);
    const globeG = mergeGeometries([new THREE.SphereGeometry(0.3, 10, 8).translate(0, 4.45, 0.7), new THREE.SphereGeometry(0.3, 10, 8).translate(0, 4.45, -0.7)]);
    const globe = new THREE.InstancedMesh(globeG, new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), lamps.length); lamps.forEach(([u, v], i) => { M.makeTranslation(u, 0, -v); globe.setMatrixAt(i, M); }); globe.frustumCulled = false; group.add(globe);
    const benchG = mergeGeometries([new THREE.BoxGeometry(0.5, 0.07, 1.9).translate(0, 0.46, 0), new THREE.BoxGeometry(0.07, 0.5, 1.9).translate(-0.24, 0.74, 0), new THREE.BoxGeometry(0.42, 0.44, 0.08).translate(0, 0.22, 0.8), new THREE.BoxGeometry(0.42, 0.44, 0.08).translate(0, 0.22, -0.8)]);
    const bm = new THREE.InstancedMesh(benchG, new THREE.MeshLambertMaterial({ color: 0x2e6b63 }), benches.length); benches.forEach(([u, v], i) => { M.makeTranslation(u, 0, -v); bm.setMatrixAt(i, M); }); bm.frustumCulled = false; group.add(bm);
    for (const [u, v] of benches) addObstacle([u - 0.4, v - 1, u + 0.4, v - 1, u + 0.4, v + 1, u - 0.4, v + 1], 'f', 1);
    // a banner on every lamp post, and planters along the rail
    const ban = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 1.7).translate(-0.47, 3.0, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), lamps.length), bc = new THREE.Color(), BAN = [0xec3013, 0x1f6fd6, 0xf2b90f, 0x0f8f86, 0xd6218f]; lamps.forEach(([u, v], i) => { M.makeTranslation(u, 0, -v); ban.setMatrixAt(i, M); ban.setColorAt(i, bc.setHex(BAN[i % BAN.length])); }); ban.frustumCulled = false; group.add(ban);
    const plants = []; for (const [, v] of lamps) { const pv = v + 6.5; if (closed(pv) || railGaps.some(g => Math.abs(g - pv) < 7)) continue; plants.push([bwEdge(pv) - 1.25, pv]); }
    const pot = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.62, 1.1).translate(0, 0.31, 0), new THREE.MeshLambertMaterial({ color: 0x4a4f55 }), plants.length), bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.64, 0).scale(1, 0.8, 1).translate(0, 0.98, 0), new THREE.MeshLambertMaterial({ color: 0x4f9a4a, flatShading: true }), plants.length);
    plants.forEach(([u, v], i) => { M.makeRotationY(i * 1.3).setPosition(u, 0, -v); pot.setMatrixAt(i, M); bush.setMatrixAt(i, M); addObstacle([u - 0.6, v - 0.6, u + 0.6, v - 0.6, u + 0.6, v + 0.6, u - 0.6, v + 0.6], 'f', 1.2); }); pot.frustumCulled = bush.frustumCulled = false; group.add(pot, bush); }

  // ---------- beach life: umbrellas, towels, lifeguard stands ----------
  { const um = [], lg = []; for (let v = -560; v < 1100; v += 9) { const e = bwEdge(v), dsh = shore(v) - e; if (closed(v)) continue; for (let k = 0; k < 2; k++) if (rnd() < 0.5) { const d = 9 + rnd() * (dsh - 16); um.push([e + d, v + rnd() * 7, beachY(d, dsh)]); } }
    for (let v = -520; v < 1100; v += 150) { const e = bwEdge(v), dsh = shore(v) - e; lg.push([e + dsh - 9, v, beachY(dsh - 9, dsh)]); }
    const cols = [0xe4572e, 0x17bebb, 0xffc914, 0x2e86ab, 0xf26ca7, 0xffffff, 0x76b041], M = new THREE.Matrix4(), c = new THREE.Color();
    const top = new THREE.InstancedMesh(new THREE.ConeGeometry(1.5, 0.55, 8, 1, true).translate(0, 2.05, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true }), um.length), pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 5).translate(0, 1.1, 0), new THREE.MeshLambertMaterial({ color: 0xdddddd }), um.length);
    const towel = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.03, 1.8).translate(0.9, 0.03, 0.2), new THREE.MeshLambertMaterial({ color: 0xffffff }), um.length);
    um.forEach(([u, v, y], i) => { M.makeRotationZ((rnd() - 0.5) * 0.25).setPosition(u, y, -v); top.setMatrixAt(i, M); pole.setMatrixAt(i, M); top.setColorAt(i, c.setHex(pick(cols))); M.makeRotationY(rnd() * 3).setPosition(u, y, -v); towel.setMatrixAt(i, M); towel.setColorAt(i, c.setHex(pick(cols))); });
    top.frustumCulled = pole.frustumCulled = towel.frustumCulled = false; group.add(top, pole, towel);
    const lgG = mergeGeometries([new THREE.BoxGeometry(1.6, 0.1, 1.6).translate(0, 1.9, 0), new THREE.BoxGeometry(1.6, 1.0, 0.08).translate(0, 2.45, -0.76), new THREE.BoxGeometry(0.08, 0.7, 1.6).translate(-0.76, 2.3, 0), new THREE.BoxGeometry(0.08, 0.7, 1.6).translate(0.76, 2.3, 0), ...[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([x, z]) => new THREE.BoxGeometry(0.1, 1.9, 0.1).translate(x, 0.95, z))]);
    const lgm = new THREE.InstancedMesh(lgG, new THREE.MeshLambertMaterial({ color: 0xf4f1e8 }), lg.length); lg.forEach(([u, v, y], i) => { M.makeRotationY(Math.PI / 2).setPosition(u, y, -v); lgm.setMatrixAt(i, M); }); lgm.frustumCulled = false; group.add(lgm);
    for (const [u, v] of lg) addObstacle([u - 0.9, v - 0.9, u + 0.9, v - 0.9, u + 0.9, v + 0.9, u - 0.9, v + 0.9], 'f', 3); }

  const tick = t => { const w = Math.sin(t * 0.55); foam.position.x = w * 1.6 + 0.4; sea.position.y = SEA_Y + w * 0.07; foam.position.y = w * 0.07; foam.material.opacity = 0.55 + 0.3 * Math.abs(Math.cos(t * 0.55)); const sw = foam.userData.swell; sw.position.x = -((t * 1.4) % 30); sw.material.opacity = 0.12 + 0.25 * (1 - ((t * 1.4) % 30) / 30); };
  // Contact shade: a soft dark edge on the ground along every wall, so buildings sit on the ground instead of floating over it. Call once, when every building is in.
  function finish() { const A = new Soup(), Wd = 1.7; for (const o of obstacles) { if (o.kind !== 'b' && o.kind !== 'h') continue; const p = o.pts, n = p.length / 2, turn = polyArea(p) >= 0 ? 1 : -1;
      for (let i = 0; i < n; i++) { const a = [p[2 * i], p[2 * i + 1]], b = [p[(2 * i + 2) % (2 * n)], p[(2 * i + 3) % (2 * n)]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue; const nx = (b[1] - a[1]) / L * turn, ny = -(b[0] - a[0]) / L * turn, tx = (b[0] - a[0]) / L * Wd * 0.6, ty = (b[1] - a[1]) / L * Wd * 0.6;
        A.quad(P3(a[0], a[1], 0.03), P3(b[0], b[1], 0.03), P3(b[0] + tx + nx * Wd, b[1] + ty + ny * Wd, 0.03), P3(a[0] - tx + nx * Wd, a[1] - ty + ny * Wd, 0.03), [0, 0], [1, 0], [1, 1], [0, 1]); } }
    const tex = canvasTex(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.55, 'rgba(0,0,0,.10)'); gr.addColorStop(1, 'rgba(0,0,0,.36)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { clamp: true });
    const m = new THREE.Mesh(A.geo(), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })); m.renderOrder = -15; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'contact'; group.add(m); }
  return { finish, group, obstacles, near, addObstacle, addFlat, addDeck, claimed: CLAIM, release, lakes, inLake, streets, ways, onWay, onRoad, streetAt, railGaps, groundY, bwCentre, bwEdge, shore, blocked, clearance, tick, names, trees: TREES, houses: HOUSES };
}
