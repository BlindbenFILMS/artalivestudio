// ASBURY PARK · the houses the map lacks. The map data has only some of the houses in the blocks between Main Street and Bergh Street,
// from Asbury Avenue to Deal Lake; the air view (Dec 2026) shows a house on nearly every lot there. This walks both sides of each street
// in that part of town and puts a house on each lot that is clear: nothing built there already, no tree, no park, no lake, no path.
// A house is set back from the sidewalk, 7.4 to 10 m wide and 10.5 to 15 m deep, its gable end to the street; its size comes from
// where it stands, never from the town's dice. town.lateHouses builds them like every other house, and houses.js then gives them
// porches, driveways and fences. Where the air view shows open ground (a field, a car park, shops), NOT_HERE keeps the lots empty.
//   const fill = fillGaps({ town });   → fill.count   (run after the kit, the trees and the games, before houses.js)
import { PARKS } from './town-data.js';
import { VACANT5E } from './downtown.js';

const ZONE = [-470, -118, 165, 1025];   // [u0, v0, u1, v1]: east of Main Street to Bergh Street, Asbury Avenue to Deal Lake
const NOT_HERE = [
  [45, -125, 150, -45],    // the open field and the car park south of 1st Avenue between Heck and Bergh
  [45, 185, 145, 250],     // the lawn by 3rd Avenue between Heck and Bergh
  [-470, 125, -390, 235],  // Main Street to Bond Street, 2nd to 3rd Avenue: shops, a car park and a vacant lot
];
const LOT = 12.5;   // metres of street front per house
// step 5e (11 Dec 2026): lots this walk finds that the air view shows are not a house: a car park, a vacant lot, a lawn, a churchyard, or part of a bigger building (the kit puts some of those up). Each is named by its first corner; it still holds its room, so every other lot stays where it was
const GONE = new Set(['-384.29,-18.96', '-382.66,-70.48', '-271.93,-17.65', '-258.96,-17.46', '-243.35,-24.1', '-69.04,11.89', '-32.32,16.76', '83.35,-18.46', '-132.58,101.86', '-107.53,101.62', '-16.4,221.55', '-69.97,161.87', '-241.1,258.68', '37.01,343.71', '43.85,321.92', '132.07,409.14', '133.72,396.77', '126.93,378.87', '-8.37,467.33', '40.77,466.43', '53.18,465.54', '65.76,465.5', '-68.41,462.35', '21.92,770.66', '16.95,712.66', '18.97,699.56', '18.33,687.53', '50.69,674.91', '53.31,662.43', '-57.1,771.19', '-45.52,769.27', '18.66,797.76', '18.76,823.32', '19.24,810.79', '18.24,835.35', '22.62,859.84', '22.76,889.11', '55.34,947.97', '-87.46,1014.11', '-75.1,1012.74', '-92.39,978.32', '-104.33,980.37', '-167.28,1012.28', '-137.75,1013.17', '17.3,1023.15', '-74.66,862.01', '-68.85,411.78', '-20.61,734.58', '-7.59,735.08', '-176.93,16.59', '-216.91,63.14', '-216.86,75.57', '-208.8,466.01', '76.81,345.73', '53.49,797.7', '59.88,771.26', '72.14,771.71', '10.3,862.3', '-2.21,860.42']);

const spot = (x, y, k = 0) => { const q = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };
const bbOf = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } return [a, b, c, d]; };
const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
const overlap = (A, B) => { for (let i = 0; i < A.length; i += 2) if (inPoly(A[i], A[i + 1], B)) return true; for (let i = 0; i < B.length; i += 2) if (inPoly(B[i], B[i + 1], A)) return true;
  for (let i = 0; i < A.length; i += 2) { const a = [A[i], A[i + 1]], b = [A[(i + 2) % A.length], A[(i + 3) % A.length]]; for (let j = 0; j < B.length; j += 2) if (cross(a, b, [B[j], B[j + 1]], [B[(j + 2) % B.length], B[(j + 3) % B.length]])) return true; } return false; };
const PARK_BB = PARKS.map(bbOf);
const inZone = (u, v) => u > ZONE[0] && u < ZONE[2] && v > ZONE[1] && v < ZONE[3] && !NOT_HERE.some(([a, b, c, d]) => u > a && u < c && v > b && v < d);

export function fillGaps({ town }) {
  const O = town.obstacles, idx = [], built = [], PAD = 1.6;
  const VAC = town.claimed.filter(c => VACANT5E.some(([u, v]) => inPoly(u, v, c.pts))).map(c => c.bb);   // step 5e: the map outlines found to be empty lots or car parks still keep their ground clear of new houses, as their houses did
  // the streets and sidewalks (town.ways) on a grid of their own, so asking "is this on a way?" looks only at the pieces nearby
  const CELL = 20, grid = new Map(), key = (i, j) => (i + 4096) * 8192 + j + 4096, segs = [];
  for (const w of town.ways) { const p = w.pts; for (let i = 0; i + 3 < p.length; i += 2) { const s = [p[i], p[i + 1], p[i + 2], p[i + 3], w.half], r = w.half + 2, n = segs.push(s) - 1;
    for (let gi = Math.floor((Math.min(s[0], s[2]) - r) / CELL); gi <= Math.floor((Math.max(s[0], s[2]) + r) / CELL); gi++) for (let gj = Math.floor((Math.min(s[1], s[3]) - r) / CELL); gj <= Math.floor((Math.max(s[1], s[3]) + r) / CELL); gj++) { const k = key(gi, gj); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(n); } } }
  const onWay = (u, v, pad) => { const c = grid.get(key(Math.floor(u / CELL), Math.floor(v / CELL))); if (!c) return false; for (const n of c) { const [ax, ay, bx, by, h] = segs[n], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.min(1, Math.max(0, ((u - ax) * dx + (v - ay) * dy) / L2)); if (Math.hypot(u - ax - t * dx, v - ay - t * dy) < h + pad) return true; } return false; };
  const clear = q => { const bb = bbOf(q), x0 = bb[0] - PAD, y0 = bb[1] - PAD, x1 = bb[2] + PAD, y1 = bb[3] + PAD, cu = (bb[0] + bb[2]) / 2, cv = (bb[1] + bb[3]) / 2, r = Math.max(bb[2] - bb[0], bb[3] - bb[1]) / 2 + PAD;
    for (let i = 0; i < q.length; i += 2) if (!inZone(q[i], q[i + 1])) return false;
    for (const b of built) if (b[2] > x0 - 0.5 && b[0] < x1 + 0.5 && b[3] > y0 - 0.5 && b[1] < y1 + 0.5) return false;
    for (const b of VAC) if (b[2] > x0 && b[0] < x1 && b[3] > y0 && b[1] < y1) return false;
    for (const i of town.near(cu, cv, r, idx)) { const o = O[i]; if (o.bb[2] > x0 && o.bb[0] < x1 && o.bb[3] > y0 && o.bb[1] < y1) return false; }   // anything built, put up or standing there (with room round it)
    for (const t of town.trees) if (t.u > x0 && t.u < x1 && t.v > y0 && t.v < y1) return false;
    for (let k = 0; k < PARKS.length; k++) { const p = PARK_BB[k]; if (p[2] > bb[0] && p[0] < bb[2] && p[3] > bb[1] && p[1] < bb[3] && overlap(q, PARKS[k])) return false; }
    for (let i = 0; i < q.length; i += 2) { const j = (i + 2) % q.length; for (let k = 0; k < 4; k++) { const u = q[i] + (q[j] - q[i]) * k / 4, v = q[i + 1] + (q[j + 1] - q[i + 1]) * k / 4; if (onWay(u, v, 1.2) || town.inLake(u, v)) return false; } }
    return true; };
  // the avenues first (most houses face them), then the streets that cross them
  const streets = town.streets.filter(s => s.name && (s.k === 'm' || s.k === 't')).map(s => ({ s, ew: Math.abs(s.pts[s.pts.length - 2] - s.pts[0]) > Math.abs(s.pts[s.pts.length - 1] - s.pts[1]) })).sort((a, b) => b.ew - a.ew);
  const lots = [];
  for (const { s } of streets) { const p = s.pts;
    for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 14) continue; const tx = dx / L, ty = dy / L;
      for (const sd of [-1, 1]) { const nx = -ty * sd, ny = tx * sd;
        for (let d = 7; d < L - 7; d += LOT) { const cu = p[i] + tx * d, cv = p[i + 1] + ty * d; if (!inZone(cu, cv)) continue;
          let edge = s.half; while (edge < s.half + 9 && onWay(cu + nx * edge, cv + ny * edge, 0)) edge += 0.25;   // the sidewalk's outer edge
          const w = 7.4 + spot(cu, cv, 41) * 2.6, depth = 10.5 + spot(cu, cv, 42) * 4.5, o0 = edge + 4.2 + spot(cu, cv, 43) * 3.2, o1 = o0 + depth, a = d - w / 2, b = d + w / 2;
          const P = (al, off) => [p[i] + tx * al + nx * off, p[i + 1] + ty * al + ny * off], q = [...P(a, o0), ...P(b, o0), ...P(b, o1), ...P(a, o1)];
          const r = q.map(x => Math.round(x * 100) / 100), gone = GONE.has(r[0] + ',' + r[1]); if (!gone && !clear(q)) continue; built.push(bbOf(q)); if (!gone) lots.push(r); } } } }
  return { count: town.lateHouses(lots), lots };
}
