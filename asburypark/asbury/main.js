// ASBURY PARK · walk the town + the tourist map (begun 29 Nov 2026). Page: ../asbury.html
// The town (town.js) is built from real map data; the places (places.js) come from the "Asbury Park Map Places" sheet.
// Two views of the SAME 3D town: WALK (a visitor on the ground, a follow camera) and MAP (lifted above it, pins you can tap).
// Deep links: asbury.html?at=<place id> starts you at that place with its card open · ?map=1 opens on the map · ?fox=1 walks as the gallery fox.
import * as THREE from '../vendor/three/three.module.js';
import { buildTown, BOUNDS, DECK_HALF, SEA_Y, SUN as SUN_DIR, inPoly } from './town.js';
import { GEO } from './town-data.js';
import { PLACES, CATS, STATUS, byId } from './places.js';
import { makeVisitor } from './avatar.js';
import { makeLetters, placeSigns } from './signs.js';
import { buildLandmarks, skipFootprint } from './landmarks.js';
import { buildDowntown, claimFootprint } from './downtown.js';
import { plantTrees, asburyTrees } from './trees.js';
import { buildProps } from './props.js';
import { buildHouses } from './houses.js';
import { fillGaps } from './fill.js';
import { parkCars } from './cars.js';
import { putUpPoles } from './poles.js';
import { startTraffic } from './traffic.js';
import { GAMES, placeGames } from './games.js';
import { buildLife } from './life.js';
import { makeSound } from './sound.js';

const $ = id => document.getElementById(id), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const Q = new URLSearchParams(location.search), touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window, body = document.body;
// A link can try a business name on a game, to show a sponsor how it would look:  ?sponsor=whack-a-mole:Frank's Deli   (several: a:Name;b:Name)
for (const part of (Q.get('sponsor') || '').split(';')) { const i = part.indexOf(':'), g = i > 0 && GAMES.find(g => g.id === part.slice(0, i).trim()), name = i > 0 ? part.slice(i + 1).replace(/[<>]/g, '').trim().slice(0, 40) : ''; if (g && name) { g.sponsor = name; g.trial = true; } }
body.classList.toggle('touch', touch);
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get: k => { try { return localStorage.getItem('asbury.' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('asbury.' + k, v); } catch (e) { } } };
const feet = m => { const f = m * 3.28084; return f < 1000 ? Math.max(10, Math.round(f / 10) * 10) + ' ft' : (m / 1609.34).toFixed(1) + ' mi'; }, mins = m => { const t = Math.round(m / 80); return t < 1 ? 'under a minute' : t + ' min walk'; };

// ---------- renderer, sky, light ----------
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1.75 : 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), HORIZON = new THREE.Color('#dcecf2'), ZENITH = new THREE.Color('#4a9be0');
scene.fog = new THREE.Fog(HORIZON, 260, 1500);
const camera = new THREE.PerspectiveCamera(60, 1, 0.4, 9000);
{ const g = new THREE.SphereGeometry(5000, 24, 14), p = g.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color(); for (let i = 0; i < p.count; i++) { const h = clamp(p.getY(i) / 5000, 0, 1); col.copy(HORIZON).lerp(ZENITH, Math.pow(h, 0.55)); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -100; sky.frustumCulled = false; sky.onBeforeRender = () => sky.position.copy(camera.position); scene.add(sky); }
scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d0ba, 1.6)); { const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55); fill.position.set(-0.51, 0.61, -0.61); scene.add(fill); }   // a soft light from the other side, so walls in shade (and rooms indoors) still have shape
const sun = new THREE.DirectionalLight(0xfff0d2, 2.3), SUN = new THREE.Vector3(...SUN_DIR).normalize(); sun.position.copy(SUN); scene.add(sun, sun.target);   // the morning sun, over the ocean to the south-east: it lights the shopfronts at an angle and lays shadows across the town
// The sun casts real shadows. The town stands still, so the shadow picture is drawn once and again only when the view has moved on: cheap enough for a phone.
renderer.shadowMap.enabled = true; renderer.shadowMap.type = touch ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
const shAt = { x: 1e9, z: 1e9, r: 1 }; let rich = true, slowT = 0, slowN = 0;
// Shadows and the soft layers on the ground can be switched off (menu), and switch themselves off once if a phone cannot keep up.
function setRich(on, quiet) { rich = on; sun.castShadow = on; if (forest) forest.rich(on); if (props) props.rich(on); if (cars) cars.rich(on); for (const n of ['shade', 'mottle', 'contact']) { const o = scene.getObjectByName(n); if (o) o.visible = on; } if (on) shadows(true); store.set('rich', on ? '1' : '0'); const b = $('mRich'); b.setAttribute('aria-pressed', on); $('mRichS').textContent = on ? 'on' : 'off'; if (!quiet) toast(on ? 'Shadows and fine detail on.' : 'Shadows and fine detail off: lighter work for this device.', 3200); }
const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,253,240,1)'); gr.addColorStop(0.1, 'rgba(255,247,216,.9)'); gr.addColorStop(0.38, 'rgba(255,241,200,.22)'); gr.addColorStop(1, 'rgba(255,241,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false })); s.scale.setScalar(560); s.renderOrder = -99; scene.add(s); return s; })();   // the sun itself, a soft bright disc in the sky
function shadows(force) { if (!rich) return; let x, z, r; if (free) { x = free.l[0]; z = free.l[2]; r = clamp(Math.hypot(free.p[0] - x, free.p[1], free.p[2] - z) * 1.5, 110, 1400); } else if (mode === 'walk') { x = pos.x; z = pos.z; r = 110; } else if (mode === 'map') { x = mapv.u; z = -mapv.v; r = clamp(mapv.d * 0.95, 260, 1400); } else { x = 516; z = -512; r = 430; }
  if (!force && Math.hypot(x - shAt.x, z - shAt.z) < r * 0.2 && Math.abs(r - shAt.r) < shAt.r * 0.2) return; const texel = 2 * r / 2048; x = Math.round(x / texel) * texel; z = Math.round(z / texel) * texel; shAt.x = x; shAt.z = z; shAt.r = r;
  const D = r * 0.8 + 200, c = sun.shadow.camera; sun.target.position.set(x, 0, z); sun.position.set(x, 0, z).addScaledVector(SUN, D); sun.target.updateMatrixWorld(); c.left = c.bottom = -r; c.right = c.top = r; c.near = 100; c.far = D + r * 0.8 + 40; c.updateProjectionMatrix();
  sun.shadow.bias = -texel * 0.7 / (c.far - c.near); sun.shadow.normalBias = texel * 1.4; renderer.shadowMap.needsUpdate = true; }
let viewShift = 0, viewWant = 0, sideShift = 0, sideWant = 0;   // a card docks at the top of an upright phone and down the right side of a phone on its side: the picture slides out from under it, so the place you came to see is not hidden
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = camera.aspect < 0.8 ? 68 : camera.aspect < 1.25 ? 60 : 52; if (viewShift > 0.002 || Math.abs(sideShift) > 0.002) camera.setViewOffset(w, h, w * sideShift, -h * viewShift, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
addEventListener('resize', () => { resize(); lift(); }); addEventListener('orientationchange', () => setTimeout(() => { resize(); lift(); }, 250)); resize();

// ---------- the town ----------
let nCorners = 0, poles, fill, traffic, town, marks, downtown, forest, props, houses, cars, letters, life, me, pins = [], mode = 'intro', T = 0, frame = 0, paused = false; const times = {};
const pos = new THREE.Vector3(509, 0, -292); let yaw = Math.PI, speed = 0, wade = 0;
const cam = { yaw: Math.PI, pitch: 0.17, dist: touch ? 7.4 : 6.6, d: 6.6, lastLook: -9 }, mapv = { u: 400, v: 250, d: 800, tilt: 1.08 };
const START = { u: 509, v: 292, yaw: Math.PI };   // the boardwalk at 3rd Avenue, looking up toward Convention Hall
const AVENUES = [['Wesley Lake', -235], ['Asbury Avenue', -123], ['1st Avenue', -2], ['2nd Avenue', 119], ['3rd Avenue', 240], ['4th Avenue', 362], ['5th Avenue', 484], ['Sunset Avenue', 603], ['6th Avenue', 753], ['7th Avenue', 875], ['8th Avenue', 996], ['Deal Lake Drive', 1118]];

async function boot() {
  try { await Promise.race([document.fonts.load('800 38px Archivo'), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  await new Promise(r => { let went = false; const go = () => { if (!went) { went = true; setTimeout(r, 30); } }; requestAnimationFrame(go); setTimeout(go, 500); });   // (a tab opened in the background gets no frames: do not wait for one for ever)
  let t0 = performance.now(); town = buildTown({ skip: skipFootprint, claim: claimFootprint }); scene.add(town.group); times.town = Math.round(performance.now() - t0); $('loadS').textContent = 'Putting up the signs…';
  await new Promise(r => setTimeout(r, 20));
  t0 = performance.now(); letters = makeLetters(); marks = buildLandmarks({ town, letters, byId }); scene.add(marks.group); downtown = buildDowntown({ town, places: PLACES }); scene.add(downtown.group); forest = plantTrees(asburyTrees(town.trees, downtown.trees), { touch }); scene.add(forest.group); forest.rich(rich); life = buildLife({ town }); scene.add(life.group);
  scene.add(placeSigns({ town, letters, places: PLACES, cats: CATS })); scene.add(placeGames({ town, letters, games: GAMES })); let t1 = performance.now(); fill = fillGaps({ town }); times.fill = Math.round(performance.now() - t1); t1 = performance.now(); houses = buildHouses({ town }); scene.add(houses.group); times.houses = Math.round(performance.now() - t1); props = buildProps({ town, places: PLACES, kerb: downtown.kerb, yards: houses.yards, touch }); scene.add(props.group); props.rich(rich); poles = putUpPoles({ town, drives: houses.drives }); scene.add(poles.group); t1 = performance.now(); cars = parkCars({ town, drives: houses.drives, places: PLACES, touch }); scene.add(cars.group); times.cars = Math.round(performance.now() - t1); t1 = performance.now(); life.addWalkers(); times.walkers = Math.round(performance.now() - t1); t1 = performance.now(); traffic = startTraffic({ town }); scene.add(traffic.group); times.traffic = Math.round(performance.now() - t1); marks.zones.push(...props.zones); streetNames(); nCorners = cornerSigns(); scene.add(letters.finish()); town.finish();
  scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh && o.userData.moving) return; let top = o; while (top.parent && top.parent !== scene) top = top.parent; if (top === life.group || o.userData.moving) return; const m = o.material; if (o.renderOrder !== 0 || m.transparent || !m.isMeshLambertMaterial) return; o.receiveShadow = true; o.castShadow = !o.userData.ground; });   // everything that stands still casts a shadow and takes one
  times.rest = Math.round(performance.now() - t0);
  me = makeVisitor(); scene.add(me.group);
  buildPins(); buildChips(); buildList(''); wire();
  const at = byId[Q.get('at')], atGame = !at && GAMES.find(g => g.id === Q.get('at')); $('load').style.display = 'none';   // a link can open at a place or at a game
  if (at) { $('intro').style.display = 'none'; setMode('walk', true); goTo(at, true); }
  else if (atGame && (atGame.spot || byId[atGame.at])) { $('intro').style.display = 'none'; setMode('walk', true); if (atGame.spot) goTo({ n: atGame.n, arrive: atGame.arrive, face: atGame.spot }, true, () => openGameCard(atGame)); else goTo(byId[atGame.at], true); } else if (Q.get('map')) { $('intro').style.display = 'none'; spawn(START.u, START.v, START.yaw); setMode('map', true); } else if (Q.get('walk')) { $('intro').style.display = 'none'; spawn(START.u, START.v, START.yaw); setMode('walk', true); } else spawn(START.u, START.v, START.yaw);
  window.ASBURY = { times, town, downtown, forest, props, houses, get cars() { return cars; }, get corners() { return nCorners; }, get poles() { return poles; }, get fill() { return fill; }, get life() { return life; }, get traffic() { return traffic; }, letters, scene, camera, pos, cam, mapv, PLACES, goTo, setMode, spawn, openCard, renderer, marks, get snd() { return snd; }, get mode() { return mode; }, set free(v) { free = v; }, get T() { return T; }, set held(v) { held = v; }, film(dt) { tickFrame(dt); }, sim(code, secs) { keys[code] = true; for (let i = 0; i < secs * 30; i++) { T += 1 / 30; step(1 / 30); } keys[code] = false; slow(); } };   // for testing
  requestAnimationFrame(loop);
}
// the gallery's fox, if someone asks for it (?fox=1): the same kit the gallery uses
async function foxAvatar() { const { gameFox } = await import('../gamefox/game-fox.js'); const GF = await gameFox({ THREE, scene, root: new URL('../gamefox/game/', import.meta.url).href, gallery: new URL('../', import.meta.url).href }); const fox = GF.make(GF.firstLook('m')); fox.scale.setScalar(0.56); return { group: fox, tick: (dt, sp) => GF.tick(fox, dt, sp / 0.56) }; }
// green street-name signs at the corners: where two named streets cross or meet, a pole on one corner with a blade for each street, lettered on both sides
const ABBR = [[/ Avenue$/, ' Ave'], [/ Street$/, ' St'], [/ Drive$/, ' Dr'], [/ Place$/, ' Pl'], [/ Terrace$/, ' Ter'], [/ Lane$/, ' Ln'], [/ Road$/, ' Rd'], [/ Boulevard$/, ' Blvd'], [/ Way$/, ' Way']];
function cornerSigns() { const S = town.streets.filter(s => s.name && !(s.fresh && s.bare) && s.pts && s.pts.length >= 4 && !/Boardwalk|Pathway/.test(s.name)), hits = [], short = n => ABBR.reduce((t, [a, b]) => t.replace(a, b), n).toUpperCase();
  const segs = []; S.forEach((s, si) => { const p = s.pts; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 1) continue; const ex = dx / L * 3, ey = dy / L * 3; segs.push({ si, a: [p[i] - ex, p[i + 1] - ey], b: [p[i + 2] + ex, p[i + 3] + ey], t: [dx / L, dy / L] }); } });   // each piece stretched 3 m at both ends, so that a street that ends at another still meets it
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) { const A = segs[i], B = segs[j], sa = S[A.si], sb = S[B.si]; if (sa.name === sb.name || Math.abs(A.t[0] * B.t[0] + A.t[1] * B.t[1]) > 0.85) continue;
    const d1 = [A.b[0] - A.a[0], A.b[1] - A.a[1]], d2 = [B.b[0] - B.a[0], B.b[1] - B.a[1]], den = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(den) < 1e-6) continue; const qx = B.a[0] - A.a[0], qy = B.a[1] - A.a[1], ta = (qx * d2[1] - qy * d2[0]) / den, tb = (qx * d1[1] - qy * d1[0]) / den; if (ta < 0 || ta > 1 || tb < 0 || tb > 1) continue;
    const x = A.a[0] + d1[0] * ta, y = A.a[1] + d1[1] * ta; if (x < BOUNDS.u0 + 5 || x > 470 || y < BOUNDS.v0 + 5 || y > BOUNDS.v1 - 5 || hits.some(h => Math.hypot(h.x - x, h.y - y) < 14)) continue; hits.push({ x, y, A, B, sa, sb }); }
  const pole = [], M = new THREE.Matrix4(); for (const h of hits) { const { A, B, sa, sb } = h, nA = [-A.t[1], A.t[0]], nB = [-B.t[1], B.t[0]], oA = sa.half + Math.min(1.3, sa.side * 0.45), oB = sb.half + Math.min(1.3, sb.side * 0.45);
    let at = null; for (const [ka, kb] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const u = h.x + nA[0] * ka * oA + nB[0] * kb * oB, v = h.y + nA[1] * ka * oA + nB[1] * kb * oB; if (town.onRoad(u, v, 0.2) || town.blocked(u, v, 1.3) || town.inLake(u, v) || !walkable(u, v) || v > 1124 || v < -771 || u < -761) continue; at = [u, v]; break; }   /* (1.3 m from anything else, so that nobody is ever caught between the pole and a bench or a tree) */ if (!at) continue;
    const [u, v] = at, gy = town.groundY(u, v), o = { bg: '#1f6a43', fg: '#ffffff', border: false, pad: 6, track: 2, small: true, both: true, off: 0.0, maxW: 2.2 };
    letters.board(short(sa.name), [u + A.t[0] * 0.05, v + A.t[1] * 0.05], nA, gy + 3.05, 0.34, o); letters.board(short(sb.name), [u, v], nB, gy + 2.64, 0.34, o);   /* each blade lies along its own street, one above the other */
    M.makeTranslation(u, gy, -v); pole.push(M.clone()); const ob = town.addObstacle([u - 0.12, v - 0.12, u + 0.12, v - 0.12, u + 0.12, v + 0.12, u - 0.12, v + 0.12], 'f', 3.4); ob.prop = true; }
  if (pole.length) { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 3.45, 6).translate(0, 1.72, 0), new THREE.MeshLambertMaterial({ color: 0x5b6066 }), pole.length); pole.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; m.name = 'corner-poles'; scene.add(m); }
  return pole.length; }
// street names painted flat on the roadway (the map view reads them; on foot they sit under your feet)
function streetNames() { const done = new Map(); for (const s of town.streets) { if (!s.name || s.half < 4.4) continue; const p = s.pts; let L = 0; for (let i = 0; i + 3 < p.length; i += 2) L += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); if (L < 140) continue; const every = 230, n = Math.max(1, Math.floor(L / every)); let acc = 0, next = L / n / 2;
    for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy); while (next < acc + l) { const t = (next - acc) / l, u = p[i] + dx * t, v = p[i + 1] + dy * t; next += L / n; if (u < BOUNDS.u0 || u > 480 || v < BOUNDS.v0 || v > BOUNDS.v1) continue; const k = s.name + Math.round(u / 120) + '_' + Math.round(v / 120); if (done.has(k)) continue; done.set(k, 1);
          let du = dx, dv = dy; if (Math.abs(du) > Math.abs(dv) ? du < 0 : dv < 0) { du = -du; dv = -dv; }   // read left to right, or bottom to top
          letters.decal(town.nameAt(s.name, u).toUpperCase(), [u, v], [du, dv], Math.min(2.6, s.half * 0.42), { bg: '#63666c', fg: '#ffffff', border: false, pad: 6, track: 3, small: true }); } acc += l; } }
  { const s = town.streetAt(-534, -752, 12); if (s && s.name === 'Springwood Avenue') { let du = s.tu, dv = s.tv; if (Math.abs(du) > Math.abs(dv) ? du < 0 : dv < 0) { du = -du; dv = -dv; } letters.decal('SPRINGWOOD AVENUE', [s.u, s.v], [du, dv], Math.min(2.6, s.half * 0.42), { bg: '#63666c', fg: '#ffffff', border: false, pad: 6, track: 3, small: true }); } } }   // the short stretch of Springwood Avenue on the map, west of Main Street, falls between the labels above

// ---------- getting about ----------
const nearIdx = [];
function collide(u, v, r) { for (let pass = 0; pass < 2; pass++) for (const i of town.near(u, v, r + 0.6, nearIdx)) { const o = town.obstacles[i]; if (o.off || u < o.bb[0] - r || u > o.bb[2] + r || v < o.bb[1] - r || v > o.bb[3] + r) continue; const p = o.pts; let best = 1e9, bx = 0, by = 0;
    for (let a = 0, n = p.length; a < n; a += 2) { const b = (a + 2) % n, ax = p[a], ay = p[a + 1], dx = p[b] - ax, dy = p[b + 1] - ay, L2 = dx * dx + dy * dy || 1, t = clamp(((u - ax) * dx + (v - ay) * dy) / L2, 0, 1), cx = ax + t * dx, cy = ay + t * dy, d = Math.hypot(u - cx, v - cy); if (d < best) { best = d; bx = cx; by = cy; } }
    if (inPoly(u, v, p)) { const dx = bx - u, dy = by - v, d = Math.hypot(dx, dy) || 1e-6; u = bx + dx / d * r; v = by + dy / d * r; } else if (best < r) { const dx = u - bx, dy = v - by, d = best || 1e-6; u = bx + dx / d * r; v = by + dy / d * r; } }
  return [u, v]; }
const walkable = (u, v) => u > BOUNDS.u0 && v > BOUNDS.v0 && v < BOUNDS.v1 && u < Math.min(BOUNDS.u1, town.shore(v) + 16) && !(town.inLake(u, v) && !town.onWay(u, v, 0.6));
function spawn(u, v, y = yaw) { pos.set(u, town.groundY(u, v), -v); yaw = y; cam.yaw = y; cam.d = cam.dist; speed = 0; if (me) { me.group.position.copy(pos); me.group.rotation.y = yaw; } where(true); }
const keys = Object.create(null), joy = { x: 0, y: 0 }; let riding = null;
function step(dt) { if (riding) { const s = marks.seat(T, riding.i); pos.set(s.x, s.y - 0.9, s.z); yaw = s.yaw; speed = 0; wade = 0; me.group.position.copy(pos); me.group.rotation.y = yaw; me.tick(dt, 0, 0, 'ride'); return; }
  if (mode !== 'walk') { speed = 0; me.group.position.copy(pos); me.group.rotation.y = yaw; me.tick(dt, 0, wade); return; }
  let ix = joy.x + ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)), iy = joy.y + ((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0)); let m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; m = 1; }
  const u0 = pos.x, v0 = -pos.z;
  if (m > 0.12) { const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), dx = fx * iy - fz * ix, dz = fz * iy + fx * ix, L = Math.hypot(dx, dz) || 1, want = Math.atan2(dx, dz);
    yaw += angDiff(want, yaw) * (1 - Math.exp(-dt * 11));
    const sp = (keys.ShiftLeft || keys.ShiftRight || joy.run ? 12 : 6.2) * (m < 0.5 ? m * 1.6 : 0.8 + (m - 0.5) * 0.4) * (1 - wade * 0.5);
    let u = u0, v = v0; const n = Math.max(1, Math.ceil(sp * dt / 0.3));   // short steps, so a fast runner or a slow phone never jumps a wall
    for (let k = 0; k < n; k++) { const pu = u, pv = v; [u, v] = collide(u + dx / L * sp * dt / n, v - dz / L * sp * dt / n, 0.38); if (!walkable(u, v)) { if (walkable(u, pv)) v = pv; else if (walkable(pu, v)) u = pu; else { u = pu; v = pv; } } }
    pos.x = u; pos.z = -v; speed = Math.hypot(u - u0, v - v0) / dt;
    if (T - cam.lastLook > 1.3 && iy > -0.3) { const d = angDiff(yaw, cam.yaw); if (Math.abs(d) < 2.3) cam.yaw += d * Math.min(1, dt * 1.15); }   // the camera drifts round behind you
  } else speed = 0;
  const gy = town.groundY(pos.x, -pos.z); pos.y += (gy - pos.y) * Math.min(1, dt * 14); wade = clamp((SEA_Y - pos.y) / 0.9, 0, 1);
  me.group.position.copy(pos); me.group.rotation.y = yaw; me.tick(dt, speed, wade); }

// ---------- the camera: on foot, above the map, and the slow circle before you start ----------
const tp = new THREE.Vector3(), tq = new THREE.Quaternion(), tl = new THREE.Vector3(), dummy = new THREE.PerspectiveCamera(), tween = { on: false, t: 0, dur: 1, p: new THREE.Vector3(), q: new THREE.Quaternion() }, segOut = [];
function camBlock(ax, ay, bx, by, pitch, d) { let best = 1; for (const i of town.near((ax + bx) / 2, (ay + by) / 2, d / 2 + 2, segOut)) { const o = town.obstacles[i]; if (o.kind === 'f' || o.off) continue; const p = o.pts;
    for (let a = 0, n = p.length; a < n; a += 2) { const b = (a + 2) % n, cx = p[a], cy = p[a + 1], ex = p[b] - cx, ey = p[b + 1] - cy, rx = bx - ax, ry = by - ay, den = rx * ey - ry * ex; if (Math.abs(den) < 1e-9) continue; const t = ((cx - ax) * ey - (cy - ay) * ex) / den, s = ((cx - ax) * ry - (cy - ay) * rx) / den;
      if (t > 0 && t < best && s >= 0 && s <= 1 && 1.5 + Math.sin(pitch) * d * t < (o.h || 8) + 0.5) best = t; } } return best; }
// can the visitor see from (ax, ay) to (bx, by)? Looked at from above: yes, unless a building stands across the line. Trees, lamps and furniture hide nothing, nor does anything lower than a doorway (a porch, a rail)
function sight(ax, ay, bx, by, slack = 0) { const rx = bx - ax, ry = by - ay, L = Math.hypot(rx, ry), n = Math.max(1, Math.ceil(L / 26)), end = L > slack ? 1 - slack / L - 0.002 : 0;   // (slack: the last metres before the far end do not count, for a point that sits in its own wall)
  for (let k = 0; k < n; k++) { const mid = (k + 0.5) / n; for (const i of town.near(ax + rx * mid, ay + ry * mid, L / n / 2 + 3, segOut)) { const o = town.obstacles[i], b = o.bb; if (o.kind === 'f' || o.off || (o.h || 8) < 3.5 || Math.max(ax, bx) < b[0] || Math.min(ax, bx) > b[2] || Math.max(ay, by) < b[1] || Math.min(ay, by) > b[3]) continue; const p = o.pts;
      for (let a = 0, q = p.length; a < q; a += 2) { const c = (a + 2) % q, cx = p[a], cy = p[a + 1], ex = p[c] - cx, ey = p[c + 1] - cy, den = rx * ey - ry * ex; if (Math.abs(den) < 1e-9) continue; const t = ((cx - ax) * ey - (cy - ay) * ex) / den, s = ((cx - ax) * ry - (cy - ay) * rx) / den; if (t > 0.002 && t < end && s >= 0 && s <= 1) return false; } } }
  return true; }
let free = null;   // (testing) a fixed camera: ASBURY.free = { p: [x, y, z], l: [x, y, z] }
function pose(dt) {
  if (free) { tp.set(...free.p); tl.set(...free.l); }
  else if (riding && mode === 'walk') { const c = marks.carouselAt, a = Math.atan2(pos.z + c.v, pos.x - c.u) - 0.62; tp.set(c.u + Math.cos(a) * 12.8, 3.1, -c.v + Math.sin(a) * 12.8); tl.set(pos.x, pos.y + 1.25, pos.z); }   // on the carousel: watch from the floor beside it
  else if (mode === 'walk') { const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), hx = pos.x, hy = pos.y + 1.5, hz = pos.z;
    const t = camBlock(hx, -hz, hx - fx * cp * cam.dist, -(hz - fz * cp * cam.dist), cam.pitch, cam.dist), want = Math.max(1.3, cam.dist * t - 0.45); cam.d += (want - cam.d) * Math.min(1, dt * (want < cam.d ? 18 : 3.5));
    tp.set(hx - fx * cp * cam.d, Math.max(hy + sp * cam.d, town.groundY(hx - fx * cp * cam.d, -(hz - fz * cp * cam.d)) + 0.5), hz - fz * cp * cam.d); tl.set(hx, hy + 0.8 + (camera.aspect < 0.8 ? 0.55 : 0), hz); }   // the camera rides low, near eye height, and looks a little up: buildings stand over you
  else if (mode === 'map') { tp.set(mapv.u, mapv.d * Math.sin(mapv.tilt), -mapv.v + mapv.d * Math.cos(mapv.tilt)); tl.set(mapv.u, 0, -mapv.v); }
  else { const a = 0.95 + Math.sin(T * 0.05) * 0.85, R = camera.aspect < 0.8 ? 250 : 200; tp.set(522 + Math.cos(a) * R, 44 + Math.sin(T * 0.09) * 7, -520 + Math.sin(a) * R); tl.set(516, 7, -512); }   // a slow sweep past Convention Hall, from over the beach
  if (Math.abs(viewWant - viewShift) > 0.002 || Math.abs(sideWant - sideShift) > 0.002) { const k = Math.min(1, dt * 7); viewShift += (viewWant - viewShift) * k; sideShift += (sideWant - sideShift) * k; if (Math.abs(viewWant - viewShift) <= 0.002) viewShift = viewWant; if (Math.abs(sideWant - sideShift) <= 0.002) sideShift = sideWant; resize(); }
  dummy.position.copy(tp); dummy.lookAt(tl); tq.copy(dummy.quaternion);
  if (tween.on) { tween.t += dt / tween.dur; const k = ease(clamp(tween.t, 0, 1)); camera.position.lerpVectors(tween.p, tp, k); camera.quaternion.slerpQuaternions(tween.q, tq, k); if (tween.t >= 1) tween.on = false; } else { camera.position.copy(tp); camera.quaternion.copy(tq); }
  const far = mode === 'walk' ? 1500 : mode === 'map' ? mapv.d * 5 + 2500 : 2600, nearF = mode === 'walk' ? 260 : mode === 'map' ? mapv.d * 1.6 : 500; scene.fog.near += (nearF - scene.fog.near) * Math.min(1, dt * 4); scene.fog.far += (far - scene.fog.far) * Math.min(1, dt * 4);
  const nr = Math.max(0.4, (camera.position.y - 90) * 0.8); if (Math.abs(nr - camera.near) > camera.near * 0.05 + 0.01) { camera.near = nr; camera.updateProjectionMatrix(); } }   // high up (the map) nothing can be nearer than the camera's height less the tallest roof: pushing the near plane out keeps the ground layers (the sea under the beach, the paint on the roads) from flickering through each other far off
function setMode(m, snap) { if (m === mode) return; if (!snap) { tween.on = true; tween.t = 0; tween.dur = 0.85; tween.p.copy(camera.position); tween.q.copy(camera.quaternion); }
  if (m === 'map') { mapv.u = clamp(pos.x, BOUNDS.u0, 640); mapv.v = clamp(-pos.z + (camera.aspect < 0.8 ? 60 : 30), BOUNDS.v0, BOUNDS.v1); mapv.d = clamp(mapv.d, 380, 900); }
  mode = m; body.className = body.className.replace(/\b(intro|walk|map)\b/g, '').trim() + ' ' + m; $('mapBtn').textContent = m === 'map' ? 'Walk' : 'Map'; $('mapBtn').setAttribute('aria-label', m === 'map' ? 'Back to walking' : 'Open the map'); closeNear(); lift(); where(true); canvas.focus({ preventScroll: true }); }
function goTo(p, snap, card) { const a = p.arrive || { u: p.u, v: p.v }, f = p.face || p; let u = a.u, v = a.v; [u, v] = collide(u, v, 0.5); const y = a.yaw != null ? a.yaw : Math.atan2(f.u - u, -(f.v - v));
  const land = () => { spawn(u, v, y); cam.pitch = 0.13; setMode('walk', true); tween.on = false; if (card) card(); else openCard(p, true); say(p.n); }; closeDrawers();
  if (snap) return land(); $('fade').classList.add('on'); setTimeout(() => { land(); setTimeout(() => $('fade').classList.remove('on'), 60); }, 190); }

// ---------- touch, mouse, keys ----------
const ptrs = new Map(); let pinch = 0, tapAt = null;
function wire() {
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); tapAt = ptrs.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  canvas.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch > 0) zoom(pinch / d); pinch = d; return; }
    if (mode === 'walk') { cam.yaw += dx * 0.0052; cam.pitch = clamp(cam.pitch - dy * 0.004, 0.04, 1.25); cam.lastLook = T; }
    else if (mode === 'map') { const wpp = 2 * mapv.d * Math.tan(camera.fov * Math.PI / 360) / innerHeight; mapv.u = clamp(mapv.u - dx * wpp, BOUNDS.u0 - 100, 760); mapv.v = clamp(mapv.v + dy * wpp / Math.sin(mapv.tilt), BOUNDS.v0 - 100, BOUNDS.v1 + 150); } });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  // the walking pad
  const stick = $('stick'), knob = stick.firstElementChild; let sid = -1;
  const sset = e => { const r = stick.getBoundingClientRect(), R = r.width / 2, x = clamp((e.clientX - r.left - R) / (R * 0.72), -1.3, 1.3), y = clamp((e.clientY - r.top - R) / (R * 0.72), -1.3, 1.3), m = Math.hypot(x, y), k = m > 1 ? 1 / m : 1; joy.x = Math.abs(x * k) < 0.14 ? 0 : x * k; joy.y = Math.abs(y * k) < 0.14 ? 0 : -y * k; joy.run = m > 1.22; knob.style.transform = `translate(${x * k * R * 0.6}px,${y * k * R * 0.6}px)`; };
  stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); sset(e); e.preventDefault(); }); stick.addEventListener('pointermove', e => { if (e.pointerId === sid) sset(e); });
  const send = e => { if (e.pointerId !== sid) return; sid = -1; joy.x = joy.y = 0; joy.run = false; knob.style.transform = ''; }; stick.addEventListener('pointerup', send); stick.addEventListener('pointercancel', send);
  addEventListener('keydown', e => { const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'); if (e.code === 'Escape') { if ($('game').classList.contains('on')) closeGame(); else if (anyDrawer()) closeDrawers(); else if ($('ideas').classList.contains('on')) $('ideas').classList.remove('on'); else if ($('card').classList.contains('on')) closeCard(); else closeNear(); return; } if (typing || e.metaKey || e.ctrlKey || e.altKey) return; keys[e.code] = true;
    if (mode === 'intro' || $('game').classList.contains('on') || anyDrawer()) return;
    if (e.code === 'KeyM') setMode(mode === 'map' ? 'walk' : 'map'); else if (e.code === 'KeyN') nearMe(true); else if (e.code === 'KeyE' || (e.code === 'Enter' && t === canvas)) doAct(); else if (e.code === 'KeyL') openDrawer('list');
    else if (mode === 'map') { const s = mapv.d * 0.12; if (e.code === 'ArrowLeft' || e.code === 'KeyA') mapv.u -= s; else if (e.code === 'ArrowRight' || e.code === 'KeyD') mapv.u += s; else if (e.code === 'ArrowUp' || e.code === 'KeyW') mapv.v += s; else if (e.code === 'ArrowDown' || e.code === 'KeyS') mapv.v -= s; else if (e.code === 'Equal' || e.code === 'NumpadAdd') zoom(0.8); else if (e.code === 'Minus' || e.code === 'NumpadSubtract') zoom(1.25); else return; e.preventDefault(); }
    else if (/^Arrow|Space/.test(e.code) && t === canvas) e.preventDefault(); });
  addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  // buttons
  $('goHere').onclick = whereAmI; $('mRich').onclick = () => setRich(!rich); if (store.get('rich') === '0') setRich(false, true);
  $('goWalk').onclick = () => { $('intro').style.display = 'none'; setMode('walk'); tween.dur = 1.5; say('The boardwalk at 3rd Avenue. Convention Hall is straight ahead.'); };
  $('goMap').onclick = () => { $('intro').style.display = 'none'; mapv.d = 700; setMode('map'); tween.dur = 1.3; };
  $('mapBtn').onclick = () => setMode(mode === 'map' ? 'walk' : 'map'); $('nearBtn').onclick = () => nearMe(true); $('act').onclick = doAct;
  $('menuBtn').onclick = () => openDrawer('menu'); $('cardX').onclick = closeCard; $('nearX').onclick = closeNear; $('nearSay').onclick = () => say(nearText, true);
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = closeDrawers;
  $('introN').textContent = `${PLACES.length} places · ${GAMES.length} games · a stamp for every game you play`;
  $('mList').onclick = () => openDrawer('list'); $('mPass').onclick = () => { renderPass(); openDrawer('pass'); }; renderPass(); $('mMap').onclick = () => { closeDrawers(); setMode('map'); }; $('mHelp').onclick = () => openDrawer('help');
  $('mStart').onclick = () => { closeDrawers(); closeCard(); $('fade').classList.add('on'); setTimeout(() => { spawn(START.u, START.v, START.yaw); setMode('walk', true); $('fade').classList.remove('on'); }, 190); };
  $('mFox').onclick = () => setFox($('mFox').getAttribute('aria-pressed') !== 'true'); $('mSound').onclick = () => setSound(!soundOn); snd.on(soundOn); $('mSound').setAttribute('aria-pressed', soundOn); $('mSoundS').textContent = soundOn ? 'on' : 'off'; for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { if (soundOn) snd.start(); }, { once: true }); $('mBig').onclick = () => setBig(!document.documentElement.classList.contains('big')); $('mVoice').onclick = () => setVoice(!voice); $('mHere').onclick = whereAmI;
  $('q').addEventListener('input', e => buildList(e.target.value)); $('gameX').onclick = closeGame; $('ideasX').onclick = () => { $('ideas').classList.remove('on'); lift(); }; $('ideaGo').onclick = addIdea; $('ideaIn').addEventListener('keydown', e => { if (e.key === 'Enter') addIdea(); });
  setBig(store.get('big') === '1'); setVoice(store.get('voice') === '1', true); if (Q.get('fox') || store.get('fox') === '1') setFox(true, true);
  if (mode === 'intro') $('goWalk').focus({ preventScroll: true });
}
function zoom(f) { if (mode === 'walk') cam.dist = clamp(cam.dist * f, 2.6, 22); else if (mode === 'map') mapv.d = clamp(mapv.d * f, 110, 2600); }

// ---------- where am I: the label top left, read aloud if you ask ----------
let whereT = 0, lastA = '', voice = false, nearText = '';
function where(force) { if (!town) return; const u = pos.x, v = -pos.z, c = town.bwCentre(v), z = marks.zoneAt ? marks.zoneAt(u, v) : null; let a, b = '';
  const av = AVENUES.reduce((m, x) => Math.abs(x[1] - v) < Math.abs(m[1] - v) ? x : m), nearAv = (Math.abs(av[1] - v) < 34 ? 'at ' : 'near ') + av[0];
  if (z) { a = z.name; b = z.sub || nearAv; } else if (u > town.shore(v) + 1) { a = 'In the ocean'; b = nearAv; } else if (u > town.bwEdge(v) + 0.5) { a = v < -250 ? 'Ocean Grove beach' : 'The beach'; b = nearAv; } else if (u > c - DECK_HALF - 0.5 && v > -800) { a = v < -250 ? 'Ocean Grove boardwalk' : 'The boardwalk'; b = nearAv; }
  else { const s = town.streetAt(u, v, 30); if (s) { a = s.name; const x = town.streetAt(u, v, 70, s.name); b = x ? (x.d < 22 ? 'at ' : 'near ') + x.name : ''; } else { const s2 = town.streetAt(u, v, 140); a = u < -60 && v < -380 ? 'Downtown' : 'Asbury Park'; b = s2 ? 'near ' + s2.name : ''; } }
  if (mode === 'map') { a = 'The map'; b = 'Tap a pin · drag to move'; } else if (mode === 'intro') { a = 'Asbury Park'; b = 'New Jersey'; }
  if (a !== lastA || force) { $('locA').textContent = a; if (a !== lastA && mode === 'walk') { live(a + (b ? ', ' + b : '')); if (voice) say(a + (b ? ', ' + b : '')); } lastA = a; } $('locB').textContent = b; }
function live(t) { const el = $('live'); el.textContent = ''; setTimeout(() => { el.textContent = t; }, 30); }
function say(t, always) { if ((!voice && !always) || !('speechSynthesis' in window) || !t) return; try { speechSynthesis.cancel(); const s = new SpeechSynthesisUtterance(t); s.rate = 1; speechSynthesis.speak(s); } catch (e) { } }
function toast(t, ms = 2600) { const el = $('toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => { el.style.display = 'none'; }, ms); }
function setBig(on) { document.documentElement.classList.toggle('big', on); $('mBig').setAttribute('aria-pressed', on); $('mBigS').textContent = on ? 'on' : 'off'; store.set('big', on ? '1' : '0'); for (const p of pins) p.w = 0; }
function setVoice(on, quiet) { voice = on; $('mVoice').setAttribute('aria-pressed', on); $('mVoiceS').textContent = on ? 'on' : 'off'; store.set('voice', on ? '1' : '0'); if (on && !quiet) say('Street names will be read aloud.'); }
const toUV = (lat, lon) => { const xe = (lon - GEO.lon0) * GEO.mx, yn = (lat - GEO.lat0) * GEO.my, c = Math.cos(GEO.alpha), s = Math.sin(GEO.alpha); return [xe * c + yn * s, -xe * s + yn * c]; };
let hereUV = null, fox = null, visitor = null, soundOn = store.get('sound') !== '0'; const snd = makeSound();
function setSound(on) { soundOn = on; $('mSound').setAttribute('aria-pressed', on); $('mSoundS').textContent = on ? 'on' : 'off'; store.set('sound', on ? '1' : '0'); snd.on(on); if (on) snd.start(); }
async function setFox(on, quiet) { $('mFox').setAttribute('aria-pressed', on); $('mFoxS').textContent = on ? 'on' : 'off'; store.set('fox', on ? '1' : '0'); if (!me) return; visitor = visitor || (me.fox ? null : me);
  if (on && !fox) { if (!quiet) toast('The fox is on its way…', 6000); try { fox = await foxAvatar(); fox.fox = true; } catch (e) { $('mFox').setAttribute('aria-pressed', false); $('mFoxS').textContent = 'off'; return toast('The fox could not be loaded here.'); } }
  const next = on ? fox : (visitor || (visitor = makeVisitor())); if (next === me) return; scene.remove(me.group); me = next; scene.add(me.group); me.group.position.copy(pos); me.group.rotation.y = yaw; if (!quiet) toast(on ? 'You are the fox.' : 'You are a visitor again.'); }
function whereAmI() { closeDrawers(); if (window.ASBURY_PREVIEW) return toast('Finding you does not work inside this preview. It works on the live page.', 4600); if (!navigator.geolocation) return toast('This device will not share its location.'); toast('Finding you…', 8000);
  navigator.geolocation.getCurrentPosition(g => { const [u, v] = toUV(g.coords.latitude, g.coords.longitude); if (u < BOUNDS.u0 || u > BOUNDS.u1 || v < BOUNDS.v0 || v > BOUNDS.v1) { hereUV = null; return toast('You are not in Asbury Park right now. Come and visit!', 4200); }
    hereUV = [u, v]; const [cu, cv] = collide(u, v, 0.5); $('fade').classList.add('on'); setTimeout(() => { $('intro').style.display = 'none'; spawn(cu, cv, yaw); setMode('walk', true); $('fade').classList.remove('on'); toast('You are here. The map now starts from where you stand.', 4200); nearMe(true); }, 190); },
    () => toast('Could not get your location. Check that location is allowed for this page.', 4200), { enableHighAccuracy: true, timeout: 9000, maximumAge: 20000 }); }

// ---------- pins: every place (and game) as a real button laid over the 3D view ----------
// Walking, a pin shows only when its storefront is near (PIN_NEAR metres; the big landmarks PIN_FAR) and in plain sight: never through a building. It grows as you come up to it,
// carries its name within PIN_NAME metres (four names at most), and the one the red button offers pulses and says what a tap does. The place whose card is open stays marked from anywhere.
// On the map every pin shows, by the filter.
const PIN_NEAR = 70, PIN_FAR = 150, PIN_NAME = 36;
let sel = null, filter = 'all'; const v3 = new THREE.Vector3(), pinsEl = $('pins'); const hosts = new Set(GAMES.filter(g => g.at).map(g => g.at));
function buildPins() { const mk = (o, kind, color, glyph, name, sub) => { const el = document.createElement('button'); el.className = 'pin nolab ' + kind; el.hidden = true; el.innerHTML = `<span class="sq" style="background:${color}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${glyph}"/></svg></span><span class="lab">${esc(name)}<small></small></span>`; el.setAttribute('aria-label', name + ', ' + sub); pinsEl.appendChild(el); const pin = { o, kind, el, lab: el.querySelector('.lab'), small: el.querySelector('small'), w: 0, d: 0, x: 0, y: 0, on: false }; pins.push(pin); return pin; };
  for (const p of PLACES) { if (p.off) continue; const pin = mk(p, 'place', CATS[p.c].color, CATS[p.c].glyph, p.n, CATS[p.c].one); pin.el.onclick = () => openCard(p); p.pin = pin; }
  for (const g of GAMES) { if (!g.spot) continue; const pin = mk(g, 'game', '#141312', 'M3 2.5l10 5.5-10 5.5z', g.n, 'a game to play'); pin.el.onclick = () => openGameCard(g); g.pin = pin; } }
function updatePins() { const W = innerWidth, H = innerHeight, mapOn = mode === 'map', px = pos.x, pv = -pos.z, far = mapOn && mapv.d > 1000; let shown = [];
  for (const pin of pins) { const o = pin.o, s = o.spot || o; let ok = mode !== 'intro' && !tween.on && (pin.kind === 'game' ? filter === 'all' || filter === 'fun' || filter === 'game' : filter === 'all' || filter === o.c || (filter === 'game' && hosts.has(o.id))) || (o === sel && mode !== 'intro');
    if (ok) { const d = Math.hypot(s.u - px, s.v - pv); pin.d = d; if (!mapOn && d < 2.5) ok = false;
      else if (!mapOn && o !== sel) { if (d > (o.top ? PIN_FAR : PIN_NEAR)) ok = false;   // walking: only what is near …
        else { if (pin.seeT == null || T - pin.seeT > 0.4) { const f = o.face, hit = sight(px, pv, f ? f.u + (f.nu || 0) * 0.7 : s.u, f ? f.v + (f.nv || 0) * 0.7 : s.v, 2.5); if (hit) { pin.see = true; pin.miss = 0; } else if (pin.seeT == null || T - pin.seeT > 3 || (pin.miss = (pin.miss || 0) + 1) > 1) pin.see = false; pin.seeT = T; }
          if (!pin.see && d > 12) ok = false; } } }   // … and in plain sight: never through a building (looked at again every 0.4 s; it takes two looks to lose one, so a pin does not flicker at a corner)
    if (ok) { v3.set(s.u, mapOn ? 1 : (s.y || 5), -s.v).project(camera); if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.08 || Math.abs(v3.y) > 1.12) ok = false; else { pin.x = (v3.x * 0.5 + 0.5) * W; pin.y = (-v3.y * 0.5 + 0.5) * H; } }
    if (ok !== pin.on) { pin.on = ok; pin.el.hidden = !ok; } if (!ok) continue; pin.el.style.transform = `translate3d(${(pin.flip ? pin.x - pin.w + 39 : pin.x).toFixed(1)}px,${pin.y.toFixed(1)}px,0)`; shown.push(pin); }   // (flip: the name sits to the left of the tag, so it does not run off the screen)
  if (frame % 6 === 0) { // which tags get their name shown: the chosen one, then the big names, then whatever is closest — never two on top of each other
    shown.sort((a, b) => (b.o === sel) - (a.o === sel) || (mapOn ? (b.o.top || 0) - (a.o.top || 0) || (b.kind === 'game') - (a.kind === 'game') : 0) || a.d - b.d); const used = []; let n = 0;
    const sp = !mapOn && sel && sel.pin && sel.pin.on ? sel.pin : null;   // walking, with a place chosen: tags of places further off do not sit on top of its sign
    for (const pin of shown) { const shy = !!sp && pin !== sp && pin.d > sp.d && Math.abs(pin.x - sp.x) < 130 && pin.y > sp.y - 40 && pin.y < sp.y + 170; pin.el.classList.toggle('shy', shy); if (shy) continue;
      const tiny = mapOn && (pin.kind === 'game' || !!pin.o.lite) && filter === 'all' && mapv.d > 520 && pin.o !== sel; pin.el.classList.toggle('tiny', tiny); if (tiny) { pin.el.classList.add('nolab'); pin.el.classList.remove('sel', 'far'); pin.el.style.zIndex = 0; continue; }   // (games and everyday storefronts are small dots on the far map, so the big names stay readable)
      if (!pin.w) { pin.el.classList.remove('nolab'); pin.w = pin.lab.offsetWidth + 46; pin.h = Math.max(48, pin.lab.offsetHeight + 12); } const flip = pin.x + pin.w - 17 > W - 4 && pin.x - pin.w + 20 > 2, x0 = flip ? pin.x - pin.w + 20 : pin.x - 20, x1 = flip ? pin.x + 20 : pin.x + pin.w, y1 = pin.y - 44 + pin.h, fits = !used.some(r => x0 < r[2] && x1 > r[0] && pin.y - 44 < r[3] && y1 > r[1]); const reach = !mapOn && !!actFor && actFor.o === pin.o, lab = (pin.o === sel) || reach || (fits && (mapOn ? n < 26 && !(far && !pin.o.top) : n < 4 && pin.d < PIN_NAME));   // (a long name takes two lines on a phone: pin.h is how tall its tag is)
      pin.el.classList.toggle('nolab', !lab); pin.el.classList.toggle('reach', reach); pin.el.classList.toggle('sel', pin.o === sel); pin.el.style.zIndex = pin.o === sel ? 5 : reach ? 4 : lab ? 3 : 1;
      const k = mapOn ? 1 : reach ? 1.22 : pin.o === sel ? 1.08 : clamp(1.12 - (pin.d - 8) / (PIN_NEAR - 8) * 0.6, 0.52, 1.12); if (k !== pin.k) { pin.k = k; pin.el.style.setProperty('--k', k.toFixed(2)); }   // (walking: the nearer, the bigger)
      if ((lab && flip) !== !!pin.flip) { pin.flip = lab && flip; pin.el.classList.toggle('flip', pin.flip); }
      if (lab) { n++; used.push([x0, pin.y - 44, x1, y1]); const t = mapOn ? '' : reach ? (pin.kind === 'game' ? (touch ? 'Tap to play' : 'Click or press E to play') : (pin.o.enter ? 'Walk in, or ' : '') + (touch ? 'tap' : 'press E') + ' to learn more').replace(/^./, c => c.toUpperCase()) : feet(pin.d); if (t !== pin.t) { pin.t = t; pin.small.textContent = t; pin.w = 0; } } else used.push([pin.x - 20, pin.y - 44, pin.x + 20, pin.y + 4]); } }
  const meEl = $('me'); if (mapOn && !tween.on) { v3.set(px, 1, pos.z).project(camera); meEl.style.display = 'block'; meEl.style.transform = `translate3d(${((v3.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-v3.y * 0.5 + 0.5) * H).toFixed(1)}px,0)`; } else meEl.style.display = 'none';
  const hEl = $('here'); if (mapOn && hereUV && !tween.on) { v3.set(hereUV[0], 1, -hereUV[1]).project(camera); hEl.style.display = 'block'; hEl.style.transform = `translate3d(${((v3.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-v3.y * 0.5 + 0.5) * H).toFixed(1)}px,0)`; } else hEl.style.display = 'none'; }
function buildChips() { const bar = $('mapbar'), mk = (k, name, color) => { const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', k === filter); b.innerHTML = (color ? `<i style="background:${color}"></i>` : '') + esc(name); b.onclick = () => { filter = k; for (const c of bar.children) c.setAttribute('aria-pressed', c === b); if (sel && k !== 'all' && (sel.file ? k !== 'game' && k !== 'fun' : sel.c !== k && !(k === 'game' && hosts.has(sel.id)))) closeCard(); }; bar.appendChild(b); return b; };
  mk('all', 'Everything'); for (const k in CATS) mk(k, CATS[k].name, CATS[k].color); const l = document.createElement('button'); l.className = 'chip'; l.textContent = 'List'; l.onclick = () => openDrawer('list'); bar.insertBefore(l, bar.children[1]); bar.insertBefore(mk('game', 'Games', '#ffd43b'), bar.children[2]); }

// ---------- the place card ----------
function openCard(p, keep) { closeNear(); sel = p; const c = CATS[p.c]; $('cardSw').style.background = c.color; $('cardCat').textContent = c.one + ' · ' + p.a; const st = $('cardStat'); st.textContent = p.s === 'closed' ? 'Closed' : STATUS[p.s]; st.className = 'stat ' + p.s;
  $('cardName').textContent = p.n; $('cardWhat').textContent = p.w + '.'; $('cardAddr').textContent = p.ad + (p.a === 'Online' ? '' : ' · Asbury Park, NJ'); const note = $('cardNote'), bits = [];
  if (p.s === 'closed') bits.push(p.enter ? 'The real building is closed. Here you can walk in, see it in its prime, and tell us: what would YOU do in this building?' : 'The real building is closed for now; here you can see it from the street.'); if (p.note) bits.push(p.note + '.'); if (p.off) bits.push(p.off + '.'); if (p.est) bits.push('Pin placed from the street address — to be checked.'); note.textContent = bits.join(' '); note.style.display = bits.length ? '' : 'none';
  const row = $('cardRow'); row.innerHTML = ''; const add = (label, cls, fn, href) => { const b = document.createElement(href ? 'a' : 'button'); b.className = 'btn ' + cls; b.textContent = label; if (href) { b.href = href; b.target = '_blank'; b.rel = 'noopener'; } else b.onclick = fn; row.appendChild(b); return b; };
  const d = Math.hypot((p.spot || p).u - pos.x, (p.spot || p).v + pos.z), gs = GAMES.filter(x => x.at === p.id), g = gs[0];
  if (p.link) add(p.linkText || 'Open', 'red', null, p.link); for (const x of gs) add('Play ' + x.short, 'red', () => openGameCard(x));
  if (!p.off && (mode === 'map' || d > 30)) add(p.enter ? 'Go there · walk in' : 'Go there', p.link || g ? 'ink' : 'red', () => goTo(p)); if (p.enter) add('Share an idea', '', () => openIdeas(p.id));
  if (p.a !== 'Online') add('Directions', '', null, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.n + ', ' + p.ad.replace(/\s*\(.*\)/, '') + ', Asbury Park, NJ'));
  add('Copy link', '', async () => { const url = location.origin + location.pathname + '?at=' + p.id; try { await navigator.clipboard.writeText(url); toast('Link copied. It opens the map right at ' + p.n + '.'); } catch (e) { toast(url, 6000); } });
  $('card').classList.add('on'); lift(); if (mode === 'map' && !keep) { mapv.u += ((p.spot || p).u - mapv.u) * 0.6; mapv.v += ((p.spot || p).v - mapv.v - (innerHeight > 480 ? mapv.d * 0.12 : 0)) * 0.6; } if (!keep) live(p.n + '. ' + c.one + '. ' + p.w + '.'); }
function closeCard() { $('card').classList.remove('on'); sel = null; lift(); }
function closeNear() { $('near').classList.remove('on'); lift(); }
// on an upright phone the map's card sits at the bottom: the WALK button rides up above it
function lift() { const el = ['card', 'near', 'ideas'].map($).find(e => e.classList.contains('on')), W = innerWidth, H = innerHeight, tall = H > 480 && W < 620, portrait = H > 480 && H >= W, wide = H <= 480 && W > H && mode !== 'intro', desk = !portrait && !wide && W < 1500, up = el && mode === 'map' && tall;
  body.style.setProperty('--lift', up ? el.offsetHeight + 4 + 'px' : '0px'); body.classList.toggle('lifted', !!up);
  // upright screens: the card is across the top, the picture slides down. A phone on its side: the card is down the right, the picture slides left. A desktop window: the card is top left, the picture slides right.
  viewWant = el && mode === 'walk' && portrait ? Math.min(0.2, (el.offsetHeight + 40) / H * 0.42) : 0;
  sideWant = !el ? 0 : wide ? Math.min(0.28, (el.offsetWidth + 10) / W / 2) : desk && mode === 'walk' ? -Math.min(0.24, (el.offsetWidth + 10) / W / 2) : 0; body.classList.toggle('carded', !!(el && wide)); }
function nearMe(open) { const u = pos.x, v = -pos.z, list = PLACES.filter(p => !p.off).map(p => { const s = p.spot || p, dx = s.u - u, dz = -(s.v - v), f = dx * Math.sin(yaw) + dz * Math.cos(yaw), r = -dx * Math.cos(yaw) + dz * Math.sin(yaw); return { p, d: Math.hypot(dx, dz), h: ((Math.round(Math.atan2(r, f) / (Math.PI / 6)) + 12) % 12) || 12 }; }).sort((a, b) => a.d - b.d).slice(0, 6);
  const ul = $('nearList'); ul.innerHTML = ''; const words = []; for (const { p, d, h } of list) { const li = document.createElement('li'), b = document.createElement('button'); b.innerHTML = `<i style="background:${CATS[p.c].color}"></i><span>${esc(p.n)}</span><small>${feet(d)} · ${h} o'clock<br>${mins(d)}</small>`; b.setAttribute('aria-label', `${p.n}, ${CATS[p.c].one}, ${feet(d).replace('ft', 'feet').replace('mi', 'miles')}, at ${h} o'clock`); b.onclick = () => openCard(p); li.appendChild(b); ul.appendChild(li); words.push(`${p.n}, ${feet(d).replace('ft', 'feet').replace('mi', 'miles')}, at ${h} o'clock.`); }
  const clock = s => { const dx = s.u - u, dz = -(s.v - v), f = dx * Math.sin(yaw) + dz * Math.cos(yaw), r = -dx * Math.cos(yaw) + dz * Math.sin(yaw); return { d: Math.hypot(dx, dz), h: ((Math.round(Math.atan2(r, f) / (Math.PI / 6)) + 12) % 12) || 12 }; }, gm = GAMES.map(g => ({ g, host: !g.spot && byId[g.at] })).filter(x => x.g.spot || x.host).map(x => ({ ...x, ...clock(x.g.spot || x.host.spot || x.host) })).sort((a, b) => a.d - b.d)[0]; let gameWords = '';
  if (gm) { const { g, d, h, host } = gm, li = document.createElement('li'), b = document.createElement('button'), ft = feet(d).replace('ft', 'feet').replace('mi', 'miles'); b.innerHTML = `<i style="background:#ffd43b"></i><span>${esc(g.n)} <em>game</em></span><small>${feet(d)} · ${h} o'clock<br>${mins(d)}</small>`; b.setAttribute('aria-label', `${g.n}, a game to play${host ? ' at ' + host.n : ''}, ${ft}, at ${h} o'clock`); b.onclick = () => host ? openCard(host) : openGameCard(g); li.appendChild(b); ul.appendChild(li); gameWords = ` Closest game: ${g.n}, ${ft}, at ${h} o'clock.`; }
  nearText = $('locA').textContent + (mode === 'walk' && $('locB').textContent ? ', ' + $('locB').textContent : '') + '. Closest places: ' + words.join(' ') + gameWords; $('nearH').textContent = mode === 'walk' ? $('locA').textContent : "What's around";
  if (open) { $('card').classList.remove('on'); sel = null; $('near').classList.add('on'); lift(); live(nearText); say(nearText); } }

// ---------- the drawers: menu, the list of places, help ----------
const DRAWERS = ['menu', 'list', 'pass', 'help']; let lastFocus = null;
const anyDrawer = () => DRAWERS.some(d => $(d).classList.contains('on'));
function openDrawer(id) { lastFocus = lastFocus || document.activeElement; for (const d of DRAWERS) $(d).classList.toggle('on', d === id); const el = $(id); (id === 'list' && !touch ? $('q') : el.querySelector('.x')).focus({ preventScroll: true }); for (const k in keys) keys[k] = false; }
function closeDrawers() { if (!anyDrawer()) return; for (const d of DRAWERS) $(d).classList.remove('on'); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); lastFocus = null; }
function buildList(q) { q = q.trim().toLowerCase(); const box = $('places'); box.innerHTML = ''; let n = 0;
  for (const k in CATS) { const rows = PLACES.filter(p => p.c === k && (!q || (p.n + ' ' + p.w + ' ' + p.a + ' ' + p.ad + ' ' + CATS[k].name).toLowerCase().includes(q))); if (!rows.length) continue; const h = document.createElement('h3'); h.innerHTML = `<i style="background:${CATS[k].color}"></i>${esc(CATS[k].name)}`; box.appendChild(h);
    for (const p of rows) { n++; const b = document.createElement('button'); b.innerHTML = `<b>${esc(p.n)}</b><span>${esc(p.w)} · ${esc(p.ad)}${p.s === 'closed' ? ' · closed, a landmark' : p.s === 'check' ? " · check it's open" : ''}</span>`; b.onclick = () => { closeDrawers(); if (mode === 'intro') { $('intro').style.display = 'none'; setMode('map', true); } openCard(p); if (mode === 'map') { const s = p.spot || p; mapv.u = s.u; mapv.v = s.v - (innerHeight > 480 ? mapv.d * 0.1 : 0); } }; box.appendChild(b); } }
  const whereOf = g => g.at && byId[g.at] ? 'at ' + byId[g.at].n : g.where || 'The Boardwalk', gs = GAMES.filter(g => (g.spot || (g.at && byId[g.at])) && (!q || (g.n + ' ' + g.w + ' ' + whereOf(g) + ' games to play').toLowerCase().includes(q))); if (gs.length) { const h = document.createElement('h3'); h.innerHTML = '<i style="background:#ffd43b"></i>Games to play'; box.appendChild(h);
    for (const g of gs) { const b = document.createElement('button'); b.innerHTML = `<b>${esc(g.n)}</b><span>${esc(g.w)} · ${esc(whereOf(g))} · free to play</span>`; b.onclick = () => showGame(g); box.appendChild(b); } }
  $('listK').textContent = n + (n === 1 ? ' place' : ' places') + (gs.length ? ' · ' + gs.length + (gs.length === 1 ? ' game' : ' games') : ''); if (!n && !gs.length) box.innerHTML = '<p style="padding:14px 0">Nothing matches that. Try “pizza”, “music” or “gallery”.</p>'; }

// ---------- games: a card, then the game itself in a panel ----------
let actFor = null;
function showGame(g) { closeDrawers(); if (mode === 'intro') { $('intro').style.display = 'none'; setMode('map', true); } const host = !g.spot && byId[g.at], s = g.spot || host.spot || host; if (host) openCard(host); else openGameCard(g); if (mode === 'map') { mapv.u = s.u; mapv.v = s.v - (innerHeight > 480 ? mapv.d * 0.1 : 0); } }
// The pass: a stamp for every game you play. It is where a sponsor's prize or discount would hang; the reward shown is a labelled sample.
const pass = (() => { try { const o = JSON.parse(store.get('pass') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } })(), GOAL = 5; let playing = null;
const passCount = () => GAMES.reduce((n, g) => n + (pass[g.id] && pass[g.id].n ? 1 : 0), 0), num = x => Number(x).toLocaleString('en-US');
function stamp(g, res) { const e = pass[g.id] || (pass[g.id] = { n: 0 }), first = !e.n; e.n++; if (res && typeof res.score === 'number' && isFinite(res.score) && !(e.best >= res.score)) e.best = Math.round(res.score); store.set('pass', JSON.stringify(pass)); renderPass(); return first; }
function renderPass() { const n = passCount(), N = GAMES.length, left = Math.max(0, GOAL - n); $('passK').textContent = `${n} of ${N} games played`; $('mPassS').textContent = n ? `${n} of ${N} games played` : 'play a game, get a stamp';
  $('passBar').firstElementChild.style.width = Math.min(100, n / GOAL * 100) + '%'; $('passBar').setAttribute('aria-label', `${Math.min(n, GOAL)} of ${GOAL} stamps toward the sample reward`); const r = $('reward'); r.className = left ? '' : 'won';
  r.innerHTML = left ? `<b>Sample reward at ${GOAL} stamps</b>${left} more to go. This is where a sponsor's prize or discount would unlock.` : '<b>Sample reward unlocked</b>10% off at — your business here —<span class="code">SAMPLE · NOT A REAL OFFER</span>Sponsors would set the real rewards and their rules.';
  const box = $('stamps'); box.innerHTML = ''; for (const g of GAMES) { const e = pass[g.id], got = !!(e && e.n), b = document.createElement('button'), sub = got ? (e.best != null ? 'best ' + num(e.best) : 'played') : 'not yet'; if (got) b.className = 'got'; b.innerHTML = `<span class="mk" aria-hidden="true">${got ? '✓' : '+'}</span><span>${esc(g.n)}<small>${sub}</small></span>`; b.setAttribute('aria-label', g.n + (got ? ', stamp earned' + (e.best != null ? ', best score ' + num(e.best) : '') : ', not played yet')); b.onclick = () => showGame(g); box.appendChild(b); } }
addEventListener('message', ev => { if (!playing || ev.source !== $('gameFrame').contentWindow) return; const d = ev.data; if (!d || typeof d !== 'object' || !/minigame/i.test(String(d.type || ''))) return;   // the games' own way of reporting a result or their Back button
  const r = d.result && typeof d.result === 'object' ? d.result : d, score = [r.score, r.best, d.score, d.best].find(x => typeof x === 'number' && isFinite(x)); if (score != null && !(playing.res && playing.res.score >= score)) playing.res = { score };
  if (d.action === 'back' || d.action === 'close' || /back|close/i.test(String(d.type))) closeGame(); });
function openGameCard(g) { closeNear(); sel = g; $('cardSw').style.background = '#141312'; $('cardCat').textContent = 'Game · ' + (g.where || 'Boardwalk'); const st = $('cardStat'); st.textContent = pass[g.id] && pass[g.id].n ? 'Played ✓' : 'Free to play'; st.className = 'stat open'; $('cardName').textContent = g.n; $('cardWhat').textContent = g.w; $('cardAddr').textContent = 'This game sponsored by: ' + (g.sponsor ? g.sponsor + (g.trial ? ' (preview)' : '') : '— your business here —');
  const note = $('cardNote'); note.textContent = (g.one ? 'Only ONE ' + g.one + ' gets this game, and the slot is open. ' : '') + (g.note || 'A sponsor can add a prize or a discount for players who win.'); note.style.display = ''; const row = $('cardRow'); row.innerHTML = ''; const add = (label, cls, fn) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; row.appendChild(b); };
  add('Play', 'red', () => openGame(g)); const s = g.spot; if (s && (mode === 'map' || Math.hypot(s.u - pos.x, s.v + pos.z) > 25)) add('Go there', 'ink', () => goTo({ n: g.n, arrive: g.arrive, face: g.spot }, false, () => openGameCard(g)));
  add('Copy link', '', async () => { const url = location.origin + location.pathname + '?at=' + g.id; try { await navigator.clipboard.writeText(url); toast('Link copied. It opens the map right at ' + g.n + '.'); } catch (e) { toast(url, 6000); } });
  $('card').classList.add('on'); lift(); if (mode === 'map' && s) { mapv.u += (s.u - mapv.u) * 0.6; mapv.v += (s.v - mapv.v - (innerHeight > 480 ? mapv.d * 0.12 : 0)) * 0.6; } live(g.n + '. A game. ' + g.w); }
function openGame(g) { const P = window.ASBURY_PREVIEW;   // (a packed preview carries only some of the games, in its own games/ folder)
  if (P && !P.has.includes(g.id)) return toast('This game is not packed into the preview. It plays on the live site.', 4600);
  $('gameName').textContent = g.n; $('gameBy').textContent = 'This game sponsored by: ' + (g.sponsor || '— your business here —'); const far = window.ASBURY_GAMES;   /* (a copy of the map on another site, such as artalivestudio.com/asburypark, sets ASBURY_GAMES to the address of the site that holds the games) */ $('gameFrame').src = P ? new URL(P.base + g.file.replace(/^(\.\.\/)+/, ''), document.baseURI).href : far ? new URL(g.file.replace(/^(\.\.\/)+/, ''), far).href : new URL(g.file, import.meta.url).href; $('game').classList.add('on'); playing = { g, t0: performance.now(), res: null }; paused = true; snd.on(false); for (const k in keys) keys[k] = false; $('gameX').focus(); }
function closeGame() { if (playing) { const { g, t0, res } = playing; playing = null; if (res || performance.now() - t0 > 20000) { const first = stamp(g, res), n = passCount(); if (first) { const msg = `Stamp earned: ${g.n}. ${n} of ${GAMES.length} games played.` + (n === GOAL ? ' Sample reward unlocked: see My stamps in the menu.' : ''); setTimeout(() => { toast(msg, 4600); live(msg); }, 350); } if (sel === g) openGameCard(g); } }
  $('game').classList.remove('on'); $('gameFrame').src = 'about:blank'; paused = false; snd.on(soundOn); canvas.focus({ preventScroll: true }); }
function doAct() { if (!actFor) return; if (actFor.kind === 'game') openGameCard(actFor.o); else if (actFor.kind === 'idea') openIdeas(actFor.o); else if (actFor.kind === 'ride') { riding = { i: 1 + 2 * Math.floor(Math.random() * 8) }; closeCard(); cam.pitch = 0.3; cam.dist = Math.max(cam.dist, 7); toast('Round and round! Press HOP OFF when you have had enough.', 3200); say('You are riding the carousel.'); slow(); } else if (actFor.kind === 'off') { const c = marks.carouselAt, a = Math.atan2(-pos.z - c.v, pos.x - c.u); riding = null; const [u, v] = collide(c.u + Math.cos(a) * 10.4, c.v + Math.sin(a) * 10.4, 0.4); spawnKeep(u, v); yaw = cam.yaw = Math.atan2(c.u - u, v - c.v); cam.d = cam.dist; slow(); } else openCard(actFor.o); }
function spawnKeep(u, v) { pos.set(u, town.groundY(u, v), -v); speed = 0; me.group.position.copy(pos); }
function slow() { where(); if (mode !== 'walk') { actFor = null; $('act').classList.remove('on'); return; } const u = pos.x, v = -pos.z; let best = riding ? { kind: 'off', label: 'Hop off' } : null; if (!best && marks.rideAt && marks.rideAt(u, v)) best = { kind: 'ride', label: 'Ride the carousel' };
  if (!best) for (const g of GAMES) { if (!g.spot) continue; const d = Math.hypot(g.spot.u - u, g.spot.v - v); if (d < (g.reach || 7) && (!best || d < best.d)) best = { kind: 'game', o: g, d, label: 'Play · ' + g.n }; }
  const idea = marks.ideaAt && marks.ideaAt(u, v); if (!best && idea && !$('ideas').classList.contains('on')) best = { kind: 'idea', o: idea, d: 0, label: 'Share an idea' };
  if (!best) for (const p of PLACES) { if (p.off || !p.face) continue; const d = Math.hypot(p.face.u - u, p.face.v - v); if (d < 10 && (!best || d < best.d)) best = { kind: 'place', o: p, d, label: 'About · ' + (p.n.length > 20 ? p.n.slice(0, 19) + '…' : p.n) }; }
  if (best && best.kind === 'place' && sel === best.o) best = null; actFor = best; const b = $('act'); b.classList.toggle('on', !!best); if (best && b.textContent !== best.label) b.textContent = best.label; }

// ---------- the idea boards in the closed landmarks: what would YOU do in this building? ----------
const IDEAS = { 'convention-hall': ['A roller rink with live bands on Friday nights', 'An indoor night market for local makers', 'Basketball by day, concerts by night'], 'casino': ['An arcade museum you can play', 'A covered skate park with an ocean view', 'A food hall of local kitchens'], 'carousel-house': ['Bring a carousel back', 'A sunrise yoga and dance studio', 'A tiny museum of Asbury Park music'] };
let ideaFor = null;
function openIdeas(id) { const p = byId[id]; if (!p) return; ideaFor = id; closeCard(); closeNear(); $('ideasK').textContent = p.n + ' · idea board'; renderIdeas(); $('ideas').classList.add('on'); lift(); for (const k in keys) keys[k] = false; live('Idea board for ' + p.n + '. What would you do in this building?'); }
function renderIdeas() { let all = {}; try { all = JSON.parse(store.get('ideas') || '{}') || {}; } catch (e) { } const ul = $('ideaList'); ul.innerHTML = ''; const row = (tag, text) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = tag; s.textContent = text; li.append(b, s); ul.appendChild(li); }; for (const t of (all[ideaFor] || []).slice().reverse()) row('Your idea', t); for (const t of IDEAS[ideaFor] || []) row('Example', t); }
function addIdea() { const el = $('ideaIn'), t = el.value.trim().slice(0, 120); if (!t || !ideaFor) return; let all = {}; try { all = JSON.parse(store.get('ideas') || '{}') || {}; } catch (e) { } (all[ideaFor] = all[ideaFor] || []).push(t); store.set('ideas', JSON.stringify(all)); el.value = ''; renderIdeas(); toast('Thank you! Your idea is on the board.'); }

// ---------- every frame ----------
let last = performance.now();
function loop(now) { requestAnimationFrame(loop); snd.frame(); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (paused || held) return; tickFrame(dt); }
let held = false;   // (testing, filming) ASBURY.held = true stops the clock; ASBURY.film(dt) then moves the town on by dt and draws one picture
function tickFrame(dt) { T += dt; frame++;
  if (rich && mode === 'walk' && !navigator.webdriver && frame > 90 && slowN < 150) { slowT += dt; if (++slowN === 150 && slowT / 150 > 0.045) setRich(false); }   // under about 22 pictures a second: drop the shadows
  step(dt); pose(dt); shadows(); glow.position.copy(camera.position).addScaledVector(SUN, 1300); town.tick(T); marks.tick(T, dt); life.tick(T, dt, mode, pos.x, -pos.z, camera); forest.tick(camera); props.tick(camera); cars.tick(camera); traffic.tick(dt, camera, pos.x, -pos.z);
  if (frame % 4 === 0) { const u = mode === 'map' ? mapv.u : pos.x, v = mode === 'map' ? mapv.v : -pos.z, c = marks.carouselAt; snd.tick({ shoreDist: mode === 'intro' ? 60 : Math.max(0, town.shore(v) - u) + (mode === 'map' ? mapv.d * 0.25 : 0), oceanPan: mode === 'walk' ? -Math.cos(cam.yaw) : 0.5, carouselDist: mode === 'walk' ? Math.hypot(u - c.u, v - c.v) : 999 }); } renderer.render(scene, camera); updatePins(); if (frame % 12 === 0) slow(); }
boot().catch(e => { console.error(e); $('loadS').textContent = 'Something went wrong while building the town: ' + e.message; });
