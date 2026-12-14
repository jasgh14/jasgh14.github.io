# Junaid Asghar | Vortex Folio

Static GitHub Pages portfolio. Serve the repository root with a local HTTP server, for example `python -m http.server 8080`. No build step is required.

## Navigation

The homepage and all sections live in index.html. Direct links use hash routes so refreshing works on GitHub Pages.

- /#/work
- /#/projects/leaf-diagnosis
- /#/projects/plantops
- /#/projects/e-commerce
- /#/cv
- /#/contact

The original projects.html, cv.html and contact.html URLs forward to their sections. The CV download uses assets/JunaidAsgharCV.pdf. The contact form opens a mail draft. Image processing runs locally in the browser.

## Editing

- index.html holds the portfolio copy, links, controls and project examples.
- assets/css/folio.css contains typography and the main layout. The two folio stylesheets in assets/css/pages cover project demos and interior pages.
- The deferred scripts in assets/js share a scope and run in order. folio-particles.js sets up the renderer, shapes and skills data. folio-work.js runs the homepage demos. folio-scenes.js manages scene selection. folio-pages.js handles navigation and individual page interactions.
- Local fonts and licences are in assets/fonts. The earlier styles and scripts remain available for the existing 404 page.

## Quick checks

Open each project on desktop and mobile and check keyboard navigation, reduced motion, the CV download and the contact links.

On the plant disease page, the confidence cut-off defaults to 75%. All scores at or above the cut-off turn blue. The readout identifies the lowest qualifying score in this sample.

| Cut-off | Readout |
| --- | --- |
| 0–9% | Healthy |
| 10–19% | Late blight |
| 20–72% | Early blight |
| 73–100% | Unknown |
