// ASBURY PARK · a simple visitor to walk the town with (a stand-in until the real avatars are chosen).
// About 1.75 m tall, faces +z. const who = makeVisitor({ shirt, pants, skin, hair, hat }); scene.add(who.group); every frame who.tick(dt, speed).
import * as THREE from '../vendor/three/three.module.js';
export function makeVisitor({ shirt = 0xec3013, pants = 0x27324a, skin = 0xe0b08a, hair = 0x3b2a1e, hat = 0xf3efe6, shades = true } = {}) {
  const group = new THREE.Group(), mat = c => new THREE.MeshLambertMaterial({ color: c }), M = (geo, c, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, typeof c === 'number' ? mat(c) : c); m.position.set(x, y, z); parent.add(m); return m; };
  const body = new THREE.Group(); body.position.y = 0.9; group.add(body);
  const torso = M(new THREE.CapsuleGeometry(0.2, 0.34, 4, 12), shirt, body, 0, 0.36, 0); torso.scale.set(1, 1, 0.7);
  const hips = M(new THREE.CapsuleGeometry(0.185, 0.05, 4, 12), pants, body, 0, 0.03, 0); hips.scale.set(1, 1, 0.74);
  const head = new THREE.Group(); head.position.y = 0.87; body.add(head);
  M(new THREE.SphereGeometry(0.15, 16, 12), skin, head); M(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 8), skin, head, 0, -0.16, 0);
  if (hat != null) { M(new THREE.CylinderGeometry(0.155, 0.16, 0.1, 16), hat, head, 0, 0.1, 0); M(new THREE.CylinderGeometry(0.25, 0.25, 0.018, 20), hat, head, 0, 0.05, 0); M(new THREE.CylinderGeometry(0.158, 0.162, 0.03, 16), 0x23272c, head, 0, 0.07, 0); }
  else { const h = M(new THREE.SphereGeometry(0.158, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, head); h.rotation.x = -0.25; }
  if (shades) { M(new THREE.BoxGeometry(0.24, 0.05, 0.03), 0x15171a, head, 0, 0.015, 0.14); }
  const limb = (x, y, len, r, c, endC, foot) => { const g = new THREE.Group(); g.position.set(x, y, 0); body.add(g); M(new THREE.CapsuleGeometry(r, len - r * 2, 3, 8), c, g, 0, -len / 2, 0); if (foot) M(new THREE.BoxGeometry(0.11, 0.075, 0.26), endC, g, 0, -len - 0.02, 0.05); else M(new THREE.SphereGeometry(r * 1.05, 8, 6), endC, g, 0, -len, 0); return g; };
  const legL = limb(-0.1, 0.02, 0.84, 0.085, pants, 0xf3f3f3, true), legR = limb(0.1, 0.02, 0.84, 0.085, pants, 0xf3f3f3, true);
  const armL = limb(-0.275, 0.62, 0.56, 0.058, skin, skin), armR = limb(0.275, 0.62, 0.56, 0.058, skin, skin);
  M(new THREE.CapsuleGeometry(0.075, 0.1, 3, 8), shirt, armL, 0, -0.1, 0); M(new THREE.CapsuleGeometry(0.075, 0.1, 3, 8), shirt, armR, 0, -0.1, 0);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })); shadow.position.y = 0.03; shadow.renderOrder = -5; group.add(shadow);
  let ph = 0, amp = 0, t = 0;
  function tick(dt, speed = 0, wade = 0, pose = null) { t += dt; if (pose === 'ride') { legL.rotation.set(-0.75, 0, -0.34); legR.rotation.set(-0.75, 0, 0.34); armL.rotation.set(-1.15, 0, 0.12); armR.rotation.set(-1.15, 0, -0.12); body.position.y = 0.9; body.rotation.x = 0.06; head.rotation.x = 0; torso.rotation.y = 0; shadow.visible = false; return; } legL.rotation.z = legR.rotation.z = 0; const k = Math.min(1, speed / 3); amp += (k - amp) * Math.min(1, dt * 9); ph += dt * (4.2 + Math.min(speed, 13) * 0.75) * (speed > 0.05 ? 1 : 0);
    const s = Math.sin(ph) * amp, run = Math.min(1, speed / 9);
    legL.rotation.x = s * (0.62 + run * 0.3); legR.rotation.x = -s * (0.62 + run * 0.3); armL.rotation.x = -s * (0.5 + run * 0.5); armR.rotation.x = s * (0.5 + run * 0.5); armL.rotation.z = -0.07; armR.rotation.z = 0.07;
    body.position.y = 0.9 + Math.abs(Math.cos(ph)) * 0.035 * amp + Math.sin(t * 1.7) * 0.004 * (1 - amp); body.rotation.x = 0.05 * amp + run * 0.09; head.rotation.x = -run * 0.06; torso.rotation.y = s * 0.12;
    shadow.visible = wade < 0.2; }
  return { group, tick, head };
}
