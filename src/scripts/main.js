
(function () {
  // whatever else goes wrong, the page must stay scrollable and readable
  window.addEventListener('error', function () {
    document.body.classList.remove('loading');
    var c = document.getElementById('cover');
    if (c) c.remove();
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── split headlines into per-word reveals ─────────────────── */
  function splitWords(root) {
    var order = { n: 0 };
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (kid) {
        if (kid.nodeType === 3) {
          var frag = document.createDocumentFragment();
          kid.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var span = document.createElement('span');
            span.className = 'w';
            span.style.setProperty('--d', order.n++);
            var inner = document.createElement('i');
            inner.textContent = part;
            span.appendChild(inner);
            frag.appendChild(span);
          });
          node.replaceChild(frag, kid);
        } else if (kid.nodeType === 1 && kid.tagName !== 'SPAN') {
          walk(kid);
        }
      });
    })(root);
  }
  if (!reduce) { document.querySelectorAll('h1, h2, footer .big').forEach(splitWords); }

  /* ── stagger indices ───────────────────────────────────────── */
  document.querySelectorAll('.index tbody tr, .writing tbody tr').forEach(function (tr, i) { tr.style.setProperty('--d', i); });
  document.querySelectorAll('.rec-row').forEach(function (r, i) { r.style.setProperty('--d', i); });
  document.querySelectorAll('.titleblock .tb-cell').forEach(function (c, i) { c.style.setProperty('--d', i); });
  document.querySelectorAll('.expertise .xp').forEach(function (c, i) { c.style.setProperty('--d', i); });
  document.querySelectorAll('.dwg').forEach(function (fig) {
    fig.querySelectorAll('rect').forEach(function (el, i) { el.style.setProperty('--d', i); });
    fig.querySelectorAll('text').forEach(function (el, i) { el.style.setProperty('--d', i); });
  });

  /* ── reveal sheets as they arrive ──────────────────────────── */
  var slabs = Array.prototype.slice.call(document.querySelectorAll('section, footer'));

  function countUp(scope) {
    scope.querySelectorAll('[data-count]').forEach(function (el) {
      if (el.dataset.counted) return;
      el.dataset.counted = '1';
      var target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = target + suffix; return; }
      var dur = 1400, t0 = null;
      (function frame(t) {
        if (t0 === null) t0 = t;
        var k = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
        if (k < 1) requestAnimationFrame(frame);
      })(performance.now());
    });
  }

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      countUp(e.target);
      energise(e.target);
      obs.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });

  slabs.forEach(function (el) {
    if (reduce) { el.classList.add('in'); countUp(el); } else { obs.observe(el); }
  });

  var first = document.getElementById('top');
  if (first) { requestAnimationFrame(function () { first.classList.add('in'); countUp(first); energise(first); }); }




  /* ── the cover sheet lifts once the fonts have settled ─────────── */
  var cover = null;
  if (!reduce) {
    cover = document.createElement('div');
    cover.className = 'cover';
    cover.id = 'cover';
    cover.setAttribute('aria-hidden', 'true');
    cover.innerHTML = '<div class="mono">NF<i>.</i></div>'
                    + '<div class="rule"></div>'
                    + '<div class="cap">Portfolio &middot; Rev F &middot; Dubai</div>';
    document.body.insertBefore(cover, document.body.firstChild);
  }
  if (cover) {
    if (reduce) {
      cover.remove();
    } else {
      document.body.classList.add('loading');
      var lift = function () {
        cover.classList.add('lift');
        document.body.classList.remove('loading');
        setTimeout(function () { cover.remove(); layTicks(); }, 1100);
      };
      var t = setTimeout(lift, 1500);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { clearTimeout(t); setTimeout(lift, 650); });
      }
    }
  }

  /* ── the role line cycles ──────────────────────────────────────── */
  var roleWrap = document.getElementById('roles');
  if (roleWrap && !reduce) {
    var roles = Array.prototype.slice.call(roleWrap.children), ri = 0;
    setInterval(function () {
      roles[ri].classList.remove('on');
      roles[ri].classList.add('off');
      var prev = roles[ri];
      setTimeout(function () { prev.classList.remove('off'); }, 520);
      ri = (ri + 1) % roles.length;
      roles[ri].classList.add('on');
    }, 2800);
  }


  /* ── signal running through the drawings ───────────────────────── */
  function energise(scope) {
    if (reduce) return;
    var NS = 'http://www.w3.org/2000/svg';
    scope.querySelectorAll('.dwg svg').forEach(function (svg) {
      if (svg.dataset.live) return;
      svg.dataset.live = '1';
      var paths = svg.querySelectorAll('path.link-mark, path.link-brass');
      paths.forEach(function (path, i) {
        var len;
        try { len = path.getTotalLength(); } catch (e) { return; }
        if (!len || len < 16) return;

        var id = 'p' + Math.random().toString(36).slice(2, 9);
        path.setAttribute('id', id);
        var brass = path.classList.contains('link-brass');

        [['pip-halo', 5.5], ['pip', 2.6]].forEach(function (spec) {
          var dot = document.createElementNS(NS, 'circle');
          dot.setAttribute('r', spec[1]);
          dot.setAttribute('class', spec[0] + (brass ? ' pip-brass' : ''));
          var motion = document.createElementNS(NS, 'animateMotion');
          motion.setAttribute('dur', '3.4s');
          motion.setAttribute('repeatCount', 'indefinite');
          motion.setAttribute('begin', (1.3 + i * 0.3) + 's');
          motion.setAttribute('rotate', 'auto');
          var mp = document.createElementNS(NS, 'mpath');
          mp.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#' + id);
          mp.setAttribute('href', '#' + id);
          motion.appendChild(mp);
          var fade = document.createElementNS(NS, 'animate');
          fade.setAttribute('attributeName', 'opacity');
          fade.setAttribute('values', '0;1;1;0');
          fade.setAttribute('keyTimes', '0;0.08;0.8;1');
          fade.setAttribute('dur', '3.4s');
          fade.setAttribute('repeatCount', 'indefinite');
          fade.setAttribute('begin', (1.3 + i * 0.3) + 's');
          dot.setAttribute('opacity', '0');
          dot.appendChild(motion);
          dot.appendChild(fade);
          svg.appendChild(dot);
        });
      });
    });
  }

  /* ── per-bullet index, so the expertise rules draw in sequence ─ */
  document.querySelectorAll('.xp ul').forEach(function (ul) {
    Array.prototype.slice.call(ul.children).forEach(function (li, i) { li.style.setProperty('--li', i); });
  });

  /* ── one tick on the progress rail per sheet ───────────────────── */
  var ticks = document.getElementById('ticks');
  function layTicks() {
    if (!ticks || reduce) return;
    var h = document.documentElement.scrollHeight;
    if (h <= 0) return;
    ticks.innerHTML = '';
    slabs.forEach(function (sec) {
      var i = document.createElement('i');
      i.style.left = ((sec.offsetTop / h) * 100).toFixed(3) + '%';
      ticks.appendChild(i);
    });
  }

  /* ── buttons lean toward the cursor ────────────────────────────── */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.transform = 'translate(' + (dx * 5).toFixed(1) + 'px,' + (dy * 4 - 2).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }


  /* ── portrait finish ───────────────────────────────────────────── */
  document.querySelectorAll('.finish').forEach(function (grp) {
    var frame = grp.closest('.plate').querySelector('.plate-frame');
    grp.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        frame.dataset.finish = b.dataset.finish;
        grp.querySelectorAll('button').forEach(function (o) {
          o.setAttribute('aria-pressed', String(o === b));
        });
      });
    });
  });

  /* ── project filter ────────────────────────────────────────── */
  var fbtns = Array.prototype.slice.call(document.querySelectorAll('.filters button'));
  var prows = Array.prototype.slice.call(document.querySelectorAll('.index tbody tr[data-domain]'));
  var pcount = document.getElementById('pcount');
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var want = b.dataset.filter;
      fbtns.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      var n = 0;
      prows.forEach(function (tr) {
        var show = (want === 'all' || tr.dataset.domain === want);
        if (show) n++;
        if (reduce) { tr.hidden = !show; tr.classList.remove('going'); return; }
        if (show) {
          tr.hidden = false;
          requestAnimationFrame(function () { tr.classList.remove('going'); });
        } else if (!tr.hidden) {
          tr.classList.add('going');
          setTimeout(function () { if (tr.classList.contains('going')) tr.hidden = true; }, 260);
        }
      });
      if (pcount) { pcount.textContent = n + (n === 1 ? ' shown' : ' shown'); }
    });
  });

  /* ── chrome tracks the sheet behind it ─────────────────────── */
  var mast = document.getElementById('masthead');
  var rail = document.getElementById('rail');
  var bar  = document.getElementById('progress');
  var now  = document.getElementById('sheetnow');
  var links = Array.prototype.slice.call(document.querySelectorAll('.masthead nav a'));
  var marks = document.querySelectorAll('.watermark');
  var titles = Array.prototype.slice.call(document.querySelectorAll('.case-head h2'));
  var total = slabs.length;
  var ticking = false;

  function sync() {
    ticking = false;
    var probe = mast.getBoundingClientRect().bottom + 4;
    var current = null, index = 0;
    for (var i = 0; i < slabs.length; i++) {
      var r = slabs[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { current = slabs[i]; index = i; break; }
    }

    var dark = !!(current && current.classList.contains('invert'));
    mast.classList.toggle('invert', dark);
    if (rail) rail.classList.toggle('invert', dark);
    if (now) {
      var label = ('0' + Math.max(0, Math.min(index, total - 1))).slice(-2);
      if (now.textContent !== label) {
        now.textContent = label;
        if (!reduce) {
          now.classList.remove('roll');
          void now.offsetWidth;
          now.classList.add('roll');
        }
      }
    }

    if (current && current.id) {
      links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + current.id); });
    }

    if (!reduce) {
      if (bar) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
      }
      var vh = window.innerHeight;
      titles.forEach(function (t) {
        var tr = t.getBoundingClientRect();
        if (tr.bottom < -120 || tr.top > vh + 120) return;
        t.style.transform = 'translateX(' + ((((tr.top + tr.height / 2) - vh / 2) / vh) * -18).toFixed(1) + 'px)';
      });
      marks.forEach(function (m) {
        var mr = m.getBoundingClientRect();
        if (mr.bottom < -200 || mr.top > vh + 200) return;
        m.style.transform = 'translateY(' + (((mr.top + mr.height / 2 - vh / 2) / vh) * -46).toFixed(1) + 'px)';
      });
    }
  }

  /* ── contact form: posted over fetch so the page never navigates away ─ */
  var form = document.getElementById('cf');
  var cfnote = document.getElementById('cf-status');
  if (form && cfnote) {
    var mailto = 'Prefer email? <a href="mailto:navodyase.official@gmail.com">navodyase.official@gmail.com</a>.';
    var live = form.action.indexOf('FORM_ID') < 0;  // the endpoint has been filled in
    if (live) cfnote.innerHTML = mailto;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!live) return;                            // the note already says so
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      cfnote.textContent = 'Sending…';
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        cfnote.textContent = 'Thank you — your message is with me.';
      }).catch(function () {
        btn.disabled = false;
        cfnote.innerHTML = 'That did not send. ' + mailto;
      });
    });
  }

  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
  window.addEventListener('resize', function () { layTicks(); if (!ticking) { ticking = true; requestAnimationFrame(sync); } });
  layTicks();
  window.addEventListener('load', layTicks);
  sync();
})();
