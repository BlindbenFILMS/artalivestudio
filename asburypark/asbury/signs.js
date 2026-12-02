// ASBURY PARK · lettering. One shared texture holds every sign's words (plain lettering: no logos), and one mesh draws them all.
//   const letters = makeLetters();  const r = letters.add('THE STONE PONY', { stripe: '#7a3ff2' })  → { uv:[u0,v0,u1,v1], aspect }
//   letters.board(text, [u, v], [nu, nv], y, height, opts)   a board on a wall: centre (u, v), facing (nu, nv), bottom edge at y
//   letters.finish() → THREE.Mesh (call once, after the last add)
//   placeSigns({ town, letters, places, cats })   every place gets a storefront sign (or a post sign), a pin spot and a GO THERE spot
import * as THREE from '../vendor/three/three.module.js';
import { Soup, P3, inPoly } from './town.js';

export function makeLetters(size = 2048) {
  // The words are measured as they are asked for and drawn once, in finish(), when the size of the sheet is known:
  // one page (size x size) while everything fits (pressed up to a tenth), then a taller sheet in steps of 256 rows up to three pages, squeezed only beyond that. Never garbage.
  const mc = document.createElement('canvas').getContext('2d'), shelves = [], soup = new Soup(), cache = new Map(), jobs = []; let yTop = 2, cv = null;
  const fontOf = (o, k) => `${o.weight || 800} ${(o.px || 38) * k}px Archivo, "Arial Black", Arial, sans-serif`;
  // o.big = tall landmark lettering (1.5x the pixels), o.small = street names on the road (0.625x). Only what changes the drawing is part of the key.
  function add(text, o = {}) { const k = o.big ? 1.5 : o.small ? 0.625 : o.lite ? 0.75 : 1, key = [text, k, o.px, o.pad, o.stripe, o.weight, o.track, o.bg, o.fg, o.border, o.line].join('|'); if (cache.has(key)) return cache.get(key);
    const H = 64 * k, pad = (o.pad == null ? 20 : o.pad) * k, st = o.stripe ? 14 * k : 0, sp = (o.track == null ? 1.5 : o.track) * k; mc.font = fontOf(o, k); if ('letterSpacing' in mc) mc.letterSpacing = sp + 'px';
    const tw = Math.ceil(mc.measureText(text).width), W = Math.min(size - 4, Math.ceil(tw + pad * 2 + st));
    let sh = shelves.find(s => s.h === H && s.x + W + 2 <= size); if (!sh) { sh = { y: yTop, h: H, x: 2 }; shelves.push(sh); yTop += H + 2; }
    const x = sh.x, y = sh.y; sh.x += W + 2; jobs.push({ text, o, k, x, y, W, H, pad, st, sp, tw });
    const r = { uv: [x / size, 1 - (y + H) / size, (x + W) / size, 1 - y / size], aspect: W / H }; cache.set(key, r); return r; }   // v counts in pages for now; finish() settles it
  // a board standing on a wall. Returns its world width.
  function board(text, [u, v], [nu, nv], y, height, o = {}) { const r = add(text, o), w = Math.min(o.maxW || 1e9, r.aspect * height), h = w / r.aspect, tu = -nv, tv = nu, off = o.off == null ? 0.22 : o.off, cu = u + nu * off, cv2 = v + nv * off, [u0, v0, u1, v1] = r.uv;
    const a = P3(cu - tu * w / 2, cv2 - tv * w / 2, y), b = P3(cu + tu * w / 2, cv2 + tv * w / 2, y), c = P3(cu + tu * w / 2, cv2 + tv * w / 2, y + h), d = P3(cu - tu * w / 2, cv2 - tv * w / 2, y + h);
    soup.quad(a, b, c, d, [u0, v0], [u1, v0], [u1, v1], [u0, v1]);   // read from the side it faces (a = the reader's bottom left)
    if (o.both) soup.quad(b, a, d, c, [u0, v0], [u1, v0], [u1, v1], [u0, v1]);
    return w; }
  // a flat label lying on the ground (street names), reading along (du, dv)
  function decal(text, [u, v], [du, dv], height, o = {}) { const r = add(text, o), w = r.aspect * height, L = Math.hypot(du, dv) || 1, tu = du / L, tv = dv / L, su = -tv, sv = tu, [u0, v0, u1, v1] = r.uv, y = o.y || 0.06;
    const pt = (s, t) => P3(u + tu * s + su * t, v + tv * s + sv * t, y); soup.quad(pt(-w / 2, -height / 2), pt(w / 2, -height / 2), pt(w / 2, height / 2), pt(-w / 2, height / 2), [u0, v0], [u1, v0], [u1, v1], [u0, v1]); return w; }
  function finish() { const tall = yTop <= size * 1.1 ? size : Math.min(size * 3, Math.ceil(yTop / 256) * 256), f = Math.min(1, tall / yTop), q = size * f / tall; if (f < 1 && tall > size) console.warn('ASBURY lettering: the sheet is over-full (' + yTop + ' rows); squeezed to fit.');   // (up to a tenth too many rows are pressed onto one page: that costs nothing you can see and saves a second page of memory. A sheet taller than a phone can take is shrunk by three.js itself, so it still works)
    cv = document.createElement('canvas'); cv.width = size; cv.height = tall; const g = cv.getContext('2d'); g.textBaseline = 'middle'; g.setTransform(1, 0, 0, f, 0, 0);
    for (const { text, o, k, x, y, W, H, pad, st, sp, tw } of jobs) { g.font = fontOf(o, k); if ('letterSpacing' in g) g.letterSpacing = sp + 'px';
      g.fillStyle = o.bg || '#ffffff'; g.fillRect(x, y, W, H);
      if (o.border !== false) { g.strokeStyle = o.line || '#141312'; g.lineWidth = 3 * k; g.strokeRect(x + 1.5 * k, y + 1.5 * k, W - 3 * k, H - 3 * k); }
      if (st) { g.fillStyle = o.stripe; g.fillRect(x + 3 * k, y + 3 * k, st, H - 6 * k); }
      g.fillStyle = o.fg || '#141312'; const room = W - pad * 2 - st; g.save(); g.translate(x + st + pad, y + H / 2 + 2 * k); if (tw > room) g.scale(room / tw, 1); g.fillText(text, 0, 0); g.restore(); }
    if (q !== 1) for (let i = 1; i < soup.uv.length; i += 2) soup.uv[i] = 1 - (1 - soup.uv[i]) * q;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
    const m = new THREE.Mesh(soup.geo(), new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'letters'; return m; }
  return { add, board, decal, finish, soup, get canvas() { return cv; }, get rows() { return yTop; }, get shelves() { return shelves; }, get keys() { return [...cache.keys()]; } };
}

// the wall nearest a place that looks onto a street → where its sign hangs
function frontOf(town, u, v) { const out = []; let best = null;
  for (const i of town.near(u, v, 34, out)) { const o = town.obstacles[i]; if (o.kind !== 'b' && o.kind !== 'h') continue; const p = o.pts, inside = inPoly(u, v, p);
    for (let a = 0, n = p.length; a < n; a += 2) { const b = (a + 2) % n, ax = p[a], ay = p[a + 1], dx = p[b] - ax, dy = p[b + 1] - ay, L = Math.hypot(dx, dy); if (L < 3) continue;
      const raw = ((u - ax) * dx + (v - ay) * dy) / (L * L), nb = o.bay ? Math.max(1, Math.round(L / o.bay)) : 0, bi = nb ? Math.min(nb - 1, Math.floor(Math.max(0, Math.min(0.999, raw)) * nb)) : 0;   // a wall of shop bays: the sign sits in the middle of one bay
      const t = nb ? (bi + 0.5) / nb : Math.max(0.12, Math.min(0.88, raw)), qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(u - qx, v - qy); if (d > 34) continue;
      const nu = dy / L, nv = -dx / L;   // outward for a counter-clockwise outline
      const open = (o.fronts && o.fronts.includes(a / 2)) || town.onWay(qx + nu * 5, qy + nv * 5, 3) || (qx + nu * 4 > town.bwCentre(qy) - 10 && qx < town.bwEdge(qy));   // a wall built with shopfronts, or a street, a path or the boardwalk in front
      const score = d + (open ? 0 : 22) + (inside ? 0 : 3) + (L < 6 && !inside ? 6 : 0);   // (a narrow front still carries the sign of the shop inside it)
      if (!best || score < best.score) best = { score, u: qx, v: qy, nu, nv, len: L, h: o.h || 6, t, a: [ax, ay], b: [p[b], p[b + 1]], ob: o, key: i + '|' + a, nb, bi }; } }
  return best; }

export function placeSigns({ town, letters, places, cats }) {
  const group = new THREE.Group(), posts = [], taken = new Set(), spans = new Map(), hung = [];   // spans: what is already taken along a wall without shop bays, in metres · hung: every board up so far, so that two walls side by side never put one board over another
  const clash = (u, v, nu, nv, y, hh, half) => hung.some(b => nu * b.nu + nv * b.nv > 0.9 && Math.abs((u - b.u) * nu + (v - b.v) * nv) < 0.8 && Math.abs((u - b.u) * nv - (v - b.v) * nu) < half + b.half + 0.3 && y < b.y + b.h + 0.05 && b.y < y + hh + 0.05);   // another board already on this face of the street, in the way
  for (const p of places) { if (p.off) continue; if (p.nosign && p.spot) { const f = p.face || p.spot; p.face = f; p.arrive = p.at ? { u: p.at[0], v: p.at[1] } : { u: f.u, v: f.v }; if (p.at && p.look != null) p.arrive.yaw = Math.PI - p.look * Math.PI / 180; continue; }   /* a landmark that put up its own lettering */ const col = cats[p.c].color, text = (p.sign || p.n).toUpperCase(); let f = p.nosign ? null : frontOf(town, p.u, p.v);
    if (f && f.score < 40) { let lift = 0; const hgt = text.length > 22 ? 0.78 : 0.95;   // lift: a board that finds its wall full goes up a row, above the others (at most two rows up; a row is 1.07 m, the tallest board and a gap)
      const base = f.ob.signY || Math.min(3.85, Math.max(2.4, f.h - 1.35)), at = d => [f.a[0] + (f.b[0] - f.a[0]) * d / f.len, f.a[1] + (f.b[1] - f.a[1]) * d / f.len];   // base: the bottom of a board in the first row
      if (f.nb) { const half = Math.min(Math.max(3, Math.min(9.5, f.len / f.nb - 1.3)), letters.add(text, { stripe: col, lite: p.lite }).aspect * hgt) / 2, free = (j, l) => j >= 0 && j < f.nb && !taken.has(f.key + '|' + j + '|' + l) && !clash(...at((j + 0.5) * f.len / f.nb), f.nu, f.nv, base + l * 1.07, hgt, half); let i = f.bi, lv = 0;
        for (; lv < 3; lv++) { if (free(i, lv)) break; let got = -1; for (let d = 1; d < f.nb && got < 0; d++) { if (free(i + d, lv)) got = i + d; else if (free(i - d, lv)) got = i - d; } if (got >= 0) { i = got; break; } }
        if (lv === 3) { lv = 0; i = f.bi; } taken.add(f.key + '|' + i + '|' + lv); lift = lv * 1.07; const tt = (i + 0.5) / f.nb; f.u = f.a[0] + (f.b[0] - f.a[0]) * tt; f.v = f.a[1] + (f.b[1] - f.a[1]) * tt; }   // one sign to a bay
      else { const r0 = letters.add(text, { stripe: col, lite: p.lite }), ww = Math.min(Math.max(3, Math.min(9.5, f.len * 0.92)), r0.aspect * hgt), L0 = f.len, d0 = ww > L0 - 0.2 ? f.t * L0 : Math.min(Math.max(f.t * L0, ww / 2 + 0.1), L0 - ww / 2 - 0.1), rows = spans.get(f.key) || [[], [], []];   /* (d0: the spot nearest the place where the whole board stays on its wall) */
        const fits = (d, used, l) => ((used.length === 0 && ww > L0 - 0.2) || (d - ww / 2 >= 0.1 && d + ww / 2 <= L0 - 0.1 && used.every(([a, b]) => d + ww / 2 + 0.35 <= a || d - ww / 2 - 0.35 >= b))) && !clash(...at(d), f.nu, f.nv, base + l * 1.07, hgt, ww / 2); let d = d0, lv = 0;
        for (; lv < 3; lv++) { const used = rows[lv]; if (fits(d0, used, lv)) { d = d0; break; } let got = null; for (let k = 1; k <= 60 && got == null; k++) { if (fits(d0 + k * 0.5, used, lv)) got = d0 + k * 0.5; else if (fits(d0 - k * 0.5, used, lv)) got = d0 - k * 0.5; } if (got != null) { d = got; break; } }
        if (lv === 3) { lv = 0; d = d0; } rows[lv].push([d - ww / 2, d + ww / 2]); spans.set(f.key, rows); lift = lv * 1.07; f.u = f.a[0] + (f.b[0] - f.a[0]) * d / L0; f.v = f.a[1] + (f.b[1] - f.a[1]) * d / L0; }   // a wall without shop bays: the boards stand side by side, never one over another
      const so = f.ob.signOut && f.nu * f.ob.signOut[1] + f.nv * f.ob.signOut[2] > 0.7 ? f.ob.signOut[0] : 0;   /* a sign that hangs out at the edge of a porch (downtown.js sets signOut = [metres out, the way that wall faces]) */ const y = base + lift, w = letters.board(text, [f.u, f.v], [f.nu, f.nv], y, hgt, { stripe: col, lite: p.lite, off: so || (f.ob.signY ? 0.2 : undefined), maxW: Math.max(3, Math.min(9.5, f.nb ? f.len / f.nb - 1.3 : f.len * 0.92)) });
      hung.push({ u: f.u, v: f.v, nu: f.nu, nv: f.nv, y, h: hgt, half: w / 2 });
      // keep the board on its wall
      p.spot = { u: f.u + f.nu * (0.3 + so), v: f.v + f.nv * (0.3 + so), y: y + hgt + 0.5 }; let au = f.u + f.nu * (6.5 + so), av = f.v + f.nv * (6.5 + so); for (let k = 6.5; k > 1.2 && town.blocked(au, av, 0.6); k -= 1) { au = f.u + f.nu * (k + so); av = f.v + f.nv * (k + so); }
      p.arrive = p.at ? { u: p.at[0], v: p.at[1] } : { u: au, v: av }; p.face = { u: f.u, v: f.v, nu: f.nu, nv: f.nv, w: f.nb ? f.len / f.nb : f.len }; }   /* (nu, nv: the way that wall faces · w: how much of it is this place's, for the tables in props.js) */
    else { // no storefront here: a post with a board, turned to the nearest way
      const s = town.streetAt(p.u, p.v, 80); let nu = 0, nv = -1; if (s) { const dx = s.u - p.u, dy = s.v - p.v, L = Math.hypot(dx, dy) || 1; nu = dx / L; nv = dy / L; } if (p.c === 'park' && p.u > 500) { nu = -1; nv = 0; } if (p.turn) { nu = p.turn[0]; nv = p.turn[1]; }   /* (turn: [nu, nv] in a place's own data says which way its board faces) */
      const gy = town.groundY(p.u, p.v); if (!p.lite && !town.inLake(p.u, p.v) && p.u < town.shore(p.v) - 2) {   /* (an everyday storefront with no wall to hang on gets no post: only its pin) */ letters.board(text, [p.u, p.v], [nu, nv], gy + 2.5, 0.8, { stripe: col, both: true, off: 0.09, maxW: p.board }); posts.push([p.u, p.v, gy]); }
      p.spot = { u: p.u, v: p.v, y: gy + 4 }; p.arrive = p.at ? { u: p.at[0], v: p.at[1] } : { u: p.u + nu * 5, v: p.v + nv * 5 }; p.face = { u: p.u, v: p.v }; }
    if (p.at && p.look != null) p.arrive.yaw = Math.PI - p.look * Math.PI / 180; }   // look: 0 = up the boardwalk, 90 = toward the ocean, 180 = down the boardwalk
  if (posts.length) { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 3.4, 0.16).translate(0, 1.7, 0), new THREE.MeshLambertMaterial({ color: 0x23272c }), posts.length), M = new THREE.Matrix4(); posts.forEach(([u, v, y], i) => { M.makeTranslation(u, y, -v); m.setMatrixAt(i, M); }); m.frustumCulled = false; group.add(m); for (const [u, v] of posts) town.addObstacle([u - 0.2, v - 0.2, u + 0.2, v - 0.2, u + 0.2, v + 0.2, u - 0.2, v + 0.2], 'f', 3); }
  return group;
}
