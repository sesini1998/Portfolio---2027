// The Contact board's form: the board's own validation, character count and
// copy button. Its submit faked success with a timer; this one actually sends.
//
// Set FORM_ID to a Formspree form id to post over fetch. Left empty, a valid
// submit hands the message to the visitor's mail client instead — the design's
// success panel either way, but nothing is ever silently dropped.
(function () {
  'use strict';
  var FORM_ID = '';
  var EMAIL = 'navodyase.official@gmail.com';
  var OK_EMAIL = /^[^@ ]+@[^@ ]+[.][^@ ]+$/;   // the board's own test

  var form = document.querySelector('form[data-act="send"]');
  var root = document.querySelector('.root');
  if (!form || !root) return;

  var f = {
    name: form.querySelector('[data-act="setName"]'),
    email: form.querySelector('[data-act="setEmail"]'),
    msg: form.querySelector('[data-act="setMsg"]'),
  };
  var bad = {
    name: form.querySelector('[data-when="badN"]'),
    email: form.querySelector('[data-when="badE"]'),
    msg: form.querySelector('[data-when="badM"]'),
  };
  var submit = form.querySelector('button[type="submit"]');
  var busyBits = form.querySelectorAll('[data-when="busy"]');
  var idleBits = form.querySelectorAll('[data-when="idle"]');
  var okBit = form.querySelector('[data-when="ok"]');
  var counter = f.msg && f.msg.parentNode.querySelector('span:not([data-when])');
  var tried = false;

  var each = function (l, fn) { Array.prototype.forEach.call(l, fn); };
  var bads = function () {
    return {
      name: !f.name.value.trim(),
      email: !OK_EMAIL.test(f.email.value),
      msg: !f.msg.value.trim(),
    };
  };

  function paint() {
    var b = bads();
    ['name', 'email', 'msg'].forEach(function (k) {
      var wrong = tried && b[k];
      if (bad[k]) bad[k].hidden = !wrong;
      f[k].setAttribute('aria-invalid', String(wrong));
    });
    if (counter) counter.textContent = f.msg.value.length + ' of 500';
  }

  function busy(on) {
    submit.setAttribute('aria-busy', String(on));
    submit.disabled = on;
    each(busyBits, function (n) { n.hidden = !on; });
    each(idleBits, function (n) { n.hidden = on; });
  }

  function done(text) {
    busy(false);
    if (!okBit) return;
    okBit.textContent = text;
    okBit.hidden = false;
  }

  ['name', 'email', 'msg'].forEach(function (k) {
    f[k].addEventListener('input', function () {
      if (okBit) okBit.hidden = true;
      paint();
    });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var b = bads();
    if (b.name || b.email || b.msg) {
      tried = true;
      if (okBit) okBit.hidden = true;
      paint();
      var first = b.name ? f.name : b.email ? f.email : f.msg;
      first.focus();
      return;
    }
    tried = false;
    if (okBit) okBit.hidden = true;
    busy(true);

    if (!FORM_ID) {
      // No backend configured: hand it to the visitor's mail client.
      window.location.href = 'mailto:' + EMAIL
        + '?subject=' + encodeURIComponent('Portfolio enquiry from ' + f.name.value.trim())
        + '&body=' + encodeURIComponent(f.msg.value + '\n\n' + f.name.value.trim() + '\n' + f.email.value.trim());
      done('Your mail client should now be open with the message. If it did not open, write to ' + EMAIL + ' directly.');
      return;
    }

    fetch('https://formspree.io/f/' + FORM_ID, {
      method: 'POST',
      // JSON, not FormData: the board's fields carry ids, not names
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: f.name.value.trim(),
        email: f.email.value.trim(),
        message: f.msg.value,
      }),
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      form.reset();
      paint();
      done('Thank you — your message is on its way.');
    }).catch(function () {
      done('That did not send. Please write to ' + EMAIL + ' instead.');
    });
  });

  var copy = root.querySelector('[data-act="doCopy"]');
  if (copy) {
    copy.addEventListener('click', function () {
      var say = function (t) {
        copy.textContent = t;
        setTimeout(function () { copy.textContent = 'Copy'; }, 2000);
      };
      try {
        navigator.clipboard.writeText(EMAIL).then(function () { say('Copied'); }, function () { say('Not copied'); });
      } catch (e) { say('Not copied'); }
    });
  }

  paint();
})();
