// Everything here is an extra: with JavaScript off, the page still shows all of its content.
const root = document.documentElement;
root.classList.add('js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* Header: a line appears under it once the page has scrolled; menu button on phones. */
const bar = $('[data-bar]');
const stick = () => bar.classList.toggle('is-stuck', scrollY > 8);
addEventListener('scroll', stick, { passive: true });
stick();

const menu = $('[data-menu]');
const nav = $('#nav');
if (menu && nav) {
  const set = (open) => { nav.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => set(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => e.target.closest('a') && set(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { set(false); menu.focus(); } });
}

/* Sections settle in once; the menu marks the section being read. */
const reveal = $$('[data-reveal]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  reveal.forEach((el) => io.observe(el));

  const links = new Map($$('.bar__nav a[href^="#"]').map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((list) => list.forEach((e) => {
    const a = links.get(e.target.id);
    if (e.isIntersecting) { links.forEach((l) => l.removeAttribute('aria-current')); a?.setAttribute('aria-current', 'true'); }
  }), { rootMargin: '-35% 0px -60% 0px' });
  $$('main > section[id]').forEach((s) => spy.observe(s));
} else reveal.forEach((el) => el.classList.add('is-in'));

/* After the first trace, the Photo / Outline / Mask switch takes over the outline. */
const portrait = $('[data-portrait]');
if (portrait) {
  const done = () => portrait.classList.add('is-traced');
  $('.portrait__edge', portrait).addEventListener('animationend', done);
  portrait.addEventListener('change', done);
}

/* Typing headline. */
const typed = $('[data-typed]');
if (typed && !calm.matches) {
  const words = JSON.parse(typed.dataset.typed);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const visible = () => new Promise((r) => { if (!document.hidden) return r(); document.addEventListener('visibilitychange', r, { once: true }); });
  (async () => {
    typed.classList.add('is-on');
    await wait(2600);
    for (let i = 0; !calm.matches; i = (i + 1) % words.length) {
      const [from, to] = [words[i], words[(i + 1) % words.length]];
      let keep = 0;
      while (keep < from.length && from[keep] === to[keep]) keep++;
      typed.classList.add('is-typing');
      for (let n = from.length; n >= keep; n--) { typed.textContent = from.slice(0, n); await wait(22); }
      await wait(180);
      for (let n = keep + 1; n <= to.length; n++) { typed.textContent = to.slice(0, n); await wait(46); }
      typed.classList.remove('is-typing');
      await wait(2600);
      await visible();
    }
    typed.textContent = words[0];
  })();
}

/* Certificate viewer. */
const viewer = $('[data-viewer]');
if (viewer) {
  const certs = JSON.parse($('[data-certs]').textContent);
  const full = $('[data-full]', viewer);
  $$('[data-cert]').forEach((b) => b.addEventListener('click', () => {
    const c = certs[b.dataset.cert];
    $('#viewer-title').textContent = c.title;
    full.width = c.w; full.height = c.h;
    full.src = `/assets/img/${c.img}.webp`;
    full.alt = `Certificate: ${c.title}, ${c.issuer}, ${c.date}`;
    const meta = $('[data-meta]', viewer);
    meta.textContent = [c.issuer, c.date].join(', ') + '. ' + (c.note || '');
    if (c.verify) { const a = document.createElement('a'); a.href = c.verify; a.textContent = 'Verify certificate'; meta.append(' ', a); }
    viewer.showModal();
  }));
  $('[data-close]', viewer).addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
}

/* Copy the email address. */
$$('[data-copy]').forEach((b) => {
  const label = b.textContent;
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Email copied'; }
    catch { b.textContent = b.dataset.copy; }
    $('[data-copied]').textContent = b.textContent;
    setTimeout(() => { b.textContent = label; }, 2400);
  });
});

/* GitHub: live data from GitHub itself. The section appears by itself once there is a public project repository. */
const gh = $('[data-github]');
if (gh) (window.requestIdleCallback || setTimeout)(async () => {
  const cfg = JSON.parse(gh.dataset.github);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  try {
    const res = await fetch(`https://api.github.com/users/${cfg.user}/repos?per_page=100&sort=pushed`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const repos = (await res.json()).filter((r) => !r.fork && !r.archived && !cfg.hide.includes(r.name));
    if (!repos.length) return;

    const body = $('[data-github-body]', gh);
    const langs = {};
    repos.forEach((r) => { if (r.language) langs[r.language] = (langs[r.language] || 0) + 1; });
    const top = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n);
    body.append(el('p', { className: 'gh__top' },
      el('strong', { textContent: `${repos.length} public ${repos.length === 1 ? 'repository' : 'repositories'}` }),
      ...(top.length ? [el('span', { textContent: `Mostly ${top.join(', ')}` })] : []),
      el('a', { href: `https://github.com/${cfg.user}`, textContent: 'Open the profile' })));

    const pick = [...cfg.featured.map((n) => repos.find((r) => r.name === n)).filter(Boolean), ...repos.filter((r) => !cfg.featured.includes(r.name))].slice(0, 4);
    body.append(el('ul', { className: 'gh__repos' }, ...pick.map((r) => el('li', {},
      el('a', { href: r.html_url, textContent: r.name }), el('p', { textContent: r.description || r.language || '' })))));
    gh.hidden = false;

    const cal = await fetch('/gh/contributions').then((r) => (r.ok ? r.text() : ''));
    const days = [...new DOMParser().parseFromString(cal, 'text/html').querySelectorAll('[data-date][data-level]')]
      .map((d) => ({ date: d.dataset.date, level: +d.dataset.level })).sort((a, b) => a.date.localeCompare(b.date));
    if (days.filter((d) => d.level).length < cfg.minActiveDays) return;
    const start = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
    const weeks = Math.ceil((days.length + start) / 7);
    const cells = days.map((d, i) => { const k = i + start; return `<rect class="l${d.level}" x="${Math.floor(k / 7) * 13}" y="${(k % 7) * 13}" width="10" height="10" rx="2"/>`; }).join('');
    const box = el('div', { className: 'gh__cal' });
    box.innerHTML = `<svg viewBox="0 0 ${weeks * 13 - 3} 88" role="img" aria-label="GitHub contributions over the last year">${cells}</svg>`;
    $('.gh__top', body).after(box);
  } catch { /* offline or rate limited: the section simply stays hidden */ }
}, { timeout: 4000 });
