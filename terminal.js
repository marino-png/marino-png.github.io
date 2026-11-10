/* ============================================================
   Terminal logic: reads a command, prints the result.
   The text itself lives in content.js.
   To add a command, add one entry to the `commands` object.
   ============================================================ */

const output = document.getElementById('output');
const form = document.getElementById('prompt');
const input = document.getElementById('cmd');

/* Make text safe to insert as HTML (& < > " become harmless). */
function esc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/* A clickable piece of text that runs a command, e.g. cmdLink('projects 1', 'KINOVA-TELEOP'). */
function cmdLink(cmd, label = cmd) {
  return `<a href="#" data-cmd="${esc(cmd)}">${esc(label)}</a>`;
}

/* Print a block of HTML into the terminal. Everything passed in
   must already be escaped with esc(). */
function print(html, className = '') {
  const div = document.createElement('div');
  div.className = className;
  div.innerHTML = html;
  output.append(div);
  // Animation: reveal the output piece by piece, top to bottom, starting
  // once the echoed command has finished "typing" (see MOTION in style.css).
  const pieces = className === 'echo' ? []   // the echo has its own typing animation
    : div.children.length ? div.querySelectorAll(':scope > *, li, .card, .gallery a') : [div];
  pieces.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.animationDelay = typingMs + Math.min(i, 14) * 60 + 'ms';
  });
  return div;
}

/* Show the command that was run, like a real terminal does. */
let typingMs = 0; // how long the last echoed command takes to "type"
function echo(text) {
  typingMs = 0;
  print(`<span class="ps1">marino@portfolio:~$</span> <span class="typed" style="--n:${text.length}">${esc(text)}</span>`, 'echo');
  typingMs = text.length * 30 + 80;
}

/* ---------- Commands ----------
   Each one is { about: 'shown in help', run(args) { ... } }.
   args = the words typed after the command name. */
const commands = {
  help: {
    about: 'list the commands',
    run() {
      const rows = Object.entries(commands)
        .map(([name, c]) => `<dt>${cmdLink(name)}</dt><dd>${esc(c.about)}</dd>`).join('');
      print(`<dl class="help">${rows}</dl>
        <p class="dim">Click a command or type it. Tab completes, up/down arrows recall history.</p>`);
    },
  },

  about: {
    about: 'who I am',
    run() { print(`<p class="prose">${esc(ABOUT)}</p>`); },
  },

  skills: {
    about: 'what I work with',
    run() {
      const cols = SKILLS.map((col) => `
        <div class="card">
          <h2>${esc(col.head)} <span class="dim">[${col.items.length}]</span></h2>
          <ul>${col.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
        </div>`).join('');
      print(`<div class="cards">${cols}</div>`);
    },
  },

  projects: {
    about: "list projects, or 'projects <number>' to open one",
    run(args) {
      if (args.length) return showProject(args[0]);
      const rows = PROJECTS.map((p, i) => `
        <li>
          <span class="dim">${i + 1}.</span>
          <span class="proj-title">${cmdLink('projects ' + (i + 1), p.title)}</span>
          <span>${esc(p.sub)}</span>
          <span class="dim">${esc(p.tags)}</span>
          <span class="dim">${esc(p.year)}</span>
        </li>`).join('');
      print(`<ol class="proj-list">${rows}</ol>
        <p class="dim">${PROJECTS.length} entries. Type 'projects &lt;number&gt;' or click a title.</p>`);
    },
  },

  open: {
    about: "open a project by name, e.g. 'open pomodoro'",
    run(args) {
      if (args.length) showProject(args.join(' '));
      else print(`usage: open &lt;name&gt;. See ${cmdLink('projects')} for the names.`);
    },
  },

  contact: {
    about: 'how to reach me',
    run() {
      const links = CONTACT.map((c) =>
        `<li><a href="${esc(c.href)}"${c.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(c.text)}</a></li>`).join('');
      print(`<ul class="plain">${links}</ul>`);
    },
  },

  theme: {
    about: "change colours: 'theme dark', 'theme light' or 'theme green'",
    run(args) {
      const themes = ['dark', 'light', 'green'];
      const current = document.documentElement.dataset.theme || 'dark';
      // No name given (e.g. the [theme] button): switch to the next one.
      const next = args[0] ?? themes[(themes.indexOf(current) + 1) % themes.length];
      if (!themes.includes(next)) return print(`unknown theme: ${esc(next)}. Options: ${themes.map((t) => cmdLink('theme ' + t, t)).join(' ')}`);
      document.documentElement.dataset.theme = next;
      try { localStorage.theme = next; } catch {} // remembered for next visit, if the browser allows
      print(`theme: ${next}. Options: ${themes.map((t) => cmdLink('theme ' + t, t)).join(' ')}`);
    },
  },

  clear: {
    about: 'clear the screen',
    run() { output.replaceChildren(); },
  },
};

/* Print one project inside a box.
   `which` can be its number in the list ("3"), its id ("3d-recon")
   or its title ("3D-RECON"); the start of an id or title also works. */
function showProject(which) {
  let i = Number(which) - 1;
  if (!PROJECTS[i]) i = PROJECTS.findIndex((p) => p.id === which || p.title.toLowerCase() === which);
  if (i < 0) i = PROJECTS.findIndex((p) => p.id.startsWith(which) || p.title.toLowerCase().startsWith(which));
  const p = PROJECTS[i];
  if (!p) return print(`no such project: ${esc(which)}. Try ${cmdLink('projects')}.`);

  // Previous / next wrap around the list.
  const n = PROJECTS.length;
  const prev = (i - 1 + n) % n, next = (i + 1) % n;

  // Images: shown small-ish inline, click opens the full-size file.
  // loading="lazy" means the browser only downloads them when needed.
  const images = p.images.map((src) => `
    <a href="${esc(src)}" target="_blank" rel="noopener" title="Open full size">
      <img src="${esc(src)}" alt="${esc(p.title)}" loading="lazy">
    </a>`).join('');

  print(`
    <h2>project ${esc(p.idx)} · ${esc(p.title)}</h2>
    <p class="accent">${esc(p.sub)}</p>
    <dl class="meta">
      <dt>role</dt><dd>${esc(p.role)}</dd>
      <dt>year</dt><dd>${esc(p.year)}</dd>
      <dt>stack</dt><dd>${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join(' ')}</dd>
    </dl>
    <p class="prose">${esc(p.desc)}</p>
    <p class="dim">// build_log</p>
    <ul class="plus">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
    ${images ? `<p class="dim">// gallery (click an image for full size)</p><div class="gallery">${images}</div>` : ''}
    <p class="proj-nav">
      ${cmdLink('projects ' + (prev + 1), '← ' + PROJECTS[prev].title)}
      ${cmdLink('projects', '[all projects]')}
      ${cmdLink('projects ' + (next + 1), PROJECTS[next].title + ' →')}
    </p>`, 'box');
}

/* ---------- Running commands ---------- */
const history = [];        // commands typed so far, oldest first
let historyPos = 0;        // where up/down arrows currently point

/* Show where we "are": the window title becomes e.g. "marino@portfolio: ~/projects/3"
   and the matching button in the command bar stays lit. */
function showLocation(parts) {
  document.querySelector('.titlebar .title').textContent = 'marino@portfolio: ~' + parts.map((p) => '/' + p).join('');
  document.querySelectorAll('.cmdbar button').forEach((b) => b.classList.toggle('active', b.dataset.cmd === parts[0]));
}

/* `updateUrl` is false when the command came from the address bar or the
   browser's back/forward buttons (the URL is already right in that case). */
function run(line, updateUrl = true) {
  line = line.trim();
  if (!line) return;
  const [name, ...args] = line.toLowerCase().split(/\s+/);
  history.push(line);
  historyPos = history.length;
  echo(line);
  const shown = output.lastElementChild; // the echoed line
  if (Object.hasOwn(commands, name)) {
    commands[name].run(args);
    // Put the command in the address bar ("projects 3" -> #projects/3) so the
    // page can be shared as a link and the back button steps through commands.
    // (clear and theme are not "pages", so they leave the address alone.)
    if (name !== 'theme') showLocation(name === 'clear' ? [] : [name, ...args]);
    if (updateUrl && name !== 'theme') window.history.pushState(null, '', name === 'clear' ? location.pathname : '#' + [name, ...args].join('/'));
  }
  else print(`command not found: ${esc(name)}. Type ${cmdLink('help')} or use the buttons above.`);
  // Scroll so the command just run starts at the top of the view
  // (below the sticky command bar), or back to the prompt after `clear`.
  (shown.isConnected ? shown : form).scrollIntoView({ block: shown.isConnected ? 'start' : 'nearest' });
}

/* Typing + Enter */
form.addEventListener('submit', (e) => {
  e.preventDefault();
  run(input.value);
  input.value = '';
});

/* Up/down = history, Tab = complete the command name. */
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    historyPos = Math.max(0, Math.min(history.length, historyPos + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[historyPos] ?? '';
  } else if (e.key === 'Tab' && input.value.trim()) {
    // Only when something is typed, so Tab still moves keyboard focus otherwise.
    e.preventDefault();
    const typed = input.value.trimStart().toLowerCase();
    // "open ges" completes project names; anything else completes command names.
    const options = typed.startsWith('open ')
      ? PROJECTS.map((p) => 'open ' + p.id)
      : Object.keys(commands);
    const matches = options.filter((o) => o.startsWith(typed));
    if (matches.length === 1) input.value = matches[0] + ' ';
    else if (matches.length > 1) typingMs = 0, print(matches.map((m) => cmdLink(m)).join('  '));
  }
});

/* Links: "#projects/3" in the address bar runs "projects 3". */
function runFromUrl() {
  const cmd = decodeURIComponent(location.hash.slice(1)).replaceAll('/', ' ');
  if (cmd) run(cmd, false);
}
window.addEventListener('popstate', runFromUrl); // back / forward buttons
runFromUrl();                                    // link opened directly

/* Clicking anything with data-cmd runs that command (buttons, links). */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-cmd]');
  if (el) { e.preventDefault(); run(el.dataset.cmd); }
});

/* Clicking empty terminal space focuses the prompt (unless selecting text). */
document.getElementById('screen').addEventListener('click', (e) => {
  if (!e.target.closest('a, button, img') && !getSelection().toString()) input.focus({ preventScroll: true });
});

/* Focus the prompt on load, but only with a mouse/keyboard —
   on phones this would pop the on-screen keyboard open. */
if (matchMedia('(pointer: fine)').matches) input.focus();

/* ---------- Welcome animation ----------
   Types out the subtitle and draws the banner. Runs when the page is ready
   (after the boot screen, if there is one). */
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function startWelcome() {
  const el = document.getElementById('subtitle');
  if (reducedMotion || !el) return;
  el.closest('.welcome').classList.add('go'); // starts the banner animation (style.css)
  // The full sentence stays in the page the whole time: the part not "typed" yet
  // is only invisible, so nothing jumps around while it types.
  const text = el.textContent;
  const shown = document.createElement('span');
  const hidden = document.createElement('span');
  hidden.style.visibility = 'hidden';
  hidden.textContent = text;
  el.replaceChildren(shown, hidden);
  let i = 0;
  const timer = setInterval(() => {
    i++;
    shown.textContent = text.slice(0, i);
    hidden.textContent = text.slice(i);
    if (i >= text.length) clearInterval(timer);
  }, 25);
}

/* ---------- Boot sequence ----------
   Fake start-up log shown over the page for about 1.5 seconds.
   Any key or click skips it. It is NOT shown when:
   - it already played in this browser tab (so it never replays on reload/navigation),
   - the visitor's system asks for reduced motion,
   - the page was opened from a direct link to a command (e.g. #projects/3). */
function boot() {
  const lines = [
    'booting marino@portfolio ...',
    '[ OK ] mounting /home/marino',
    '[ OK ] loading about',
    '[ OK ] loading skills',
    `[ OK ] loading projects (${PROJECTS.length})`,
    '[ OK ] loading contact',
    'ready. (press any key or click to skip)',
  ];
  const screen = document.createElement('pre');
  screen.className = 'boot';
  screen.setAttribute('aria-hidden', 'true'); // decoration only, screen readers skip it
  document.body.append(screen);

  let i = 0;
  const timer = setInterval(() => {
    if (i === lines.length) return end();
    screen.innerHTML += esc(lines[i++]).replace('[ OK ]', '[ <span class="ok">OK</span> ]') + '\n';
  }, 190);

  function end(e) {
    if (e?.type === 'keydown') e.preventDefault(); // don't type the skip key into the prompt
    clearInterval(timer);
    removeEventListener('keydown', end);
    removeEventListener('click', end);
    screen.classList.add('out');            // fade out (style.css) ...
    setTimeout(() => screen.remove(), 300); // ... then remove
    startWelcome();
  }
  addEventListener('keydown', end);
  addEventListener('click', end);
}

let bootSeen = false;
try { bootSeen = !!sessionStorage.bootSeen; sessionStorage.bootSeen = '1'; } catch {} // storage can be blocked; then it just plays
if (!bootSeen && !location.hash && !reducedMotion) boot();
else startWelcome();
