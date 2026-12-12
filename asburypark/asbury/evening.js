// EVENING (11 Dec 2026): the same town at dusk, from a switch in the menu (or ?eve=1 in the link).
// The sky dims to a dusky blue with a warm band low down, the daylight drops and turns warm, the sun's disc goes,
// and the town's own lights come on: every street lamp, boardwalk lantern, park lamp and pole light gets a soft glow
// and a warm pool of light on the ground under it, and the shop windows downtown light up (downtown.js draws a second,
// night picture of its window sheet for this). Nothing is built twice: the lamps are the ones already in town, found by
// the userData.head their builders put on them ([x, y, z of the light in the lamp's own frame, pool radius, glow size]).
// The switch fades over about two seconds. The flat ground and the other unlit pictures are dimmed by hand (they ignore
// the lights); the lettering on the signs stays almost as bright as by day, so it can still be read.

export function setupEvening({ THREE, scene, sky, hemi, fillL, sun, sunDisc, statics, canvasTex }) {
  const C = h => new THREE.Color(h), lerpC = (a, b, t) => a.clone().lerp(b, t);
  const DAY = { hor: sky.horizon.clone(), zen: sky.zenith.clone(), fog: scene.fog.color.clone(), hemi: hemi.intensity, hemiSky: hemi.color.clone(), hemiGround: hemi.groundColor.clone(), fill: fillL.intensity, fillCol: fillL.color.clone(), sun: sun.intensity, sunCol: sun.color.clone() };
  const EVE = { hor: C('#c4826f'), mid: C('#5b4c7a'), zen: C('#17214a'), fog: C('#a3766f'), hemi: 1.3, hemiSky: C('#b4c0ff'), hemiGround: C('#6a5f6a'), fill: 0.35, fillCol: C('#9fb2ff'), sun: 1.0, sunCol: C('#ff9a60') };   // (about a third of the daylight, bluish, with a low warm sun)
  const DIM = new THREE.Color(0.37, 0.36, 0.47);   // what the unlit pictures (ground, water, painted lines) are multiplied by at dusk
  let t = 0, want = 0, mats = null, glowMats = [], lights = null, built = false;

  // ---------- the sky: the same dome, coloured again ----------
  const skyCol = sky.geo.attributes.color, skyPos = sky.geo.attributes.position, cd = new THREE.Color(), ce = new THREE.Color();
  function paintSky(k) { for (let i = 0; i < skyPos.count; i++) { const h = Math.min(1, Math.max(0, skyPos.getY(i) / 5000)); cd.copy(DAY.hor).lerp(DAY.zen, Math.pow(h, 0.55));
      if (h < 0.22) ce.copy(EVE.hor).lerp(EVE.mid, Math.pow(h / 0.22, 0.8)); else ce.copy(EVE.mid).lerp(EVE.zen, Math.pow((h - 0.22) / 0.78, 0.6)); cd.lerp(ce, k); skyCol.setXYZ(i, cd.r, cd.g, cd.b); } skyCol.needsUpdate = true; }

  // ---------- the lamps: one glow sprite each (drawn as points) and a pool of light on the ground ----------
  const halo = canvasTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,248,226,1)'); r.addColorStop(0.18, 'rgba(255,226,170,.85)'); r.addColorStop(0.5, 'rgba(255,196,120,.22)'); r.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const pool = canvasTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,150,.5)'); r.addColorStop(0.45, 'rgba(255,200,130,.2)'); r.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const lampGroup = new THREE.Group(); lampGroup.name = 'evening-lights'; lampGroup.visible = false; scene.add(lampGroup);
  function buildLights() { built = true; const found = [], H = new THREE.Vector3(), B = new THREE.Vector3(), Mi = new THREE.Matrix4(), Mw = new THREE.Matrix4();
    scene.traverse(o => { const h = o.userData && o.userData.head; if (!h || !o.isInstancedMesh) return; o.updateWorldMatrix(true, false); const list = o.userData.all ? o.userData.all.map(x => x.m) : Array.from({ length: o.count }, (_, i) => { o.getMatrixAt(i, Mi); return Mi.clone(); });
      for (const m of list) { Mw.multiplyMatrices(o.matrixWorld, m); H.set(h[0], h[1], h[2]).applyMatrix4(Mw); B.setFromMatrixPosition(Mw); found.push([H.x, H.y, H.z, B.y, h[3], h[4]]); } });
    const sizes = [...new Set(found.map(f => f[5]))];
    for (const s of sizes) { const pts = found.filter(f => f[5] === s), p = new Float32Array(pts.length * 3); pts.forEach((f, i) => p.set([f[0], f[1], f[2]], i * 3)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeBoundingSphere();
      const m = new THREE.PointsMaterial({ map: halo, size: s, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd9a0, opacity: 0, fog: true }); const P = new THREE.Points(g, m); P.frustumCulled = false; P.renderOrder = 5; lampGroup.add(P); glowMats.push(m); }
    if (found.length) { const pm = new THREE.MeshBasicMaterial({ map: pool, color: 0xffcf96, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), pm, found.length), M = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion();
      found.forEach((f, i) => { M.compose(H.set(f[0], f[3] + 0.04, f[2]), Q, S.set(f[4], 1, f[4])); im.setMatrixAt(i, M); }); im.frustumCulled = false; im.renderOrder = 4; lampGroup.add(im); glowMats.push(pm); }
    lights = found.length; }

  // ---------- the unlit pictures, and the shop-window sheet that glows ----------
  function collect() { mats = []; const seen = new Set(); for (const g of statics()) { if (!g) continue; g.traverse(o => { if (!o.material || o.userData.lit) return; const k = typeof o.userData.dusk === 'number' ? o.userData.dusk : null;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (seen.has(m)) continue; seen.add(m); if (m.userData.glow && m.emissive) { mats.push({ m, glow: true }); continue; }
        if (!m.isMeshBasicMaterial || !m.color) continue; if (!m.userData.dayCol) m.userData.dayCol = m.color.clone(); mats.push({ m, k }); } }); } }

  function apply(k) { const e = k * k * (3 - 2 * k);
    paintSky(e); scene.fog.color.copy(DAY.fog).lerp(EVE.fog, e);
    hemi.intensity = DAY.hemi + (EVE.hemi - DAY.hemi) * e; hemi.color.copy(DAY.hemiSky).lerp(EVE.hemiSky, e); hemi.groundColor.copy(DAY.hemiGround).lerp(EVE.hemiGround, e);
    fillL.intensity = DAY.fill + (EVE.fill - DAY.fill) * e; fillL.color.copy(DAY.fillCol).lerp(EVE.fillCol, e);
    sun.intensity = DAY.sun + (EVE.sun - DAY.sun) * e; sun.color.copy(DAY.sunCol).lerp(EVE.sunCol, e);
    if (sunDisc) { sunDisc.material.opacity = 1 - e; sunDisc.visible = e < 0.99; }
    for (const x of mats) { if (x.glow) { x.m.emissive.setRGB(e * 0.88, e * 0.83, e * 0.74); continue; } const d = x.m.userData.dayCol; if (x.k != null) x.m.color.copy(d).multiplyScalar(1 - (1 - x.k) * e); else x.m.color.setRGB(d.r * (1 - (1 - DIM.r) * e), d.g * (1 - (1 - DIM.g) * e), d.b * (1 - (1 - DIM.b) * e)); }
    lampGroup.visible = e > 0.01; for (const m of glowMats) m.opacity = e; }

  return {
    get on() { return want === 1; }, get lights() { return lights; },
    set(on, now) { if (!built) buildLights(); collect(); want = on ? 1 : 0; if (now) { t = want; apply(t); } },
    tick(dt) { if (t === want) return; t = want > t ? Math.min(want, t + dt / 2) : Math.max(want, t - dt / 2); apply(t); }
  };
}
