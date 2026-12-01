/* Wheel of Awareness: screen-reader labels, spoken results and typing letters to guess.
   Called once with the game object, before the game opens. */
window.wheelA11y = function (w) {
  'use strict';
  var d = document, ov = w._overlay;
  if (!ov) return;

  ov.setAttribute('role', 'main');
  var live = d.createElement('div');
  live.className = 'sr';
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  ov.appendChild(live);
  var sayT;
  function say(t) { clearTimeout(sayT); live.textContent = ''; sayT = setTimeout(function () { live.textContent = t; }, 90); }
  function focusWith(el, prefix) {
    if (!el) return;
    if (prefix) {
      var base = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', prefix + ' ' + (base || el.textContent.replace(/\s+/g, ' ').trim()));
      var restore = function () { el.removeEventListener('blur', restore); if (base) el.setAttribute('aria-label', base); else el.removeAttribute('aria-label'); };
      el.addEventListener('blur', restore);
    }
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }
  function cap(s) { s = String(s || ''); return s.charAt(0) + s.slice(1).toLowerCase(); }
  function points(seg) { return seg.pts > 0 ? seg.pts + ' points' : 'bonus, double points'; }
  function spoken(t) {
    t = String(t || '').replace(/^✓\s*/, 'Yes! ').replace(/^✗\s*/, '').replace(/\bpts\b/g, 'points')
      .replace(/\s*—\s*/g, ', ').replace(/^🎉\s*/, '').trim();
    return /[.!?]$/.test(t) ? t : t + '.';
  }
  function pattern() {
    var words = w._bigBoard ? w._bigBoard.querySelectorAll('.aw-word') : [], out = [];
    [].forEach.call(words, function (wd, i) {
      var letters = [].map.call(wd.querySelectorAll('.aw-tile'), function (t) { return t.classList.contains('revealed') ? t.textContent : 'blank'; });
      out.push('Word ' + (i + 1) + ': ' + letters.join(' ') + '.');
    });
    return out.length + (out.length === 1 ? ' word. ' : ' words. ') + out.join(' ');
  }
  function boardName() { if (w._bigBoard) { w._bigBoard.setAttribute('role', 'img'); w._bigBoard.setAttribute('aria-label', 'The phrase: ' + pattern()); } }

  [].forEach.call(ov.querySelectorAll('.aw-close'), function (b) { b.setAttribute('aria-label', 'Close the game and go back to all games'); });
  if (w._canvas && window.WH_SEGMENTS) {
    w._canvas.setAttribute('role', 'img');
    w._canvas.setAttribute('aria-label', 'The Wheel of Awareness, ' + WH_SEGMENTS.length + ' spaces: ' +
      WH_SEGMENTS.map(function (s) { return cap(s.label) + ', ' + points(s); }).join('; ') + '.');
  }

  var setPanel = w._setPanel;
  w._setPanel = function (name) {
    setPanel.call(this, name);
    setTimeout(function () {
      if (name === 'spin') focusWith(w._spinBtn, '');
      else if (name === 'reveal') say('Landed on ' + cap((w._currentSeg || {}).label) + ', ' + points(w._currentSeg || {}) + '.');
      else if (name === 'board') {
        var seg = w._currentSeg || {}, ph = w._currentPhrase || {};
        boardName();
        focusWith(w._keyboard && w._keyboard.querySelector('.aw-key:not([disabled])'),
          (seg.tip ? seg.tip + ' ' : '') + 'Guess the phrase. Category: ' + cap(ph.category) + '. ' + pattern() + ' Letters:');
      } else if (name === 'solved') {
        focusWith(ov.querySelector('.aw-again-btn'), 'Awareness achieved! The phrase was: ' + (w._currentPhrase || {}).phrase +
          '. Round score ' + w._roundScore + ', total ' + w._totalScore + '.');
      }
    }, 120);
  };

  var spin = w._spinWheel;
  w._spinWheel = function () { var was = this._isSpinning; spin.call(this); if (!was) say('Spinning…'); };

  var guess = w._guessLetter;
  w._guessLetter = function (letter, btn) {
    var had = this._guessed[letter];
    guess.call(this, letter, btn);
    if (had) return;
    boardName();
    var keys = [].slice.call(this._keyboard.querySelectorAll('.aw-key')), i = keys.indexOf(btn), next = null;
    for (var k = 1; k <= keys.length; k++) { var c = keys[(i + k) % keys.length]; if (!c.disabled) { next = c; break; } }
    focusWith(next, spoken(this._boardMsg.textContent) + ' ' + pattern() + ' Next letter:');
  };

  var reveal = w._revealAnswer;
  w._revealAnswer = function () {
    reveal.call(this);
    boardName();
    focusWith(this._spinAgainBtn, 'The answer is: ' + (this._currentPhrase || {}).phrase + '.');
  };

  /* type a letter on the keyboard to guess it */
  d.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key)) return;
    var board = d.getElementById(w._uid + '-board');
    if (!board || !board.classList.contains('aw-show') || !w._keyboard) return;
    var b = w._keyboard.querySelector('.aw-key[data-letter="' + e.key.toUpperCase() + '"]');
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  });
};
