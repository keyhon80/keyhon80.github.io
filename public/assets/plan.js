// Renders public-map.json as a star chart. All text goes in through textContent, never innerHTML.
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const COLORS = { Career: "#8ea0ff", Proof: "#5fd0c8", Builds: "#b99bff", Trading: "#f0b660", Security: "#ff8a78", Leadership: "#6fd3a0", Languages: "#f08cc6", Ideas: "#9aa2ba" };
  const STATUS = { idea: "Charted", next: "Plotted", active: "In flight", paused: "Holding", done: "Landed" };
  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs, text) => { const n = document.createElement(tag); if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };
  const sv = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const color = (b) => COLORS[b] || COLORS.Ideas;
  // Progress only shows once there is some; a wall of 0% says less than the status does.
  const statusLine = (n) => STATUS[n.status] + (n.progress > 0 ? " · " + n.progress + "% of quests done" : "");
  let nodes = [], byId = {}, branches = {}, selected = null;

  fetch("../public-map.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(init)
    .catch(() => { $("chart-msg").textContent = "The chart couldn't load. Try refreshing the page."; $("stamp").textContent = "offline"; });

  function init(data) {
    nodes = (Array.isArray(data.nodes) ? data.nodes : []).filter((n) => n && typeof n.id === "string").map((n) => ({
      id: n.id, title: String(n.title || ""), label: String(n.label || ""), branch: COLORS[n.branch] ? n.branch : "Ideas", status: STATUS[n.status] ? n.status : "idea",
      star: !!n.star, hub: !!n.hub, x: Number(n.x) || 0, y: Number(n.y) || 0,
      progress: Math.max(0, Math.min(100, Number(n.progress) || 0)), text: String(n.text || ""), feeds: Array.isArray(n.feeds) ? n.feeds : []
    }));
    byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    branches = data.branches && typeof data.branches === "object" ? data.branches : {};
    $("stamp").textContent = "updated " + (typeof data.generated === "string" ? data.generated : "recently");
    drawChart(); drawLegend(); drawList();
  }

  // ---------- Chart ----------
  // A funnel that reads top to bottom: skills and interests at the top, then builds, then proof of
  // work, all narrowing into the résumé, with the career pipeline below it. Each area keeps its own
  // column inside its tier. Stars can be dragged; let go and they spring back to their place.
  const TIER = { Languages: 0, Trading: 0, Security: 0, Leadership: 0, Ideas: 0, Builds: 1, Proof: 2, Career: 4 };
  const TIER_ORDER = ["Leadership", "Languages", "Ideas", "Trading", "Security"]; // left to right in the top tier
  // Where a star goes in its row, when it matters more than where its links come from.
  const ROW_PLACE = { site: "middle", writeups: "end" };
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let sim = null;

  function drawChart() {
    const chart = $("chart"); chart.replaceChildren();
    if (!nodes.length) { chart.append(el("p", { style: "padding:20px;color:var(--muted)" }, "Nothing on the public chart yet.")); return; }
    const svg = sv("svg", { role: "group", "aria-label": "Star chart of goals, as a funnel from skills down to the résumé and career" });
    const defs = sv("defs", {});
    const grad = sv("linearGradient", { id: "funnel-fill", x1: "0", y1: "0", x2: "0", y2: "1" });
    grad.append(sv("stop", { offset: "0%", "stop-color": "#8ea0ff", "stop-opacity": "0.02" }), sv("stop", { offset: "70%", "stop-color": "#8ea0ff", "stop-opacity": "0.09" }), sv("stop", { offset: "100%", "stop-color": "#8ea0ff", "stop-opacity": "0.03" }));
    defs.append(grad);
    const funnel = sv("path", { class: "funnel", fill: "url(#funnel-fill)", "aria-hidden": "true" });
    const nameLayer = sv("g", { class: "areas", "aria-hidden": "true" });
    const edgeLayer = sv("g", { "aria-hidden": "true" }), starLayer = sv("g", {});
    svg.append(defs, funnel, nameLayer, edgeLayer, starLayer); chart.append(svg);
    chart.append(el("p", { class: "chart-hint", "aria-hidden": "true" }, "Drag a star to move it"));

    const hub = nodes.find((n) => n.hub) || null;
    // Career stars that feed nothing are where it ends, so they sit one tier lower.
    for (const n of nodes) {
      n.tier = n === hub ? 3 : (TIER[n.branch] != null ? TIER[n.branch] : 0);
      if (n.branch === "Career" && n !== hub && !n.feeds.some((f) => byId[f])) n.tier = 5;
    }

    const edges = [];
    for (const n of nodes) for (const t of n.feeds) {
      const m = byId[t]; if (!m || m === n) continue;
      const base = sv("path", { class: "edge", "data-a": n.id, "data-b": m.id });
      const flow = sv("path", { class: "edge-flow", "data-a": n.id, "data-b": m.id, stroke: color(n.branch) });
      // A link that climbs back up the funnel (the résumé pointing at this site) stays faint.
      if (m.tier < n.tier) { base.classList.add("back"); flow.classList.add("back"); }
      edgeLayer.append(base, flow);
      edges.push({ a: n, b: m, base, flow });
    }

    // Each tier looks like a stage of the sky: skill areas are small planets, builds and proof of
    // work are stars, the résumé is a galaxy, and where it all ends up is a black hole.
    const shade = sv("radialGradient", { id: "planet-shade", cx: "32%", cy: "30%", r: "75%" });
    shade.append(sv("stop", { offset: "0%", "stop-color": "#fff", "stop-opacity": "0.55" }), sv("stop", { offset: "38%", "stop-color": "#fff", "stop-opacity": "0" }), sv("stop", { offset: "100%", "stop-color": "#000", "stop-opacity": "0.6" }));
    const disk = sv("linearGradient", { id: "bh-disk", x1: "0", y1: "0", x2: "1", y2: "0" });
    disk.append(sv("stop", { offset: "0%", "stop-color": "#ff8a78" }), sv("stop", { offset: "50%", "stop-color": "#ffd9a0" }), sv("stop", { offset: "100%", "stop-color": "#8ea0ff" }));
    const bh = sv("radialGradient", { id: "bh-glow" });
    bh.append(sv("stop", { offset: "0%", "stop-color": "#000", "stop-opacity": "1" }), sv("stop", { offset: "42%", "stop-color": "#000", "stop-opacity": "1" }),
      sv("stop", { offset: "50%", "stop-color": "#ffc98a", "stop-opacity": "0.85" }), sv("stop", { offset: "66%", "stop-color": "#ff8a78", "stop-opacity": "0.32" }), sv("stop", { offset: "100%", "stop-color": "#ff8a78", "stop-opacity": "0" }));
    const gg = sv("radialGradient", { id: "galaxy-glow" });
    gg.append(sv("stop", { offset: "0%", "stop-color": "#dfe4ff", "stop-opacity": "0.55" }), sv("stop", { offset: "35%", "stop-color": "#8ea0ff", "stop-opacity": "0.25" }), sv("stop", { offset: "100%", "stop-color": "#8ea0ff", "stop-opacity": "0" }));
    defs.append(shade, disk, bh, gg);
    for (const n of nodes) {
      const kind = n === hub ? "galaxy" : n.tier === 5 ? "hole" : n.tier === 0 ? "planet" : "sun";
      const r = kind === "galaxy" ? 26 : kind === "hole" ? 15 : kind === "planet" ? (n.star ? 9 : 7.5) : (n.star ? 8 : 7), c = color(n.branch);
      const g = sv("g", { class: "star " + kind, tabindex: "0", role: "button", "data-id": n.id });
      g.setAttribute("aria-label", n.title + ", " + (branches[n.branch] || n.branch) + ", " + statusLine(n));
      // reach is how far the drawing spreads from its centre; labels and spacing go by it.
      const reach = drawBody(g, kind, r, c, n);
      const label = sv("text", { y: 5 }); label.textContent = n.label || n.title;
      g.append(label);
      Object.assign(n, { g, label, r: reach, kind, vx: 0, vy: 0, fixed: false, lw: 0, ph: (hashStr(n.id) % 628) / 100 });
      g.addEventListener("click", () => { if (sim && sim.justDragged) { sim.justDragged = false; return; } select(n.id); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(n.id); } });
      g.addEventListener("pointerenter", () => hot(n.id));
      g.addEventListener("pointerleave", () => hot(selected));
      g.addEventListener("pointerdown", (e) => startDrag(e, n));
      starLayer.append(g);
    }

    sim = { svg, chart, hub, edges, funnel, nameLayer, names: [], W: 1000, H: 700, s: 1, alpha: 0, drag: null, justDragged: false, visible: true, cw: 0 };
    layout(true);
    requestAnimationFrame(frame);
    if (document.fonts) document.fonts.ready.then(() => layout(false));
    if (window.ResizeObserver) new ResizeObserver(() => { if ((chart.clientWidth || 0) !== sim.cw) layout(false); }).observe(chart);
    if (window.IntersectionObserver) new IntersectionObserver((es) => { sim.visible = es[0].isIntersecting; }).observe(chart);
  }

  function drawBody(g, kind, r, c, n) {
    let reach = r;
    if (kind === "planet") {
      g.append(sv("circle", { r: r * 2.4, fill: c, opacity: 0.1, class: "halo" }));
      const tilt = -18 - (hashStr(n.id) % 20), ringed = hashStr(n.id) % 2 === 0;
      if (ringed) g.append(sv("path", { class: "planet-ring", d: ringArc(r, tilt, false), stroke: c, transform: "rotate(" + tilt + ")" }));
      g.append(sv("circle", { class: "core", r, fill: c }), sv("circle", { r, fill: "url(#planet-shade)", "pointer-events": "none" }));
      if (ringed) g.append(sv("path", { class: "planet-ring", d: ringArc(r, tilt, true), stroke: c, transform: "rotate(" + tilt + ")" }));
      reach = ringed ? r * 1.8 : r + 2;
    } else if (kind === "sun") {
      const s = r * 2.3;
      g.append(sv("circle", { r: r * 2.6, fill: c, opacity: 0.14, class: "halo" }));
      g.append(sv("path", { class: "sparkle", fill: c, d: "M0 " + -s + " Q0 0 " + s + " 0 Q0 0 0 " + s + " Q0 0 " + -s + " 0 Q0 0 0 " + -s + "Z" }));
      g.append(sv("circle", { class: "core", r: r * 0.62, fill: "#fff" }));
      reach = s * 0.8;
    } else if (kind === "galaxy") {
      g.append(sv("circle", { r: r * 1.5, fill: "url(#galaxy-glow)", class: "halo" }));
      const arms = sv("g", { class: "arms" });
      // Two spiral arms of small stars around a bright core.
      for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 26; i++) {
        const t = i / 25, a = arm * Math.PI + t * Math.PI * 2.3, rad = 5 + t * r * 1.05;
        const jitter = ((hashStr(n.id + arm + i) % 100) / 100 - 0.5) * 3;
        arms.append(sv("circle", { cx: (Math.cos(a) * (rad + jitter)).toFixed(2), cy: (Math.sin(a) * (rad + jitter) * 0.78).toFixed(2), r: (2.3 - t * 1.5).toFixed(2), fill: i % 4 ? c : "#fff", opacity: (1 - t * 0.6).toFixed(2) }));
      }
      g.append(arms, sv("circle", { r: 9, fill: "#cfd7ff", opacity: 0.35 }), sv("circle", { class: "core", r: 5.5, fill: "#fff" }));
      reach = 5 + r * 1.1;
    } else {
      // A dark centre ringed by bent light, with a glowing disk of matter spiralling in.
      g.append(sv("circle", { r: r * 2.3, fill: "url(#bh-glow)", class: "halo" }));
      g.append(sv("ellipse", { class: "disk", rx: r * 2.5, ry: r * 0.42, transform: "rotate(-10)", stroke: "url(#bh-disk)" }));
      g.append(sv("circle", { r: r + 2, fill: "none", stroke: "#ffe2b8", "stroke-width": 2, opacity: 0.95 }));
      g.append(sv("circle", { class: "core", r, fill: "#000" }));
      g.append(sv("path", { class: "disk front", d: "M" + (-r * 2.5) + " 0 A" + r * 2.5 + " " + r * 0.42 + " 0 0 0 " + r * 2.5 + " 0", transform: "rotate(-10)", stroke: "url(#bh-disk)" }));
      reach = r * 2.4;
    }
    if (n.progress > 0) { g.append(sv("circle", { class: "ring", r: r + 5, stroke: c, transform: "rotate(-90)", "stroke-dasharray": (2 * Math.PI * (r + 5) * n.progress / 100) + " 9999" })); reach = Math.max(reach, r + 6); }
    return reach;
  }

  // Half of a planet's tilted ring: the back half is drawn under the planet, the front half over it.
  function ringArc(r, tilt, front) {
    const rx = r * 1.9, ry = r * 0.5;
    return "M" + (-rx) + " 0 A" + rx + " " + ry + " 0 0 " + (front ? 0 : 1) + " " + rx + " 0";
  }

  // How many stars of the same list feed into this one, directly or through others.
  function depthIn(n, list, seen) {
    seen = seen || new Set([n.id]);
    let d = 0;
    for (const m of list) if (m.feeds.includes(n.id) && !seen.has(m.id)) { seen.add(m.id); d = Math.max(d, 1 + depthIn(m, list, seen)); }
    return d;
  }

  function hashStr(t) { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }

  function measure() {
    for (const n of nodes) { try { n.lw = n.label.getComputedTextLength(); } catch (e) { n.lw = (n.label.textContent || "").length * 7.5; } }
  }
  // Width of a star and its label, which sits to its right.
  const span = (n) => n.r * 2 + 10 + n.lw;

  // Works out every star's place. The chart's height follows the layout, so nothing is squeezed.
  function layout(first) {
    const { chart, svg } = sim, cw = chart.clientWidth || 800;
    const s = Math.max(0.6, Math.min(1, cw / 1000)), W = cw / s;
    const fs = Math.round(14 / Math.max(s, 0.8));
    for (const n of nodes) n.label.setAttribute("font-size", n.hub ? fs + 3 : fs);
    measure();
    const ROW = fs * 2.9, GAP = fs * 2.2, COLGAP = fs * 1.7, TOP = fs * 3.4;
    sim.nameLayer.replaceChildren(); sim.names = [];

    // Group the stars of each tier into columns, one per area (in a set order for the top tier).
    const tiers = [...new Set(nodes.map((n) => n.tier))].sort((a, b) => a - b);
    for (const n of nodes) n.tx = null;
    let y = TOP;
    const bands = [];
    for (const t of tiers) {
      const inTier = nodes.filter((n) => n.tier === t);
      const areas = [...new Set(inTier.map((n) => n.branch))].sort((a, b) => (TIER_ORDER.indexOf(a) + 99) % 99 - (TIER_ORDER.indexOf(b) + 99) % 99);
      // Several areas side by side: each is a column with its stars stacked. One area: its stars sit in a row.
      // Inside a column, a star that feeds another star of the same column goes above it.
      const order = (list) => list.slice().sort((p, q) => depthIn(p, list) - depthIn(q, list));
      let cols;
      if (areas.length > 1) cols = areas.map((b) => ({ b, stars: order(inTier.filter((n) => n.branch === b)) }));
      else {
        // A row of stars is ordered by where the stars feeding them sit, so the links cross less.
        const feeders = (n) => nodes.filter((m) => m.tier < t && m.feeds.includes(n.id) && m.tx != null);
        const bary = (n) => { const f = feeders(n); return f.length ? f.reduce((v, m) => v + m.tx, 0) / f.length : 0; };
        cols = inTier.map((n, i) => ({ b: n.branch, stars: [n], k: bary(n), i })).sort((p, q) => p.k - q.k || p.i - q.i);
        const ends = cols.filter((c) => ROW_PLACE[c.stars[0].id] === "end"), mids = cols.filter((c) => ROW_PLACE[c.stars[0].id] === "middle");
        cols = cols.filter((c) => !ends.includes(c) && !mids.includes(c));
        cols.splice(Math.ceil((cols.length + ends.length) / 2) - (ends.length ? 0 : 0), 0, ...mids);
        cols.push(...ends);
      }
      cols.forEach((c) => { c.w = Math.max(...c.stars.map(span)); c.h = c.stars.length; });
      // Wrap columns onto more lines if they don't fit across (on a phone).
      const lines = []; let line = [], lineW = 0;
      for (const c of cols) {
        if (line.length && lineW + COLGAP + c.w > W - 40) { lines.push(line); line = []; lineW = 0; }
        lineW += (line.length ? COLGAP : 0) + c.w; line.push(c);
      }
      if (line.length) lines.push(line);
      const named = areas.length > 1 || (t !== 3 && !(t === 5 && tiers.includes(4)));
      const bandTop = y;
      let maxHalf = 0;
      for (const ln of lines) {
        if (named) y += fs * 1.5; // room for the area names above the stars
        const total = ln.reduce((v, c) => v + c.w, 0) + COLGAP * (ln.length - 1);
        let x = -total / 2;
        for (const c of ln) {
          c.stars.forEach((n, i) => { n.tx = n === sim.hub ? 0 : x + n.r; n.ty = y + i * ROW; });
          if (named && (areas.length > 1 || c === ln[0])) {
            const label = areas.length > 1 ? c : { b: c.b, w: total };
            const cx = areas.length > 1 ? x + c.w / 2 : 0;
            const t2 = sv("text", { class: "area-name", fill: color(label.b), "text-anchor": "middle", x: cx.toFixed(1), y: (y - fs * 1.35).toFixed(1) });
            t2.textContent = branches[label.b] || label.b; sim.nameLayer.append(t2);
          }
          x += c.w + COLGAP;
        }
        maxHalf = Math.max(maxHalf, total / 2);
        y += (Math.max(...ln.map((c) => c.h)) - 1) * ROW + GAP + ROW * 0.4;
      }
      bands.push({ top: bandTop, bottom: y - GAP * 0.6, half: maxHalf + fs * 1.6 });
      y += GAP * 0.6;
    }
    // The résumé sits in the middle of its tier.
    const H = y + fs;
    Object.assign(sim, { W, H, s, cw, fs });
    chart.style.height = Math.round(H * s) + "px";
    svg.setAttribute("viewBox", [-W / 2, 0, W, H].join(" "));

    // The funnel behind the stars: each tier's width, narrowing into the résumé and out again.
    const pts = bands.map((b, i) => ({ y1: b.top - (i ? 0 : fs), y2: b.bottom, half: Math.min(W / 2 - 6, b.half) }));
    // Above the résumé each tier is at least as wide as the ones below it, so the shape only narrows.
    const neck = tiers.indexOf(3);
    for (let i = neck - 1; i >= 0; i--) pts[i].half = Math.max(pts[i].half, pts[i + 1].half);
    let d = "M" + (-pts[0].half) + " " + pts[0].y1 + " L" + pts[0].half + " " + pts[0].y1;
    pts.forEach((p, i) => { const q = pts[i + 1]; d += " L" + p.half + " " + p.y2; if (q) d += " C" + p.half + " " + (p.y2 + q.y1) / 2 + " " + q.half + " " + (p.y2 + q.y1) / 2 + " " + q.half + " " + q.y1; });
    const last = pts[pts.length - 1]; d += " L" + (-last.half) + " " + last.y2;
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i], q = pts[i - 1]; d += " L" + (-p.half) + " " + p.y1; if (q) d += " C" + (-p.half) + " " + (q.y2 + p.y1) / 2 + " " + (-q.half) + " " + (q.y2 + p.y1) / 2 + " " + (-q.half) + " " + q.y2; }
    sim.funnel.setAttribute("d", d + " Z");

    for (const n of nodes) if (first || !sim.drag) { if (first) { n.x = n.tx; n.y = n.ty - 30; } }
    sim.alpha = 1;
  }

  function box(n) {
    const h = Math.max(n.r + 6, 12);
    return { x1: n.x - n.r - 4, x2: n.x + n.r + 10 + n.lw, y1: n.y - h, y2: n.y + h };
  }

  function tick() {
    const a = sim.alpha;
    for (const n of nodes) { if (n.fixed) continue; n.vx += (n.tx - n.x) * 0.09; n.vy += (n.ty - n.y) * 0.09; }
    // Linked stars tug a little at each other, so dragging one moves its neighbours.
    if (sim.drag) for (const e of sim.edges) {
      const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, rest = Math.hypot(e.b.tx - e.a.tx, e.b.ty - e.a.ty), d = Math.hypot(dx, dy) || 1;
      const f = (d - rest) * 0.012, fx = (dx / d) * f, fy = (dy / d) * f;
      e.a.vx += fx; e.a.vy += fy; e.b.vx -= fx; e.b.vy -= fy;
    }
    for (const n of nodes) {
      if (n.fixed) { n.vx = n.vy = 0; continue; }
      n.vx *= 0.72; n.vy *= 0.72; n.x += n.vx; n.y += n.vy;
    }
    const still = nodes.every((n) => Math.abs(n.x - n.tx) < 0.2 && Math.abs(n.y - n.ty) < 0.2);
    sim.alpha = sim.drag ? 1 : still ? 0 : a;
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!sim.visible && !sim.drag) return;
    if (sim.alpha > 0) tick();
    draw(reduceMotion ? 0 : t);
  }

  function draw(t) {
    const amp = t ? 1.6 : 0;
    for (const n of nodes) {
      const drift = n.hub || n.fixed ? 0 : amp;
      n.px = n.x + Math.sin(t * 0.0004 + n.ph) * drift; n.py = n.y + Math.cos(t * 0.00034 + n.ph * 1.3) * drift;
      n.g.setAttribute("transform", "translate(" + n.px.toFixed(1) + " " + n.py.toFixed(1) + ")");
      n.label.setAttribute("x", n.r + 8);
    }
    // Links fall downward like a waterfall: they leave a star heading down and arrive heading down.
    for (const e of sim.edges) {
      const x0 = e.a.px, y0 = e.a.py, x3 = e.b.px, y3 = e.b.py;
      let d;
      if (e.a.tier < 3 && e.b.tier > 3) {
        // A link that skips past the résumé runs down the outside of the funnel instead of through it.
        const side = x0 >= 0 ? 1 : -1, sx = side * (sim.W / 2 - 14);
        d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " C" + sx.toFixed(1) + " " + y0.toFixed(1) + " " + sx.toFixed(1) + " " + y3.toFixed(1) + " " + x3.toFixed(1) + " " + y3.toFixed(1);
      } else if (y3 > y0 + 4) { const k = (y3 - y0) * 0.55; d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " C" + x0.toFixed(1) + " " + (y0 + k).toFixed(1) + " " + x3.toFixed(1) + " " + (y3 - k).toFixed(1) + " " + x3.toFixed(1) + " " + y3.toFixed(1); }
      else { const side = x3 >= x0 ? 1 : -1, out = Math.max(60, Math.abs(y3 - y0) * 0.5) * side; d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " C" + (x0 + out).toFixed(1) + " " + y0.toFixed(1) + " " + (x3 + out).toFixed(1) + " " + y3.toFixed(1) + " " + x3.toFixed(1) + " " + y3.toFixed(1); }
      e.base.setAttribute("d", d); e.flow.setAttribute("d", d);
    }
  }

  function toChart(e) {
    const m = sim.svg.getScreenCTM(); if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function startDrag(e, n) {
    if (e.button != null && e.button !== 0) return;
    const p = toChart(e); if (!p) return;
    const g = n.g, ox = n.x - p.x, oy = n.y - p.y, sx = e.clientX, sy = e.clientY;
    let moved = false;
    g.setPointerCapture && g.setPointerCapture(e.pointerId);
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      if (!moved) { moved = true; n.fixed = true; sim.drag = n; g.classList.add("dragging"); sim.chart.classList.add("dragged"); }
      const q = toChart(ev); if (!q) return;
      n.x = q.x + ox; n.y = q.y + oy;
      const bx = box(n), mx = sim.W / 2 - 6; // keep the star and its label in the frame
      if (bx.x1 < -mx) n.x += -mx - bx.x1; if (bx.x2 > mx) n.x -= bx.x2 - mx;
      if (bx.y1 < 4) n.y += 4 - bx.y1; if (bx.y2 > sim.H - 4) n.y -= bx.y2 - (sim.H - 4);
      sim.alpha = 1;
    };
    const up = () => {
      g.removeEventListener("pointermove", move); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up);
      if (moved) { n.fixed = false; sim.drag = null; sim.justDragged = true; g.classList.remove("dragging"); sim.alpha = 1; setTimeout(() => { sim.justDragged = false; }, 0); }
    };
    g.addEventListener("pointermove", move); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  }

  function hot(id) {
    document.querySelectorAll(".chart .edge, .chart .edge-flow").forEach((p) => p.classList.toggle("hot", !!id && (p.dataset.a === id || p.dataset.b === id)));
  }

  function select(id) {
    selected = id; const n = byId[id]; if (!n) return;
    const related = new Set([id, ...n.feeds, ...nodes.filter((m) => m.feeds.includes(id)).map((m) => m.id)]);
    document.querySelectorAll(".chart .star").forEach((g) => { g.classList.toggle("sel", g.dataset.id === id); g.classList.toggle("dim", !related.has(g.dataset.id)); });
    hot(id);
    const d = $("detail"), c = color(n.branch); d.replaceChildren(); d.style.setProperty("--c", c);
    const k = el("div", { class: "hud", style: "color:" + c }, (branches[n.branch] || n.branch) + " · " + STATUS[n.status]);
    d.append(k, el("h3", null, (n.star ? "★ " : "") + n.title), el("p", null, n.text || "No public notes yet."));
    if (n.progress > 0) {
      const meter = el("div", { class: "meter", role: "img", "aria-label": n.progress + "% done" }); const fill = el("i"); fill.style.width = n.progress + "%"; meter.append(fill);
      d.append(meter, el("small", { class: "mono", style: "color:var(--muted)" }, n.progress + "% of quests complete"));
    }
    const out = n.feeds.map((f) => byId[f]).filter(Boolean);
    if (out.length) {
      const row = el("div", { style: "display:flex;flex-wrap:wrap;gap:6px;margin-top:6px" });
      row.append(el("span", { style: "color:var(--muted);font-size:13px;align-self:center" }, "Feeds into"));
      out.forEach((m) => { const b = el("button", { type: "button", class: "btn", style: "padding:4px 10px;font-size:13px" }, m.title); b.addEventListener("click", () => select(m.id)); row.append(b); });
      d.append(row);
    }
  }

  function drawLegend() {
    const used = [...new Set(nodes.map((n) => n.branch))];
    $("legend").replaceChildren(...used.map((b) => { const s = el("span"); const i = el("i"); i.style.setProperty("--c", color(b)); s.append(i, document.createTextNode(branches[b] || b)); return s; }));
  }

  function drawList() {
    const used = [...new Set(nodes.map((n) => n.branch))];
    $("list").replaceChildren(...used.map((b) => {
      const wrap = el("div"); wrap.style.setProperty("--c", color(b));
      const h = el("h3"); h.append(el("i"), document.createTextNode(branches[b] || b));
      const ul = el("ul");
      nodes.filter((n) => n.branch === b).forEach((n) => {
        const li = el("li", { class: "panel" });
        const btn = el("button", { type: "button", class: "pick" });
        btn.append(el("b", null, (n.star ? "★ " : "") + n.title), el("span", null, n.text), el("small", null, statusLine(n)));
        btn.addEventListener("click", () => { select(n.id); $("chart").scrollIntoView({ behavior: "smooth", block: "center" }); });
        li.append(btn); ul.append(li);
      });
      wrap.append(h, ul); return wrap;
    }));
  }
})();
