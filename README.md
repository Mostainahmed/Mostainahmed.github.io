# mostainahmed.github.io

My portfolio site. Plain HTML, CSS and JavaScript, served by GitHub Pages. No build step.

- `index.html` — the main page
- `work/` — one page per case study
- `hero.js` — the nearest-neighbour demo in the hero (demo data only)
- `site.js` — builds the email link in the browser
- `cv/` — web CVs (no phone number). Rebuild them from the private career repo:
  `node career/cv/make-pdf.js --web <path-to-this-repo>/cv`
- `fonts/` — Schibsted Grotesk, self-hosted (SIL Open Font License, see `fonts/OFL.txt`)

Run locally: `python3 -m http.server 8765`, then open http://localhost:8765
