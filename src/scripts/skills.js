// The Skills board's one interaction: picking a skill fills the side panel with
// the projects that used it. The panel's first rendered row is cloned as the
// template, so the markup stays the board's own. A pick is either a honeycomb
// tile (.hx, name inside a span) or a plain chip (.c), so only 'on' is toggled.
(function () {
  'use strict';
  var blob = document.getElementById('page-data');
  if (!blob) return;
  var map = JSON.parse(blob.textContent).map;

  var panel = document.querySelector('.root div[aria-live="polite"]');
  var chips = document.querySelectorAll('button[data-act^="g"]');
  if (!panel || !chips.length) return;

  var lines = panel.querySelectorAll('p');
  var row = panel.querySelector('div.up');
  if (lines.length < 2 || !row) return;
  var tpl = row.cloneNode(true);

  function show(name) {
    var d = map[name];
    if (!d) return;
    lines[0].textContent = name;
    lines[1].textContent = d.count;
    Array.prototype.forEach.call(panel.querySelectorAll('div.up'), function (n) {
      n.parentNode.removeChild(n);
    });
    d.items.forEach(function (p) {
      var n = tpl.cloneNode(true);
      n.querySelector('strong').textContent = p.n;
      n.lastChild.textContent = p.w;
      panel.appendChild(n);
    });
    Array.prototype.forEach.call(chips, function (c) {
      var on = c.textContent.trim() === name;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', String(on));
    });
  }

  Array.prototype.forEach.call(chips, function (c) {
    c.addEventListener('click', function () { show(c.textContent.trim()); });
  });
})();
