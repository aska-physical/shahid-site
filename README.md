# shahid-site

Personal site for Shahid Arifuddin: civil engineer, carbon-fibre structural repair, and his own open research, published on [the Dock](https://dock.askaconsult.com/).

Plain static HTML, CSS and JavaScript. There is no build step and no framework, so it can be served as-is by GitHub Pages or any static host.

```
index.html        the whole page
assets/site.css   styles (light and dark follow the visitor's system setting)
assets/site.js    the live hanging-chain / arch figure
favicon.svg       the arch mark
CNAME             www.shahid.askaconsult.com
```

## Sections

The page is written in Shahid's own voice, in the spirit of [ahraz.askaconsult.com](https://ahraz.askaconsult.com/).

1. **Hello.** "Shape follows the load", a short first-person introduction and an at-a-glance card.
2. **01 / The idea.** A live drawing of Hooke's hanging chain and the arch it becomes when flipped. Drag a weight, tap it to make it heavier, or change the rise; the thrust, reactions and arch force update from simple statics (shape = bending-moment diagram ÷ horizontal thrust).
3. **02 / What I work by.** Five working beliefs.
4. **The room behind the work.** ASKA as a family firm: ASKA Physical (sourcing, consulting, open industry research) beside Ahraz's ASKA Digital.
5. **03 / The road so far.** Places along the way, headline figures and the career timeline.
6. **04 / Things I'm building.** Four featured research projects and the other six, linked to the Dock.
7. **05 / Now.** A dated snapshot of where attention is.
8. **Contact** and footer.

## Keeping it current

- Update the **Now** section and its date (`05 / Now · Month Year`) whenever priorities shift.
- Project figures mirror the Dock's plugin files (`*-dock.js` in `aska-physical/dock`). When a project's status changes, update its tag (for example `Floors · Lab-tested`) in `index.html`.
- To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Publishing

Served by GitHub Pages from `main` at www.shahid.askaconsult.com (see `CNAME`).
