// Star map hero: a slow solar system where each planet is a mission on the page.
// The canvas is decorative; the "Navigate" buttons are the accessible way in.
(function () {
  "use strict";
  // Section reveal runs first, so content can never stay hidden if anything below fails.
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add("in"));

  const canvas = document.getElementById("sky");
  const hero = document.getElementById("top");
  const readout = document.getElementById("readout");
  const consoleEl = document.getElementById("console");
  if (!canvas || !hero) return;
  const ctx = canvas.getContext("2d");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Planets come from the page itself, so the sky and the content can never drift apart.
  const planets = Array.from(document.querySelectorAll("[data-planet]")).map((el, i) => ({
    el, name: el.dataset.planet, color: el.dataset.color || "#7fd6ff",
    orbit: Number(el.dataset.orbit) || i + 1, size: Number(el.dataset.size) || 8,
    angle: (i * 2.399) % (Math.PI * 2), // golden-angle spread so no two start together
    x: 0, y: 0, r: 0, front: true
  }));

  // sun.y is the orbit centre; sun.dy is the soft bob drawn on top of it
  let w = 0, h = 0, dpr = 1, stars = [], sun = { x: 0, y: 0, r: 0, dy: 0 }, rx = 0, ryScale = 0.36;
  const launch = document.getElementById("sun-launch");
  let launchTimer = 0, overSun = false;
  let hover = null, selected = null, warp = 0, running = false, last = 0, visible = true;
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };

  function resize() {
    const rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width; h = rect.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = w < 760;
    ryScale = narrow ? 0.42 : 0.36;
    // On a phone the solar system gets the space above the text (style.css reserves it),
    // so it never sits on top of the name or the buttons.
    const first = narrow && hero.querySelector(".hero-inner > *");
    const space = first ? Math.max(120, first.getBoundingClientRect().top - rect.top - 12) : h;
    sun.x = narrow ? w * 0.5 : w * 0.66;
    sun.y = narrow ? space * 0.52 : h * 0.4;
    sun.r = narrow ? 16 : 26;
    const room = narrow ? Math.min(w * 0.44, (space * 0.46) / ryScale) : Math.min(w * 0.34, h * 0.9);
    const outer = Math.max(...planets.map((p) => p.orbit), planets.length);
    rx = room / (outer + 1.6);
    const count = Math.min(420, Math.round((w * h) / 4200));
    stars = Array.from({ length: count }, () => {
      const z = Math.random();
      return { x: Math.random() * w, y: Math.random() * h, z, s: 0.4 + z * 1.2, a: 0.25 + z * 0.65, p: Math.random() * Math.PI * 2 };
    });
    // A faint Milky Way band from bottom left to top right, behind the solar system
    const x0 = -0.05 * w, y0 = 0.95 * h, x1 = 1.05 * w, y1 = 0.05 * h;
    bandAng = Math.atan2(y1 - y0, x1 - x0); bandLen = Math.hypot(x1 - x0, y1 - y0);
    const nx = -Math.sin(bandAng), ny = Math.cos(bandAng), spread = 0.06 * Math.hypot(w, h);
    band = Array.from({ length: Math.round(count * 4) }, () => {
      const u = Math.random(), off = gauss() * spread * (Math.random() < 0.55 ? 0.45 : 1);
      return { x: x0 + (x1 - x0) * u + nx * off, y: y0 + (y1 - y0) * u + ny * off, a: 0.18 + Math.random() * 0.55, s: Math.random() < 0.07 ? 1.4 : 0.7, warm: Math.random() < 0.25 };
    });
    place(0);
    if (!running) draw(performance.now());
  }

  function place(dt) {
    for (const p of planets) {
      const R = rx * (p.orbit + 1.6);
      // Kepler-ish: outer planets move slower. Inner orbit is about 70s, outer about 5 minutes.
      if (dt) p.angle += (dt / 1000) * (0.09 / Math.pow(p.orbit, 0.75));
      p.x = sun.x + Math.cos(p.angle) * R;
      p.y = sun.y + Math.sin(p.angle) * R * ryScale;
      p.front = Math.sin(p.angle) >= 0;
      p.r = p.size * (p.front ? 1.08 : 0.9);
    }
  }

  let band = [], bandAng = 0, bandLen = 0;
  function gauss() { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
  function drawBand() {
    const px = parallax.x * 5, py = parallax.y * 4;
    // Three soft layers: a wide violet haze, a bright core, and a dark dust lane down the middle
    const glow = (scaleY, dy, stops) => {
      ctx.save(); ctx.translate(w / 2 + px, h / 2 + py); ctx.rotate(bandAng); ctx.translate(0, dy); ctx.scale(1, scaleY);
      const R = bandLen * 0.6, g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      for (const [o, c] of stops) g.addColorStop(o, c);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    };
    glow(0.3, 0, [[0, "rgba(150, 120, 255, 0.12)"], [0.5, "rgba(90, 120, 230, 0.05)"], [1, "rgba(90, 120, 230, 0)"]]);
    glow(0.11, 0, [[0, "rgba(255, 236, 246, 0.22)"], [0.45, "rgba(200, 170, 255, 0.09)"], [1, "rgba(200, 170, 255, 0)"]]);
    glow(0.03, h * 0.012, [[0, "rgba(4, 6, 13, 0.45)"], [0.6, "rgba(4, 6, 13, 0.15)"], [1, "rgba(4, 6, 13, 0)"]]);
    for (const s of band) { ctx.globalAlpha = s.a; ctx.fillStyle = s.warm ? "#ffe9f4" : "#e8ecff"; ctx.fillRect(s.x + px, s.y + py, s.s, s.s); }
    ctx.globalAlpha = 1;
  }

  function drawStars(t) {
    const cx = sun.x, cy = sun.y;
    drawBand();
    for (const s of stars) {
      const px = s.x + parallax.x * s.z * 14, py = s.y + parallax.y * s.z * 10;
      const tw = motion.matches ? 1 : 0.85 + 0.15 * Math.sin(t / 2400 + s.p); // barely-there shimmer
      ctx.globalAlpha = s.a * tw;
      if (warp > 0.02) {
        const dx = px - cx, dy = py - cy, k = warp * 0.18 * (0.4 + s.z);
        ctx.strokeStyle = "#dfe9ff"; ctx.lineWidth = s.s;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx * k, py + dy * k); ctx.stroke();
      } else {
        ctx.fillStyle = s.z > 0.85 ? "#fff6e4" : "#dfe9ff";
        ctx.fillRect(px, py, s.s, s.s);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawOrbits() {
    ctx.lineWidth = 1;
    for (const p of planets) {
      const R = rx * (p.orbit + 1.6), on = p === hover || p === selected;
      ctx.strokeStyle = on ? hexA(p.color, 0.45) : "rgba(150, 170, 230, 0.13)";
      ctx.setLineDash(on ? [] : [2, 6]);
      ctx.beginPath(); ctx.ellipse(sun.x, sun.y, R, R * ryScale, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawSun(t) {
    // A slow, soft bob (about 4 seconds per cycle) and a gentle breath in the halo. Still under reduced motion.
    const still = motion.matches;
    sun.dy = still ? 0 : Math.sin(t / 650) * sun.r * 0.22;
    const breathe = still ? 1 : 1 + 0.05 * Math.sin(t / 650 + 1.2), lift = overSun ? 1.08 : 1;
    const x = sun.x, y = sun.y + sun.dy, R = sun.r * lift;
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 6 * breathe);
    g.addColorStop(0, overSun ? "rgba(255, 224, 160, 0.7)" : "rgba(255, 214, 140, 0.55)"); g.addColorStop(0.25, "rgba(255, 170, 80, 0.16)"); g.addColorStop(1, "rgba(255, 150, 60, 0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 6 * breathe, 0, Math.PI * 2); ctx.fill();
    const c = ctx.createRadialGradient(x - R * 0.3, y - R * 0.3, 0, x, y, R);
    c.addColorStop(0, "#fffbe8"); c.addColorStop(0.5, "#ffd27a"); c.addColorStop(1, "#f08a3c");
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
    if (launch) { launch.style.left = x + "px"; launch.style.top = y + R + 16 + "px"; }
  }

  function drawPlanet(p) {
    const on = p === hover || p === selected;
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * (on ? 4 : 2.6));
    glow.addColorStop(0, hexA(p.color, on ? 0.45 : 0.25)); glow.addColorStop(1, hexA(p.color, 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (on ? 4 : 2.6), 0, Math.PI * 2); ctx.fill();
    // Lit from the sun's side
    const ang = Math.atan2(sun.y - p.y, sun.x - p.x);
    const lx = p.x + Math.cos(ang) * p.r * 0.45, ly = p.y + Math.sin(ang) * p.r * 0.45;
    const body = ctx.createRadialGradient(lx, ly, 0, p.x, p.y, p.r);
    body.addColorStop(0, "#ffffff"); body.addColorStop(0.3, p.color); body.addColorStop(1, shade(p.color));
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    if (on || w >= 760) {
      ctx.font = (on ? "600 14px " : "500 12px ") + '"IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = on ? "#ffffff" : "rgba(200, 210, 240, 0.62)";
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(on ? p.name.toUpperCase() : p.name, p.x + p.r + 8, p.y);
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    drawStars(t);
    drawOrbits();
    const back = planets.filter((p) => !p.front).sort((a, b) => a.y - b.y);
    const front = planets.filter((p) => p.front).sort((a, b) => a.y - b.y);
    back.forEach(drawPlanet); drawSun(t || performance.now()); front.forEach(drawPlanet);
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min(64, t - (last || t)); last = t;
    for (const s of stars) { s.x -= (dt / 1000) * (2 + s.z * 6); if (s.x < -2) s.x += w + 4; } // slow cruise to the left
    parallax.x += (parallax.tx - parallax.x) * 0.04; parallax.y += (parallax.ty - parallax.y) * 0.04;
    if (warp > 0) warp = Math.max(0, warp - dt / 700);
    place(dt); draw(t);
    requestAnimationFrame(frame);
  }
  function setRunning() {
    const should = visible && !document.hidden && !motion.matches;
    if (should && !running) { running = true; last = 0; requestAnimationFrame(frame); }
    else if (!should && running) { running = false; }
    if (!running) draw(performance.now());
  }

  // ----- Interaction -----
  function pick(mx, my) {
    let best = null, bd = Infinity;
    for (const p of planets) { const d = Math.hypot(mx - p.x, my - p.y); if (d < p.r + 14 && d < bd) { best = p; bd = d; } }
    return best;
  }
  // Hovering the sun reveals the "Enter ship mode" button just below it.
  const nearSun = (mx, my) => Math.hypot(mx - sun.x, my - (sun.y + sun.dy)) < sun.r * 2.4;
  function showLaunch() { if (!launch) return; clearTimeout(launchTimer); launch.classList.add("on"); }
  function hideLaunchSoon() {
    if (!launch) return; clearTimeout(launchTimer);
    launchTimer = setTimeout(() => { if (!launch.matches(":hover, :focus-visible")) launch.classList.remove("on"); }, 1400);
  }
  if (launch) {
    launch.addEventListener("pointerenter", showLaunch);
    launch.addEventListener("pointerleave", hideLaunchSoon);
    launch.addEventListener("blur", hideLaunchSoon);
  }
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    parallax.tx = (mx / w - 0.5) * 2; parallax.ty = (my / h - 0.5) * 2;
    if (e.target !== canvas) { if (hover) { hover = null; canvas.style.cursor = ""; if (!running) draw(0); } return; }
    const p = pick(mx, my), sunNow = !p && nearSun(mx, my);
    if (sunNow !== overSun) { overSun = sunNow; if (sunNow) showLaunch(); else hideLaunchSoon(); if (!running) draw(0); }
    if (p !== hover) { hover = p; if (!running) draw(0); }
    canvas.style.cursor = p || sunNow ? "pointer" : "";
  });
  hero.addEventListener("pointerleave", () => { if (overSun) { overSun = false; hideLaunchSoon(); if (!running) draw(0); } });
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, p = pick(mx, my);
    if (!p && nearSun(mx, my) && launch) { launch.click(); return; } // clicking the sun itself launches too
    select(p);
  });
  // Ship mode launches from the sun, so it needs to know where the sun is on screen.
  window.SkyMap = { sunScreen() { const r = canvas.getBoundingClientRect(); return { x: r.left + sun.x, y: r.top + sun.y + sun.dy }; } };

  function select(p) {
    selected = p || null;
    consoleEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(!!p && b.dataset.name === p.name)));
    if (!p) { readout.hidden = true; if (!running) draw(0); return; }
    const el = p.el;
    const kicker = el.querySelector(".kicker, .hud"), title = el.querySelector("h3, h2"), body = el.querySelector("p"), badge = el.querySelector(".badge");
    readout.replaceChildren();
    const k = document.createElement("div"); k.className = "hud"; k.style.color = p.color; k.textContent = kicker ? kicker.textContent : "Mission";
    const t = document.createElement("h3"); t.textContent = title ? title.textContent : p.name;
    const d = document.createElement("p"); d.textContent = body ? body.textContent : "";
    readout.append(k, t);
    if (badge) { const b = document.createElement("span"); b.className = badge.className; b.style.justifySelf = "start"; b.textContent = badge.textContent; readout.append(b); }
    readout.append(d);
    const go = document.createElement("a"); go.href = "#" + el.id; go.textContent = "Fly to mission →";
    go.addEventListener("click", (ev) => { ev.preventDefault(); flyTo(p); });
    readout.append(go);
    readout.hidden = false;
    if (!running) draw(0);
  }
  function flyTo(p) {
    if (!motion.matches) warp = 1;
    document.querySelectorAll(".mission.target").forEach((m) => m.classList.remove("target"));
    if (p.el.classList.contains("mission")) p.el.classList.add("target");
    setTimeout(() => {
      p.el.scrollIntoView({ behavior: motion.matches ? "auto" : "smooth", block: "start" });
      const h = p.el.querySelector("h3, h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    }, motion.matches ? 0 : 380);
  }

  for (const p of planets) {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.name = p.name; b.style.setProperty("--c", p.color); b.setAttribute("aria-pressed", "false");
    const dot = document.createElement("i"); dot.setAttribute("aria-hidden", "true");
    b.append(dot, document.createTextNode(p.name));
    b.addEventListener("click", () => { if (selected === p) flyTo(p); else select(p); });
    consoleEl.append(b);
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && selected) select(null); });

  // ----- Helpers -----
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
  function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(v * 0.28); return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")"; }

  // ----- Lifecycle -----
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; setRunning(); }).observe(hero);
  document.addEventListener("visibilitychange", setRunning);
  motion.addEventListener("change", setRunning);
  resize(); setRunning();
})();
