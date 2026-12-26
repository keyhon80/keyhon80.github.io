// Deep-space backdrop for the page below the hero. Three layers of stars drift at different
// speeds as you scroll (parallax), stretch into short streaks on a fast scroll, and a soft nebula
// eases toward each section's colour. Calm by design: it only animates while the page is moving,
// and under prefers-reduced-motion the stars stay put and colours change without easing.
(function () {
  "use strict";
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.className = "space"; canvas.setAttribute("aria-hidden", "true");
  const backdrop = document.querySelector(".backdrop");
  if (backdrop) backdrop.after(canvas); else document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const topbar = document.querySelector(".topbar");

  // Far, middle and near stars: further layers are dimmer, smaller and slower.
  const LAYERS = [
    { speed: 0.06, size: 0.8, alpha: 0.35, share: 0.5 },
    { speed: 0.16, size: 1.1, alpha: 0.55, share: 0.32 },
    { speed: 0.32, size: 1.7, alpha: 0.8, share: 0.18 }
  ];
  // Nebula colour per section, matching each section's accent on the page
  const TINT = { highlights: "#7fd6ff", journey: "#b59bff", work: "#f0b660", credentials: "#6fd3a0", about: "#f08cc6", comms: "#7fd6ff" };
  const CLOUDS = [[0.84, 0.28, 0.6, 0.13], [0.1, 0.76, 0.55, 0.09], [0.55, 1.05, 0.45, 0.06]]; // x, y, radius (x viewport height), alpha

  let w = 0, h = 0, dpr = 1, stars = [], sections = [], raf = 0, lastY = window.scrollY, vel = 0, measureTimer = 0;
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const tint = hex("#7fd6ff");
  // A faint Milky Way: a diagonal band of fine stars and soft light that drifts with the far layer.
  const BAND_SPEED = LAYERS[0].speed;
  let band = [], bandAng = 0, bandLen = 0;
  function gauss() { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const total = Math.min(520, Math.round((w * h) / 2600));
    stars = [];
    LAYERS.forEach((L, li) => {
      for (let i = 0; i < total * L.share; i++) {
        stars.push({ x: Math.random() * w, y: Math.random() * h, l: li, a: 0.6 + Math.random() * 0.4, warm: Math.random() < 0.12 });
      }
    });
    const x0 = -0.08 * w, y0 = 0.92 * h, x1 = 1.08 * w, y1 = 0.08 * h;
    bandAng = Math.atan2(y1 - y0, x1 - x0); bandLen = Math.hypot(x1 - x0, y1 - y0);
    const nx = -Math.sin(bandAng), ny = Math.cos(bandAng), spread = 0.055 * Math.hypot(w, h);
    band = [];
    for (let i = 0; i < Math.round(total * 2.6); i++) {
      const u = Math.random(), off = gauss() * spread * (Math.random() < 0.55 ? 0.45 : 1); // a brighter, tighter core
      band.push({ x: x0 + (x1 - x0) * u + nx * off, y: y0 + (y1 - y0) * u + ny * off, a: 0.25 + Math.random() * 0.5, s: Math.random() < 0.08 ? 1.3 : 0.7 });
    }
    measure();
  }
  function measure() {
    const sy = window.scrollY;
    sections = Array.from(document.querySelectorAll("main section.block[id]")).map((e) => ({ y: e.getBoundingClientRect().top + sy, c: hex(TINT[e.id] || "#7fd6ff") }));
    kick();
  }

  function frame() {
    raf = 0;
    const y = window.scrollY, still = motion.matches;
    vel += (y - lastY - vel) * 0.25; lastY = y; // smoothed pixels per frame
    let target = hex("#7fd6ff");
    for (const s of sections) if (y + h * 0.5 >= s.y) target = s.c;
    let busy = Math.abs(vel) > 0.05;
    for (let i = 0; i < 3; i++) {
      const d = target[i] - tint[i];
      if (Math.abs(d) > 0.5) { tint[i] += still ? d : d * 0.04; busy = true; } else tint[i] = target[i];
    }
    draw(y, still);
    const max = document.documentElement.scrollHeight - h;
    if (topbar) topbar.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
    if (busy && !still) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  function draw(y, still) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const rgb = tint.map(Math.round).join(",");
    CLOUDS.forEach(([cx, cy, cr, a], i) => {
      const px = cx * w, py = cy * h + (still ? 0 : Math.sin(y / 1600 + i * 2) * h * 0.06), R = cr * Math.max(w, h);
      const g = ctx.createRadialGradient(px, py, 0, px, py, R);
      g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    drawBand(still ? 0 : y * BAND_SPEED, rgb);
    const v = still ? 0 : Math.max(-20, Math.min(20, vel));
    for (const s of stars) {
      const L = LAYERS[s.l];
      const sy = still ? s.y : (((s.y - y * L.speed) % h) + h) % h;
      // A short, faint streak trailing behind the direction of travel: a hint of speed, not rain
      const len = Math.min(6, Math.abs(v) * L.speed * 0.6);
      ctx.globalAlpha = L.alpha * s.a * (len > 1 ? 0.6 : 1);
      ctx.fillStyle = s.warm ? "#fff1d6" : "#dfe9ff";
      if (len > 1) ctx.fillRect(s.x, v > 0 ? sy : sy - len, L.size * 0.8, len + L.size);
      else ctx.fillRect(s.x, sy, L.size, L.size);
    }
    ctx.globalAlpha = 1;
  }

  // The band repeats every screen height, so it can scroll forever without a seam.
  function drawBand(by, rgb) {
    const off = ((by % h) + h) % h;
    for (const dy of [-off - h, -off, h - off]) {
      for (const [sy, a0, a1] of [[0.26, 0.07, 0.035], [0.1, 0.13, 0.05]]) { // wide haze, then the brighter core
        ctx.save(); ctx.translate(w / 2, h / 2 + dy); ctx.rotate(bandAng); ctx.scale(1, sy);
        const R = bandLen * 0.62, g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
        g.addColorStop(0, "rgba(236, 226, 255, " + a0 + ")"); g.addColorStop(0.4, "rgba(" + rgb + ", " + a1 + ")"); g.addColorStop(1, "rgba(" + rgb + ", 0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    ctx.fillStyle = "#e8ecff";
    for (const s of band) { ctx.globalAlpha = s.a * 0.75; ctx.fillRect(s.x, (((s.y - by) % h) + h) % h, s.s, s.s); }
    ctx.globalAlpha = 1;
  }

  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", resize);
  motion.addEventListener("change", kick);
  // Sections move when panels reveal or fonts load, so re-measure when the page changes size
  new ResizeObserver(() => { clearTimeout(measureTimer); measureTimer = setTimeout(measure, 200); }).observe(document.body);
  resize();
})();
