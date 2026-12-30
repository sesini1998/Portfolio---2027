// The Projects board's own interaction, transliterated from its dc-script:
// case-study carousel (i), facet filter (f), search (q), layout (list) and the
// one expanded card (open). The canvas re-rendered the whole template on every
// change; here the markup for every state is already in the page, tagged with
// data-when, so this only shows, hides and relabels.
(function () {
  'use strict';
  var blob = document.getElementById('page-data');
  var root = document.querySelector('.root');
  if (!blob || !root) return;
  var data = JSON.parse(blob.textContent);

  var st = { f: 'All', q: '', list: false, open: '', i: 0 };
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var all = function (sel, ctx) { return (ctx || root).querySelectorAll(sel); };
  var one = function (sel, ctx) { return (ctx || root).querySelector(sel); };
  var cls = function (el, on, onName, offName) { if (el) el.className = on ? onName : offName; };

  // --- case studies ----------------------------------------------------------
  var tabBtns = all('button.tb[data-act^="go"]');
  var tabInd = tabBtns.length ? one('.ind', tabBtns[0].parentNode) : null;
  var panels = all('[data-when^="sel"]');
  var nextBtn = one('[data-act="next"]');
  var dots = nextBtn ? all('span.dot', nextBtn.parentNode) : [];
  var whereEl = nextBtn ? one('span[aria-live]', nextBtn.parentNode) : null;

  function paintStudy() {
    if (tabInd) tabInd.className = 'ind i' + st.i;
    each(tabBtns, function (b, n) {
      cls(b, n === st.i, 'tb on', 'tb');
      b.setAttribute('aria-selected', String(n === st.i));
    });
    each(dots, function (d, n) { cls(d, n === st.i, 'dot on', 'dot'); });
    each(panels, function (p, n) { p.hidden = n !== st.i; });
    if (whereEl) whereEl.textContent = (st.i + 1) + ' of ' + panels.length;
  }

  each(tabBtns, function (b, n) {
    b.addEventListener('click', function () { st.i = n; paintStudy(); });
  });
  var go = function (step) {
    return function () { st.i = (st.i + step + panels.length) % panels.length; paintStudy(); };
  };
  if (nextBtn) nextBtn.addEventListener('click', go(1));
  var prevBtn = one('[data-act="prev"]');
  if (prevBtn) prevBtn.addEventListener('click', go(-1));

  // --- the project cards -----------------------------------------------------
  var workWrap = one('div[data-when="hasWork"].cq');
  var workGrid = workWrap ? one('.pg', workWrap) : null;
  var mineGrid = one('[data-when="hasMine"].pg');
  var cards = [];

  function collect(list, open, shut) {
    each(list, function (el) {
      var tg = one('button.tg', el);
      if (!tg) return;
      cards.push({
        el: el, tg: tg,
        name: (tg.getAttribute('aria-label') || '').replace(/^Details of /, ''),
        // shortcut: searches the whole card, so a date can match too; the board
        // searched name, role, company, long text and tech. Narrow it if a user
        // ever reports a surprising hit.
        text: el.textContent.toLowerCase(),
        openCls: open, shutCls: shut,
        on: all('[data-when="on"], [data-when^="po"]', el),
        off: all('[data-when="off"]', el),
      });
    });
  }
  if (workGrid) collect(all('article.pc', workGrid), 'pc open', 'pc lift');
  if (mineGrid) collect(all('article[data-when^="ps"]', mineGrid), 'pp open', 'pp lift');

  function paintCard(c) {
    var on = c.name === st.open;
    c.el.className = on ? c.openCls : c.shutCls;
    each(c.on, function (n) { n.hidden = !on; });
    each(c.off, function (n) { n.hidden = on; });
    c.tg.textContent = on ? 'Show less' : 'Details';
    c.tg.setAttribute('aria-expanded', String(on));
    c.tg.setAttribute('aria-label', (on ? 'Show less about ' : 'Details of ') + c.name);
  }

  cards.forEach(function (c) {
    c.tg.addEventListener('click', function () {
      var was = c.name === st.open;
      st.open = was ? '' : c.name;
      cards.forEach(paintCard);
    });
  });

  // --- filter, search, layout ------------------------------------------------
  var chips = all('button.c[data-act="pick"]');
  var countEl = chips.length ? one('span[aria-live]', chips[0].parentNode) : null;
  var search = one('input[data-act="setQ"]');
  var gridBtn = one('[data-act="toGrid"]');
  var listBtn = one('[data-act="toList"]');
  var layoutInd = gridBtn ? one('.ind', gridBtn.parentNode) : null;
  var noneEl = one('[data-when="none"]');
  var workBits = all('[data-when="hasWork"]');
  var mineBits = all('[data-when="hasMine"]');

  function paint() {
    var keep = data.facets[st.f] || [];
    var q = st.q.trim().toLowerCase();
    var shown = 0, work = 0, mine = 0;

    cards.forEach(function (c) {
      var hit = keep.indexOf(c.name) >= 0 && (!q || c.text.indexOf(q) >= 0);
      c.el.hidden = !hit;
      if (!hit) return;
      shown++;
      if (data.mine.indexOf(c.name) >= 0) mine++; else work++;
      // a hidden card must not stay expanded
      if (c.name === st.open) paintCard(c);
    });

    each(chips, function (b) {
      var on = b.textContent === st.f;
      cls(b, on, 'c on', 'c');
      b.setAttribute('aria-pressed', String(on));
    });
    if (countEl) countEl.textContent = shown === 1 ? '1 project' : shown + ' projects';
    each(workBits, function (n) { n.hidden = work === 0; });
    each(mineBits, function (n) { n.hidden = mine === 0; });
    if (noneEl) noneEl.hidden = shown !== 0;

    if (workGrid) workGrid.className = st.list ? 'pg list' : 'pg';
    if (mineGrid) mineGrid.className = st.list ? 'pg' : 'pg two';
    if (layoutInd) layoutInd.className = st.list ? 'ind i1' : 'ind i0';
    cls(gridBtn, !st.list, 'tb on', 'tb');
    cls(listBtn, st.list, 'tb on', 'tb');
    if (gridBtn) gridBtn.setAttribute('aria-pressed', String(!st.list));
    if (listBtn) listBtn.setAttribute('aria-pressed', String(st.list));
  }

  each(chips, function (b) {
    b.addEventListener('click', function () { st.f = b.textContent; paint(); });
  });
  if (search) search.addEventListener('input', function () { st.q = search.value; paint(); });
  if (gridBtn) gridBtn.addEventListener('click', function () { st.list = false; paint(); });
  if (listBtn) listBtn.addEventListener('click', function () { st.list = true; paint(); });
  var reset = one('[data-act="reset"]');
  if (reset) reset.addEventListener('click', function () {
    st.q = ''; st.f = 'All';
    if (search) search.value = '';
    paint();
  });

  paintStudy();
  paint();
})();
