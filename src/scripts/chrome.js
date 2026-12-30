// The two behaviours every board got from the canvas runtime: the theme toggle
// and the hide-on-scroll header. Hysteresis values are the board's own.
(function () {
  'use strict';
  var root = document.querySelector('.root');
  if (!root) return;

  // --- theme -----------------------------------------------------------------
  // The inline script in the root element already applied the stored choice, so
  // the page never flashes light before this file runs.
  var btn = root.querySelector('button.tm');

  function paint(dark) {
    root.className = dark ? 'root dark' : 'root';
    if (btn) btn.setAttribute('aria-pressed', String(dark));
  }

  function stored() {
    try { return localStorage.getItem('nf-theme') === 'dark'; } catch (e) { return false; }
  }

  paint(stored());

  if (btn) {
    btn.addEventListener('click', function () {
      var dark = !root.classList.contains('dark');
      paint(dark);
      try { localStorage.setItem('nf-theme', dark ? 'dark' : 'light'); } catch (e) {}
      window.dispatchEvent(new CustomEvent('nf-theme', { detail: dark }));
    });
  }

  // another tab, or another component on this page, changed it
  window.addEventListener('nf-theme', function (ev) {
    if (ev.detail !== root.classList.contains('dark')) paint(!!ev.detail);
  });
  window.addEventListener('storage', function (ev) {
    if (ev.key === 'nf-theme') paint(stored());
  });

  // --- header hide on scroll down --------------------------------------------
  var hd = root.querySelector('.hd');
  var dkb = root.querySelector('.dkb');
  if (!hd && !dkb) return;
  var last = 0;

  window.addEventListener('scroll', function () {
    var sc = document.scrollingElement || document.documentElement;
    var y = Math.max(0, sc.scrollTop);
    var end = y + sc.clientHeight > sc.scrollHeight - 60;
    if (y > 120 && Math.abs(y - last) < 8) return;   // ignore jitter once past the fold
    var hid = y > 120 && y > last;
    last = y;
    if (hd) hd.classList.toggle('up', hid);
    if (dkb) dkb.classList.toggle('dn', hid && !end);
  }, { passive: true });
})();
