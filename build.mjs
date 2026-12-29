// Builds the site into dist/. No packages needed: `node build.mjs`
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { page, home, paper, notFound } from './src/templates.mjs';

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const at = (...p) => path.join(root, ...p);
const read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const dist = at('dist');

const site = read('content/site.json');
const papers = read('content/papers.json');
const contour = read('src/contour.json');
if (process.env.CONTEXT === 'production' && process.env.URL) site.url = process.env.URL.replace(/^http:/, 'https:');

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(at('src/assets'), path.join(dist, 'assets'), { recursive: true });
fs.cpSync(at('src/netlify'), dist, { recursive: true });   // used by Netlify, ignored by GitHub Pages
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(at('src/assets', f))).digest('hex').slice(0, 8);
const v = { css: hash('style.css'), js: hash('site.js') };

const write = (route, html) => {
  const file = route.endsWith('.html') ? path.join(dist, route) : path.join(dist, route, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: site.name, alternateName: 'Shayon', url: site.url + '/',
  image: `${site.url}/assets/img/share.jpg`, email: `mailto:${site.email}`, jobTitle: 'AI/ML developer',
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Kalinga Institute of Industrial Technology (KIIT)' },
  knowsAbout: site.interests.map(([t]) => t), sameAs: site.links.map((l) => l.url),
};

write('/', page({ site, v, path: '/', title: site.title, description: site.description, body: home({ site, papers, contour }), bodyClass: 'is-home', jsonld: [person] }));

const out = papers.filter((p) => p.published);
out.forEach((p, i) => {
  const route = `/research/${p.slug}/`;
  const article = {
    '@context': 'https://schema.org', '@type': 'ScholarlyArticle', headline: p.title, abstract: p.lead, about: p.domain,
    author: p.authors.map((name) => ({ '@type': 'Person', name })), url: site.url + route, ...(p.doi ? { sameAs: p.doi } : {}),
  };
  write(route, page({ site, v, path: route, title: `${p.short}, ${site.name}`, description: p.summary, body: paper({ p, next: out[(i + 1) % out.length] }), bodyClass: 'is-paper', jsonld: [article] }));
});

write('/404.html', page({ site, v, path: '/404.html', title: `Page not found, ${site.name}`, description: 'This page does not exist.', body: notFound(), robots: 'noindex' }));

const today = new Date().toISOString().slice(0, 10);
const urls = ['/', ...out.map((p) => `/research/${p.slug}/`)];
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.url}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

console.log(`Built ${urls.length + 1} pages for ${site.url}`);
