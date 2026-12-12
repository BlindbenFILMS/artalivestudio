// ASBURY PARK · snap.js: a picture of each place, taken from the 3D map itself (Step 6, 11 Dec 2026).
// When a place's card opens, the map takes its own picture of the front of that place, as you would see it standing across the street,
// and shows it at the top of the card. It is drawn on your device, so no photo comes from anywhere else (Google's photos are not ours to use).
// When a business sends its own photo, its place gets photo: 'path or link' in places.js, and that photo is shown instead, marked as theirs.
// Each picture is kept for the visit, so a card opens again without a new one. Nothing is saved or sent anywhere.
// How: one extra render of the town from a little camera, made right after the frame is drawn, copied off the canvas, then the frame is drawn again,
// so the screen never shows the picture and no new shaders are built (a separate render target would build new ones and stutter).
import { inPoly } from './town.js';
export function setupSnap({ THREE, renderer, scene, town, around, hide }) {
  const cam = new THREE.PerspectiveCamera(52, 16 / 9, 0.4, 2200), got = new Map(), wait = [], W = 480, H = 270;
  const css = document.createElement('style'); css.textContent = '#cardPic{display:block;width:100%;aspect-ratio:16/9;max-height:34vh;object-fit:cover;border-radius:12px;margin:8px 0 6px;background:#dfe7ef;cursor:zoom-in}#cardPic.none{display:none}#cardPicCap{font-size:12px;opacity:.75;margin:-2px 0 6px}#cardPicCap.none{display:none}#snapBig{position:fixed;inset:0;z-index:60;background:rgba(10,14,20,.92);display:none;align-items:center;justify-content:center;padding:16px;cursor:zoom-out}#snapBig.on{display:flex}#snapBig img{max-width:100%;max-height:100%;border-radius:12px}#snapBig button{position:absolute;top:12px;right:12px;font-size:22px;min-width:52px;min-height:52px;border-radius:26px;border:0;background:#fff;color:#111}'; document.head.appendChild(css);
  const big = document.createElement('div'); big.id = 'snapBig'; big.setAttribute('role', 'dialog'); big.setAttribute('aria-label', 'Picture, full size'); big.innerHTML = '<img alt=""><button aria-label="Close the picture">✕</button>'; document.body.appendChild(big); big.onclick = () => big.classList.remove('on');
  let img = null, cap = null, want = null;
  const slot = () => { if (img && img.isConnected) return; const what = document.getElementById('cardWhat'); if (!what) return; img = document.createElement('img'); img.id = 'cardPic'; img.className = 'none'; img.onclick = () => { if (!img.src) return; const b = big.querySelector('img'); b.src = img.src; b.alt = img.alt; big.classList.add('on'); }; cap = document.createElement('p'); cap.id = 'cardPicCap'; cap.className = 'none'; what.parentNode.insertBefore(img, what); what.parentNode.insertBefore(cap, what); };
  const showPic = (p, src, theirs) => { if (want !== p) return; slot(); if (!img) return; img.src = src; img.alt = (theirs ? 'Photo from ' : 'Picture from the 3D map: ') + p.n + (theirs ? '' : ', seen from across the street') + '.'; img.className = ''; cap.textContent = theirs ? 'Photo from ' + p.n : 'Picture from the 3D map'; cap.className = ''; };
  const hidePic = () => { want = null; if (img) { img.className = 'none'; img.removeAttribute('src'); } if (cap) cap.className = 'none'; };
  const tmp = [], solid = (u, v) => { for (const i of town.near(u, v, 1, tmp)) { const o = town.obstacles[i]; if (o.h >= 3 && o.kind !== 'w' && u > o.bb[0] && u < o.bb[2] && v > o.bb[1] && v < o.bb[3] && inPoly(u, v, o.pts)) return true; } return false; };   /* inside a building (not a low fence, bench or the like) */
  // where the little camera stands: back from the front of the place along the way it faces, as far as is clear (further for big places), at eye height
  const view = p => { const f = p.face || p, a = p.arrive || (p.at ? { u: p.at[0], v: p.at[1] } : null); let nu = f.nu, nv = f.nv;
    if (nu == null && a) { const du = a.u - f.u, dv = a.v - f.v, L = Math.hypot(du, dv); if (L > 0.8) { nu = du / L; nv = dv / L; } else if (a.yaw != null) { nu = -Math.sin(a.yaw); nv = Math.cos(a.yaw); } }
    const bigOne = /landmark|hotel|music|park|worship|civic/.test(p.c), far = f.w ? Math.max(12, Math.min(34, f.w * 1.5 + 6)) : bigOne ? 34 : 15, near = 4, dirs = []; if (nu != null) for (const t of [0, 0.45, -0.45, 0.9, -0.9]) dirs.push([nu * Math.cos(t) - nv * Math.sin(t), nu * Math.sin(t) + nv * Math.cos(t), t ? 1 : 0]); else for (let t = 0; t < 8; t++) dirs.push([Math.cos(t * Math.PI / 4), Math.sin(t * Math.PI / 4), 0]);
    let d = 0, best = 1e9; for (const [du, dv, side] of dirs) for (let k = far; k >= near; k -= 1) { const u = f.u + du * k, v = f.v + dv * k; if (solid(u, v)) continue; let hit = 0; for (let j = 3.5; j < k - 2.5; j += 0.5) if (solid(f.u + du * j, f.v + dv * j)) hit++;   /* (the first 3.5 m are the place's own front: a porch or an awning) */  const score = hit * 4 + side * 3 - k * 0.05; if (score < best) { best = score; d = k; nu = du; nv = dv; } if (!hit) break; }
    if (!d) return null;
    const u = f.u + nu * d, v = f.v + nv * d, gy = town.groundY(u, v), fy = town.groundY(f.u, f.v), eye = bigOne ? 2.6 : 1.8, look = bigOne ? 7 : 3.4;
    return { u, v, y: gy + eye, tu: f.u, tv: f.v, ty: fy + look }; };
  // after the frame is drawn (main.js calls flush with its own camera): one picture at most per frame
  const flush = camera => { if (!wait.length) return; const p = wait.shift(), s = view(p); if (!s) { got.set(p.id, null); return; }
    const c = renderer.domElement, cw = c.width, ch = c.height; if (!cw || !ch) { wait.unshift(p); return; }
    cam.aspect = cw / ch; cam.fov = cam.aspect >= 16 / 9 ? 52 : 2 * Math.atan(Math.tan(52 * Math.PI / 360) * (16 / 9) / cam.aspect) * 180 / Math.PI; cam.fov = Math.min(cam.fov, 100); cam.updateProjectionMatrix();
    cam.position.set(s.u, s.y, -s.v); cam.lookAt(s.tu, s.ty, -s.tv); const off = (hide ? hide() : []).filter(o => o && o.visible); for (const o of off) o.visible = false; if (around) around(cam);
    const fog = scene.fog, fn = fog && fog.near, ff = fog && fog.far; if (fog) { fog.near = 260; fog.far = 1500; }
    let url = null; try { renderer.render(scene, cam); const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); let sw = cw, sh = cw * 9 / 16; if (sh > ch) { sh = ch; sw = ch * 16 / 9; } g.drawImage(c, (cw - sw) / 2, (ch - sh) / 2, sw, sh, 0, 0, W, H); url = k.toDataURL('image/jpeg', 0.84); } catch (e) { url = null; }
    if (fog) { fog.near = fn; fog.far = ff; } for (const o of off) o.visible = true; if (around) around(camera); renderer.render(scene, camera);
    got.set(p.id, url); if (url) showPic(p, url, false); };
  // the card asks for its picture
  const card = p => { want = p; if (!p || p.a === 'Online' || p.off) { hidePic(); return; }
    if (p.photo) { showPic(p, p.photo, true); return; }
    if (got.has(p.id)) { const u = got.get(p.id); if (u) showPic(p, u, false); else hidePic(); return; }
    if (img) { img.className = 'none'; cap.className = 'none'; } if (!wait.includes(p)) wait.push(p); };
  return { card, hide: hidePic, flush, view, solid, get count() { return got.size; } };
}
