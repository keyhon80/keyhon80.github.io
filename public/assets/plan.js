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

  function drawChart() {
    const chart = $("chart"); chart.replaceChildren();
    if (!nodes.length) { chart.append(el("p", { style: "padding:20px;color:var(--muted)" }, "Nothing on the public chart yet.")); return; }
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const n of nodes) { x1 = Math.min(x1, n.x); y1 = Math.min(y1, n.y); x2 = Math.max(x2, n.x); y2 = Math.max(y2, n.y); }
    const pad = 70;
    // First guess; fit() replaces it once the labels can be measured.
    const svg = sv("svg", { viewBox: [x1 - pad, y1 - pad, x2 - x1 + pad * 2 + 330, y2 - y1 + pad * 2].join(" "), role: "group", "aria-label": "Star chart of goals" });
    const edges = sv("g", {}), stars = sv("g", {});
    for (const n of nodes) for (const t of n.feeds) {
      const m = byId[t]; if (!m) continue;
      const mx = (n.x + m.x) / 2 + (m.y - n.y) * 0.12, my = (n.y + m.y) / 2 - (m.x - n.x) * 0.12; // gentle curve
      edges.append(sv("path", { class: "edge", d: "M" + n.x + " " + n.y + " Q" + mx + " " + my + " " + m.x + " " + m.y, "data-a": n.id, "data-b": m.id, "vector-effect": "non-scaling-stroke" }));
    }
    for (const n of nodes) {
      const r = n.hub ? 22 : n.star ? 16 : 13, c = color(n.branch);
      const g = sv("g", { class: "star", tabindex: "0", role: "button", "data-id": n.id, transform: "translate(" + n.x + " " + n.y + ")" });
      g.setAttribute("aria-label", n.title + ", " + statusLine(n));
      g.append(sv("circle", { r: r * 2.4, fill: c, opacity: n.hub ? 0.16 : 0.1 }));
      const ring = sv("circle", { class: "ring", r: r + 7, stroke: c, transform: "rotate(-90)", "stroke-dasharray": (2 * Math.PI * (r + 7) * n.progress / 100) + " 9999" });
      if (n.progress > 0) g.append(ring);
      g.append(sv("circle", { class: "core", r, fill: c }));
      const label = sv("text", { x: r + 14, y: 11, "font-size": n.hub ? 34 : 28 }); label.textContent = n.label || n.title;
      g.append(label);
      g.addEventListener("click", () => select(n.id));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(n.id); } });
      g.addEventListener("pointerenter", () => hot(n.id));
      g.addEventListener("pointerleave", () => hot(selected));
      stars.append(g);
    }
    svg.append(edges, stars); chart.append(svg);
    fit(svg);
    if (document.fonts) document.fonts.ready.then(() => fit(svg)); // web fonts change label widths
  }

  // Sizes the viewBox to everything drawn, so long labels near the edge are never cut off.
  // Labels are measured even where the phone layout hides them, so a selected star's label fits too.
  function fit(svg) {
    const labels = svg.querySelectorAll("text");
    labels.forEach((t) => { t.style.display = "block"; });
    const b = svg.getBBox();
    labels.forEach((t) => { t.style.display = ""; });
    if (!b.width || !b.height) return;
    const pad = 24;
    svg.setAttribute("viewBox", [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2].join(" "));
  }

  function hot(id) {
    document.querySelectorAll(".chart .edge").forEach((p) => p.classList.toggle("hot", !!id && (p.dataset.a === id || p.dataset.b === id)));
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
