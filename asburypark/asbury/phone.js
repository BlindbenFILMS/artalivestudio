// ASBURY PARK · menus and place cards made easier on a phone (12 Dec 2026). Nothing here changes what the menus and cards hold, only how they sit and how they close.
//   · the close button of a card, a list or the menu stays in view while you scroll it (it used to scroll away with the text);
//   · a card and the "Near you" list have a grab bar on the edge away from the screen's edge: swipe a card at the bottom down, or a card at the top up, to close it. The menu, the place list and the stamps slide away with a swipe to the right;
//   · on an upright phone the buttons on a place card sit two to a row, each one big, and a card in the walk view never covers more than about half the screen;
//   · the menu is in three groups (finding your way, sound and view, help), and each on/off setting shows ON in a dark box, so it can be seen at a glance.
// Only the touch helpers need a touch screen; the rest works with a mouse and the keyboard as before.
const CSS = `
.sheet .x,.drawer .x{position:sticky;top:0;float:right;margin:-6px -8px 0 8px;z-index:3;background:var(--paper)}
.sheet.on::before,body.walk .sheet.on::after{content:"";display:block;width:46px;height:5px;margin:-6px auto 8px;background:var(--ink);opacity:.35}
body.walk .sheet.on::before{display:none}body.walk .sheet.on::after{margin:10px auto -6px}
.menu h3.grp{font-size:.7rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;padding:16px 0 6px;margin:0}
.menu button.item[aria-pressed] small{border:2px solid var(--ink);padding:1px 8px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.menu button.item[aria-pressed="true"] small{background:var(--ink);color:#fff}
@media (max-width:620px) and (min-height:481px){
  #cardRow .btn,#near .row .btn{flex:1 1 calc(50% - 4px);min-height:52px;justify-content:center;text-align:center}
  body.walk #card,body.walk #near{max-height:min(56vh,calc(100% - 150px - var(--sat) - var(--sab)))}
  .drawer{width:100vw;border-left-width:0}
  .menu button.item{min-height:60px}
}`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
// the menu in three groups
{ const menu = document.getElementById('menu'); if (menu) for (const [id, label] of [['mList', 'Find your way'], ['mSound', 'Sound and view'], ['mHelp', 'Help']]) { const b = document.getElementById(id); if (b) { const h = document.createElement('h3'); h.className = 'grp'; h.textContent = label; b.before(h); } } }
// swipe to close: a card at the bottom of the screen goes down (from the top of its scroll), a card at the top goes up (from the end of its scroll), a drawer goes right
const swipe = (el, dir) => { let x0 = 0, y0 = 0, ok = false; el.addEventListener('touchstart', e => { const t = e.touches[0]; if (!t || e.touches.length > 1) { ok = false; return; } x0 = t.clientX; y0 = t.clientY; ok = dir === 'right' || el.scrollTop <= 0 || el.scrollHeight - el.scrollTop - el.clientHeight <= 1; }, { passive: true });
  el.addEventListener('touchend', e => { if (!ok) return; ok = false; const t = e.changedTouches[0]; if (!t) return; const dx = t.clientX - x0, dy = t.clientY - y0; const r = el.getBoundingClientRect(), atTop = r.top < innerHeight / 3 && r.bottom < innerHeight * 0.85, go = dir === 'sheet' ? (atTop ? dy < -80 && Math.abs(dx) < -dy * 0.6 && el.scrollHeight - el.scrollTop - el.clientHeight <= 1 : dy > 80 && Math.abs(dx) < dy * 0.6 && el.scrollTop <= 0) : dx > 90 && Math.abs(dy) < dx * 0.5; if (go) { const x = el.querySelector('.x'); if (x) x.click(); } }, { passive: true }); };
for (const id of ['card', 'near', 'ideas']) { const el = document.getElementById(id); if (el) swipe(el, 'sheet'); }
for (const el of document.querySelectorAll('.drawer')) swipe(el, 'right');
