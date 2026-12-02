// ASBURY PARK · trains on the North Jersey Coast Line (2 Dec 2026).
// A train of a locomotive and three double-deck coaches comes in along the tracks, slows down, stops at the station's platform for
// half a minute (a chime as the doors open and again before they close), then pulls away and runs on out of town. New York-bound
// trains (north, up the map) run on the east track and stop at the platform beside the station; trains to the shore's south run on the
// west track. One each way every four minutes, a north and a south train two minutes apart. They come in and go out past the ends of
// the map, where nobody sees them appear. Plain silver cars with a blue band: no railway's name or logo.
//   const trains = runTrains({ town, onEvent });   scene.add(trains.group);   every frame trains.tick(dt);   trains.nearest(x, z) → [distance, dx, dz, speed]
//   onEvent(kind, u, v): 'brake' as a train starts to slow for the station, 'chime' at the doors
import * as THREE from '../vendor/three/three.module.js';
import { canvasTex } from './town.js';

const EAST = [-572.5, -1150, -572.5, -800, -570.5, 632, -572, 753.5, -571, 895.5, -571, 907, -571.5, 922, -571.5, 1231, -571.5, 1239.5, -570.5, 1772.5, -571, 2060];   // the tracks as the map has them, carried on past both ends
const WEST = [-576, -1150, -576, -800, -575, 894.5, -575.5, 907, -575, 922, -575.5, 1231.5, -575.5, 1239.5, -574, 1772.5, -575, 2060];
const STOP_V = -667, LOCO = 21, CAR = 25.9, GAP = 1.0, N = 3, LEN = LOCO + N * (CAR + GAP), TOP = 19, ACC = 0.75, DEC = 0.85, DWELL = 30, EVERY = 240;

// one picture for the sides of both kinds of car: the coach (top half) and the locomotive (bottom half)
const SIDES = () => canvasTex(512, 256, (g, w, h) => {
  const coach = (y0) => { const H = 128; g.fillStyle = '#c4c8cc'; g.fillRect(0, y0, w, H); g.fillStyle = '#9da3a8'; g.fillRect(0, y0, w, 6); g.fillRect(0, y0 + H - 10, w, 10);
    for (const [a, b] of [[0.16, 0.36], [0.62, 0.8]]) { g.fillStyle = '#1d242b'; g.fillRect(14, y0 + H * a, w - 28, H * (b - a)); g.fillStyle = '#c4c8cc'; for (let x = 14; x < w - 14; x += 38) g.fillRect(x, y0 + H * a, 3, H * (b - a)); }   // the two decks' windows
    g.fillStyle = '#1f4a8a'; g.fillRect(0, y0 + H * 0.5, w, H * 0.06); g.fillStyle = '#e07b2a'; g.fillRect(0, y0 + H * 0.57, w, H * 0.02);   // a blue band and a thin orange line
    for (const c of [0.2, 0.8]) { const x = w * c; g.fillStyle = '#8e959b'; g.fillRect(x - 20, y0 + H * 0.12, 40, H * 0.8); g.fillStyle = '#2a3238'; g.fillRect(x - 15, y0 + H * 0.2, 12, H * 0.3); g.fillRect(x + 3, y0 + H * 0.2, 12, H * 0.3); } };   // the doors
  coach(0);
  const y0 = 128, H = 128; g.fillStyle = '#c4c8cc'; g.fillRect(0, y0, w, H); g.fillStyle = '#1f4a8a'; g.fillRect(0, y0 + H * 0.42, w, H * 0.2); g.fillStyle = '#e07b2a'; g.fillRect(0, y0 + H * 0.64, w, H * 0.03);
  g.fillStyle = '#1d242b'; g.fillRect(w * 0.86, y0 + H * 0.14, w * 0.1, H * 0.22); g.fillStyle = '#9da3a8'; for (let x = 40; x < w * 0.8; x += 26) g.fillRect(x, y0 + H * 0.16, 14, H * 0.18);   // the cab's side window, the grilles along the engine room
  g.fillStyle = '#7d848a'; g.fillRect(0, y0 + H - 12, w, 12); }, { clamp: true });

// a car as a box on its bogies: x along the car (front at +x), y up, z across; uv: the side picture's half (v0..v1)
function carGeo(L, W, y0, y1, v0, v1, cab) {
  const P = [], U = [], q = (a, b, c, d, ua, ub, uc, ud) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); U.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ud); }, x0 = -L / 2, x1 = L / 2, z0 = -W / 2, z1 = W / 2, G = [0.5, 0.03], R = [0.5, 0.5];
  q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, v0], [1, v0], [1, v1], [0, v1]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [1, v0], [0, v0], [0, v1], [1, v1]);   // the two sides (the far one mirrored, so the cab's window is at the front on both)
  const xf = cab ? x1 - 1.6 : x1; q([x1, y0, z1], [x1, y0, z0], [xf, y1, z0], [xf, y1, z1], G, G, G, G); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], G, G, G, G);   // the ends (the cab's sloped)
  q([x0, y1, z1], [xf, y1, z1], [xf, y1 + 0.25, z1 - 0.35], [x0, y1 + 0.25, z1 - 0.35], R, R, R, R); q([xf, y1, z0], [x0, y1, z0], [x0, y1 + 0.25, z0 + 0.35], [xf, y1 + 0.25, z0 + 0.35], R, R, R, R); q([x0, y1 + 0.25, z1 - 0.35], [xf, y1 + 0.25, z1 - 0.35], [xf, y1 + 0.25, z0 + 0.35], [x0, y1 + 0.25, z0 + 0.35], R, R, R, R);   // the roof
  for (const bx of [x0 + 3.2, x1 - 3.2]) { const a = bx - 1.4, b = bx + 1.4, zb = W / 2 - 0.25, D = [0.5, 0.01]; q([a, 0.15, zb], [b, 0.15, zb], [b, y0, zb], [a, y0, zb], D, D, D, D); q([b, 0.15, -zb], [a, 0.15, -zb], [a, y0, -zb], [b, y0, -zb], D, D, D, D); }   // the bogies
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; }

export function runTrains({ town, onEvent = () => {} }) {
  const group = new THREE.Group(); group.name = 'trains';
  const tex = SIDES(), mat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide });
  const coachG = carGeo(CAR, 3.05, 1.05, 4.85, 0.5, 1, false), locoG = carGeo(LOCO, 3.05, 1.1, 4.5, 0, 0.5, true);
  const glass = new THREE.MeshBasicMaterial({ color: 0x1d242b }), lampM = new THREE.MeshBasicMaterial({ color: 0xfff4c8 });
  // the line as arc length: point and direction at any distance along it
  const line = pts => { const seg = []; let s = 0; for (let i = 0; i + 3 < pts.length; i += 2) { const dx = pts[i + 2] - pts[i], dy = pts[i + 3] - pts[i + 1], l = Math.hypot(dx, dy); seg.push([s, l, pts[i], pts[i + 1], dx / l, dy / l]); s += l; } return { seg, L: s, at(x) { x = Math.max(0, Math.min(s, x)); let k = seg.length - 1; for (let i = 0; i < seg.length; i++) if (x <= seg[i][0] + seg[i][1]) { k = i; break; } const [s0, , u, v, tu, tv] = seg[k]; return [u + tu * (x - s0), v + tv * (x - s0), tu, tv]; } }; };
  const lines = [line(EAST), line(WEST)], sOf = (ln, v) => { let lo = 0, hi = ln.L; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ln.at(m)[1] < v) lo = m; else hi = m; } return (lo + hi) / 2; };
  // two trains: north on the east track, south on the west. s = the head's distance along its line, measured the way the train runs
  const trains = [0, 1].map(k => { const ln = lines[k], north = k === 0, cars = [];
    const stopS = north ? sOf(ln, STOP_V + LEN / 2) : ln.L - sOf(ln, STOP_V - LEN / 2);
    for (let i = 0; i <= N; i++) { const m = new THREE.Mesh(i ? coachG : locoG, mat); m.userData.moving = true; m.matrixAutoUpdate = false; m.visible = false; group.add(m); cars.push(m);
      if (!i) { const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9), glass); ws.position.set(LOCO / 2 - 1.3, 4.0, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-0.44); m.add(ws); for (const z of [-1.0, 1.0]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.16, 8), lampM); l.position.set(LOCO / 2 - 0.36, 1.9, z); l.rotation.set(0, Math.PI / 2, 0); l.rotateX(-0.44); m.add(l); } } }   // the windscreen and the two headlights, on the sloping front
    return { ln, north, cars, stopS, s: 0, sp: 0, state: 'away', t: 0, due: north ? 12 : 12 + EVERY / 2, braking: false }; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const place = tr => { let off = 0; tr.cars.forEach((m, i) => { const len = i ? CAR : LOCO, mid = tr.s - off - len / 2, sa = tr.north ? mid : tr.ln.L - mid, [u, v, tu, tv] = tr.ln.at(sa), dir = tr.north ? 1 : -1, yaw = Math.atan2(tv * dir, tu * dir);
      Q.setFromAxisAngle(Y, yaw); M.compose(P.set(u, 0, -v), Q, one); m.matrix.copy(M); m.matrixWorldNeedsUpdate = true; m.visible = true; off += len + GAP; }); };
  let clock = 0;
  function tick(dt) { dt = Math.min(dt, 0.1); clock += dt;
    for (const tr of trains) {
      if (tr.state === 'away') { if (clock < tr.due) continue; tr.state = 'in'; tr.s = 0; tr.sp = TOP; tr.braking = false; }
      if (tr.state === 'in') { const left = tr.stopS - tr.s, want = Math.min(TOP, Math.sqrt(Math.max(0, 2 * DEC * left))); if (!tr.braking && want < TOP - 0.5) { tr.braking = true; const [u, v] = tr.ln.at(tr.north ? tr.s : tr.ln.L - tr.s); onEvent('brake', u, v); }
        tr.sp = Math.max(Math.min(want, tr.sp + ACC * dt), Math.min(tr.sp, want)); tr.s += tr.sp * dt; if (left < 0.05 || (tr.sp < 0.05 && left < 1.5)) { tr.s = tr.stopS; tr.sp = 0; tr.state = 'stop'; tr.t = 0; onEvent('chime', tr.ln.at(tr.north ? tr.s : tr.ln.L - tr.s)[0], STOP_V); } }
      else if (tr.state === 'stop') { tr.t += dt; if (tr.t > DWELL - 2.5 && !tr.closing) { tr.closing = true; onEvent('chime', tr.ln.at(tr.north ? tr.s : tr.ln.L - tr.s)[0], STOP_V); } if (tr.t > DWELL) { tr.state = 'out'; tr.closing = false; } }
      else if (tr.state === 'out') { tr.sp = Math.min(TOP + 3, tr.sp + ACC * dt); tr.s += tr.sp * dt; if (tr.s - LEN > tr.ln.L) { tr.state = 'away'; tr.due += EVERY; tr.cars.forEach(m => { m.visible = false; }); continue; } }
      place(tr); } }
  const nearest = (x, z) => { let best = 1e9, bx = 0, bz = 0, sp = 0; for (const tr of trains) { if (tr.state === 'away') continue; for (const m of tr.cars) { const e = m.matrix.elements, dx = e[12] - x, dz = e[14] - z, d = Math.hypot(dx, dz) - 10; if (d < best) { best = d; bx = dx; bz = dz; sp = tr.sp; } } } return [Math.max(0, best), bx, bz, sp]; };   // [distance, dx, dz, the train's speed] (each car counted as 10 m either side of its middle)
  return { group, tick, nearest, get state() { return trains.map(t => t.state + ' ' + Math.round(t.s) + ' m ' + t.sp.toFixed(1) + ' m/s'); }, _trains: trains };
}
