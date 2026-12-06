{
  /* ---------- Hooke's hanging chain and its inverted arch ----------
     Simple statics. For vertical loads on a span L, the funicular shape is the
     simply-supported bending-moment diagram M(x) divided by the horizontal
     thrust H. Fixing the rise f gives H = Mmax / f. */
  const L = 12;            // span, m
  const Q = 2;             // self-weight, kN/m
  const N = 24;            // self-weight lumped at N-1 interior nodes
  const F_MAX = 4.5;       // largest rise on the slider, m
  const STEPS = [10, 20, 30];
  const DEFAULTS = [{ x: 3.0, w: 20 }, { x: 7.5, w: 10 }, { x: 9.6, w: 30 }];

  let loads = DEFAULTS.map(d => ({ ...d }));
  let rise = 3;
  let focusIdx = -1;
  let geo = null;          // last drawing transform, for pointer maths
  let rendering = false;   // ignore focusout caused by our own redraw

  const svg = document.getElementById("arch");
  const box = document.getElementById("fig");
  const riseIn = document.getElementById("rise");
  const out = id => document.getElementById(id);
  const fmt = (v, d = 0) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

  function solve() {
    const pts = [];
    for (let i = 1; i < N; i++) pts.push({ a: (i * L) / N, P: (Q * L) / N, self: true });
    loads.forEach((l, k) => pts.push({ a: l.x, P: l.w, k }));
    const endShare = (Q * L) / N / 2;   // self-weight of the half-segment at each end goes straight into the support
    const inner = pts.reduce((s, p) => s + p.P, 0);
    const RA = pts.reduce((s, p) => s + (p.P * (L - p.a)) / L, 0);
    const RB = inner - RA;
    const total = inner + 2 * endShare;
    const xs = [...new Set([0, L, ...pts.map(p => p.a)])].sort((a, b) => a - b);
    const M = x => RA * x - pts.reduce((s, p) => s + (p.a < x ? p.P * (x - p.a) : 0), 0);
    const curve = xs.map(x => ({ x, m: M(x) }));
    const mMax = Math.max(...curve.map(c => c.m));
    const H = mMax / rise;
    curve.forEach(c => { c.y = c.m / H; });           // depth below / height above the support line, m
    const depthAt = x => M(x) / H;
    const V = Math.max(RA, RB) + endShare;
    return { total, RA, RB, H, V, T: Math.hypot(H, V), curve, depthAt, nodes: pts.filter(p => p.self) };
  }

  function draw() {
    const W = box.clientWidth, Hh = box.clientHeight;
    if (!W || !Hh) return;
    const r = solve();
    const narrow = W < 520;
    const mx = narrow ? 50 : Math.max(64, W * 0.07);
    const ym = Math.round(Hh * 0.46);
    const s = Math.min((W - 2 * mx) / L, (ym - 28) / F_MAX, (Hh - ym - 58) / F_MAX);
    const x0 = (W - s * L) / 2;
    geo = { x0, s };
    const X = x => x0 + x * s;
    const archY = x => ym - x * s;   // x here is a height in m
    const chainY = d => ym + d * s;
    const sw = Math.max(9, Math.min(18, 0.34 * s));   // arch ring thickness, about 0.34 m

    const archPts = r.curve.map(c => `${X(c.x).toFixed(1)},${archY(c.y).toFixed(1)}`).join(" ");
    const chainPts = r.curve.map(c => `${X(c.x).toFixed(1)},${chainY(c.y).toFixed(1)}`).join(" ");

    // voussoir joints: short cuts across the ring at each self-weight node, normal to the line
    const joints = r.nodes.map(n => {
      const e = 0.05, y1 = r.depthAt(n.a - e), y2 = r.depthAt(n.a + e);
      const tx = 2 * e * s, ty = -(y2 - y1) * s, len = Math.hypot(tx, ty);
      const nx = -ty / len, ny = tx / len, h = sw / 2 + 0.5;
      const cx = X(n.a), cy = archY(r.depthAt(n.a));
      return `<line x1="${(cx - nx * h).toFixed(1)}" y1="${(cy - ny * h).toFixed(1)}" x2="${(cx + nx * h).toFixed(1)}" y2="${(cy + ny * h).toFixed(1)}"/>`;
    }).join("");

    const links = r.nodes.map(n => `<circle cx="${X(n.a).toFixed(1)}" cy="${chainY(r.depthAt(n.a)).toFixed(1)}" r="2.3"/>`).join("");

    const arrows = loads.map(l => {
      const cx = X(l.x), top = archY(r.depthAt(l.x)) - sw / 2 - 3, len = 14 + l.w * 0.9;
      return `<line x1="${cx}" y1="${top - len}" x2="${cx}" y2="${top - 6}"/><path d="M${cx - 5},${top - 8} L${cx},${top} L${cx + 5},${top - 8}Z"/>`;
    }).join("");

    const weights = loads.map((l, k) => {
      const cx = X(l.x), cy = chainY(r.depthAt(l.x));
      const bw = 18 + l.w * 0.5, bh = 16 + l.w * 0.35, top = cy + 12;
      return `<g class="wt" data-k="${k}" tabindex="0" role="slider" aria-label="Weight ${k + 1}" aria-valuemin="0.5" aria-valuemax="${L - 0.5}" aria-valuenow="${l.x.toFixed(1)}" aria-valuetext="${l.w} kN at ${fmt(l.x, 1)} m">
        <rect x="${cx - 22}" y="${cy - 6}" width="44" height="${bh + 26}" fill="transparent"/>
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${top}" stroke="var(--ink)" stroke-width="1.5"/>
        <rect class="box" x="${(cx - bw / 2).toFixed(1)}" y="${top}" width="${bw}" height="${bh.toFixed(1)}" fill="var(--ink)" stroke="var(--ink)"/>
        <text class="wl" x="${cx}" y="${(top + bh / 2 + 4).toFixed(1)}" text-anchor="middle">${l.w}</text></g>`;
    }).join("");

    const abut = (x, dir) => {
      const w = narrow ? 16 : 24, xa = dir < 0 ? x - w : x;
      return `<rect x="${xa}" y="${ym - 26}" width="${w}" height="52" fill="url(#hatch)" stroke="var(--ink)" stroke-width="1.5"/>`;
    };
    const thrust = (x, dir) => {
      const tip = x + dir * (narrow ? 22 : 34), y = ym - 36;
      return `<line x1="${x}" y1="${y}" x2="${tip - dir * 6}" y2="${y}"/><path d="M${tip - dir * 8},${y - 5} L${tip},${y} L${tip - dir * 8},${y + 5}Z"/>`;
    };

    const crown = r.curve.reduce((a, c) => (c.y > a.y ? c : a));
    const riseLabelX = X(crown.x) + (crown.x > L / 2 ? -10 : 10);

    svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
    rendering = true;
    svg.innerHTML = `
      <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--muted)" stroke-width="1.2"/></pattern></defs>
      <line x1="${X(0)}" y1="${ym}" x2="${X(L)}" y2="${ym}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="5 5"/>
      <line x1="${X(crown.x)}" y1="${ym}" x2="${X(crown.x)}" y2="${archY(crown.y) + sw / 2}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="2 3"/>
      <text x="${riseLabelX}" y="${ym - 8}" text-anchor="${crown.x > L / 2 ? "end" : "start"}">f = ${fmt(rise, 1)} m</text>
      <g stroke="var(--ink)" stroke-width="1.6" fill="var(--ink)">${arrows}</g>
      <polyline points="${archPts}" fill="none" stroke="var(--accent)" stroke-width="${sw}" stroke-linejoin="round"/>
      <g stroke="var(--sheet)" stroke-width="1.6">${joints}</g>
      <polyline points="${chainPts}" fill="none" stroke="var(--ink)" stroke-width="2"/>
      <g fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.4">${links}</g>
      ${abut(X(0), -1)}${abut(X(L), 1)}
      <g stroke="var(--accent)" stroke-width="2.4" fill="var(--accent)">${thrust(X(0) - (narrow ? 16 : 24), -1)}${thrust(X(L) + (narrow ? 16 : 24), 1)}</g>
      ${narrow ? "" : `<text x="${X(0) - 24 - 36}" y="${ym - 46}" text-anchor="start">H</text><text x="${X(L) + 24 + 36}" y="${ym - 46}" text-anchor="end">H</text>`}
      <text class="tag" x="14" y="24">Arch, in compression</text>
      <text class="tag" x="14" y="${Hh - 14}">Chain, in tension</text>
      <text x="${W - 14}" y="${Hh - 14}" text-anchor="end">${L} m span</text>
      ${weights}`;
    rendering = false;

    out("o-h").textContent = fmt(r.H);
    out("o-w").textContent = fmt(r.total);
    out("o-v").textContent = fmt(r.V);
    out("o-t").textContent = fmt(r.T);
    out("o-f").textContent = fmt(rise, 1);
    out("o-note").textContent = `At ${fmt(rise, 1)} m of rise each abutment is pushed outward by ${fmt(r.H)} kN. Halve the rise and that push doubles to ${fmt(2 * r.H)} kN.`;
    riseIn.style.setProperty("--p", `${((rise - 1.5) / 3) * 100}%`);
    document.getElementById("b-add").disabled = loads.length >= 5;
    document.getElementById("b-del").disabled = loads.length === 0;

    if (focusIdx >= 0) {
      const g = svg.querySelector(`.wt[data-k="${focusIdx}"]`);
      if (g) g.focus({ preventScroll: true });
    }
  }

  const clampX = x => Math.round(Math.min(L - 0.5, Math.max(0.5, x)) * 10) / 10;
  const cycle = k => { loads[k].w = STEPS[(STEPS.indexOf(loads[k].w) + 1) % STEPS.length]; };

  let drag = null;
  svg.addEventListener("pointerdown", e => {
    const g = e.target.closest(".wt");
    if (!g) return;
    e.preventDefault();
    const k = +g.dataset.k;
    drag = { k, sx: e.clientX, moved: false };
    focusIdx = k;
    svg.classList.add("dragging");
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", e => {
    if (!drag || !geo) return;
    if (Math.abs(e.clientX - drag.sx) > 4) drag.moved = true;
    if (!drag.moved) return;
    const rect = svg.getBoundingClientRect();
    loads[drag.k].x = clampX((e.clientX - rect.left - geo.x0) / geo.s);
    draw();
  });
  const end = () => {
    if (!drag) return;
    if (!drag.moved) cycle(drag.k);
    drag = null;
    svg.classList.remove("dragging");
    draw();
  };
  svg.addEventListener("pointerup", end);
  svg.addEventListener("pointercancel", end);
  svg.addEventListener("keydown", e => {
    const g = e.target.closest(".wt");
    if (!g) return;
    const k = +g.dataset.k;
    const step = e.shiftKey ? 1 : 0.25;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") loads[k].x = clampX(loads[k].x - step);
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") loads[k].x = clampX(loads[k].x + step);
    else if (e.key === "Enter" || e.key === " ") cycle(k);
    else return;
    e.preventDefault();
    focusIdx = k;
    draw();
  });
  svg.addEventListener("focusout", e => { if (!rendering && !drag && !svg.contains(e.relatedTarget)) focusIdx = -1; });

  riseIn.addEventListener("input", () => { rise = +riseIn.value; draw(); });
  document.getElementById("b-add").addEventListener("click", () => {
    if (loads.length >= 5) return;
    const xs = [0, ...loads.map(l => l.x).sort((a, b) => a - b), L];
    let best = 0;
    for (let i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] > xs[best + 1] - xs[best]) best = i - 1;
    loads.push({ x: clampX((xs[best] + xs[best + 1]) / 2), w: 10 });
    focusIdx = -1;
    draw();
  });
  document.getElementById("b-del").addEventListener("click", () => { loads.pop(); focusIdx = -1; draw(); });
  document.getElementById("b-reset").addEventListener("click", () => {
    loads = DEFAULTS.map(d => ({ ...d }));
    rise = 3; riseIn.value = "3"; focusIdx = -1;
    draw();
  });

  const figObserver = new ResizeObserver(() => draw());
  figObserver.observe(box);

  /* ---------- project filters ---------- */
  const filterBtns = document.querySelectorAll(".filters button");
  const rows = document.querySelectorAll("#projects > li");
  filterBtns.forEach(b => b.addEventListener("click", () => {
    filterBtns.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.f;
    rows.forEach(li => { li.hidden = f !== "all" && li.dataset.t !== f; });
  }));

  /* ---------- proof ladder: count projects on each rung ---------- */
  document.querySelectorAll("#ladder > li").forEach(li => {
    const n = [...rows].filter(r => r.dataset.rung === li.dataset.rung).length;
    li.querySelector("em").textContent = n;
    li.querySelector("em").setAttribute("aria-label", `${n} project${n === 1 ? "" : "s"}`);
    if (!n) li.classList.add("zero");
  });
}
