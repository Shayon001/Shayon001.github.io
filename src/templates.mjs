import { plate } from './plates.mjs';

export const esc = (s = '') => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Keeps hyphenated terms such as "Few-Shot" on one line.
const nb = (s) => esc(s).replace(/[A-Za-z0-9]+(?:[-–][A-Za-z0-9]+)+/g, (w) => `<span class="nb">${w}</span>`);
const num = (n) => n.toLocaleString('en-US');
const me = 'Shayondip Mitra';
const authors = (list) => list.map((a) => (a === me ? `<strong>${esc(a)}</strong>` : esc(a))).join(', ');
const chips = (list) => `<ul class="chips">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

/* ---------- shared page frame ---------- */

export function page({ site, v, path, title, description, body, bodyClass = '', jsonld = [], nav = true, robots = '' }) {
  const url = site.url + path;
  const home = path === '/' ? '' : '/';
  const links = [['About', '#about'], ['Research', '#research'], ['Projects', '#projects'], ['Certificates', '#certificates'], ['Contact', '#contact']];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">` : `<link rel="canonical" href="${url}">`}
<meta name="author" content="${esc(site.name)}">
<meta name="theme-color" content="#FAF9F6">
<meta property="og:type" content="${path === '/' ? 'profile' : 'article'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/assets/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.name)}, AI/ML developer in medical image processing">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/img/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/mona-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${v.css}">
<script src="/assets/site.js?v=${v.js}" defer></script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="bar" data-bar>
  <div class="wrap bar__in">
    <a class="bar__name" href="${home || '#top'}">${esc(site.name)}</a>
    ${nav ? `<button class="bar__toggle" type="button" aria-expanded="false" aria-controls="nav" data-menu>Menu</button>
    <nav id="nav" class="bar__nav" aria-label="Main">
      <ul>${links.map(([t, h]) => `<li><a href="${home}${h}">${t}</a></li>`).join('')}</ul>
    </nav>` : ''}
  </div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="foot">
  <div class="wrap foot__in">
    <p>${esc(site.name)}, Bhubaneswar, India</p>
    <ul>
      <li><a href="mailto:${site.email}">Email</a></li>
      ${site.links.map((l) => `<li><a href="${l.url}" rel="me noopener">${esc(l.label)}</a></li>`).join('')}
      <li><a href="#top">Back to top</a></li>
    </ul>
  </div>
</footer>
</body>
</html>
`;
}

/* ---------- small pieces ---------- */

const section = (id, heading, body, { cls = '', aside = '' } = {}) => `
<section id="${id}" class="sec ${cls}" data-reveal>
  <div class="wrap sec__grid">
    <div class="sec__head"><h2>${esc(heading)}</h2>${aside}</div>
    <div class="sec__body">${body}</div>
  </div>
</section>`;

function table(t) {
  const max = t.barMax ?? (t.bar != null ? Math.max(...t.rows.map((r) => r[t.bar])) : 0);
  const show = (val) => (t.digits ? val.toFixed(t.digits) : num(val)) + (t.unit ? t.unit : '');
  return `<div class="tbl" role="region" aria-label="${esc(t.caption)}" tabindex="0"><table class="${t.bar != null ? 'has-bar' : 'is-text'}">
<caption>${esc(t.caption)}</caption>
<thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
<tbody>${t.rows.map((r, i) => `<tr${i === t.highlight ? ' class="is-ours"' : ''}>${r.map((cell, j) => {
    if (j === 0) return `<th scope="row">${nb(cell)}</th>`;
    if (j === t.bar) return `<td class="barcell"><span class="barcell__v">${show(cell)}</span><span class="barcell__t" aria-hidden="true"><i style="width:${((cell / max) * 100).toFixed(1)}%"></i></span></td>`;
    return `<td>${esc(cell)}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
}

const status = (p) => `<p class="status${p.published ? ' is-out' : ''}">${esc(p.status)}</p>`;

function portrait(site, contour) {
  return `<figure class="portrait" data-portrait>
  <div class="portrait__stage">
    <img class="portrait__img" src="/assets/img/shayondip-mitra-900.webp" srcset="/assets/img/shayondip-mitra-560.webp 560w, /assets/img/shayondip-mitra-900.webp 900w, /assets/img/shayondip-mitra-1300.webp 1300w" sizes="(min-width: 1240px) 480px, (min-width: 900px) 38vw, (min-width: 600px) 440px, 88vw" width="${contour.w}" height="${contour.h}" alt="Shayondip Mitra, in a dark suit and white shirt" fetchpriority="high">
    <svg class="portrait__svg" viewBox="0 0 ${contour.w} ${contour.h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <path class="portrait__mask" d="${contour.mask}"/>
      <path class="portrait__edge" d="${contour.edge}" pathLength="1"/>
    </svg>
  </div>
  <fieldset class="switch">
    <legend class="vh">Show the portrait as</legend>
    ${['Photo', 'Outline', 'Mask'].map((t) => `<label><input type="radio" name="portrait" value="${t.toLowerCase()}"${t === 'Outline' ? ' checked' : ''}><span>${t}</span></label>`).join('')}
  </fieldset>
  <figcaption>${esc(site.hero.caption)}</figcaption>
</figure>`;
}

/* ---------- home ---------- */

export function home({ site, papers, contour }) {
  const out = papers.filter((p) => p.published);
  const rest = papers.filter((p) => !p.published);
  const f = site.projects.feature;
  const fp = papers.find((p) => p.slug === f.paper);

  const hero = `
<section class="hero" id="top">
  <div class="wrap hero__grid">
    <div class="hero__text">
      <h1 class="hero__name">${site.name.split(' ').map((w) => `<span><span>${esc(w)}</span></span>`).join(' ')}</h1>
      <p class="hero__role"><span class="vh">${esc(site.hero.role)} ${esc(site.hero.typed.join(', '))}.</span><span aria-hidden="true">${esc(site.hero.role)} <span class="typed" data-typed='${esc(JSON.stringify(site.hero.typed))}'>${esc(site.hero.typed[0])}</span></span></p>
      <p class="hero__intro">${nb(site.hero.intro)}</p>
      <div class="hero__act">
        <a class="btn btn--main" href="#projects">Explore projects</a>
        <a class="btn" href="${site.cv}" download>Download CV</a>
        <span class="hero__links">${site.links.map((l) => `<a href="${l.url}" rel="me noopener">${esc(l.label)}</a>`).join('')}</span>
      </div>
    </div>
    ${portrait(site, contour)}
  </div>
</section>`;

  const about = section('about', 'About me', `
    <div class="about">
      <div class="prose prose--lg">${site.about.text.map((t) => `<p>${nb(t)}</p>`).join('')}</div>
      <dl class="facts">${site.about.facts.map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>
    </div>`);

  const research = section('research', 'Research and publications', `
    <h3 class="group">Accepted and presented</h3>
    <div class="papers">${out.map((p) => `
      <article class="paper">
        <div class="paper__plate" style="view-transition-name:plate-${p.slug}">${plate(p.plate)}</div>
        <div class="paper__text">
          ${status(p)}
          <h4><a href="/research/${p.slug}/">${nb(p.title)}</a></h4>
          <p class="paper__by">${authors(p.authors)}</p>
          <p class="paper__sum">${nb(p.summary)}</p>
          <p class="more" aria-hidden="true">Read about this paper</p>
        </div>
      </article>`).join('')}
    </div>
    ${site.researchNote ? `<p class="also">${esc(site.researchNote)}</p>` : ''}
    <h3 class="group group--rest">Not published yet</h3>
    <p class="group__note">Methods and results will be added here once these are accepted.</p>
    <div class="drafts">${rest.map((p) => `
      <article class="draft">
        <div class="draft__plate">${plate(p.plate)}</div>
        ${status(p)}
        <h4>${nb(p.title)}</h4>
        <p class="paper__by">${authors(p.authors)}</p>
        <p class="paper__sum">${nb(p.summary)}</p>
      </article>`).join('')}
    </div>`);

  const projects = section('projects', 'Featured projects', `
    <article class="feature">
      <div class="feature__text">
        <p class="feature__tag">${esc(f.tag)}</p>
        <h3><a href="/research/${fp.slug}/">${esc(f.title)}</a></h3>
        <dl class="qa">
          <div><dt>Problem</dt><dd>${esc(f.problem)}</dd></div>
          <div><dt>What we built</dt><dd>${esc(f.built)}</dd></div>
          <div><dt>Result</dt><dd>${esc(f.result)}</dd></div>
          <div><dt>My part</dt><dd>${esc(f.part)}</dd></div>
        </dl>
        ${chips(f.tools)}
        <p class="more" aria-hidden="true">See the full project</p>
      </div>
      <div class="feature__fig">${table({ ...fp.results.table, caption: 'Model size against accuracy', head: ['Model', 'Size', 'Same source', 'Separate collection'] })}
        <p class="note">Size is in millions of parameters. Seven larger networks scored higher on the separate collection; <span class="nb">FSR-Net</span> is about 2 to 22 times smaller.</p>
      </div>
    </article>
    <div class="cards">${site.projects.cards.map((c) => `
      <article class="card">
        <div class="card__plate">${plate(c.plate)}</div>
        <h3>${esc(c.title)}</h3>
        <p>${nb(c.text)}</p>
        ${chips(c.tools)}
        ${c.repo || c.demo ? `<p class="card__links">${c.repo ? `<a href="${c.repo}">Code</a>` : ''}${c.demo ? `<a href="${c.demo}">Live demo</a>` : ''}</p>` : ''}
      </article>`).join('')}
    </div>`, { cls: 'sec--band' });

  const interests = section('interests', 'Research interests', `
    <ul class="interests">${site.interests.map(([t, d]) => `<li><h3>${nb(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul>`);

  const skills = section('skills', 'Technical skills', `
    <dl class="skills">${site.skills.map(([k, list]) => `<div><dt>${esc(k)}</dt><dd>${chips(list)}</dd></div>`).join('')}</dl>`);

  const rows = (list) => `<ol class="rows">${list.map((r) => `
      <li><p class="rows__when">${esc(r.when)}</p>
        <div><h3>${r.link ? `<a href="${r.link}">${esc(r.what)}</a>` : esc(r.what)}</h3><p class="rows__where">${esc(r.where)}</p>${r.note ? `<p class="rows__note">${esc(r.note)}</p>` : ''}</div></li>`).join('')}</ol>`;
  const experience = section('experience', 'Experience and achievements', rows(site.experience));
  const education = section('education', 'Education', rows(site.education));

  const certs = section('certificates', 'Certificates', `
    <ul class="certs">${site.certificates.map((c, i) => `
      <li><button class="cert" type="button" data-cert="${i}" aria-haspopup="dialog">
        <span class="cert__mat"><img src="/assets/img/${c.img}-thumb.webp" width="720" height="${Math.round((c.h * 720) / c.w)}" alt="" loading="lazy" decoding="async"></span>
        <span class="cert__title">${esc(c.title)}</span>
        <span class="cert__meta">${esc(c.issuer)}</span>
        <span class="cert__meta">${esc(c.date)}</span>
        <span class="more">Open certificate</span>
      </button></li>`).join('')}
    </ul>
    <dialog class="viewer" data-viewer aria-labelledby="viewer-title">
      <div class="viewer__top"><h3 id="viewer-title"></h3><button type="button" class="btn btn--small" data-close>Close</button></div>
      <div class="viewer__img"><img alt="" data-full></div>
      <p class="viewer__meta" data-meta></p>
    </dialog>
    <script type="application/json" data-certs>${JSON.stringify(site.certificates.map(({ img, w, h, title, issuer, date, note, verify }) => ({ img, w, h, title, issuer, date, note, verify }))).replace(/</g, '\\u003c')}</script>`);

  // Stays hidden until the account has at least one public repository.
  const github = `
<section id="github" class="sec" data-github='${esc(JSON.stringify(site.github))}' hidden>
  <div class="wrap sec__grid">
    <div class="sec__head"><h2>On GitHub</h2></div>
    <div class="sec__body" data-github-body></div>
  </div>
</section>`;

  const contact = `
<section id="contact" class="sec contact" data-reveal>
  <div class="wrap">
    <h2>Contact</h2>
    <p class="contact__text">${esc(site.contact)}</p>
    <p class="contact__mail"><a href="mailto:${site.email}">${esc(site.email)}</a></p>
    <ul class="contact__links">
      <li><button class="btn btn--small" type="button" data-copy="${site.email}">Copy email</button></li>
      ${site.links.map((l) => `<li><a class="btn btn--small" href="${l.url}" rel="me noopener">${esc(l.label)}</a></li>`).join('')}
      <li><a class="btn btn--small" href="${site.cv}" download>Download CV</a></li>
    </ul>
    <p class="vh" role="status" data-copied></p>
  </div>
</section>`;

  return hero + about + research + projects + interests + skills + experience + education + certs + github + contact;
}

/* ---------- one paper ---------- */

export function paper({ p, next }) {
  const list = (items) => `<ul class="ticks">${items.map((t) => `<li>${nb(t)}</li>`).join('')}</ul>`;
  const steps = p.approach.items?.length
    ? `<${p.approach.ordered ? 'ol' : 'ul'} class="parts${p.approach.ordered ? ' parts--steps' : ''}">${p.approach.items.map(([a, b]) => `<li><strong>${nb(a)}</strong> ${nb(b)}</li>`).join('')}</${p.approach.ordered ? 'ol' : 'ul'}>` : '';
  const block = (h, body) => `<section class="blk"><h2>${esc(h)}</h2><div>${body}</div></section>`;
  const links = [p.doi && `<a href="${p.doi}">DOI</a>`, p.pdf && `<a href="${p.pdf}">PDF</a>`, p.code && `<a href="${p.code}">Code</a>`].filter(Boolean).join('');
  return `
<article class="pp" id="top">
  <header class="wrap pp__top">
    <p class="pp__back"><a href="/#research">All research</a></p>
    <div class="pp__grid">
      <div>
        ${status(p)}
        <h1>${nb(p.title)}</h1>
        <p class="pp__by">${authors(p.authors)}</p>
      </div>
      <div class="pp__plate" style="view-transition-name:plate-${p.slug}">${plate(p.plate, p.plateLabel)}</div>
    </div>
  </header>
  <div class="wrap pp__body">
    <p class="pp__lead">${nb(p.lead)}</p>
    <dl class="facts pp__facts">
      <div><dt>Venue</dt><dd>${esc(p.venue)}</dd></div>
      <div><dt>Field</dt><dd>${esc(p.domain)}</dd></div>
      <div><dt>My part</dt><dd>${esc(p.part)}</dd></div>
      <div><dt>Links</dt><dd class="pp__links">${links || 'The DOI will be added when the proceedings are out.'}</dd></div>
    </dl>
    ${block('The problem', `<p>${nb(p.problem)}</p>`)}
    ${block(p.approach.heading || 'How it works', `<p>${nb(p.approach.intro)}</p>${steps}`)}
    ${block('What the paper adds', list(p.contributions))}
    ${block(p.data.heading || 'Data', `${p.data.text ? `<p>${nb(p.data.text)}</p>` : ''}${p.data.table ? table(p.data.table) : ''}`)}
    ${block(p.results.heading || 'Results', `${p.results.text.map((t) => `<p>${nb(t)}</p>`).join('')}${p.results.table ? table(p.results.table) : ''}`)}
    ${p.limits.length ? block('Limits', list(p.limits)) : ''}
  </div>
  <nav class="wrap pp__next" aria-label="Next paper"><a href="/research/${next.slug}/"><span>Next paper</span><strong>${nb(next.title)}</strong></a></nav>
</article>`;
}

export const notFound = () => `
<section class="hero lost" id="top"><div class="wrap">
  <h1>This page doesn't exist</h1>
  <p class="hero__intro">The address may be mistyped, or the page has moved.</p>
  <p class="hero__act"><a class="btn btn--main" href="/">Go to the homepage</a> <a class="btn" href="/#research">See the research</a></p>
</div></section>`;
