// ASBURY PARK · the way along the streets (12 Dec 2026), for the walk-by-ear guide (guide.js).
// One walking network is made from the map's own streets, footpaths and park paths, the boardwalk down its middle, and short links from Ocean Avenue
// onto the boardwalk wherever the ground between them is clear. Where two lines cross, or one ends against another, they are joined.
// route(u0, v0, u1, v1) gives the way from where you stand to a place as a list of corners: at each one, the street you turn onto and which way you turn.
//   const router = makeRouter(town);   router.route(u0, v0, u1, v1) → [{ u, v, onto, turn }, …, { u, v, last: true }] or null
export function makeRouter(town) {
  const lines = [];   // [pts] of every line you can walk along
  for (const w of town.ways) if (w.pts && w.pts.length >= 4) lines.push(w.pts);
  const bw = []; for (let v = -690; v <= 1110; v += 10) bw.push(town.bwCentre(v), v); lines.push(bw);   /* the boardwalk, down its middle */
  const ocean = town.streets.filter(s => s.name === 'Ocean Avenue');
  const clear = (a, b, c, d) => { const L = Math.hypot(c - a, d - b), n = Math.max(2, Math.ceil(L / 1.5)); for (let i = 1; i < n; i++) { const t = i / n; if (town.blocked(a + (c - a) * t, b + (d - b) * t, 0.45)) return false; } return true; };
  const LINKS = new Set();
  for (const s of ocean) { const p = s.pts; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (L < 1 || Math.abs(dy) < Math.abs(dx) * 3) continue;
    for (let d = 4; d < L; d += 12) { const u = p[i] + dx * d / L, v = p[i + 1] + dy * d / L; if (v < -690 || v > 1110) continue; const e = town.bwCentre(v); if (e - u > 90 || e - u < 4) continue; if (clear(u + s.half + 1, v, e, v)) { LINKS.add(lines.length); lines.push([u, v, e, v]); } } } }   /* links from Ocean Avenue onto the boardwalk */

  // ---------- the network: every crossing and every end that meets another line becomes a shared corner ----------
  const segs = []; lines.forEach((p, li) => { for (let i = 0; i + 3 < p.length; i += 2) if (Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) > 0.05) segs.push({ a: [p[i], p[i + 1]], b: [p[i + 2], p[i + 3]], li, cut: [0, 1] }); });
  const G = 40, grid = new Map(), gk = (x, y) => x + ',' + y;
  segs.forEach((s, i) => { const x0 = Math.floor(Math.min(s.a[0], s.b[0]) / G), x1 = Math.floor(Math.max(s.a[0], s.b[0]) / G), y0 = Math.floor(Math.min(s.a[1], s.b[1]) / G), y1 = Math.floor(Math.max(s.a[1], s.b[1]) / G); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = gk(x, y); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); } });
  const nearSegs = (u, v, r) => { const out = new Set(); for (let x = Math.floor((u - r) / G); x <= Math.floor((u + r) / G); x++) for (let y = Math.floor((v - r) / G); y <= Math.floor((v + r) / G); y++) for (const i of grid.get(gk(x, y)) || []) out.add(i); return out; };
  const proj = (s, u, v) => { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((u - s.a[0]) * dx + (v - s.a[1]) * dy) / L2)); return { t, u: s.a[0] + dx * t, v: s.a[1] + dy * t, d: Math.hypot(u - s.a[0] - dx * t, v - s.a[1] - dy * t) }; };
  const extra = [];   /* short joins from a line's end to the line it stops against */
  for (const [k, ids] of grid) for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) { const s = segs[ids[x]], q = segs[ids[y]]; if (s.li === q.li) continue;
    const r = [s.b[0] - s.a[0], s.b[1] - s.a[1]], w = [q.b[0] - q.a[0], q.b[1] - q.a[1]], den = r[0] * w[1] - r[1] * w[0]; if (Math.abs(den) < 1e-9) continue;
    const ex = q.a[0] - s.a[0], ey = q.a[1] - s.a[1], t = (ex * w[1] - ey * w[0]) / den, z = (ex * r[1] - ey * r[0]) / den; if (t > 0 && t < 1 && z > 0 && z < 1) { s.cut.push(t); q.cut.push(z); } }
  lines.forEach((p, li) => { for (const i of [0, p.length - 2]) { const u = p[i], v = p[i + 1]; let best = null; for (const j of nearSegs(u, v, 14)) { const s = segs[j]; if (s.li === li) continue; const m = proj(s, u, v); if (m.d > 0.3 && m.d < 14 && (!best || m.d < best.m.d)) best = { s, m }; } if (best) { best.s.cut.push(best.m.t); extra.push([u, v, best.m.u, best.m.v, best.s.li]); } } });

  const nodes = [], nk = new Map(), node = (u, v) => { const k = Math.round(u) + ',' + Math.round(v); let i = nk.get(k); if (i === undefined) { i = nodes.length; nodes.push({ u, v, e: [] }); nk.set(k, i); } return i; };
  const link = (a, b, li) => { if (a === b) return; const d = Math.hypot(nodes[a].u - nodes[b].u, nodes[a].v - nodes[b].v); nodes[a].e.push([b, d, li]); nodes[b].e.push([a, d, li]); };
  for (const s of segs) { const c = [...new Set(s.cut.map(t => Math.round(t * 1e4) / 1e4))].sort((x, y) => x - y); let prev = null; for (const t of c) { const n = node(s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t); if (prev !== null) link(prev, n, s.li); prev = n; } }
  for (const [a, b, c, d, li] of extra) link(node(a, b), node(c, d), li);

  // ---------- names: each line is called by the street it lies on (a path or the boardwalk otherwise) ----------
  const BWI = lines.indexOf(bw), ORD = { first: '1st', second: '2nd', third: '3rd', fourth: '4th', fifth: '5th', sixth: '6th', seventh: '7th', eighth: '8th' }, same = (a, b) => { const f = x => x.toLowerCase().replace(/^(first|second|third|fourth|fifth|sixth|seventh|eighth)\b/, m => ORD[m]); return f(a) === f(b); };
  const nameCache = new Map(), lineName = (li, u, v) => { if (li === BWI || LINKS.has(li)) return 'the boardwalk'; const k = li + ':' + Math.round(u / 25) + ',' + Math.round(v / 25); if (nameCache.has(k)) return nameCache.get(k); const s = town.streetAt(u, v, 9); const n = s ? s.name : 'the path'; nameCache.set(k, n); return n; };

  const nearest = (u, v) => { let best = null; for (let r = 30; r <= 240 && !best; r *= 2) for (const j of nearSegs(u, v, r)) { const s = segs[j], m = proj(s, u, v); if (m.d < r && (!best || m.d < best.m.d)) best = { s, m }; } return best; };
  const endsOf = s => [node(s.a[0], s.a[1]), node(s.b[0], s.b[1])];
  // the nodes at both ends of the cut piece of s that holds the point m (so a start or end in the middle of a block joins the network)
  function piece(s, m) { const c = [...new Set(s.cut.map(t => Math.round(t * 1e4) / 1e4))].sort((x, y) => x - y); for (let i = 0; i + 1 < c.length; i++) if (m.t >= c[i] - 1e-6 && m.t <= c[i + 1] + 1e-6) { const P = t => node(s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t); return [P(c[i]), P(c[i + 1])]; } return endsOf(s); }

  function route(u0, v0, u1, v1) {
    const A = nearest(u0, v0), B = nearest(u1, v1); if (!A || !B) return null;
    const [a0, a1] = piece(A.s, A.m), [b0, b1] = piece(B.s, B.m), dist = new Float64Array(nodes.length).fill(Infinity), from = new Int32Array(nodes.length).fill(-1), done = new Uint8Array(nodes.length), open = [];
    const push = (i, d, f) => { if (d < dist[i]) { dist[i] = d; from[i] = f; open.push([d + Math.hypot(nodes[i].u - u1, nodes[i].v - v1), i]); } };
    push(a0, Math.hypot(nodes[a0].u - A.m.u, nodes[a0].v - A.m.v), -2); push(a1, Math.hypot(nodes[a1].u - A.m.u, nodes[a1].v - A.m.v), -2);
    const goal = new Set([b0, b1]); let end = -1, n = 0;
    while (open.length && n++ < 200000) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, i] = open[k]; open[k] = open[open.length - 1]; open.pop(); if (done[i]) continue; done[i] = 1; if (goal.has(i)) { end = i; break; } for (const [j, d] of nodes[i].e) if (!done[j]) push(j, dist[i] + d, i); }
    if (end < 0) return null;
    const path = []; for (let i = end; i >= 0; i = from[i]) path.unshift(i);
    const pts = [[A.m.u, A.m.v, A.s.li], ...path.map(i => [nodes[i].u, nodes[i].v, -1]), [B.m.u, B.m.v, B.s.li]];
    pts[1][2] = A.s.li;
    for (let i = 1; i < pts.length - 1; i++) { const a = path[i - 1], b = path[i]; if (b === undefined) break; const e = nodes[a].e.find(x => x[0] === b); pts[i + 1][2] = e ? e[2] : pts[i][2]; }   /* each point keeps the line it was reached along */
    // the corners: wherever the street's name changes, with the turn worked out from the way in and the way out
    const named = pts.map((p, i) => ({ u: p[0], v: p[1], name: i === 0 ? lineName(p[2], p[0], p[1]) : lineName(p[2], (pts[i - 1][0] + p[0]) / 2, (pts[i - 1][1] + p[1]) / 2) }));
    const corners = []; let cur = named.length > 1 ? named[1].name : named[0].name;
    for (let i = 1; i < named.length - 1; i++) { const nx = named[i + 1].name; if (same(nx, cur)) { cur = nx; continue; } const p = named[i], back = named[Math.max(0, i - 1)], fwd = named[i + 1];
      let ia = Math.atan2(p.v - back.v, p.u - back.u), oa = Math.atan2(fwd.v - p.v, fwd.u - p.u), d = oa - ia; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      const turn = Math.abs(d) < 0.45 ? 'straight' : d > 0 ? 'left' : 'right';   /* u east, v north: turning toward +angle is a left turn */
      const last = corners[corners.length - 1]; if (last && Math.hypot(last.u - p.u, last.v - p.v) < 12) { last.onto = nx; last.turn = turn === 'straight' ? last.turn : turn; } else corners.push({ u: p.u, v: p.v, onto: nx, turn }); cur = nx; }
    for (let i = corners.length - 1; i >= 1; i--) { const b = corners[i], a = corners[i - 1], before = i >= 2 ? corners[i - 2].onto : named.length > 1 ? named[1].name : ''; if (same(b.onto, before) && Math.hypot(a.u - b.u, a.v - b.v) < 30) { corners.splice(i - 1, 2); i--; } }   /* a quick step off a street and back on is not a turn */
    for (let i = corners.length - 1; i >= 1; i--) if (same(corners[i].onto, corners[i - 1].onto)) corners.splice(i, 1);
    corners.push({ u: u1, v: v1, last: true });
    let metres = 0; for (let i = 1; i < pts.length; i++) metres += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return Object.assign(corners, { first: named.length > 1 ? named[1].name : named[0].name, metres, line: pts.map(p => [p[0], p[1]]) });
  }
  return { route, nodes: nodes.length, size: () => nodes.length };
}
