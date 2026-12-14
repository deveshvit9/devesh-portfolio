# Devesh Srivastava — Portfolio Website

A responsive, zero-dependency personal portfolio built from Devesh Srivastava's resume, tailored for **Data Engineering** and **Google Cloud Platform (GCP) Architecture**.

## Files

- `index.html` — Semantic sections covering Summary, Interactive Pipeline Topology, Experience (Ericsson), Projects, Technical Skills, Certifications, Competitive Programming, Achievements, Education, and Contact.
- `styles.css` — Dark-first technical theme with a Light/Dark toggle, responsive grid layouts, and a print stylesheet (`Print / Save PDF`).
- `script.js` — Interactive pipeline stage inspector, skill category filtering, `Cmd/Ctrl + K` quick navigation palette, clipboard copy with toast notifications, and `mailto:` draft composer.

## Local Preview

- **Quickest:** Open `index.html` directly in any web browser (no build step or server required).
- **Local HTTP server** (if Python/Node is installed):
  ```bash
  python3 -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## Deployment

Because there is no build step, you can deploy this folder directly to:

- **GitHub Pages** (push to a repository and enable Pages from the root branch)
- **Cloudflare Pages / Netlify / Vercel** (select static site with no build command and `.` as the output directory)
