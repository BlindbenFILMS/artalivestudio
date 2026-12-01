// ASBURY PARK · a little life: people strolling the boardwalk, clouds drifting over the ocean.
// Stand-ins, kept very light (three draw calls): the real avatars and vehicles come later.
//   const life = buildLife({ town });  scene.add(life.group);  every frame life.tick(T, dt, mode, u, v)   (u, v = where the visitor stands: strollers step aside)
import * as THREE from '../vendor/three/three.module.js';
import { mergeGeometries } from '../vendor/three/addons/BufferGeometryUtils.js';

export function buildLife({ town }) {
  const group = new THREE.Group(); group.name = 'life';
  const rnd = (seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; })(8675309);
  // ---- strollers: a shirt-coloured body, a head and legs; they bob along the boards and turn round at the ends ----
  const N = 44, bodyG = mergeGeometries([new THREE.CapsuleGeometry(0.19, 0.36, 2, 7).scale(1, 1, 0.72).translate(0, 1.2, 0), new THREE.CapsuleGeometry(0.055, 0.42, 1, 5).translate(-0.27, 1.16, 0), new THREE.CapsuleGeometry(0.055, 0.42, 1, 5).translate(0.27, 1.16, 0)]);
  const restG = mergeGeometries([new THREE.SphereGeometry(0.145, 8, 6).translate(0, 1.72, 0), new THREE.CapsuleGeometry(0.08, 0.66, 1, 5).translate(-0.1, 0.48, 0), new THREE.CapsuleGeometry(0.08, 0.66, 1, 5).translate(0.1, 0.48, 0)]);
  { const p = restG.attributes.position, c = new Float32Array(p.count * 3), skin = new THREE.Color(0xd9a57e), pants = new THREE.Color(0x2c3446); for (let i = 0; i < p.count; i++) { const k = p.getY(i) > 1.4 ? skin : pants; c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } restG.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const bodies = new THREE.InstancedMesh(bodyG, new THREE.MeshLambertMaterial({ color: 0xffffff }), N), rest = new THREE.InstancedMesh(restG, new THREE.MeshLambertMaterial({ vertexColors: true }), N), col = new THREE.Color();
  const shirts = [0x1f6fd6, 0xf2b90f, 0x2f9a48, 0xd6218f, 0xffffff, 0x0f8f86, 0xf28c0f, 0x7a3ff2, 0x23272c, 0xe9dcc2, 0x8fc7e8, 0xf6a5c0], skins = [0xf1c9a5, 0xd9a57e, 0xb07a55, 0x8a5a3c, 0x6b4430];
  const who = []; for (let i = 0; i < N; i++) { const north = i < N * 0.62, v0 = north ? -118 : 592, v1 = north ? 500 : 1105; who.push({ v: v0 + rnd() * (v1 - v0), v0, v1, off: -6.2 + rnd() * 12.6, dir: rnd() < 0.5 ? 1 : -1, sp: 1.0 + rnd() * 0.75, ph: rnd() * 6.28, s: 0.92 + rnd() * 0.14, side: 0 }); bodies.setColorAt(i, col.setHex(shirts[(rnd() * shirts.length) | 0])); rest.setColorAt(i, col.setHex(skins[(rnd() * skins.length) | 0]).lerp(new THREE.Color(0xffffff), 0.35)); }
  bodies.frustumCulled = rest.frustumCulled = false; group.add(bodies, rest);
  const blobs = new THREE.InstancedMesh(new THREE.CircleGeometry(0.42, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), N); blobs.frustumCulled = false; blobs.renderOrder = -5; group.add(blobs);   // a soft shadow at each stroller's feet
  // ---- clouds: soft white clumps, far out and high up ----
  const puffs = []; for (let c = 0; c < 11; c++) { const cx = -900 + rnd() * 2900, cz = -1700 + rnd() * 2600, cy = 210 + rnd() * 120, n = 4 + ((rnd() * 4) | 0), s = 26 + rnd() * 30; for (let k = 0; k < n; k++) puffs.push([cx + (k - n / 2) * s * 0.75 + rnd() * 12, cy + rnd() * 9, cz + (rnd() - 0.5) * s * 0.9, s * (0.75 + rnd() * 0.6)]); }
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.9 }), puffs.length), M = new THREE.Matrix4();
  puffs.forEach(([x, y, z, s], i) => { M.makeScale(s, s * 0.42, s * 0.8).setPosition(x, y, z); clouds.setMatrixAt(i, M); }); clouds.frustumCulled = false; group.add(clouds);
  // ---- gulls wheeling over the beach: two wings each, flapping a little ----
  const NG = 14, gullG = new THREE.BufferGeometry(); gullG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.2, -1, 0.24, -0.1, 0, 0, -0.24, 0, 0, 0.2, 0, 0, -0.24, 1, 0.24, -0.1], 3));
  const gulls = new THREE.InstancedMesh(gullG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), NG), gw = []; for (let i = 0; i < NG; i++) gw.push({ cu: 505 + rnd() * 80, cv: -150 + rnd() * 1150, r: 14 + rnd() * 26, y: 13 + rnd() * 15, sp: (0.22 + rnd() * 0.2) * (rnd() < 0.5 ? 1 : -1), ph: rnd() * 6.28 }); gulls.frustumCulled = false; group.add(gulls);
  const P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), Sc = new THREE.Vector3();
  function tick(T, dt, mode, pu = 1e9, pv = 1e9) { clouds.visible = mode !== 'map'; clouds.position.x = ((T * 2.2) % 600) - 300; const ease = Math.min(1, dt * 5);
    for (let i = 0; i < N; i++) { const w = who[i]; w.v += w.dir * w.sp * dt; if (w.v > w.v1) { w.v = w.v1; w.dir = -1; } else if (w.v < w.v0) { w.v = w.v0; w.dir = 1; } const step = T * w.sp * 5.2 + w.ph;
      const c = town.bwCentre(w.v), du = c + w.off - pu, dv = w.v - pv; let want = 0; if (Math.abs(dv) < 2.6 && Math.abs(du) < 1.5) { want = (du >= 0 ? 1 : -1) * (1.5 - Math.abs(du)); if (Math.abs(w.off + want) > 7.6) want = -want; }   // someone in the way: step round them (and not through the rail)
      w.side += (want - w.side) * ease; P.set(c + w.off + w.side, Math.abs(Math.sin(step)) * 0.045, -w.v); Q.setFromEuler(E.set(0, w.dir > 0 ? Math.PI : 0, Math.sin(step) * 0.045)); Sc.setScalar(w.s); M.compose(P, Q, Sc); bodies.setMatrixAt(i, M); rest.setMatrixAt(i, M); M.makeScale(1.25, 1, 0.8).setPosition(P.x - 0.12, 0.035, P.z - 0.12); blobs.setMatrixAt(i, M); }
    bodies.instanceMatrix.needsUpdate = rest.instanceMatrix.needsUpdate = blobs.instanceMatrix.needsUpdate = true;
    gulls.visible = mode !== 'map'; if (gulls.visible) { for (let i = 0; i < NG; i++) { const g = gw[i], a = T * g.sp + g.ph; P.set(g.cu + Math.cos(a) * g.r, g.y + Math.sin(T * 0.6 + g.ph) * 1.4, -(g.cv + Math.sin(a) * g.r)); Q.setFromEuler(E.set(0, a + (g.sp > 0 ? 0 : Math.PI), g.sp > 0 ? -0.3 : 0.3)); Sc.set(1.5, 1.5 * (1 + Math.sin(T * 5 + g.ph * 3) * 0.9), 1.5); M.compose(P, Q, Sc); gulls.setMatrixAt(i, M); } gulls.instanceMatrix.needsUpdate = true; } }
  return { group, tick };
}
