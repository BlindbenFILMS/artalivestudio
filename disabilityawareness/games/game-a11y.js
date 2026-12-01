/* Accessibility layer for the Able Art Alliance puzzles and trivia.
   Adds keyboard play, screen-reader labels and spoken feedback.
   The games look and play exactly the same with a mouse or a finger. */
(function () {
  'use strict';
  var d = document, w = window;

  var css = d.createElement('style');
  css.textContent =
    '.a11y-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}' +
    '.slot:focus-visible,.tray-slot:focus-visible,.cell:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #eab308!important;outline-offset:3px}' +
    '.a11y-result{margin:0;font-family:"DM Sans",system-ui,sans-serif;font-weight:700;font-size:14px;line-height:1.3;text-align:center}' +
    '.a11y-result.ok{color:#6ee7b7}.a11y-result.no{color:#fca5a5}.a11y-result:focus{outline:none}';
  d.head.appendChild(css);

  /* one polite voice for updates that do not move focus */
  var live = d.createElement('div');
  live.className = 'a11y-sr';
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  d.body.appendChild(live);
  var sayT;
  function say(text) {
    clearTimeout(sayT);
    live.textContent = '';
    sayT = setTimeout(function () { live.textContent = text; }, 90);
  }

  /* a div that acts like a button: Tab to it, Enter or Space presses it */
  function asButton(el, name, off) {
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el._a11yName = name;
    el.setAttribute('aria-label', name);
    if (off) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled');
    if (!el._a11yKeys) {
      el._a11yKeys = true;
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); el.click(); }
      });
    }
  }

  /* move focus; for buttons the prefix is spoken first, then the button's own name */
  function focusWith(el, prefix) {
    if (!el) return;
    if (prefix) {
      var base = el._a11yName || el.getAttribute('aria-label') || '';
      var own = base || (el.textContent || '').replace(/\s+/g, ' ').trim();
      el.setAttribute('aria-label', prefix + ' ' + own);
      var restore = function () {
        el.removeEventListener('blur', restore);
        if (base) el.setAttribute('aria-label', base); else el.removeAttribute('aria-label');
      };
      el.addEventListener('blur', restore);
    }
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }

  /* move focus to text (a heading or message) and add words only a screen reader hears */
  function focusText(el, extra) {
    if (!el) return;
    el.tabIndex = -1;
    var old = el.querySelector('.a11y-note');
    if (old) old.remove();
    if (extra) {
      var n = d.createElement('span');
      n.className = 'a11y-sr a11y-note';
      n.textContent = ' ' + extra;
      el.appendChild(n);
    }
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }

  /* run extra code before and after one of the game's own functions */
  function wrap(name, pre, post) {
    var orig = w[name];
    if (typeof orig !== 'function') return false;
    w[name] = function () {
      var ctx = null;
      try { if (pre) ctx = pre.apply(this, arguments); } catch (e) { warn(e); }
      var r = orig.apply(this, arguments);
      try { if (post) post.call(this, ctx, arguments); } catch (e) { warn(e); }
      return r;
    };
    return true;
  }
  function warn(e) { if (w.console) console.warn('[a11y]', e); }
  function plain(html) {
    var t = d.createElement('div');
    t.innerHTML = String(html).replace(/-<br\s*\/?>/gi, '').replace(/<br\s*\/?>/gi, ' ');
    return t.textContent.replace(/\s+/g, ' ').trim();
  }
  function heading(sel) { var h = d.querySelector(sel); if (h && !/^H\d$/.test(h.tagName)) { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1'); } }
  function find(list, test) { for (var i = 0; i < list.length; i++) if (test(list[i], i)) return list[i]; return null; }
  function g(name) { return w[name]; }   // the games keep their state in plain global variables

  /* ================= TRIVIA ================= */
  function trivia() {
    var grid = d.getElementById('boardGrid'),
        overlay = d.getElementById('q-overlay'),
        qText = d.getElementById('qText'),
        qFact = d.getElementById('qFact'),
        LETTERS = ['A', 'B', 'C', 'D'],
        lastKey = null;

    heading('.board-title');             // each screen gets its own top-level heading
    heading('#s-complete .fin-title');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Question board');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'qCat qPts');
    qText.tabIndex = -1;

    wrap('buildBoard', function () {
      var a = d.activeElement, cells = grid.querySelectorAll('.cell');
      for (var i = 0; i < cells.length; i++) if (cells[i] === a) return i;
      return -1;
    }, function (wasFocused) {
      var C = (g('CATS') || []).map(plain), P = g('PTS') || [], used = g('used') || {};
      var cols = C.length || 3, cells = grid.querySelectorAll('.cell');
      var firstOpen = null, nextOpen = null, passed = false;
      grid.inert = overlay.classList.contains('show');
      for (var k = 0; k < cells.length; k++) {
        var col = k % cols, row = Math.floor(k / cols), key = col + '-' + row;
        var state = used[key] || 'available', name = C[col] + ', ' + P[row] + ' points';
        if (state === 'available') {
          asButton(cells[k], name, false);
          if (!firstOpen) firstOpen = cells[k];
          if (passed && !nextOpen) nextOpen = cells[k];
        } else {
          asButton(cells[k], name + (state === 'won' ? ', answered correctly' : ', answered, missed'), true);
        }
        if (key === lastKey) passed = true;
      }
      if (lastKey) {                       // back from a question: go to the next open square
        lastKey = null;
        var score = g('score');
        if (nextOpen || firstOpen) focusWith(nextOpen || firstOpen, 'Your score is ' + score + '.');
      } else if (wasFocused >= 0 && cells[wasFocused]) {
        focusWith(cells[wasFocused], '');  // the board was redrawn (screen turned): stay put
      }
    });

    wrap('openQ', null, function () {
      var cq = g('curQ');
      if (!cq) return;
      lastKey = cq.col + '-' + cq.row;
      grid.inert = true;
      var old = overlay.querySelector('.a11y-result');
      if (old) old.remove();
      qFact.removeAttribute('aria-hidden');
      setTimeout(function () { focusText(qText, ''); }, 60);
    });

    wrap('handleAnswer', null, function (ctx, args) {
      var cq = g('curQ');
      if (!cq || !cq.q) return;
      var q = cq.q, ok = args[0] === q.correct;
      var res = d.createElement('p');
      res.className = 'a11y-result ' + (ok ? 'ok' : 'no');
      var seen = d.createElement('span');
      seen.textContent = ok ? '✓ Correct! +' + q.pts + ' points'
                            : '✗ Not quite. The answer is ' + LETTERS[q.correct] + ') ' + q.a[q.correct] + '.';
      var heard = d.createElement('span');
      heard.className = 'a11y-sr';
      heard.textContent = ' Your score is ' + g('score') + '. Did you know? ' + q.fact;
      res.appendChild(seen);
      res.appendChild(heard);
      qFact.parentNode.insertBefore(res, qFact);
      qFact.setAttribute('aria-hidden', 'true');   // its words are already in the message above
      focusText(res, '');
    });

    wrap('show', null, function (ctx, args) {
      var id = args[0];
      if (id === 's-board') {
        setTimeout(function () {
          var first = grid.querySelector('.cell[role="button"]:not([aria-disabled="true"])');
          var C = (g('CATS') || []).map(plain);
          focusWith(first, 'The board has ' + C.length + ' categories: ' + C.join(', ') + '. Pick a square.');
        }, 80);
      } else if (id === 's-complete') {
        setTimeout(function () {
          var fs = d.getElementById('finalScore'), fm = d.getElementById('finMsg');
          focusText(d.querySelector('#s-complete .fin-title'),
            'Final score: ' + (fs ? fs.textContent : '') + '. ' + (fm ? fm.textContent : ''));
        }, 60);
      }
    });
  }

  /* ================= PUZZLES ================= */
  function puzzle() {
    var box = d.getElementById('target-box'),
        trayEl = d.getElementById('tray'),
        modeBtn = d.getElementById('modeBtn'),
        titleEl = d.querySelector('.intro-title'),
        title = titleEl ? titleEl.textContent.trim() : 'the painting',
        POS4 = ['top left', 'top right', 'bottom left', 'bottom right'],
        POS9 = ['top left', 'top middle', 'top right', 'middle left', 'center', 'middle right', 'bottom left', 'bottom middle', 'bottom right'];
    function pos(i) { return (g('mode') === 9 ? POS9 : POS4)[i]; }
    function modeName() {
      if (modeBtn) modeBtn.setAttribute('aria-label', g('mode') === 4 ? 'Switch to the 9 tile puzzle' : 'Switch to the 4 tile puzzle');
    }
    function shown(el) {                 // the words printed on a tile ("TAP to PICK") start its name, for voice control
      var strip = el.querySelector('.tap-strip');
      return strip && !strip.classList.contains('hidden') && strip.textContent.trim() ? strip.textContent.trim() + ': ' : '';
    }
    function setName(id, name) { var el = d.getElementById(id); if (el) el.setAttribute('aria-label', name); }

    heading('#s-puzzle .top-title');
    heading('#solve-overlay .solve-big');
    heading('#s-video .video-tip-label');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Puzzle boxes');
    trayEl.setAttribute('role', 'group');
    trayEl.setAttribute('aria-label', 'Your tiles');
    setName('returnBtn', 'Reset: return all tiles to the tray');
    setName('shuffleBtn', 'Shuffle again');
    setName('vidCloseBtn', 'Play again');
    setName('the-video', title + ' comes alive');
    modeName();

    var prev = { moves: g('moves'), sel: null };   // the state at the previous redraw
    wrap('render', function () {
      var a = d.activeElement, info = { kind: null, idx: -1 };
      if (a && a.classList && a.classList.contains('slot')) { info.kind = 'slot'; info.idx = +a.dataset.idx; }
      else if (a && a.classList && a.classList.contains('tray-slot')) { info.kind = 'tray'; info.idx = +a.dataset.idx; }
      return info;
    }, function (info) {
      var before = prev, nowSel = g('selected');
      prev = { moves: g('moves'), sel: nowSel ? { from: nowSel.from, idx: nowSel.idx } : null };
      var slots = g('slots') || [], tray = g('tray') || [], sel = g('selected'), mode = g('mode');
      var slotEls = box.querySelectorAll('.slot'), trayEls = trayEl.querySelectorAll('.tray-slot');
      var held = sel ? (sel.from === 'tray' ? tray[sel.idx] : slots[sel.idx]) : null;
      for (var i = 0; i < slotEls.length; i++) {
        var t = 'Box ' + (i + 1) + ', ' + pos(i);
        if (slots[i] === null) t += ', empty';
        else t += ', holds the ' + pos(slots[i]) + ' piece' + (slots[i] === i ? ', correct' : '') + (sel && sel.from === 'slot' && sel.idx === i ? ', picked up' : '');
        asButton(slotEls[i], shown(slotEls[i]) + t, false);
      }
      for (var j = 0; j < trayEls.length; j++) {
        var te = trayEls[j];
        if (tray[j] === null) { te.removeAttribute('role'); te.removeAttribute('tabindex'); te.removeAttribute('aria-label'); te.setAttribute('aria-hidden', 'true'); continue; }
        te.removeAttribute('aria-hidden');
        asButton(te, (shown(te) || 'Tile: ') + 'the ' + pos(tray[j]) + ' piece of ' + title, false);
        te.setAttribute('aria-pressed', sel && sel.from === 'tray' && sel.idx === j ? 'true' : 'false');
      }
      modeName();

      if (!info.kind) return;              // focus was on Reset, Shuffle or the mode button: leave it there
      var firstTile = find(trayEls, function (el, k) { return tray[k] !== null; });
      if (sel && !before.sel) {            // a tile was just picked up
        if (sel.from === 'tray') {
          var empty = find(slotEls, function (el, k) { return slots[k] === null; }) || slotEls[0];
          focusWith(empty, 'Picked the ' + pos(held) + ' piece. Now choose a box.');
        } else {
          focusWith(slotEls[sel.idx], 'Picked up. Choose another box to swap with.');
        }
        return;
      }
      if (g('moves') > before.moves) {     // a tile was placed
        var where = info.kind === 'slot' ? info.idx : (before.sel && before.sel.from === 'slot' ? before.sel.idx : -1);
        var good = 0;
        for (var m = 0; m < mode; m++) if (slots[m] === m) good++;
        var msg = (where >= 0 && slots[where] === where ? 'Correct! ' : 'Placed. ') + good + ' of ' + mode + ' correct.';
        if (firstTile) focusWith(firstTile, msg + ' Next:');
        else focusWith(slotEls[where >= 0 ? where : 0], msg);
        return;
      }
      var same = info.kind === 'slot' ? slotEls[info.idx] : trayEls[info.idx];
      if (same && same.getAttribute('tabindex') === '0') focusWith(same, '');
      else focusWith(firstTile || slotEls[0], '');
    });

    wrap('show', null, function (ctx, args) {
      var id = args[0];
      if (id === 's-puzzle') {
        setTimeout(function () {
          var first = trayEl.querySelector('.tray-slot[role="button"]');
          focusWith(first, 'Puzzle started. Put the ' + g('mode') + ' pieces of ' + title + ' into the boxes. Pick a tile, then a box.');
        }, 80);
      } else if (id === 's-video') {
        setTimeout(function () { focusWith(d.getElementById('vidCloseBtn'), 'Playing: ' + title + ' comes alive.'); }, 80);
      } else if (id === 's-intro-outer') {
        setTimeout(function () { focusWith(d.getElementById('startBtn'), ''); }, 80);
      }
    });
    wrap('showWin', null, function () {
      var sub = d.getElementById('solve-sub');
      setTimeout(function () { focusWith(d.getElementById('watchBtn'), 'Puzzle complete! ' + (sub ? sub.textContent : '') + '.'); }, 60);
    });
    wrap('toggleMode', null, function () { say('Now a ' + g('mode') + ' tile puzzle. All tiles are in the tray.'); });
    wrap('returnTiles', null, function () { say('All tiles are back in the tray.'); });
    wrap('resetPuzzle', null, function () { say('Shuffled. Attempt ' + g('attempts') + '.'); });
  }

  if (d.getElementById('boardGrid') && typeof w.buildBoard === 'function') trivia();
  else if (d.getElementById('target-box') && typeof w.render === 'function') puzzle();
})();
