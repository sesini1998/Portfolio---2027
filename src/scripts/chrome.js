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

  // --- the small-screen menu --------------------------------------------------
  // Five nav links do not fit a phone. The board has no menu button of its own
  // (the 390px boards are a separate design), so the page adds one and the CSS
  // in site.css decides when it shows.
  var nav = root.querySelector('header nav[aria-label="Sections"]');
  var head = root.querySelector('header');

  if (nav && head) {
    nav.id = 'nf-nav';
    var menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'rb mb';
    menu.setAttribute('aria-label', 'Menu');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-controls', 'nf-nav');
    menu.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" '
      + 'stroke="currentColor" stroke-width="1.9" stroke-linecap="round">'
      + '<path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    nav.parentNode.insertBefore(menu, nav);

    var show = function (on) {
      head.classList.toggle('open', on);
      menu.setAttribute('aria-expanded', String(on));
    };
    menu.addEventListener('click', function () { show(!head.classList.contains('open')); });
    nav.addEventListener('click', function () { show(false); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && head.classList.contains('open')) { show(false); menu.focus(); }
    });
    document.addEventListener('click', function (ev) {
      if (head.classList.contains('open') && !head.contains(ev.target)) show(false);
    });
  }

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
