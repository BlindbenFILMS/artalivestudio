// Art Alive Studios · Able Art Alliance — small helpers (menu, game filter, films)
(function () {
  document.documentElement.classList.add('js');

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-menu');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
      }
    });
  }

  // Films: show "coming soon" when the video file is not online yet
  document.querySelectorAll('.film video').forEach(function (v) {
    var fig = v.closest('.film');
    var src = v.querySelector('source');
    function missing() { fig.classList.add('missing'); v.removeAttribute('controls'); v.setAttribute('tabindex', '-1'); }
    if (src) src.addEventListener('error', missing);
    v.addEventListener('error', missing);
    // The error may already have happened before this script ran. networkState is also 3 for a moment
    // before the browser starts loading a good file, so look again a second later before giving up.
    if (v.networkState === 3) setTimeout(function () { if (v.networkState === 3 && v.readyState === 0) missing(); }, 1000);
    if (v.hasAttribute('autoplay') && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); }
  });

  // Film chapters: jump to a topic, and mark the topic that is playing
  function seek(v, t) {
    if (v.readyState >= 1) { v.currentTime = t; return; }
    v.addEventListener('loadedmetadata', function once() { v.removeEventListener('loadedmetadata', once); v.currentTime = t; });
    v.load();
  }
  document.querySelectorAll('.film .chapters').forEach(function (box) {
    var v = box.closest('.film').querySelector('video');
    var btns = [].slice.call(box.querySelectorAll('button[data-t]'));
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        seek(v, +b.dataset.t);
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      });
    });
    v.addEventListener('timeupdate', function () {
      var cur = null;
      btns.forEach(function (b) { if (v.currentTime + 0.5 >= +b.dataset.t) cur = b; });
      btns.forEach(function (b) { if (b === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    });
  });
  // Link to a moment in the page's film: /learn/job-seekers/#t=513
  function jumpFromHash() {
    var at = /^#t=(\d+)$/.exec(location.hash), v = document.querySelector('.film video');
    if (!at || !v) return;
    seek(v, +at[1]);
    v.closest('.film').scrollIntoView({ block: 'center' });
  }
  jumpFromHash();
  window.addEventListener('hashchange', jumpFromHash);

  // Games: filter by topic (?topic=blindness)
  var bar = document.querySelector('[data-topic-filter]');
  if (bar) {
    var buttons = bar.querySelectorAll('button[data-topic]');
    var items = document.querySelectorAll('[data-topics]');
    var groups = document.querySelectorAll('[data-group]');
    var status = document.getElementById('filter-status');
    function apply(topic) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.topic === topic ? 'true' : 'false'); });
      var shown = 0;
      items.forEach(function (el) {
        var on = topic === 'all' || el.dataset.topics.split(' ').indexOf(topic) !== -1;
        el.classList.toggle('is-hidden', !on);
        if (on) shown++;
      });
      groups.forEach(function (g) {
        g.classList.toggle('is-hidden', !g.querySelector('[data-topics]:not(.is-hidden)'));
      });
      if (status) {
        var label = bar.querySelector('button[data-topic="' + topic + '"]');
        status.textContent = topic === 'all' ? 'Showing all games.' : 'Showing ' + shown + ' games about ' + (label ? label.textContent : topic) + '.';
      }
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        apply(b.dataset.topic);
        var url = new URL(location.href);
        if (b.dataset.topic === 'all') url.searchParams.delete('topic'); else url.searchParams.set('topic', b.dataset.topic);
        history.replaceState(null, '', url);
      });
    });
    var start = new URLSearchParams(location.search).get('topic');
    if (start && bar.querySelector('button[data-topic="' + start + '"]')) apply(start);
  }
})();
