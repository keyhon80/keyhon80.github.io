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
  // Each area (branch) gets its own part of the sky around the résumé, which sits at the centre.
  // A small physics loop keeps every star near its area, pulls linked stars together and pushes
  // stars and their labels apart. Stars can be dragged; let go and the chart settles again.
  // Angles are in degrees, clockwise from the right (90 is straight down).
  const AREA_ANGLE = { Builds: 200, Trading: 245, Security: 292, Leadership: 335, Languages: 22, Ideas: 52, Career: 90, Proof: 150 };
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let sim = null;

  function drawChart() {
    const chart = $("chart"); chart.replaceChildren();
    if (!nodes.length) { chart.append(el("p", { style: "padding:20px;color:var(--muted)" }, "Nothing on the public chart yet.")); return; }
    const svg = sv("svg", { role: "group", "aria-label": "Star chart of goals, grouped by area" });
    const defs = sv("defs", {}), areaLayer = sv("g", { class: "areas", "aria-hidden": "true" });
    const edgeLayer = sv("g", { "aria-hidden": "true" }), starLayer = sv("g", {});
    svg.append(defs, areaLayer, edgeLayer, starLayer); chart.append(svg);
    chart.append(el("p", { class: "chart-hint", "aria-hidden": "true" }, "Drag a star to move it"));

    const hub = nodes.find((n) => n.hub) || null;
    const used = [...new Set(nodes.map((n) => n.branch))];
    // Areas without a set angle share the gaps evenly.
    const free = used.filter((b) => AREA_ANGLE[b] == null);
    free.forEach((b, i) => { AREA_ANGLE[b] = 30 + (i * 300) / Math.max(free.length, 1); });

    // Soft glow and name for each area. Areas made only of the hub get none.
    const areas = used.filter((b) => nodes.some((n) => n.branch === b && n !== hub)).map((b) => {
      const id = "area-" + b.replace(/\W/g, "");
      const grad = sv("radialGradient", { id });
      grad.append(sv("stop", { offset: "0%", "stop-color": color(b), "stop-opacity": "0.16" }), sv("stop", { offset: "100%", "stop-color": color(b), "stop-opacity": "0" }));
      defs.append(grad);
      const glow = sv("circle", { fill: "url(#" + id + ")" });
      const name = sv("text", { class: "area-name", fill: color(b), "text-anchor": "middle" }); name.textContent = branches[b] || b;
      areaLayer.append(glow, name);
      return { b, glow, name, x: 0, y: 0, r: 0 };
    });

    // One base line and one moving "flow" line per link, pointing the way the star feeds.
    const edges = [];
    for (const n of nodes) for (const t of n.feeds) {
      const m = byId[t]; if (!m || m === n) continue;
      const base = sv("path", { class: "edge", "data-a": n.id, "data-b": m.id });
      const flow = sv("path", { class: "edge-flow", "data-a": n.id, "data-b": m.id, stroke: color(n.branch) });
      edgeLayer.append(base, flow);
      edges.push({ a: n, b: m, base, flow, same: n.branch === m.branch });
    }

    for (const n of nodes) {
      const r = n.hub ? 12 : n.star ? 9 : 7, c = color(n.branch);
      const g = sv("g", { class: "star", tabindex: "0", role: "button", "data-id": n.id });
      g.setAttribute("aria-label", n.title + ", " + (branches[n.branch] || n.branch) + ", " + statusLine(n));
      g.append(sv("circle", { r: r * 2.6, fill: c, opacity: n.hub ? 0.18 : 0.12, class: "halo" }));
      if (n.progress > 0) g.append(sv("circle", { class: "ring", r: r + 4, stroke: c, transform: "rotate(-90)", "stroke-dasharray": (2 * Math.PI * (r + 4) * n.progress / 100) + " 9999" }));
      g.append(sv("circle", { class: "core", r, fill: c }));
      const label = sv("text", { y: 5 }); label.textContent = n.label || n.title;
      g.append(label);
      Object.assign(n, { g, label, r, vx: 0, vy: 0, fixed: false, side: 1, lw: 0, ph: (hashStr(n.id) % 628) / 100 });
      g.addEventListener("click", () => { if (sim && sim.justDragged) { sim.justDragged = false; return; } select(n.id); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(n.id); } });
      g.addEventListener("pointerenter", () => hot(n.id));
      g.addEventListener("pointerleave", () => hot(selected));
      g.addEventListener("pointerdown", (e) => startDrag(e, n));
      starLayer.append(g);
    }

    sim = { svg, chart, hub, areas, edges, W: 1000, H: 640, s: 1, alpha: 1, drag: null, justDragged: false, raf: 0, visible: true, t: 0 };
    size(true);
    settle(420);
    frame(0);
    if (document.fonts) document.fonts.ready.then(() => { measure(); sim.alpha = Math.max(sim.alpha, 0.4); });
    if (window.ResizeObserver) new ResizeObserver(() => { if (size(false)) sim.alpha = Math.max(sim.alpha, 0.5); }).observe(chart);
    if (window.IntersectionObserver) new IntersectionObserver((es) => { sim.visible = es[0].isIntersecting; }).observe(chart);
  }

  function hashStr(t) { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }

  // The viewBox follows the chart's size in pixels, so text stays readable on a phone.
  function size(first) {
    const { chart, svg } = sim, cw = chart.clientWidth || 800, ch = chart.clientHeight || 520;
    const s = Math.max(0.62, Math.min(1, cw / 980));
    const W = cw / s, H = ch / s;
    if (!first && Math.abs(W - sim.W) < 1 && Math.abs(H - sim.H) < 1) return false;
    Object.assign(sim, { W, H, s });
    svg.setAttribute("viewBox", [-W / 2, -H / 2, W, H].join(" "));
    const fs = Math.round(14 / Math.max(s, 0.8));
    for (const n of nodes) n.label.setAttribute("font-size", n.hub ? fs + 3 : fs);
    sim.areas.forEach((a) => a.name.setAttribute("font-size", Math.round(10.5 / Math.max(s, 0.8))));
    measure();
    // Areas sit on an oval that matches the chart's shape, so a tall phone chart uses its height too.
    const Rx = W * 0.34, Ry = H * 0.36;
    for (const n of nodes) {
      const ang = (AREA_ANGLE[n.branch] * Math.PI) / 180, k = n.branch === "Career" ? 0.75 : 1;
      n.ax = n.hub ? 0 : Math.cos(ang) * Rx * k; n.ay = n.hub ? 0 : Math.sin(ang) * Ry * k;
      if (first) { const j = hashStr(n.id); n.x = n.ax + ((j % 97) - 48); n.y = n.ay + (((j >> 7) % 97) - 48); }
    }
    return true;
  }

  function measure() {
    for (const n of nodes) { try { n.lw = n.label.getComputedTextLength(); } catch (e) { n.lw = (n.label.textContent || "").length * 7.5; } }
  }

  // The box a star and its label take up, for keeping them apart and inside the frame.
  function box(n) {
    const h = Math.max(n.r + 6, 12), pad = 6, w = n.lw + n.r + 12;
    return n.side > 0 ? { x1: n.x - n.r - pad, x2: n.x + w + pad, y1: n.y - h, y2: n.y + h }
                      : { x1: n.x - w - pad, x2: n.x + n.r + pad, y1: n.y - h, y2: n.y + h };
  }

  function tick() {
    const { hub, edges, W, H } = sim, a = sim.alpha;
    const R = Math.min(W * 0.36, H * 0.38);
    for (const n of nodes) {
      // Labels sit on the outer side of each star, so they never run across the centre.
      if (n.x < -24) n.side = -1; else if (n.x > 24) n.side = 1; else if (n === hub) n.side = 1;
      if (n === hub) continue;
      n.vx += (n.ax - n.x) * 0.018 * a; n.vy += (n.ay - n.y) * 0.018 * a;
    }
    for (const e of edges) {
      const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.hypot(dx, dy) || 1;
      const want = e.same ? R * 0.42 : R * 0.95, k = (e.same ? 0.03 : 0.006) * a;
      const f = (d - want) * k, fx = (dx / d) * f, fy = (dy / d) * f;
      e.a.vx += fx; e.a.vy += fy; e.b.vx -= fx; e.b.vy -= fy;
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const p = nodes[i], q = nodes[j];
      let dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy;
      if (d2 < 1) { dx = 1; dy = 0; d2 = 1; }
      const d = Math.sqrt(d2), f = Math.min(6, (5200 * a) / d2), fx = (dx / d) * f, fy = (dy / d) * f;
      p.vx -= fx; p.vy -= fy; q.vx += fx; q.vy += fy;
      // Stars and labels may not overlap.
      const A = box(p), B = box(q);
      const ox = Math.min(A.x2, B.x2) - Math.max(A.x1, B.x1), oy = Math.min(A.y2, B.y2) - Math.max(A.y1, B.y1);
      if (ox > 0 && oy > 0) {
        if (oy < ox) { const m = (oy / 2) * (dy >= 0 ? 1 : -1) * 0.6; p.vy -= m; q.vy += m; }
        else { const m = (ox / 2) * (dx >= 0 ? 1 : -1) * 0.6; p.vx -= m; q.vx += m; }
      }
    }
    const mx = W / 2 - 14, my = H / 2 - 14;
    for (const n of nodes) {
      if (n === hub) { n.x = 0; n.y = 0; n.vx = n.vy = 0; continue; }
      if (n.fixed) { n.vx = n.vy = 0; continue; }
      n.vx *= 0.78; n.vy *= 0.78;
      n.x += Math.max(-24, Math.min(24, n.vx)); n.y += Math.max(-24, Math.min(24, n.vy));
      const b = box(n);
      if (b.x1 < -mx) n.x += -mx - b.x1; if (b.x2 > mx) n.x -= b.x2 - mx;
      if (b.y1 < -my) n.y += -my - b.y1; if (b.y2 > my) n.y -= b.y2 - my;
    }
    sim.alpha = Math.max(sim.drag ? 0.35 : 0, a * 0.985);
  }

  function settle(steps) { for (let i = 0; i < steps; i++) { sim.alpha = Math.max(sim.alpha, 0.25); tick(); } sim.alpha = 0.05; }

  function frame(t) {
    sim.raf = requestAnimationFrame(frame);
    if (!sim.visible && !sim.drag) return;
    if (sim.alpha > 0.004) tick();
    draw(reduceMotion ? 0 : t);
  }

  // Draws everything where the physics put it, plus a slow drift so the sky never sits dead still.
  function draw(t) {
    const amp = t ? 2.4 : 0;
    for (const n of nodes) {
      const drift = n.hub || n.fixed ? 0 : amp;
      n.px = n.x + Math.sin(t * 0.00042 + n.ph) * drift; n.py = n.y + Math.cos(t * 0.00036 + n.ph * 1.3) * drift;
      n.g.setAttribute("transform", "translate(" + n.px.toFixed(1) + " " + n.py.toFixed(1) + ")");
      const lx = n.side > 0 ? n.r + 8 : -(n.r + 8);
      n.label.setAttribute("x", lx); n.label.setAttribute("text-anchor", n.side > 0 ? "start" : "end");
    }
    for (const e of sim.edges) {
      const x0 = e.a.px, y0 = e.a.py, x3 = e.b.px, y3 = e.b.py, dx = x3 - x0, dy = y3 - y0, len = Math.hypot(dx, dy) || 1;
      const bend = Math.min(60, len * 0.16), nx = -dy / len * bend, ny = dx / len * bend;
      const d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " C" + (x0 + dx * 0.33 + nx).toFixed(1) + " " + (y0 + dy * 0.33 + ny).toFixed(1) + " " + (x0 + dx * 0.67 + nx).toFixed(1) + " " + (y0 + dy * 0.67 + ny).toFixed(1) + " " + x3.toFixed(1) + " " + y3.toFixed(1);
      e.base.setAttribute("d", d); e.flow.setAttribute("d", d);
    }
    for (const a of sim.areas) {
      const own = nodes.filter((n) => n.branch === a.b && n !== sim.hub);
      const cx = own.reduce((v, n) => v + n.px, 0) / own.length, cy = own.reduce((v, n) => v + n.py, 0) / own.length;
      const spread = Math.max(...own.map((n) => Math.hypot(n.px - cx, n.py - cy)));
      a.x += (cx - a.x) * 0.2; a.y += (cy - a.y) * 0.2; a.r += (spread + 110 - a.r) * 0.2;
      a.glow.setAttribute("cx", a.x.toFixed(1)); a.glow.setAttribute("cy", a.y.toFixed(1)); a.glow.setAttribute("r", a.r.toFixed(1));
      // The area's name sits just outside its stars, on the side away from the centre.
      const top = Math.min(...own.map((n) => n.py)), bottom = Math.max(...own.map((n) => n.py));
      const below = a.y > 40, ny = below ? bottom + 34 : top - 26;
      a.name.setAttribute("x", a.x.toFixed(1)); a.name.setAttribute("y", Math.max(-sim.H / 2 + 18, Math.min(sim.H / 2 - 10, ny)).toFixed(1));
    }
  }

  function toChart(e) {
    const m = sim.svg.getScreenCTM(); if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function startDrag(e, n) {
    if (n === sim.hub || (e.button != null && e.button !== 0)) return;
    const p = toChart(e); if (!p) return;
    const g = n.g, ox = n.x - p.x, oy = n.y - p.y, sx = e.clientX, sy = e.clientY;
    let moved = false;
    g.setPointerCapture && g.setPointerCapture(e.pointerId);
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      if (!moved) { moved = true; n.fixed = true; sim.drag = n; g.classList.add("dragging"); sim.chart.classList.add("dragged"); }
      const q = toChart(ev); if (!q) return;
      n.x = q.x + ox; n.y = q.y + oy;
      const bx = box(n), mx = sim.W / 2 - 8, my = sim.H / 2 - 8; // keep the star and its label in the frame
      if (bx.x1 < -mx) n.x += -mx - bx.x1; if (bx.x2 > mx) n.x -= bx.x2 - mx;
      if (bx.y1 < -my) n.y += -my - bx.y1; if (bx.y2 > my) n.y -= bx.y2 - my;
      sim.alpha = Math.max(sim.alpha, 0.5);
    };
    const up = () => {
      g.removeEventListener("pointermove", move); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up);
      if (moved) { n.fixed = false; sim.drag = null; sim.justDragged = true; g.classList.remove("dragging"); sim.alpha = Math.max(sim.alpha, 0.6); setTimeout(() => { sim.justDragged = false; }, 0); }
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
