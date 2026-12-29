# Shayondip Mitra, portfolio

Source of <https://shayon001.github.io>. Plain HTML, CSS and JavaScript, built by one small Node script. There is nothing to install.

```
content/site.json       name, intro, about, skills, projects, experience, education, certificates, links
content/papers.json     research papers; each published one gets its own page
src/templates.mjs       page layouts
src/plates.mjs          the line drawings next to papers and projects
src/assets/             style.css, site.js, fonts, images, CV
src/netlify/            headers and redirects, used only on Netlify
tools/cv.html           source of the CV
build.mjs               writes the finished site to dist/
```

## Build

```
node build.mjs
```

Needs Node 18 or newer. Open `dist/` with any local server to look at the result, for example `npx serve dist`.

## Change something

**Text, skills, experience, links.** Edit `content/site.json` and build again.

**A manuscript was accepted.** In `content/papers.json`, set `"published": true`, change `"status"`, and add the same fields the published papers have (`lead`, `problem`, `approach`, `contributions`, `data`, `results`, `limits`, `part`, `venue`, `short`). The paper moves to the first group and gets its own page.

**A DOI, PDF or code link is available.** Fill in `"doi"`, `"pdf"` or `"code"` for that paper. The link appears on its page.

**A new certificate.** Cover any ID or signature first. Save the full image as `src/assets/img/cert-name.webp` and a 720 px wide copy as `cert-name-thumb.webp`, then add an entry under `certificates`.

**A new CV.** Edit `tools/cv.html`, open it in Chrome, print it to PDF and save it over `src/assets/Shayondip-Mitra-CV.pdf`.

**A project got a repository or demo.** Fill in its `repo` or `demo` in `content/site.json`.

The GitHub section on the homepage appears by itself once the account has a public project repository. It reads GitHub directly, so there is nothing to update.

## Publish

Every change on the `main` branch is built and published to GitHub Pages by `.github/workflows/publish.yml`. Editing a file on github.com is enough; the site updates in a minute or two.

The same folder also works on Netlify: `netlify.toml` has the settings, and `src/netlify` has the headers and redirects.

## Fonts

Mona Sans and Newsreader, both under the SIL Open Font License. The licence files are in `src/assets/fonts`.
