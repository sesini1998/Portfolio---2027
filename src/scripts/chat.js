// An answer desk in the corner of every page. It answers only from
// window.NF_FACTS — harvested from the design boards by tools/port.mjs — so it
// cannot invent a project, a role or a date, and it needs no key, no network
// and no configuration. When it has no answer it says so and points at a page.
(function () {
  'use strict';
  var root = document.querySelector('.root');
  var F = window.NF_FACTS;
  if (!root || !F) return;

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAGE = { projects: 'projects.html', skills: 'skills.html', about: 'about.html', contact: 'contact.html', experience: 'experience.html' };

  // --- what a question is about ----------------------------------------------
  // Whole-word matching, so "java" does not answer about JavaScript and "js"
  // does not answer about NestJS. Skill and project names carry . # + - and are
  // escaped into the pattern.
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\#-]/g, '\\$&'); }

  function has(q, term) {
    if (term.length < 2) return false;
    return new RegExp('(^|[^a-z0-9+#.])' + esc(term.toLowerCase()) + '($|[^a-z0-9+#])').test(q);
  }

  // the few skills visitors write shorter than the design spells them
  var ALIAS = {
    'ReactJS': ['react'], 'NestJS': ['nest'], 'ExpressJS': ['express'], 'Next.js': ['next js', 'nextjs'],
    'Node.js': ['node', 'nodejs'], '.NET Core': ['dotnet', 'net core', 'asp'], 'Spring Boot': ['spring'],
    'PostgreSQL': ['postgres', 'psql'], 'MongoDB': ['mongo'], 'TensorFlow': ['tensor flow'],
  };

  function terms(name) { return [name].concat(ALIAS[name] || []); }

  // longest name first, so "JavaScript" wins over "Java" when both could match
  var SKILLS = Object.keys(F.skills).sort(function (a, b) { return b.length - a.length; });

  function findSkill(q) {
    for (var i = 0; i < SKILLS.length; i++) {
      var t = terms(SKILLS[i]);
      for (var j = 0; j < t.length; j++) if (has(q, t[j])) return SKILLS[i];
    }
    return null;
  }

  function findProject(q) {
    var best = null;
    F.projects.forEach(function (p) {
      if (has(q, p.n) && (!best || p.n.length > best.n.length)) best = p;
    });
    if (best) return best;
    // no name, so try what each project is about: its company and its keywords
    for (var i = 0; i < F.projects.length; i++) {
      var p = F.projects[i];
      var keys = (p.k || []).concat(p.c ? [p.c] : []);
      for (var j = 0; j < keys.length; j++) if (has(q, keys[j])) return p;
    }
    return null;
  }

  // every project, with the skills the skills map says it used
  var TOOLS = {};
  Object.keys(F.skills).forEach(function (name) {
    F.skills[name].forEach(function (project) {
      (TOOLS[project] = TOOLS[project] || []).push(name);
    });
  });

  // the companies behind the work, from the projects and the role labels
  var FIRMS = [];
  F.projects.forEach(function (p) { if (p.c && FIRMS.indexOf(p.c) < 0) FIRMS.push(p.c); });
  F.roles.forEach(function (r) {
    var firm = r.split(', ')[1];
    if (firm && FIRMS.indexOf(firm) < 0) FIRMS.push(firm);
  });

  // role titles, the first field of each timeline label
  var TITLES = [];
  F.roles.forEach(function (r) {
    var t = r.split(', ')[0];
    if (TITLES.indexOf(t) < 0) TITLES.push(t);
  });

  function longest(list, q) {
    var best = null;
    list.forEach(function (x) { if (has(q, x) && (!best || x.length > best.length)) best = x; });
    return best;
  }

  var COUNT = ['no projects', 'one project', 'two projects', 'three projects', 'four projects',
    'five projects', 'six projects', 'seven projects'];
  function many(n) { return COUNT[n] || n + ' projects'; }

  // --- the answers -------------------------------------------------------------
  // Each returns { text, href, label }. Text only: nothing here is ever parsed
  // as HTML, so a question can never inject markup into the transcript.
  function answer(raw) {
    var q = ' ' + raw.toLowerCase().trim() + ' ';

    if (/^\s*(hi|hey|hello|yo|good (morning|afternoon|evening))\b/.test(q)) {
      return { text: 'Hello. I answer from Navodya’s portfolio — her projects, the tools she used on each, her roles, and how to reach her. What would you like to know?' };
    }

    var skill = findSkill(q);
    if (skill) {
      var used = F.skills[skill];
      return {
        text: skill + ' — ' + many(used.length) + '.\n' + used.join('\n'),
        href: PAGE.skills, label: 'Every skill, mapped to its projects',
      };
    }

    var firm = longest(FIRMS, q);
    if (firm) {
      var at = F.projects.filter(function (x) { return x.c === firm; });
      var there = F.roles.filter(function (r) { return r.indexOf(firm) >= 0; });
      if (at.length || there.length) {
        return {
          text: firm + '.\n'
            + (there.length ? there.join('\n') + '\n' : '')
            + (at.length ? 'Projects there: ' + at.map(function (x) { return x.n; }).join(', ') + '.' : ''),
          href: PAGE.experience, label: 'The full timeline',
        };
      }
    }

    var p = findProject(q);
    if (p) {
      var built = TOOLS[p.n];
      return {
        text: p.n + ' — ' + p.w + (p.c ? ', ' + p.c : '') + (p.d ? ', ' + p.d : '') + '.\n' + p.t
          + (built ? '\nBuilt with ' + built.join(', ') + '.' : ''),
        href: PAGE.projects, label: 'See it on the projects page',
      };
    }

    var title = longest(TITLES, q);
    if (title) {
      return {
        text: F.roles.filter(function (r) { return r.indexOf(title) === 0; }).join('\n'),
        href: PAGE.experience, label: 'The full timeline',
      };
    }

    if (/\b(now|currently|current|at the moment|these days|latest|today)\b/.test(q)) {
      return {
        text: 'Right now:\n' + F.roles.filter(function (r) { return /Present/.test(r); }).join('\n'),
        href: PAGE.experience, label: 'The full timeline',
      };
    }

    if (/\b(contact|email|e-mail|mail|reach|hire|hiring|recruit|phone|call|available)\b/.test(q)) {
      return {
        text: 'Email ' + F.contact.email + ', phone ' + F.contact.phone + '.\nAlso on LinkedIn and GitHub.',
        href: PAGE.contact, label: 'Contact page',
      };
    }
    if (/\b(cv|resume|résumé)\b/.test(q)) {
      return { text: 'Her CV downloads from the button on the home page.', href: 'cv/navodya-fernando-cv.pdf', label: 'Download the CV' };
    }
    if (/\b(certificat|certified|hackerrank|coursera)/.test(q)) {
      return { text: F.certs.length + ' certifications:\n' + F.certs.join('\n'), href: PAGE.about, label: 'About page' };
    }
    if (/\b(stud|degree|universit|education|graduat|major|course|gpa|class)/.test(q)) {
      return {
        text: F.education.degree + '.\n' + F.education.school + '\n' + F.education.result,
        href: PAGE.about, label: 'About page',
      };
    }
    if (/\b(where (is|does) she|based|located|location|live|city|country|relocat|remote|visa)\b/.test(q)) {
      return {
        text: F.intro.split('. ').filter(function (x) { return /Based in/.test(x); }).join('. ')
          + '. Her contact address is ' + F.location + '.',
        href: PAGE.contact, label: 'Contact page',
      };
    }
    if (/\b(experience|worked|work history|career|roles?|jobs?|employer|compan|where has she been|years)\b/.test(q)) {
      return { text: F.roles.length + ' roles across two countries:\n' + F.roles.join('\n'), href: PAGE.experience, label: 'The full timeline' };
    }
    if (/\b(stack|tech|technolog|skills?|languages?|frameworks?|tools?|know)\b/.test(q)) {
      return {
        text: SKILLS.length + ' skills in all, each one cross-referenced to the projects that used it. Among them: '
          + Object.keys(F.skills).slice(0, 9).join(', ') + '.',
        href: PAGE.skills, label: 'The skills map',
      };
    }
    if (/\b(projects?|built|build|made|portfolio|shipped)\b/.test(q)) {
      return {
        text: F.projects.length + ' projects, across aviation, HR, logistics, healthcare and AI:\n'
          + F.projects.map(function (x) { return x.n + ' — ' + x.w; }).join('\n'),
        href: PAGE.projects, label: 'All of them, in detail',
      };
    }
    if (/\b(who|about her|about navodya|yourself|introduce|tell me)\b/.test(q)) {
      return { text: F.intro, href: PAGE.about, label: 'More on the About page' };
    }

    return {
      text: 'I do not have that one. I can answer from the portfolio itself: any of the '
        + F.projects.length + ' projects and what it was built with, any of the ' + SKILLS.length
        + ' skills and where she used it, her ' + F.roles.length + ' roles and the companies behind them, '
        + 'her degree, her certifications, where she is based, and how to reach her.'
        + '\nTry: what was DocuTrack built with?',
    };
  }

  // --- the widget ---------------------------------------------------------------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var bubble = el('button', 'cb');
  bubble.type = 'button';
  bubble.setAttribute('aria-label', 'Ask about Navodya');
  bubble.setAttribute('aria-expanded', 'false');
  bubble.setAttribute('aria-controls', 'nf-chat');
  bubble.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" width="26" height="26" fill="none" '
    + 'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.3-.6L3 21l1.8-4.4A8.3 8.3 0 0 1 3.6 11.5 8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4Z"/>'
    + '<path d="M8.6 11.5h.01M12 11.5h.01M15.4 11.5h.01"/></svg>';

  var panel = el('div', 'cw');
  panel.id = 'nf-chat';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Ask about Navodya');

  var head = el('div', 'ch');
  head.appendChild(el('strong', null, 'Ask about Navodya'));
  var close = el('button', 'cx', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close the chat');
  head.appendChild(close);

  var log = el('div', 'cl');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'polite');

  var bar = el('div', 'cr');
  var field = el('input', 'ci');
  field.type = 'text';
  field.setAttribute('aria-label', 'Your question');
  field.placeholder = 'What did she build with NestJS?';
  field.autocomplete = 'off';
  var send = el('button', 'cs', 'Ask');
  send.type = 'button';
  bar.appendChild(field);
  bar.appendChild(send);

  panel.appendChild(head);
  panel.appendChild(log);
  panel.appendChild(bar);
  root.appendChild(bubble);
  root.appendChild(panel);

  // --- the transcript -------------------------------------------------------
  function bubbleFor(who, text) {
    var wrap = el('div', 'cm ' + who);
    text.split('\n').forEach(function (line) { wrap.appendChild(el('p', null, line)); });
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return wrap;
  }

  var typing = null;

  // The answer arrives a word at a time. That is the whole of the "real time"
  // here — there is no request in flight, and the text is already decided.
  function say(a) {
    var wrap = el('div', 'cm a');
    var line = el('p');
    wrap.appendChild(line);
    log.appendChild(wrap);

    var words = a.text.split(/(\s+)/);
    var i = 0;
    var target = line;

    function tail() {
      if (a.href) {
        var link = el('a', 'ck', a.label);
        link.href = a.href;
        wrap.appendChild(link);
      }
      log.scrollTop = log.scrollHeight;
      typing = null;
    }

    function step() {
      if (i >= words.length) return tail();
      var w = words[i++];
      if (w === '\n' || /\n/.test(w)) {
        target = el('p');
        wrap.appendChild(target);
      } else {
        target.textContent += w;
      }
      log.scrollTop = log.scrollHeight;
      typing = setTimeout(step, 16);
    }

    if (calm) {
      wrap.removeChild(line);
      a.text.split('\n').forEach(function (l) { wrap.appendChild(el('p', null, l)); });
      tail();
    } else {
      step();
    }
  }

  function ask(text) {
    var q = text.trim();
    if (!q) return;
    if (typing) { clearTimeout(typing); typing = null; }
    bubbleFor('q', q);
    field.value = '';
    say(answer(q));
  }

  // --- opening and closing ---------------------------------------------------
  var started = false;

  function hints() {
    var row = el('div', 'cq');
    ['What did she build with NestJS?', 'What is she doing now?', 'What was DocuTrack built with?',
      'Where did she study?', 'Where is she based?', 'How do I reach her?'].forEach(function (t) {
      var b = el('button', 'cp', t);
      b.type = 'button';
      b.addEventListener('click', function () { row.remove(); ask(t); });
      row.appendChild(b);
    });
    log.appendChild(row);
  }

  function open(on) {
    panel.hidden = !on;
    bubble.setAttribute('aria-expanded', String(on));
    if (!on) { bubble.focus(); return; }
    if (!started) {
      started = true;
      say({ text: 'Ask me anything about Navodya’s work. I answer from her portfolio, so every project, date and tool here is the real one.' });
      hints();
    }
    field.focus();
  }

  bubble.addEventListener('click', function () { open(panel.hidden); });
  close.addEventListener('click', function () { open(false); });
  send.addEventListener('click', function () { ask(field.value); });
  field.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { ev.preventDefault(); ask(field.value); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !panel.hidden) open(false);
  });
})();
