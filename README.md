# shahid-site

Personal site for Shahid Arifuddin: civil engineer, carbon-fibre structural repair, and his own open research, published on [the Dock](https://dock.askaconsult.com/).

Plain static HTML, CSS and JavaScript. There is no build step and no framework, so it can be served as-is by GitHub Pages or any static host.

```
index.html        the whole page
assets/site.css   styles (light and dark follow the visitor's system setting)
assets/site.js    the live hanging-chain / arch figure, project filters, proof-ladder counts
favicon.svg       the arch mark
```

## Sections

1. **Hero.** "Shape follows the load", with a live drawing of Hooke's hanging chain and the arch it becomes when flipped. Drag a weight, tap it to make it heavier, or change the rise; the thrust, reactions and arch force update from simple statics (shape = bending-moment diagram ÷ horizontal thrust).
2. **Journey.** Career timeline and headline figures from the resume.
3. **Research.** The ten `aska-physical` projects, with a headline figure, the Dock's proof level and links to each Dock page and repo. Filterable by theme.
4. **Method.** Software proposes, rigs verify, engineers sign; the proof ladder, with counts derived from the project list.
5. **On the bench.** The open tests that would move each project up the ladder.
6. **Contact** and footer.

## Keeping it current

- Project figures and proof levels mirror the Dock's plugin files (`*-dock.js` in `aska-physical/dock`). When a project moves up a rung, change its `data-rung` attribute in `index.html`; the meter and the ladder counts update themselves.
- To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Publishing

To serve it at a subdomain like the other ASKA sites (for example `shahid.askaconsult.com`), enable GitHub Pages on `main`, add a `CNAME` file containing the domain, and point a DNS CNAME record at `aska-physical.github.io`.
