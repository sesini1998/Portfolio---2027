// Ports design-canvas boards (reference/boards/*.dc.html) to servable pages in src/.
// See .claude/skills/dc-board-port/SKILL.md. Never hand-copy board markup: run this.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BOARDS = {
  Main:       { page: 'index.html',      title: 'Navodya Fernando — Software Engineer, Dubai', desc: 'Software engineer in Dubai. Backend, full stack, cloud and DevOps — .NET, NestJS, React, Next.js, PostgreSQL, AWS.', scripts: [] },
  Projects:   { page: 'projects.html',   title: 'Projects — Navodya Fernando',    desc: 'Work, personal and university projects: document tracking, aviation LMS, HR platforms and more.', scripts: ['projects.js'] },
  Experience: { page: 'experience.html', title: 'Experience — Navodya Fernando',  desc: 'Roles, responsibilities and measured outcomes across four years of software engineering.', scripts: [] },
  Skills:     { page: 'skills.html',     title: 'Skills — Navodya Fernando',      desc: 'Languages, frameworks, data stores, cloud and practices, grouped and cross-referenced to projects.', scripts: ['skills.js'] },
  About:      { page: 'about.html',      title: 'About — Navodya Fernando',       desc: 'Who I am, how I work, and what I am looking for next.', scripts: [] },
  Contact:    { page: 'contact.html',    title: 'Contact — Navodya Fernando',     desc: 'Get in touch about engineering roles and collaboration.', scripts: ['contact.js'] },
};
const PAGE_OF = Object.fromEntries(Object.entries(BOARDS).map(([b, c]) => [b + '.dc.html', c.page]));

const CV = 'cv/navodya-fernando-cv.pdf';   // supplied by Navodya, gitignored

const root = path.resolve(import.meta.dirname, '..');
const boardDir = path.join(root, 'reference/boards');
const srcDir = path.join(root, 'src');
const read = (f) => fs.readFileSync(f, 'utf8');

// --- board -> { fonts, style, template, logic } -----------------------------
function split(board) {
  const t = read(path.join(boardDir, board + '.dc.html'));
  const fonts = t.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^"]*">/)[0];
  const s0 = t.indexOf('<style>'), s1 = t.indexOf('</style>');
  const j = t.indexOf('<script type="text/x-dc"');
  if (s0 < 0 || s1 < 0 || j < 0) throw new Error(board + ': unexpected board shape');
  return {
    fonts,
    style: t.slice(s0 + 7, s1),
    template: t.slice(s1 + 8, j).trim(),
    logic: t.slice(t.indexOf('>', j) + 1, t.lastIndexOf('</script>')),
  };
}

// --- what each interactive page needs that its markup does not already say ---
// Harvested by driving the board's own logic through its states, so the data
// stays authored by the board and cannot drift from it.
const PROBES = {
  Projects(inst) {
    const facets = {};
    const mine = [0, 1, 2, 3, 4, 5].map((k) => inst.vals()['pl' + k].replace(/^Details of /, ''));
    for (const chip of inst.vals().chips.map((c) => c.n)) {
      Object.assign(inst.state, { f: chip, q: '' });
      const v = inst.vals();
      facets[chip] = v.items.map((p) => p.n).concat(mine.filter((n, k) => v['ps' + k]));
    }
    Object.assign(inst.state, { f: 'All', q: '' });
    return { facets, mine };
  },
  Skills(inst) {
    // Driven through the board's own pick handlers, so the names come from the
    // logic and not from the markup around them.
    const map = {};
    for (let i = 0; inst.vals()['g' + i]; i++) {
      inst.vals()['g' + i]();
      const v = inst.vals();
      map[v.name] = { count: v.count, items: v.items };
    }
    return { map };
  },
};

// --- the answer desk's facts, harvested from the boards ---------------------
// src/scripts/chat.js answers from this file and nothing else, so it cannot
// invent a project, a role or a date. Every extraction fails loudly: a board
// that stops carrying one of these should break the port, not the answers.
function chatData(parts) {
  const pick = (board, re, what) => {
    const m = parts[board].template.match(re);
    if (!m) throw new Error(board + ' board no longer carries ' + what);
    return m[1];
  };
  const list = parts.Projects.logic.match(/const all = (\[[\s\S]*?\]);/);
  if (!list) throw new Error('Projects board no longer declares its project list');
  const projects = JSON.parse(list[1]).map(({ n, w, c, d, t, k }) => ({ n, w, c, d, t, k }));

  const roles = [...parts.Experience.template.matchAll(/class="ht"[^>]*aria-label="([^"]+)"/g)]
    .map((m) => m[1]);
  if (!roles.length) throw new Error('Experience board no longer labels its timeline bars');

  const skills = {};
  for (const [name, d] of Object.entries(PROBES.Skills(instance('Skills', parts.Skills.logic)).map)) {
    skills[name] = d.items.map((p) => p.n);
  }
  const about = parts.About.template;
  const deg = about.match(/<h3[^>]*>([^<]*B\.Sc\.[^<]*)<\/h3><p[^>]*>([^<]+)<br>([^<]+)<\/p>/);
  if (!deg) throw new Error('About board no longer carries the degree card');
  const certs = [...about.slice(about.indexOf('Certifications<'))
    .matchAll(/<strong[^>]*>([^<]+)<\/strong><br><span[^>]*>([^<]+)<\/span>/g)]
    .map((m) => m[1] + ' (' + m[2] + ')');
  if (!certs.length) throw new Error('About board no longer lists certifications');

  return {
    intro: pick('Main', /(Software Engineer with [^<]+)/, 'its opening paragraph'),
    education: { degree: deg[1], school: deg[2], result: deg[3] },
    certs,
    location: pick('Contact', /<span>Location<\/span><br><span[^>]*>([^<]+)</, 'a location'),
    projects,
    roles,
    skills,
    contact: {
      email: pick('Contact', /href="mailto:([^"?]+)/, 'an email address'),
      phone: pick('Contact', /href="tel:([^"]+)"/, 'a phone number'),
      linkedin: pick('Main', /href="(https:\/\/www\.linkedin\.com[^"]*)"/, 'a LinkedIn link'),
      github: pick('Main', /href="(https:\/\/github\.com[^"]*)"/, 'a GitHub link'),
    },
  };
}

// --- run the board's own logic to get its initial render values -------------
function instance(board, logic) {
  const sandbox = {
    localStorage: { getItem: () => null, setItem: () => {} },
    window: { addEventListener: () => {}, dispatchEvent: () => {} },
    document: {}, setTimeout: () => 0, clearTimeout: () => {}, console,
    DCLogic: class {
      constructor(props) { this.props = props || {}; this.state = {}; }
      setState(p) { Object.assign(this.state, p); }
    },
  };
  vm.createContext(sandbox);
  let inst;
  try {
    vm.runInContext(logic + '\n;globalThis.__c = new Component({});', sandbox, { filename: board + '.dc-script' });
    inst = sandbox.__c;
  } catch (e) { throw new Error(board + ': could not run its dc-script — ' + e.message); }
  return inst;
}

function values(inst) {
  const v = Object.assign({}, inst.vals ? inst.vals() : {});
  // the five bindings DCLogic itself supplied, at their light, top-of-page state
  Object.assign(v, { bxr: null, root: 'root', hdc: 'hd', dkc: 'dkb', dark: false, flip: () => {} });
  return v;
}

// --- template expansion: sc-if, sc-for, {{path}} ----------------------------
const attr = (s, n) => { const m = s.match(new RegExp(n + '="([^"]*)"')); return m ? m[1] : null; };
const expr = (s, n) => { const a = attr(s, n); const m = a && a.match(/^\{\{\s*([^}\s]+)\s*\}\}$/); return m ? m[1] : a; };
const get = (scope, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), scope);

function block(s, from, kind) {
  const open = new RegExp('<sc-' + kind + '\\b', 'g'), close = '</sc-' + kind + '>';
  let depth = 1, i = from;
  for (;;) {
    const c = s.indexOf(close, i);
    if (c < 0) throw new Error('unclosed <sc-' + kind + '>');
    open.lastIndex = i;
    const o = open.exec(s);
    if (o && o.index < c) { depth++; i = o.index + 1; continue; }
    depth--; i = c + close.length;
    if (depth === 0) return [s.slice(from, c), i];
  }
}

function render(tpl, scope) {
  const re = /<sc-(if|for)\b([^>]*)>/;
  let out = '', rest = tpl, m;
  while ((m = re.exec(rest))) {
    out += interpolate(rest.slice(0, m.index), scope);
    const kind = m[1], a = m[2], after = m.index + m[0].length;
    const [inner, end] = block(rest, after, kind);
    if (kind === 'if') {
      // The canvas rendered only the live branch. A page has to carry every
      // branch — hidden when it is not the current one — so the modules have
      // something to toggle and so the no-JS page still shows the real state.
      const cond = expr(a, 'value');
      out += mark(render(inner, scope), cond, !!get(scope, cond));
    } else {
      const list = get(scope, expr(a, 'list')) || [];
      const as = attr(a, 'as') || 'item';
      out += list.map((it) => render(inner, Object.assign({}, scope, { [as]: it }))).join('');
    }
    rest = rest.slice(end);
  }
  return out + interpolate(rest, scope);
}

// Tag a branch with the condition that governs it, and hide it when false.
// Requires a single root element — anything else would need a wrapper div, and a
// wrapper would change the layout the design depends on, so fail loudly instead.
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

// Offsets of the element openers at the top level of a fragment.
function roots(s) {
  const re = /<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g;
  const out = [];
  let depth = 0, m;
  while ((m = re.exec(s))) {
    const closing = m[1], name = m[2].toLowerCase(), self = m[3].trim().endsWith('/') || VOID.has(name);
    if (closing) { depth--; continue; }
    if (depth === 0) out.push(m.index);
    if (!self) depth++;
  }
  if (depth !== 0) throw new Error('unbalanced fragment');
  return out;
}

function mark(inner, cond, on) {
  const s = inner.trim();
  const at = roots(s);
  if (!at.length) throw new Error(`<sc-if value="${cond}"> has no element to hide`);
  const add = ` data-when="${cond.split('.').pop()}"` + (on ? '' : ' hidden');
  let out = '', last = 0;
  for (const i of at) {

    const nameEnd = i + 1 + s.slice(i + 1).match(/^[a-zA-Z][\w-]*/)[0].length;
    out += s.slice(last, nameEnd) + add;
    last = nameEnd;

  }
  return out + s.slice(last);
}

function interpolate(tpl, scope) {
  return tpl.replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, (all, p) => {
    const v = get(scope, p);
    if (v === undefined) throw new Error('no value for {{' + p + '}}');
    if (typeof v === 'function') return '';
    return String(v);
  });
}

// --- the structural rewrites ------------------------------------------------
// canvas-only attributes, stripped before anything is interpolated
function strip(html) {
  return html
    // canvas event props -> a hook the page's module binds to, named by the handler
    .replace(/\son(?:Click|Change|Input|Submit|Blur|KeyDown)="\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}"/g,
      (_, p) => ' data-act="' + p.split('.').pop() + '"')
    .replace(/\sref="\{\{[^}]*\}\}"/g, '')
    .replace(/\shint-[a-z-]+="[^"]*"/g, '')
    .replace(/\snoValidate\b/g, ' novalidate')
    .replace(/<\/?x-dc>\s*/g, '')
    // the board gives <textarea> a value attribute; HTML has no such thing
    .replace(/(<textarea\b[^>]*?)\svalue="[^"]*"/g, '$1');
}

// applied after rendering: links into real pages, and the no-flash theme hook
function rewrite(html, cfg) {
  return html
    // images live in the artifact's asset store; fetch them with the Artifact
    // tool's read_asset into src/assets/ (see the skill)
    .replace(/\/?_blob\/([0-9a-f]{32})/g, (all, id) => {
      if (!fs.existsSync(path.join(srcDir, 'assets', id + '.jpg'))) {
        console.warn('  missing asset src/assets/' + id + '.jpg — read_asset it from the artifact');
      }
      return 'assets/' + id + '.jpg';
    })
    // the board points its Download CV buttons at the old live site
    .replace(/href="https:\/\/www\.navodya\.live\/?"(\s*>Download CV)/g, (all, tail) => {
      if (!fs.existsSync(path.join(srcDir, CV))) console.warn('  missing src/' + CV + ' — see src/cv/README.md');
      return 'href="' + CV + '" download' + tail;
    })
    .replace(/href="([A-Za-z]+\.dc\.html)"/g, (all, b) => {
      if (!PAGE_OF[b]) throw new Error(cfg.page + ': link to un-ported board ' + b);
      return 'href="' + PAGE_OF[b] + '"';
    })
    // no flash of light theme: runs during parse, inside the element it fixes
    .replace(/(<div class="root"[^>]*>)/,
      '$1<script>try{if(localStorage.getItem(\'nf-theme\')===\'dark\')document.currentScript.parentElement.className=\'root dark\'}catch(e){}</script>');
}

function page(board, cfg, parts) {
  const vals = values(instance(board, parts.logic));
  let html = rewrite(render(strip(parts.template), vals), cfg);
  // a fresh instance: probing walks the board through other states
  const data = PROBES[board] ? PROBES[board](instance(board, parts.logic), parts.template) : null;
  const blob = data
    ? '<script type="application/json" id="page-data">' + JSON.stringify(data) + '</scr' + 'ipt>\n'
    : '';
  const scripts = ['chrome.js', 'chat-data.js', 'chat.js'].concat(cfg.scripts)
    .map((s) => '<script src="scripts/' + s + '" defer></script>').join('\n');
  return '<!doctype html>\n'
    + '<html lang="en">\n'
    + '<head>\n'
    + '<meta charset="utf-8">\n'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    + '<title>' + cfg.title + '</title>\n'
    + '<meta name="description" content="' + cfg.desc + '">\n'
    + '<link rel="icon" href="assets/favicon.svg">\n'
    // the boards say nothing about social previews; the previous site had them
    + '<meta property="og:type" content="website">\n'
    + '<meta property="og:title" content="' + cfg.title + '">\n'
    + '<meta property="og:description" content="' + cfg.desc + '">\n'
    + '<meta property="og:image" content="assets/og.png">\n'
    + '<meta name="twitter:card" content="summary_large_image">\n'
    + parts.fonts + '\n'
    + '<link rel="stylesheet" href="styles/design.css">\n'
    + '<link rel="stylesheet" href="styles/site.css">\n'
    + '<link rel="stylesheet" href="styles/print.css" media="print">\n'
    + '</head>\n'
    + '<body>\n'
    + html + '\n'
    + blob
    + scripts + '\n'
    + '</body>\n'
    + '</html>\n';
}

// --- run ---------------------------------------------------------------------
const args = process.argv.slice(2);
const diff = args.includes('--diff');
const only = args.filter((a) => !a.startsWith('--'));
const targets = only.length ? only : Object.keys(BOARDS);
for (const b of targets) if (!BOARDS[b]) throw new Error('unknown board ' + b + ' (have: ' + Object.keys(BOARDS).join(', ') + ')');

const parts = Object.fromEntries(Object.keys(BOARDS).map((b) => [b, split(b)]));
const styles = new Set(Object.values(parts).map((p) => p.style));
if (styles.size !== 1) throw new Error('boards no longer share one <style> block (' + styles.size + ' variants) — resolve before porting');

// --- drift check -------------------------------------------------------------
// The port is allowed to change class and aria values (that is what a binding
// resolves to), event props, ref, hints, canvas tags, links, blob paths and
// text. What it must never change is which elements exist and what inline style
// each one carries — the whole design lives in those. So that is what is
// compared here. Text is pinned separately, by tests/content.spec.js.
function tags(html) {
  const clean = html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<\/?x-dc>/g, '')
    .replace(/<\/?sc-(?:if|for)[^>]*>/g, '');
  const out = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g;
  let m;
  while ((m = re.exec(clean))) {
    const style = /style="([^"]*)"/.exec(m[3]);
    out.push('<' + m[1] + m[2].toLowerCase()
      + (style ? ' {' + style[1].replace(/\s+/g, ' ').trim() + '}' : '') + '>');
  }
  return out;
}

if (diff) {
  let drifted = 0;
  for (const b of targets) {
    const want = tags(parts[b].template);
    const page = read(path.join(srcDir, BOARDS[b].page));
    const body = page.slice(page.indexOf('<body>') + 6, page.lastIndexOf('</body>'));
    const got = tags(body);
    // the port expands every sc-for and both branches of every sc-if, so the
    // page has more tags; every board tag must still appear, in order
    const missing = [];
    let j = 0;
    for (const t of want) {
      const at = got.indexOf(t, j);
      if (at < 0) missing.push(t.slice(0, 90));
      else j = at + 1;
    }
    drifted += missing.length;
    console.log(b.padEnd(11) + ' board ' + String(want.length).padStart(5) + ' tags, page '
      + String(got.length).padStart(5) + ' tags, ' + missing.length + ' drifted');
    for (const m of missing.slice(0, 10)) console.log('    missing: ' + m);
    if (missing.length > 10) console.log('    … and ' + (missing.length - 10) + ' more');
  }
  process.exit(drifted ? 1 : 0);
}

fs.mkdirSync(path.join(srcDir, 'styles'), { recursive: true });
fs.writeFileSync(path.join(srcDir, 'styles/design.css'), [...styles][0].trim() + '\n');
fs.writeFileSync(path.join(srcDir, 'scripts/chat-data.js'),
  '// Generated by tools/port.mjs from the design boards. Do not edit.\n'
  + 'window.NF_FACTS = ' + JSON.stringify(chatData(parts)) + ';\n');
for (const b of targets) {
  const out = path.join(srcDir, BOARDS[b].page);
  fs.writeFileSync(out, page(b, BOARDS[b], parts[b]));
  console.log(b.padEnd(11) + ' -> src/' + BOARDS[b].page);
}
