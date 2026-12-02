/* Career Town: keyboard focus for the pop-ups (welcome, building, progress, badge).
   When a pop-up opens, focus moves into it and Tab stays inside it.
   Escape closes it, and focus goes back to the button that opened it. */
(function () {
  'use strict';
  var d = document, open = null, back = null, raf = 0;

  function tabbables(root) {
    return [].filter.call(
      root.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'),
      function (e) { return !e.disabled && e.getClientRects().length > 0; });
  }
  function topDialog() {
    var best = null, bestZ = -1;
    [].forEach.call(d.querySelectorAll('[role="dialog"]'), function (dl) {
      if (!dl.getClientRects().length) return;
      var z = parseInt(getComputedStyle(dl.parentElement).zIndex, 10) || 0;
      if (z >= bestZ) { bestZ = z; best = dl; }
    });
    return best;
  }
  function put(el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  function check() {
    raf = 0;
    var top = topDialog();
    if (top !== open) {
      if (top) {
        if (!open) back = d.activeElement;
        var field = top.querySelector('input');
        if (field) put(field); else { top.tabIndex = -1; put(top); }
      } else if (back && back !== d.body && d.contains(back)) {
        put(back);                     // back to the place that opened it
      } else {
        var place = d.querySelector('button[aria-label*="explore"]') || tabbables(d.body)[0];
        if (place) put(place);         // after the welcome: start on the map
      }
      open = top;
    } else if (open && (!d.activeElement || d.activeElement === d.body)) {
      open.tabIndex = -1;            // the pop-up changed page and focus fell out: put it back
      put(open);
    }
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(check); })
    .observe(d.documentElement, { childList: true, subtree: true });

  d.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') {
      var close = open.querySelector('button[aria-label="Close"]');
      if (close) { e.preventDefault(); close.click(); }
      return;
    }
    if (e.key !== 'Tab') return;
    var list = tabbables(open);
    if (!list.length) return;
    var i = list.indexOf(d.activeElement);
    if (e.shiftKey) { if (i <= 0) { e.preventDefault(); put(list[list.length - 1]); } }
    else if (i === -1 || i === list.length - 1) { e.preventDefault(); put(list[0]); }
  }, true);

  /* Devices set to reduce motion get the still map picture instead of the moving one */
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var isMap = function (v) { return v && v.tagName === 'VIDEO' && /map\.mp4/.test(v.currentSrc || v.getAttribute('src') || ''); };
    d.addEventListener('play', function (e) { if (isMap(e.target)) e.target.pause(); }, true);   // media events reach the page while capturing
    addEventListener('load', function () { [].forEach.call(d.querySelectorAll('video'), function (v) { if (isMap(v)) v.pause(); }); });
  }
})();
