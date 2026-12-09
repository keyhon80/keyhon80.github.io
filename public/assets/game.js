// Ship mode: fly a small ship over the portfolio itself.
// The ship chases your pointer in any direction and fires on its own. Enemies slip out from
// behind the page's panels, and every few kills you level up and choose an upgrade. The ship
// evolves as you level. Everything is drawn in code: no network requests and no assets, so it
// works offline. Game rules live in createGame() with no DOM, so they can be balance-tested in Node.
(function (root) {
  "use strict";

  const TAU = Math.PI * 2;
  const CFG = {
    hp: 100, hitInv: 0.5, regenDelay: 3.5, regen: 2.4,
    speed: 300, accel: 6, turn: 10,
    fireEvery: 0.21, bulletSpeed: 660, bulletLife: 0.9,
    boostMul: 2.2, boostTime: 0.3, boostCd: 2.2,
    grace: 2.5, pickupLife: 14, magnet: 80,
    killsFor: (lvl) => 4 + lvl * 3,       // kills needed to clear level lvl
    tierAt: [1, 4, 8, 12],                 // the ship evolves at these levels
    tierNames: ["Scout", "Interceptor", "Falcon", "Dreadnought"],
    shipR: [10, 12, 14, 16],
    bossEvery: 5
  };
  const ACCENT = ["#7fd6ff", "#b59bff", "#6fd3a0", "#ffd27a"];

  const UPGRADES = [
    { id: "twin", name: "Twin cannons", text: "+1 forward barrel", max: 4 },
    { id: "rate", name: "Rapid fire", text: "Shoot 18% faster", max: 6 },
    { id: "dmg", name: "Heavy rounds", text: "+1 damage on every hit", max: 6 },
    { id: "rail", name: "Rail accelerator", text: "Faster shots that fly further", max: 4 },
    { id: "pierce", name: "Piercing rounds", text: "Shots pass through +1 target", max: 3 },
    { id: "flank", name: "Flank guns", text: "Side guns, then a tail gun", max: 2 },
    { id: "drones", name: "Escort drone", text: "+1 drone orbiting your ship", max: 4 },
    { id: "missile", name: "Seeker missiles", text: "Homing missiles, faster each rank", max: 4 },
    { id: "thrust", name: "Ion thrusters", text: "Fly 12% faster, boost recharges sooner", max: 4 },
    { id: "hull", name: "Hull plating", text: "+25 max hull and a full repair", max: 5 },
    { id: "regen", name: "Nanorepair", text: "Hull regenerates 60% faster", max: 4 },
    { id: "magnet", name: "Tractor beam", text: "Pull power-ups from further away", max: 3 }
  ];
  const REPAIR = { id: "repair", name: "Field repair", text: "Restore your hull to full", max: Infinity };

  const FOES = {
    rock: { hp: [0, 1, 2, 3], r: [0, 12, 20, 30], pts: [0, 35, 20, 10], dmg: [0, 7, 11, 15], color: "#8a96c0", drop: 0.03 },
    shard: { hp: 5, r: 17, pts: 90, dmg: 10, color: "#ffd27a", drop: 0.6 },
    seeker: { hp: 2, r: 11, pts: 40, dmg: 12, color: "#ff8a78", drop: 0.07, speed: 150 },
    gunner: { hp: 7, r: 17, pts: 70, dmg: 14, color: "#f08cc6", drop: 0.15, speed: 90 },
    warden: { hp: 80, r: 46, pts: 600, dmg: 24, color: "#b59bff", drop: 1, speed: 45 }
  };
  const PICKUPS = {
    shield: { name: "Shield", color: "#7fd6ff", w: 0.25 },
    over: { name: "Overdrive", color: "#f0b660", w: 0.3 },
    repair: { name: "Repair", color: "#6fd3a0", w: 0.3 },
    nova: { name: "Nova", color: "#b59bff", w: 0.15 }
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function turn(cur, want, step) {
    const d = (((want - cur + Math.PI) % TAU) + TAU) % TAU - Math.PI;
    return Math.abs(d) <= step ? want : cur + Math.sign(d) * step;
  }

  // opts: { w, h (viewport), docW, docH, sources: [{x,y,w,h}] in page coords, camY, start: {x,y}, rand, lowFx }
  function createGame(opts) {
    const rand = opts.rand || Math.random;
    const fxMul = opts.lowFx ? 0.4 : 1;
    const s = {
      t: 0, score: 0, kills: 0, level: 1, xp: 0, need: CFG.killsFor(1), over: false, choosing: null, queue: 0,
      view: { w: opts.w, h: opts.h }, doc: { w: opts.docW || opts.w, h: Math.max(opts.docH || 0, opts.h) },
      sources: opts.sources || [], camY: opts.camY || 0,
      up: {}, bullets: [], foes: [], shots: [], missiles: [], pickups: [], sparks: [], texts: [], rings: [], drones: [],
      events: [], spawnIn: CFG.grace, nextBoss: CFG.bossEvery, shotN: 0, droneA: 0, nextId: 1, mSide: 1, lowFx: !!opts.lowFx
    };
    const st = opts.start || { x: s.view.w / 2, y: s.camY + s.view.h / 2 };
    s.ship = { x: st.x, y: st.y, vx: 0, vy: -140, a: -Math.PI / 2, hp: CFG.hp, maxHp: CFG.hp, inv: 1.2, calm: 0,
      boostT: 0, boostCd: 0, fireIn: 0.4, missileIn: 1, shieldT: 0, overT: 0, tier: 0, r: CFG.shipR[0] };
    s.rings.push({ x: st.x, y: st.y, r: 0, max: 70, life: 0.7, total: 0.7, color: ACCENT[0] });
    const rank = (id) => s.up[id] || 0;

    // ----- Effects -----
    function burst(x, y, n, color, speed) {
      n = Math.round(n * fxMul);
      for (let i = 0; i < n; i++) {
        const a = rand() * TAU, v = (speed || 140) * (0.3 + rand());
        s.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35 + rand() * 0.35, color, size: 2 });
      }
    }
    function say(x, y, text, color) { s.texts.push({ x, y, text, color: color || "#e8ecf8", life: 1.5, total: 1.5 }); }

    // ----- Foes -----
    function makeFoe(kind, size, x, y) {
      const d = FOES[kind], lv = s.level, hpMul = 1 + (lv - 1) * 0.12;
      const f = { id: s.nextId++, kind, size: size || 0, x, y, vx: 0, vy: 0, a: rand() * TAU, spin: (rand() - 0.5) * 1.2,
        flash: 0, ramCd: 0, fireIn: 1.4 + rand(), alt: 5, dir: rand() < 0.5 ? 1 : -1, emerge: null, alpha: 1 };
      if (kind === "rock") { f.r = d.r[size]; f.hp = Math.ceil(d.hp[size] * hpMul); }
      else { f.r = d.r; f.hp = Math.ceil(d.hp * hpMul); }
      if (kind === "rock" || kind === "shard") {
        f.shape = []; const n = kind === "shard" ? 7 : 9 + Math.floor(rand() * 4);
        for (let i = 0; i < n; i++) f.shape.push(kind === "shard" ? (i % 2 ? 0.62 : 1) : 0.74 + rand() * 0.3);
      }
      f.maxHp = f.hp; f.spd = (d.speed || 0) * Math.min(1.6, 1 + (lv - 1) * 0.04);
      s.foes.push(f); return f;
    }
    const foeColor = (f) => FOES[f.kind].color;

    function visibleSources() {
      const top = s.camY + 70, bot = s.camY + s.view.h - 20, sh = s.ship, out = [];
      s.sources.forEach((r, i) => {
        if (r.y + r.h < top || r.y > bot) return;
        if (sh.x > r.x - 90 && sh.x < r.x + r.w + 90 && sh.y > r.y - 90 && sh.y < r.y + r.h + 90) return;
        out.push(i);
      });
      return out;
    }
    // Slide a foe out from behind a panel, through the edge that faces the ship (most of the time).
    function emergeFrom(f, i, speed) {
      const src = s.sources[i], sh = s.ship, cx = src.x + src.w / 2, cy = src.y + src.h / 2;
      let e;
      if (rand() < 0.65) {
        const dx = (sh.x - cx) / src.w, dy = (sh.y - cy) / src.h;
        e = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dy) || 1];
      } else e = [[-1, 0], [1, 0], [0, -1], [0, 1]][Math.floor(rand() * 4)];
      const u = 0.15 + rand() * 0.7;
      let px, py;
      if (e[0] !== 0) { px = e[0] < 0 ? src.x : src.x + src.w; py = src.y + src.h * u; }
      else { py = e[1] < 0 ? src.y : src.y + src.h; px = src.x + src.w * u; }
      const depth = Math.min(f.r + 4, (e[0] !== 0 ? src.w : src.h) * 0.5);
      f.emerge = { src: i, x0: px - e[0] * depth, y0: py - e[1] * depth, x1: px + e[0] * (f.r + 8), y1: py + e[1] * (f.r + 8),
        t: 0, dur: f.kind === "warden" ? 1.6 : 0.9, nx: e[0], ny: e[1], speed };
      f.x = f.emerge.x0; f.y = f.emerge.y0; f.alpha = 0;
      s.events.push({ type: "breach", src: i, color: foeColor(f) });
    }
    function fromEdge(f, speed) {
      const { w, h } = s.view, m = f.r + 10;
      let side = Math.floor(rand() * 4);
      if (side === 0 && s.camY < m + 5) side = 2 + Math.floor(rand() * 2);
      if (side === 1 && s.camY + h > s.doc.h - m - 5) side = 2 + Math.floor(rand() * 2);
      let x, y;
      if (side === 0) { x = rand() * w; y = s.camY - m; }
      else if (side === 1) { x = rand() * w; y = s.camY + h + m; }
      else { x = side === 2 ? -m : w + m; y = s.camY + 80 + rand() * Math.max(10, h - 120); }
      f.x = x; f.y = y;
      const a = Math.atan2(s.ship.y - y, s.ship.x - x) + (rand() - 0.5) * 0.9;
      f.vx = Math.cos(a) * speed; f.vy = Math.sin(a) * speed;
    }
    function pickKind() {
      const L = s.level, w = [["rock", 1], ["shard", 0.05]];
      if (L >= 2) w.push(["seeker", 0.22 + 0.03 * L]);
      if (L >= 4) w.push(["gunner", 0.12 + 0.02 * L]);
      let r = rand() * w.reduce((a, b) => a + b[1], 0);
      for (const [k, v] of w) { if ((r -= v) <= 0) return k; }
      return "rock";
    }
    function spawnOne() {
      const kind = pickKind(), f = makeFoe(kind, kind === "rock" ? (rand() < 0.55 ? 3 : 2) : 0, 0, 0);
      const speed = kind === "rock" ? 40 + rand() * 50 : kind === "shard" ? 50 : f.spd;
      const srcs = visibleSources();
      if (srcs.length && rand() < 0.65) emergeFrom(f, srcs[Math.floor(rand() * srcs.length)], speed);
      else fromEdge(f, speed);
    }
    function spawnBoss() {
      const f = makeFoe("warden", 0, 0, 0), srcs = visibleSources();
      if (srcs.length) {
        const big = srcs.reduce((a, b) => (s.sources[b].w * s.sources[b].h > s.sources[a].w * s.sources[a].h ? b : a));
        emergeFrom(f, big, 40);
      } else fromEdge(f, 40);
      say(s.ship.x, s.ship.y - 50, "A Warden is breaking through", FOES.warden.color);
      s.events.push({ type: "boss" });
    }

    function hitFoe(f, dmg) {
      if (f.dead) return;
      f.hp -= dmg; f.flash = 0.08;
      if (f.hp <= 0) kill(f);
    }
    function kill(f) {
      f.dead = true; s.kills++; s.xp++;
      const d = FOES[f.kind];
      s.score += f.kind === "rock" ? d.pts[f.size] : d.pts;
      burst(f.x, f.y, 6 + f.r / 3, d.color);
      if (f.kind === "rock" && f.size > 1) {
        const base = Math.atan2(f.vy, f.vx), sp = Math.hypot(f.vx, f.vy) * 1.1 + 25;
        for (const side of [-1, 1]) {
          const c = makeFoe("rock", f.size - 1, f.x + side * f.r * 0.35, f.y);
          const a = base + side * (0.7 + rand() * 0.4);
          c.vx = Math.cos(a) * sp; c.vy = Math.sin(a) * sp;
        }
      }
      if (f.kind === "warden") {
        dropPickup(f.x - 20, f.y); dropPickup(f.x + 20, f.y);
        s.rings.push({ x: f.x, y: f.y, r: 0, max: 160, life: 0.9, total: 0.9, color: d.color });
        say(f.x, f.y - 60, "Warden down", d.color);
      } else if (rand() < d.drop) dropPickup(f.x, f.y);
      levelCheck();
    }
    function dropPickup(x, y) {
      const low = s.ship.hp < s.ship.maxHp * 0.5;
      const entries = Object.entries(PICKUPS).map(([k, p]) => [k, k === "repair" && low ? p.w * 2.5 : p.w]);
      let r = rand() * entries.reduce((a, b) => a + b[1], 0), kind = "repair";
      for (const [k, v] of entries) { if ((r -= v) <= 0) { kind = k; break; } }
      const a = rand() * TAU;
      s.pickups.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, kind, life: CFG.pickupLife, ph: rand() * TAU });
    }

    // ----- Levels and upgrades -----
    function levelCheck() {
      while (s.xp >= s.need) {
        s.xp -= s.need; s.level++; s.need = CFG.killsFor(s.level); s.queue++;
        const sh = s.ship;
        sh.hp = Math.min(sh.maxHp, sh.hp + sh.maxHp * 0.15);
        say(sh.x, sh.y - 40, "Level " + s.level, "#ffd27a");
        s.events.push({ type: "level", level: s.level });
        let tier = 0; CFG.tierAt.forEach((lv, i) => { if (s.level >= lv) tier = i; });
        if (tier !== sh.tier) {
          sh.tier = tier; sh.r = CFG.shipR[tier];
          s.rings.push({ x: sh.x, y: sh.y, r: 0, max: 110, life: 1, total: 1, color: ACCENT[tier] });
          say(sh.x, sh.y - 60, "Evolved: " + CFG.tierNames[tier], ACCENT[tier]);
          s.events.push({ type: "evolve", name: CFG.tierNames[tier] });
        }
      }
      if (s.queue > 0 && !s.choosing) openChoice();
    }
    function openChoice() {
      const pool = UPGRADES.filter((u) => rank(u.id) < u.max), options = [];
      while (options.length < 3 && pool.length) options.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
      if (options.length < 3) options.push(REPAIR);
      s.choosing = { level: s.level - s.queue + 1, options };
    }
    function choose(i) {
      if (!s.choosing) return;
      const u = s.choosing.options[i] || s.choosing.options[0], sh = s.ship;
      if (u.id === "repair") sh.hp = sh.maxHp;
      else {
        s.up[u.id] = rank(u.id) + 1;
        if (u.id === "hull") { sh.maxHp += 25; sh.hp = sh.maxHp; }
      }
      s.queue--; s.choosing = null;
      if (s.queue > 0) openChoice();
    }

    function hurt(dmg) {
      const sh = s.ship;
      if (s.over || sh.inv > 0 || sh.shieldT > 0) return false;
      sh.hp -= dmg; sh.inv = CFG.hitInv; sh.calm = 0;
      burst(sh.x, sh.y, 10, ACCENT[sh.tier]);
      if (sh.hp <= 0) {
        sh.hp = 0; s.over = true;
        burst(sh.x, sh.y, 34, "#ffd27a", 200); burst(sh.x, sh.y, 20, ACCENT[sh.tier], 120);
        s.events.push({ type: "over" });
      }
      return true;
    }
    function nearestFoe(x, y, max) {
      let best = null, bd = max;
      for (const f of s.foes) { if (f.dead || f.emerge) continue; const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } }
      return best;
    }
    function collect(p) {
      const sh = s.ship, P = PICKUPS[p.kind];
      if (p.kind === "shield") sh.shieldT = 6;
      else if (p.kind === "over") sh.overT = 7;
      else if (p.kind === "repair") sh.hp = Math.min(sh.maxHp, sh.hp + sh.maxHp * 0.35);
      else if (p.kind === "nova") {
        s.rings.push({ x: sh.x, y: sh.y, r: 0, max: 280, life: 0.6, total: 0.6, color: P.color });
        for (const f of s.foes) if (!f.dead && !f.emerge && Math.hypot(f.x - sh.x, f.y - sh.y) < 280 + f.r) hitFoe(f, 6 + 2 * rank("dmg"));
      }
      say(sh.x, sh.y - 34, P.name, P.color);
      s.events.push({ type: "pickup", kind: p.kind });
    }

    // ----- Fx only (runs even when the game is over, so the last explosion plays out) -----
    function stepFx(dt) {
      for (const p of s.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.life -= dt; }
      s.sparks = s.sparks.filter((p) => p.life > 0);
      for (const r of s.rings) { r.life -= dt; r.r = r.max * (1 - Math.max(0, r.life) / r.total); }
      s.rings = s.rings.filter((r) => r.life > 0);
      for (const t of s.texts) { t.y -= 18 * dt; t.life -= dt; }
      s.texts = s.texts.filter((t) => t.life > 0);
    }

    function step(dt, input) {
      if (s.choosing) return;
      stepFx(dt);
      if (s.over) return;
      input = input || {};
      s.t += dt;
      const sh = s.ship, L = s.level, dmgMul = Math.min(1.8, 1 + (L - 1) * 0.05);

      // Movement: chase the pointer (or follow the keys), turning smoothly to face it
      const spd = CFG.speed * (1 + 0.12 * rank("thrust"));
      let desX = 0, desY = 0, aim = null;
      if (input.pointer) {
        const tx = input.pointer.x, ty = input.pointer.y + s.camY, dx = tx - sh.x, dy = ty - sh.y, d = Math.hypot(dx, dy);
        if (d > 6) aim = Math.atan2(dy, dx);
        if (!input.anchor && d > 1) { const k = Math.min(1, d / 140); desX = (dx / d) * spd * k; desY = (dy / d) * spd * k; }
      } else if (input.dir && (input.dir.x || input.dir.y)) {
        const len = Math.hypot(input.dir.x, input.dir.y);
        desX = (input.dir.x / len) * spd; desY = (input.dir.y / len) * spd; aim = Math.atan2(desY, desX);
      }
      sh.boostCd = Math.max(0, sh.boostCd - dt);
      if (input.boost && sh.boostCd <= 0) {
        sh.boostT = CFG.boostTime; sh.boostCd = CFG.boostCd * (1 - 0.1 * rank("thrust")); sh.inv = Math.max(sh.inv, 0.25);
        sh.vx = Math.cos(sh.a) * spd * CFG.boostMul; sh.vy = Math.sin(sh.a) * spd * CFG.boostMul;
      }
      if (sh.boostT > 0) sh.boostT -= dt;
      else { const k = Math.min(1, dt * CFG.accel); sh.vx += (desX - sh.vx) * k; sh.vy += (desY - sh.vy) * k; }
      if (aim !== null) sh.a = turn(sh.a, aim, CFG.turn * dt);
      sh.x = clamp(sh.x + sh.vx * dt, sh.r, s.doc.w - sh.r);
      sh.y = clamp(sh.y + sh.vy * dt, sh.r, s.doc.h - sh.r);
      sh.inv = Math.max(0, sh.inv - dt); sh.shieldT = Math.max(0, sh.shieldT - dt); sh.overT = Math.max(0, sh.overT - dt);
      sh.calm += dt;
      if (sh.calm > CFG.regenDelay) sh.hp = Math.min(sh.maxHp, sh.hp + CFG.regen * (1 + 0.6 * rank("regen")) * dt);

      // Engine trail
      const moving = Math.hypot(sh.vx, sh.vy);
      if (!s.lowFx && moving > 40) {
        const back = sh.a + Math.PI, tl = 12 + sh.tier * 3;
        s.sparks.push({ x: sh.x + Math.cos(back) * tl, y: sh.y + Math.sin(back) * tl, vx: Math.cos(back) * 60 + (rand() - 0.5) * 30,
          vy: Math.sin(back) * 60 + (rand() - 0.5) * 30, life: 0.3, color: ACCENT[sh.tier], size: 1.6 });
      }

      // Camera keeps the ship in the middle band of the screen, inside the page
      const top = s.camY + s.view.h * 0.34, bot = s.camY + s.view.h * 0.66;
      let want = s.camY;
      if (sh.y < top) want -= top - sh.y; else if (sh.y > bot) want += sh.y - bot;
      s.camY = clamp(s.camY + (want - s.camY) * Math.min(1, dt * 8), 0, Math.max(0, s.doc.h - s.view.h));

      // Guns
      sh.fireIn -= dt;
      if (sh.fireIn <= 0) {
        sh.fireIn = CFG.fireEvery / Math.pow(1.18, rank("rate")) / (sh.overT > 0 ? 2 : 1);
        const bs = CFG.bulletSpeed * (1 + 0.2 * rank("rail")), life = CFG.bulletLife * (1 + 0.15 * rank("rail"));
        const dmg = 1 + rank("dmg"), pierce = rank("pierce"), n = 1 + rank("twin"), nose = 14 + sh.tier * 4;
        const fire = (a, ox, oy) => s.bullets.push({ x: ox, y: oy, vx: Math.cos(a) * bs, vy: Math.sin(a) * bs, life, dmg, pierce, hits: null });
        for (let i = 0; i < n; i++) {
          const off = i - (n - 1) / 2, a = sh.a + off * 0.06, px = Math.cos(sh.a + Math.PI / 2) * off * 7, py = Math.sin(sh.a + Math.PI / 2) * off * 7;
          fire(a, sh.x + Math.cos(sh.a) * nose + px, sh.y + Math.sin(sh.a) * nose + py);
        }
        s.shotN++;
        if (rank("flank") >= 1 && s.shotN % 2 === 0) for (const side of [-1, 1]) fire(sh.a + side * Math.PI / 2, sh.x, sh.y);
        if (rank("flank") >= 2 && s.shotN % 2 === 1) fire(sh.a + Math.PI, sh.x, sh.y);
      }
      if (rank("missile")) {
        sh.missileIn -= dt;
        if (sh.missileIn <= 0) {
          const tg = nearestFoe(sh.x, sh.y, 650);
          if (tg) {
            s.mSide = -s.mSide; const a = sh.a + s.mSide * 1.2;
            s.missiles.push({ x: sh.x, y: sh.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, target: tg.id, life: 3, dmg: 3 + rank("dmg") });
            sh.missileIn = 2.6 - 0.45 * (rank("missile") - 1);
          } else sh.missileIn = 0.3;
        }
      }

      // Spawning
      s.spawnIn -= dt;
      if (s.spawnIn <= 0) {
        const alive = s.foes.filter((f) => !f.dead && f.kind !== "warden").length;
        const cap = Math.min(34, 5 + L * 1.6 + s.t / 45) * clamp(s.view.w / 1100, 0.5, 1);
        if (alive < cap) spawnOne();
        s.spawnIn = Math.max(0.3, 1.3 - L * 0.06) * (0.7 + rand() * 0.6);
      }
      if (L >= s.nextBoss && !s.foes.some((f) => f.kind === "warden" && !f.dead)) { s.nextBoss += CFG.bossEvery; spawnBoss(); }

      // Foes
      for (const f of s.foes) {
        if (f.dead) continue;
        f.flash = Math.max(0, f.flash - dt); f.ramCd = Math.max(0, f.ramCd - dt);
        if (f.emerge) {
          const e = f.emerge; e.t += dt / e.dur;
          const k = e.t >= 1 ? 1 : 1 - Math.pow(1 - e.t, 3);
          f.x = e.x0 + (e.x1 - e.x0) * k; f.y = e.y0 + (e.y1 - e.y0) * k; f.alpha = Math.min(1, e.t * 3); f.a += f.spin * dt;
          if (e.t >= 1) { f.emerge = null; f.alpha = 1; f.vx = e.nx * e.speed; f.vy = e.ny * e.speed; }
          continue;
        }
        const dx = sh.x - f.x, dy = sh.y - f.y, d = Math.hypot(dx, dy) || 1;
        if (f.kind === "rock" || f.kind === "shard") f.a += f.spin * dt;
        else if (f.kind === "seeker") {
          const na = turn(Math.atan2(f.vy, f.vx), Math.atan2(dy, dx), 2.6 * dt);
          f.vx = Math.cos(na) * f.spd; f.vy = Math.sin(na) * f.spd; f.a = na;
        } else if (f.kind === "gunner") {
          const radial = d > 320 ? 1 : d < 220 ? -1 : 0, tx = -dy / d, ty = dx / d;
          const k = Math.min(1, dt * 2);
          f.vx += (((dx / d) * radial + tx * 0.6 * f.dir) * f.spd - f.vx) * k;
          f.vy += (((dy / d) * radial + ty * 0.6 * f.dir) * f.spd - f.vy) * k;
          f.a = Math.atan2(dy, dx); f.fireIn -= dt;
          if (f.fireIn <= 0 && d < 620) {
            f.fireIn = 2.4 - Math.min(0.9, L * 0.04);
            s.shots.push({ x: f.x + Math.cos(f.a) * f.r, y: f.y + Math.sin(f.a) * f.r, vx: Math.cos(f.a) * 230, vy: Math.sin(f.a) * 230, life: 3.5 });
          }
        } else if (f.kind === "warden") {
          const radial = d > 240 ? 1 : d < 170 ? -0.6 : 0, k = Math.min(1, dt);
          f.vx += ((dx / d) * radial * f.spd - f.vx) * k; f.vy += ((dy / d) * radial * f.spd - f.vy) * k;
          f.a += dt * 0.4; f.fireIn -= dt; f.alt -= dt;
          if (f.fireIn <= 0) {
            f.fireIn = 3.2;
            for (let i = 0; i < 12; i++) { const a = f.a + (i * TAU) / 12; s.shots.push({ x: f.x, y: f.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, life: 4 }); }
          }
          if (f.alt <= 0) {
            f.alt = 7;
            for (const side of [-1, 1]) { const m = makeFoe("seeker", 0, f.x + side * f.r, f.y); m.vx = side * m.spd; }
          }
        }
        f.x += f.vx * dt; f.y += f.vy * dt;
        if ((f.x < f.r && f.vx < 0) || (f.x > s.doc.w - f.r && f.vx > 0)) f.vx = -f.vx;
        if ((f.y < f.r && f.vy < 0) || (f.y > s.doc.h - f.r && f.vy > 0)) f.vy = -f.vy;
        // Drifted far away: quietly retire it (it doesn't count as a kill)
        if (f.kind !== "warden" && Math.abs(f.y - (s.camY + s.view.h / 2)) > s.view.h * 1.5) f.gone = true;
      }

      // Your shots
      for (const b of s.bullets) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        for (const f of s.foes) {
          if (b.life <= 0) break;
          if (f.dead || f.emerge || (b.hits && b.hits.includes(f.id))) continue;
          const rr = f.r + 3;
          if (Math.abs(b.x - f.x) < rr && Math.abs(b.y - f.y) < rr && Math.hypot(b.x - f.x, b.y - f.y) < rr) {
            hitFoe(f, b.dmg); burst(b.x, b.y, 2, foeColor(f), 80);
            if (b.pierce > 0) { b.pierce--; (b.hits || (b.hits = [])).push(f.id); } else b.life = 0;
          }
        }
      }
      s.bullets = s.bullets.filter((b) => b.life > 0);

      for (const m of s.missiles) {
        m.life -= dt;
        let tg = s.foes.find((f) => f.id === m.target && !f.dead);
        if (!tg) { tg = nearestFoe(m.x, m.y, 500); m.target = tg ? tg.id : 0; }
        const sp = Math.min(460, Math.hypot(m.vx, m.vy) + 600 * dt);
        let a = Math.atan2(m.vy, m.vx);
        if (tg) a = turn(a, Math.atan2(tg.y - m.y, tg.x - m.x), 5 * dt);
        m.vx = Math.cos(a) * sp; m.vy = Math.sin(a) * sp; m.x += m.vx * dt; m.y += m.vy * dt;
        for (const f of s.foes) {
          if (f.dead || f.emerge) continue;
          if (Math.hypot(f.x - m.x, f.y - m.y) < f.r + 4) { hitFoe(f, m.dmg); burst(m.x, m.y, 8, "#f0b660", 110); m.life = 0; break; }
        }
      }
      s.missiles = s.missiles.filter((m) => m.life > 0);

      // Escort drones
      const nd = rank("drones");
      while (s.drones.length < nd) s.drones.push({ x: sh.x, y: sh.y, cd: 0 });
      s.droneA += dt * 2.3;
      const R = 40 + sh.tier * 5;
      s.drones.forEach((dr, i) => {
        const a = s.droneA + (i * TAU) / nd;
        dr.x = sh.x + Math.cos(a) * R; dr.y = sh.y + Math.sin(a) * R; dr.cd -= dt;
        if (dr.cd > 0) return;
        for (const f of s.foes) {
          if (f.dead || f.emerge) continue;
          if (Math.hypot(f.x - dr.x, f.y - dr.y) < f.r + 7) { hitFoe(f, 1 + 0.5 * rank("dmg")); dr.cd = 0.22; burst(dr.x, dr.y, 2, ACCENT[sh.tier], 70); break; }
        }
      });

      // Ramming: both sides take damage, and the ship gets pushed off
      for (const f of s.foes) {
        if (f.dead || f.emerge) continue;
        const d = Math.hypot(sh.x - f.x, sh.y - f.y), min = f.r * 0.85 + sh.r;
        if (d >= min) continue;
        const nx = (sh.x - f.x) / (d || 1), ny = (sh.y - f.y) / (d || 1), push = min - d;
        sh.x += nx * push * 0.6; sh.y += ny * push * 0.6; f.x -= nx * push * 0.4; f.y -= ny * push * 0.4;
        sh.vx += nx * 160; sh.vy += ny * 160;
        if (f.ramCd <= 0) { f.ramCd = 0.35; hitFoe(f, sh.shieldT > 0 ? 6 : 2 + sh.tier); }
        hurt((f.kind === "rock" ? FOES.rock.dmg[f.size] : FOES[f.kind].dmg) * dmgMul);
        if (f.kind === "seeker") hitFoe(f, 99); // seekers burst on contact
      }

      // Enemy shots
      const shieldR = sh.shieldT > 0 ? sh.r + 14 : sh.r + 4;
      for (const p of s.shots) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (Math.hypot(p.x - sh.x, p.y - sh.y) < shieldR) { p.life = 0; if (!hurt(9 * dmgMul)) burst(p.x, p.y, 3, "#7fd6ff", 60); }
      }
      s.shots = s.shots.filter((p) => p.life > 0);

      // Power-ups
      const mag = CFG.magnet * (1 + 0.6 * rank("magnet"));
      for (const p of s.pickups) {
        p.life -= dt;
        const dx = sh.x - p.x, dy = sh.y - p.y, d = Math.hypot(dx, dy) || 1;
        if (d < mag) { const v = 260 + (mag - d) * 3; p.x += (dx / d) * v * dt; p.y += (dy / d) * v * dt; }
        else { p.vx *= 1 - dt; p.vy *= 1 - dt; p.x += p.vx * dt; p.y += p.vy * dt; }
        if (d < sh.r + 12) { collect(p); p.life = 0; }
      }
      s.pickups = s.pickups.filter((p) => p.life > 0);
      s.foes = s.foes.filter((f) => !f.dead && !f.gone);
    }

    function setLayout(l) {
      if (l.w) s.view.w = l.w;
      if (l.h) s.view.h = l.h;
      if (l.docW) s.doc.w = l.docW;
      if (l.docH) s.doc.h = Math.max(l.docH, s.view.h);
      if (l.sources) s.sources = l.sources;
      const sh = s.ship;
      sh.x = clamp(sh.x, sh.r, s.doc.w - sh.r); sh.y = clamp(sh.y, sh.r, s.doc.h - sh.r);
      s.camY = clamp(s.camY, 0, Math.max(0, s.doc.h - s.view.h));
    }
    return { state: s, step, choose, setLayout };
  }

  // ---------------- Browser UI ----------------
  if (typeof document === "undefined") { if (typeof module !== "undefined") module.exports = { createGame, CFG, UPGRADES, FOES }; return; }

  const BEST_KEY = "ship-mode-best";
  const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch (_) { return 0; } };
  const saveBest = (v) => { try { localStorage.setItem(BEST_KEY, String(v)); } catch (_) { /* private mode */ } };
  const fmt = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  const MONO = '"IBM Plex Mono", ui-monospace, monospace';
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }

  // Ship hulls: half outlines from nose to tail (y >= 0), mirrored when drawn. One per evolution tier.
  const HULLS = [
    [[22, 0], [4, 6], [-10, 13], [-7, 4], [-12, 0]],
    [[26, 0], [9, 5], [-1, 7], [-9, 17], [-15, 17], [-10, 5], [-15, 0]],
    [[30, 0], [13, 4], [3, 8], [-4, 21], [-14, 23], [-12, 8], [-18, 5], [-18, 0]],
    [[34, 0], [17, 5], [7, 10], [1, 25], [-10, 29], [-19, 25], [-14, 10], [-22, 6], [-22, 0]]
  ];
  function hullPath(ctx, pts, k) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k)));
    for (let i = pts.length - 1; i >= 0; i--) { const [x, y] = pts[i]; if (y !== 0) ctx.lineTo(x * k, -y * k); }
    ctx.closePath();
  }

  function drawShip(ctx, s, t) {
    const sh = s.ship, tier = sh.tier, acc = ACCENT[tier], pts = HULLS[tier], up = s.up;
    const tail = pts[pts.length - 1][0], nose = pts[0][0];
    let wing = pts[0]; for (const p of pts) if (p[1] > wing[1]) wing = p;
    ctx.save(); ctx.translate(sh.x, sh.y);
    if (sh.shieldT > 0) {
      const R = sh.r + 14, g = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R);
      g.addColorStop(0, "rgba(127,214,255,0)"); g.addColorStop(1, "rgba(127,214,255,0.22)");
      ctx.globalAlpha = Math.min(1, sh.shieldT); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(127,214,255,0.6)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.rotate(sh.a);
    ctx.globalAlpha = sh.inv > 0 && sh.boostT <= 0 ? 0.6 : 1;
    // Engine flame, longer when fast or boosting
    const thrust = Math.min(1, Math.hypot(sh.vx, sh.vy) / 300) + (sh.boostT > 0 ? 0.9 : 0);
    const fl = 8 + thrust * 20 + (s.lowFx ? 0 : Math.sin(t * 28) * 1.5), fw = 4 + tier;
    const fg = ctx.createLinearGradient(tail, 0, tail - fl, 0);
    fg.addColorStop(0, "rgba(255,244,214,0.95)"); fg.addColorStop(0.35, hexA(acc, 0.7)); fg.addColorStop(1, hexA(acc, 0));
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(tail + 2, -fw); ctx.quadraticCurveTo(tail - fl, 0, tail + 2, fw); ctx.closePath(); ctx.fill();
    // Guns (drawn first so the hull sits over their mounts)
    ctx.fillStyle = "#56628a"; ctx.strokeStyle = hexA(acc, 0.8); ctx.lineWidth = 1;
    const n = 1 + (up.twin || 0);
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 7; ctx.fillRect(nose - 12, off - 1.6, 14, 3.2); ctx.strokeRect(nose - 12, off - 1.6, 14, 3.2); }
    if ((up.flank || 0) >= 1) for (const sd of [-1, 1]) { ctx.fillRect(-2, sd > 0 ? 4 : -14, 4, 10); ctx.strokeRect(-2, sd > 0 ? 4 : -14, 4, 10); }
    if ((up.flank || 0) >= 2) { ctx.fillRect(tail - 9, -1.6, 10, 3.2); ctx.strokeRect(tail - 9, -1.6, 10, 3.2); }
    if (up.missile) for (const sd of [-1, 1]) { ctx.fillStyle = "#f0b660"; ctx.fillRect(wing[0] - 2, sd * wing[1] * 0.6 - 1.5, 7, 3); }
    // Hull
    const hg = ctx.createLinearGradient(0, -wing[1], 0, wing[1]);
    hg.addColorStop(0, "#9eabd4"); hg.addColorStop(0.5, "#f1f4fd"); hg.addColorStop(1, "#9eabd4");
    hullPath(ctx, pts, 1); ctx.fillStyle = hg; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = acc; ctx.stroke();
    hullPath(ctx, pts, 0.55); ctx.lineWidth = 1; ctx.strokeStyle = hexA(acc, 0.45); ctx.stroke();
    // Cockpit
    const cx = nose * 0.32, crx = 5 + tier, cry = 2.6 + tier * 0.4;
    const cg = ctx.createRadialGradient(cx + 1.5, -1, 0, cx, 0, crx);
    cg.addColorStop(0, "#ffffff"); cg.addColorStop(0.4, acc); cg.addColorStop(1, "#0b1430");
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(cx, 0, crx, cry, 0, 0, TAU); ctx.fill();
    // Wingtip lights
    for (const sd of [-1, 1]) {
      const lg = ctx.createRadialGradient(wing[0], sd * wing[1], 0, wing[0], sd * wing[1], 6);
      lg.addColorStop(0, hexA(acc, 0.9)); lg.addColorStop(1, hexA(acc, 0));
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(wing[0], sd * wing[1], 6, 0, TAU); ctx.fill();
    }
    ctx.restore(); ctx.globalAlpha = 1;
    // Drones
    for (const d of s.drones) {
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(s.droneA * 2);
      ctx.fillStyle = hexA(acc, 0.25); ctx.strokeStyle = acc; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(0, 6); ctx.lineTo(-6, 0); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // Hull bar, diep style: only shows when you're damaged
    if (sh.hp < sh.maxHp) {
      const k = sh.hp / sh.maxHp, bw = 46, y = sh.y + sh.r + 16;
      ctx.fillStyle = "rgba(4,6,13,0.75)"; ctx.fillRect(sh.x - bw / 2 - 1, y - 1, bw + 2, 6);
      ctx.fillStyle = k > 0.5 ? "#6fd3a0" : k > 0.25 ? "#f0b660" : "#ff8a78"; ctx.fillRect(sh.x - bw / 2, y, bw * k, 4);
    }
  }

  function drawFoe(ctx, f, t) {
    const d = FOES[f.kind], col = f.flash > 0 ? "#ffffff" : d.color;
    ctx.save(); ctx.globalAlpha = f.alpha; ctx.translate(f.x, f.y);
    if (f.kind === "rock" || f.kind === "shard") {
      ctx.rotate(f.a); ctx.beginPath();
      f.shape.forEach((k, i) => { const a = (i / f.shape.length) * TAU, x = Math.cos(a) * f.r * k, y = Math.sin(a) * f.r * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.closePath(); ctx.fillStyle = f.kind === "shard" ? "rgba(255,210,122,0.16)" : "#1a2140"; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke();
      if (f.kind === "shard") { ctx.fillStyle = hexA(d.color, 0.8); ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill(); }
    } else if (f.kind === "seeker") {
      ctx.rotate(f.a); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-9, 9); ctx.lineTo(-4, 0); ctx.lineTo(-9, -9); ctx.closePath();
      ctx.fillStyle = "rgba(255,138,120,0.2)"; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = col; ctx.stroke();
      ctx.fillStyle = "#ffd2c8"; ctx.beginPath(); ctx.arc(-5, 0, 2, 0, TAU); ctx.fill();
    } else if (f.kind === "gunner") {
      ctx.save(); ctx.rotate(f.a); ctx.fillStyle = "#3a2a48"; ctx.strokeStyle = col; ctx.lineWidth = 1.4;
      ctx.fillRect(4, -3.5, f.r + 6, 7); ctx.strokeRect(4, -3.5, f.r + 6, 7); ctx.restore();
      ctx.rotate(t * 0.5); ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; i ? ctx.lineTo(Math.cos(a) * f.r, Math.sin(a) * f.r) : ctx.moveTo(f.r, 0); }
      ctx.closePath(); ctx.fillStyle = "rgba(240,140,198,0.16)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke();
      ctx.fillStyle = hexA(d.color, 0.8); ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, TAU); ctx.fill();
    } else if (f.kind === "warden") {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, f.r * 1.6);
      g.addColorStop(0, "rgba(181,155,255,0.22)"); g.addColorStop(1, "rgba(181,155,255,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, f.r * 1.6, 0, TAU); ctx.fill();
      ctx.rotate(f.a);
      for (const [rr, lw] of [[f.r, 2.4], [f.r * 0.78, 1.2]]) {
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(rr, 0); }
        ctx.closePath(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
      }
      ctx.fillStyle = "rgba(30,22,60,0.85)"; ctx.fill();
      ctx.rotate(-f.a * 2.2); ctx.beginPath();
      for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3; i ? ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16) : ctx.moveTo(16, 0); }
      ctx.closePath(); ctx.strokeStyle = "#e6dcff"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#e6dcff"; ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
    }
    ctx.restore();
    if (f.hp < f.maxHp && !f.emerge) {
      const bw = f.kind === "warden" ? 110 : Math.max(22, f.r * 1.8), y = f.kind === "warden" ? f.y - f.r - 18 : f.y + f.r + 7;
      ctx.fillStyle = "rgba(4,6,13,0.7)"; ctx.fillRect(f.x - bw / 2 - 1, y - 1, bw + 2, 5);
      ctx.fillStyle = d.color; ctx.fillRect(f.x - bw / 2, y, (bw * Math.max(0, f.hp)) / f.maxHp, 3);
    }
  }

  function drawPickup(ctx, p, t) {
    const P = PICKUPS[p.kind], k = 1 + 0.06 * Math.sin(t * 2 + p.ph);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, p.life / 3);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 20);
    g.addColorStop(0, hexA(P.color, 0.35)); g.addColorStop(1, hexA(P.color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(8,12,26,0.85)"; ctx.strokeStyle = P.color; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.lineWidth = 1.8;
    if (p.kind === "shield") ctx.arc(0, 0, 5, 0, TAU);
    else if (p.kind === "over") { ctx.moveTo(-5, -4); ctx.lineTo(-1, 0); ctx.lineTo(-5, 4); ctx.moveTo(1, -4); ctx.lineTo(5, 0); ctx.lineTo(1, 4); }
    else if (p.kind === "repair") { ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.moveTo(0, -5); ctx.lineTo(0, 5); }
    else { for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); } }
    ctx.stroke(); ctx.restore();
  }

  let ui = null;
  function open(opener) {
    if (ui) return;
    const lowFx = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches; // touch screens show a Boost button bottom right
    const html = document.documentElement;
    html.classList.add("ship-mode");
    document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));

    const wrap = el("div", "sm"); wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", "Ship mode");
    const canvas = el("canvas", "sm-canvas"); canvas.setAttribute("aria-hidden", "true"); canvas.tabIndex = -1;
    const hud = el("div", "sm-hud");
    const lvB = el("b", null, "LV 1"), lvName = el("span", null, CFG.tierNames[0]), lv = el("div", "sm-lv"); lv.append(lvB, lvName);
    const xpFill = el("i"), xpBar = el("div", "sm-bar sm-xp"); xpBar.append(xpFill);
    const hpFill = el("i"), hpBar = el("div", "sm-bar sm-hp"); hpBar.append(hpFill);
    const xpTxt = el("small"), bars = el("div", "sm-bars"); bars.append(xpBar, xpTxt, hpBar);
    const score = el("span", null, "0"), time = el("span", null, "0:00");
    hud.append(lv, bars, stat("Score", score), stat("Time", time));
    const sector = el("div", "sm-sector"), ups = el("div", "sm-ups");
    const exit = el("button", "btn sm-exit", "Land (Esc)"); exit.type = "button";
    const boostBtn = el("button", "btn sm-boost", "Boost"); boostBtn.type = "button";
    const hint = el("div", "sm-hint", "Your ship follows your pointer and fires on its own. Hold the mouse button to stop and aim. Space boosts. P pauses, Esc lands.");
    const picker = el("div", "sm-pick"); picker.hidden = true;
    const card = el("div", "game-card sm-card"); card.hidden = true;
    const live = el("div", "sm-live"); live.setAttribute("aria-live", "polite");
    wrap.append(canvas, hud, sector, ups, exit, boostBtn, hint, picker, card, live);
    document.body.append(wrap);

    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, game = null, raf = 0, last = 0, paused = false, endShown = false;
    let sources = [], srcEls = [], sectors = [], docW = 0, docH = 0, layoutTimer = 0, hudKey = "", upsKey = "";
    const keys = new Set(); let pointer = null, anchor = false, boostReq = false, usingKeys = false;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      layout();
    }
    // Panels become spawn points; sections become the minimap's sectors. All in page coordinates.
    function layout() {
      const sy = window.scrollY;
      sources = []; srcEls = [];
      document.querySelectorAll("main .panel, main [data-spawn]").forEach((e) => {
        const r = e.getBoundingClientRect();
        if (r.width < 40 || r.height < 30) return;
        sources.push({ x: r.left, y: r.top + sy, w: r.width, h: r.height }); srcEls.push(e);
      });
      sectors = Array.from(document.querySelectorAll("#top, main section.block")).map((e) => {
        const r = e.getBoundingClientRect(), tag = e.querySelector(".hud");
        return { y: r.top + sy, label: e.id === "top" ? "Launch bay" : tag ? tag.textContent : "Deep space" };
      });
      docW = document.documentElement.clientWidth; docH = document.documentElement.scrollHeight;
      if (game) game.setLayout({ w, h, docW, docH, sources });
    }
    function relayoutSoon() { clearTimeout(layoutTimer); layoutTimer = setTimeout(layout, 150); }

    function startPos() {
      if (opener && opener.dataset && opener.dataset.from === "sun" && root.SkyMap) {
        const q = root.SkyMap.sunScreen(); if (q) return { x: q.x, y: q.y + window.scrollY };
      }
      if (opener && opener.getBoundingClientRect) {
        const r = opener.getBoundingClientRect(); if (r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 + window.scrollY };
      }
      return { x: w / 2, y: window.scrollY + h / 2 };
    }
    function start(pos) {
      layout();
      game = createGame({ w, h, docW, docH, sources, camY: window.scrollY, start: pos, lowFx });
      paused = false; last = 0; endShown = false; card.hidden = true; picker.hidden = true; hudKey = ""; upsKey = "";
      canvas.focus({ preventScroll: true });
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }

    function readInput() {
      const dx = (keys.has("ArrowRight") || keys.has("d") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("a") ? 1 : 0);
      const dy = (keys.has("ArrowDown") || keys.has("s") ? 1 : 0) - (keys.has("ArrowUp") || keys.has("w") ? 1 : 0);
      const inp = { boost: boostReq };
      if (usingKeys) inp.dir = { x: dx, y: dy };
      else if (pointer) { inp.pointer = pointer; inp.anchor = anchor; }
      return inp;
    }
    function loop(t) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (game && !paused && !game.state.choosing) {
        game.step(dt, readInput()); boostReq = false;
        const s = game.state;
        for (const e of s.events) {
          if (e.type === "breach") breach(e.src, e.color);
          else if (e.type === "level") live.textContent = "Level " + e.level;
          else if (e.type === "evolve") live.textContent = "Your ship evolved into a " + e.name;
          else if (e.type === "boss") live.textContent = "A Warden is breaking through";
        }
        s.events.length = 0;
        const y = Math.round(s.camY);
        if (Math.abs(window.scrollY - y) >= 1) window.scrollTo(0, y);
        if (s.choosing) showPicker();
        if (s.over && !endShown) { endShown = true; setTimeout(() => { if (ui) showEnd(); }, 1100); }
      }
      draw(t / 1000); updateHud();
    }

    function breach(i, color) {
      const e = srcEls[i]; if (!e) return;
      e.style.setProperty("--breach", color); e.classList.add("breach");
      clearTimeout(e._breach); e._breach = setTimeout(() => e.classList.remove("breach"), 1000);
    }

    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      if (!game) return;
      const s = game.state, top = s.camY - 80, bot = s.camY + h + 80, inView = (o) => o.y > top && o.y < bot;
      ctx.translate(0, -s.camY);
      for (const p of s.pickups) if (inView(p)) drawPickup(ctx, p, t);
      for (const f of s.foes) {
        if (!inView(f)) continue;
        if (f.emerge) {
          // Clip the panel's rectangle out, so the foe looks like it slides out from behind it
          const r = s.sources[f.emerge.src];
          ctx.save(); ctx.beginPath(); ctx.rect(0, top, w, bot - top); if (r) ctx.rect(r.x, r.y, r.w, r.h); ctx.clip("evenodd");
          drawFoe(ctx, f, t); ctx.restore();
        } else drawFoe(ctx, f, t);
      }
      for (const p of s.shots) {
        if (!inView(p)) continue;
        ctx.fillStyle = "rgba(255,138,120,0.25)"; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, TAU); ctx.fill();
        ctx.fillStyle = "#ffb4a8"; ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, TAU); ctx.fill();
      }
      const acc = ACCENT[s.ship.tier];
      ctx.strokeStyle = acc; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath();
      for (const b of s.bullets) { const sp = Math.hypot(b.vx, b.vy) || 1; ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - (b.vx / sp) * 10, b.y - (b.vy / sp) * 10); }
      ctx.stroke();
      for (const m of s.missiles) {
        const a = Math.atan2(m.vy, m.vx);
        ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(a);
        ctx.fillStyle = "rgba(240,182,96,0.35)"; ctx.beginPath(); ctx.arc(-6, 0, 5, 0, TAU); ctx.fill();
        ctx.fillStyle = "#f0b660"; ctx.fillRect(-5, -2, 10, 4); ctx.restore();
      }
      if (!s.over) drawShip(ctx, s, t);
      for (const p of s.sparks) { ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
      for (const r of s.rings) { ctx.globalAlpha = Math.max(0, r.life / r.total) * 0.7; ctx.strokeStyle = r.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke(); }
      ctx.textAlign = "center"; ctx.font = "600 13px " + MONO;
      for (const x of s.texts) { ctx.globalAlpha = Math.min(1, x.life / x.total * 2); ctx.fillStyle = x.color; ctx.fillText(x.text, x.x, x.y); }
      ctx.globalAlpha = 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawMinimap(s, t);
      if (paused) {
        ctx.fillStyle = "rgba(4,6,13,0.55)"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#e8ecf8"; ctx.font = '600 28px "Space Grotesk", sans-serif'; ctx.textAlign = "center"; ctx.fillText("Paused. Press P", w / 2, h / 2);
      }
    }
    // A radar strip on the right showing the whole page: numbered sections, your view, your ship and every foe.
    function drawMinimap(s, t) {
      const W = 30, x0 = w - 26, top = 72, bot = h - (w < 640 || coarse ? 124 : 66), H = bot - top, k = H / Math.max(1, s.doc.h);
      const fx = (x) => x0 - 9 + (x / s.doc.w) * 18;
      ctx.fillStyle = "rgba(8,12,26,0.82)"; ctx.strokeStyle = "rgba(127,214,255,0.35)"; ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0 - W / 2, top - 12, W, H + 24, 10); else ctx.rect(x0 - W / 2, top - 12, W, H + 24);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(150,170,230,0.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, bot); ctx.stroke();
      // Section ticks, numbered to match the page's "01 · ..." labels
      ctx.font = "500 10px " + MONO; ctx.textAlign = "right"; ctx.lineWidth = 1;
      for (const sec of sectors) {
        const y = top + sec.y * k, num = (sec.label.match(/^\d+/) || [""])[0];
        ctx.strokeStyle = "rgba(181,155,255,0.7)"; ctx.beginPath(); ctx.moveTo(x0 - 10, y); ctx.lineTo(x0 + 10, y); ctx.stroke();
        if (num) { ctx.fillStyle = "rgba(201,209,234,0.75)"; ctx.fillText(num, x0 - W / 2 - 5, y + 3.5); }
      }
      // Your current view
      const vy = top + s.camY * k, vh = Math.max(8, s.view.h * k);
      ctx.fillStyle = "rgba(127,214,255,0.12)"; ctx.fillRect(x0 - 11, vy, 22, vh);
      ctx.strokeStyle = "rgba(127,214,255,0.75)"; ctx.strokeRect(x0 - 11, vy, 22, vh);
      // Foes, with a soft halo so they stand out
      for (const f of s.foes) {
        const c = FOES[f.kind].color, px = fx(f.x), py = top + f.y * k;
        if (f.kind === "warden") {
          ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 7 + Math.sin(t * 2) * 1.5, 0, TAU); ctx.stroke();
        }
        const r = f.kind === "warden" ? 4.5 : f.kind === "rock" ? 2 : 2.6;
        ctx.fillStyle = hexA(c, 0.28); ctx.beginPath(); ctx.arc(px, py, r + 2.5, 0, TAU); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
      }
      for (const p of s.pickups) { ctx.fillStyle = PICKUPS[p.kind].color; ctx.fillRect(fx(p.x) - 1.5, top + p.y * k - 1.5, 3, 3); }
      // Your ship
      const acc = ACCENT[s.ship.tier], sx = fx(s.ship.x), sy = top + s.ship.y * k;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 10);
      g.addColorStop(0, hexA(acc, 0.6)); g.addColorStop(1, hexA(acc, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, TAU); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(sx, sy, 3, 0, TAU); ctx.fill();
      ctx.strokeStyle = acc; ctx.lineWidth = 1.5; ctx.stroke();
    }

    function updateHud() {
      if (!game) return;
      const s = game.state, sh = s.ship;
      let sec = sectors[0] ? sectors[0].label : "";
      for (const x of sectors) if (sh.y >= x.y - 40) sec = x.label;
      const key = [s.level, sh.tier, s.xp, s.need, Math.ceil(sh.hp), sh.maxHp, s.score, Math.floor(s.t), sec].join("|");
      if (key !== hudKey) {
        hudKey = key;
        lvB.textContent = "LV " + s.level; lvName.textContent = CFG.tierNames[sh.tier]; lv.style.setProperty("--acc", ACCENT[sh.tier]);
        xpFill.style.width = (100 * s.xp) / s.need + "%"; xpTxt.textContent = s.xp + " / " + s.need + " kills to LV " + (s.level + 1);
        hpFill.style.width = (100 * sh.hp) / sh.maxHp + "%";
        score.textContent = String(s.score); time.textContent = fmt(s.t); sector.textContent = "Sector · " + sec;
      }
      const uk = JSON.stringify(s.up) + Math.ceil(sh.shieldT) + Math.ceil(sh.overT);
      if (uk !== upsKey) {
        upsKey = uk; ups.replaceChildren();
        if (sh.shieldT > 0) ups.append(el("span", "fx", "Shield " + Math.ceil(sh.shieldT) + "s"));
        if (sh.overT > 0) ups.append(el("span", "fx", "Overdrive " + Math.ceil(sh.overT) + "s"));
        for (const u of UPGRADES) if (s.up[u.id]) ups.append(el("span", null, u.name + " " + s.up[u.id]));
      }
    }

    function showPicker() {
      if (!picker.hidden) return;
      const c = game.state.choosing; picker.replaceChildren();
      picker.append(el("div", "hud", "Level " + c.level + " · choose an upgrade"));
      const row = el("div", "sm-opts");
      c.options.forEach((u, i) => {
        const b = el("button", "sm-opt"); b.type = "button";
        const r = game.state.up[u.id] || 0, pips = el("span", "pips");
        if (u.max !== Infinity) for (let j = 0; j < u.max; j++) pips.append(el("i", j < r ? "on" : j === r ? "next" : null));
        b.append(el("kbd", null, String(i + 1)), el("b", null, u.name), el("span", null, u.text), pips);
        b.addEventListener("click", () => pickUp(i)); row.append(b);
      });
      picker.append(row); picker.hidden = false;
      row.firstChild.focus({ preventScroll: true });
    }
    function pickUp(i) {
      if (!game || !game.state.choosing) return;
      game.choose(i); picker.hidden = true; last = 0;
      if (game.state.choosing) showPicker(); else canvas.focus({ preventScroll: true });
    }

    function showEnd() {
      const s = game.state, best = readBest(), isBest = s.score > best;
      if (isBest) saveBest(s.score);
      card.replaceChildren(); card.hidden = false;
      card.append(el("div", "hud", isBest ? "New best" : "Ship down"), el("h2", null, s.score + " points"),
        el("p", null, "Level " + s.level + " " + CFG.tierNames[s.ship.tier] + ", " + s.kills + " kills in " + fmt(s.t) + "." + (isBest || !best ? "" : " Your best is " + best + ".")));
      const again = el("button", "btn primary", "Fly again"); again.type = "button";
      again.addEventListener("click", () => start({ x: w / 2, y: window.scrollY + h / 2 }));
      const back = el("button", "btn", "Land here"); back.type = "button"; back.addEventListener("click", shut);
      const row = el("div", "cta"); row.append(again, back); card.append(row); again.focus({ preventScroll: true });
    }

    function onKey(e) {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, down = e.type === "keydown";
      if (k === "Escape") { if (down) { e.preventDefault(); shut(); } return; }
      if (!picker.hidden && down && ["1", "2", "3"].includes(k)) { e.preventDefault(); pickUp(Number(k) - 1); return; }
      if (k === "p" && down && game && !game.state.over && card.hidden && picker.hidden) { paused = !paused; if (!paused) last = 0; return; }
      if ((k === " " || k === "Shift") && card.hidden && picker.hidden) { e.preventDefault(); if (down && !e.repeat) boostReq = true; return; }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(k) && card.hidden && picker.hidden) {
        e.preventDefault();
        if (down) { keys.add(k); usingKeys = true; } else keys.delete(k);
        return;
      }
      if (["PageUp", "PageDown", "Home", "End"].includes(k)) { e.preventDefault(); return; } // the ship is the camera
      if (k === "Tab" && down) { // keep focus inside ship mode
        const f = [...wrap.querySelectorAll("button")].filter((b) => b.offsetParent !== null);
        if (f.length) { const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
      }
    }
    function onPointer(e) {
      usingKeys = false;
      // A finger would cover the ship, so on touch the ship flies a little above it.
      pointer = { x: e.clientX, y: e.clientY - (e.pointerType === "touch" ? 60 : 0) };
      if (e.type === "pointerdown" && e.pointerType === "mouse") { if (e.button === 0) anchor = true; else if (e.button === 2) boostReq = true; }
    }
    function onUp(e) { if (e.pointerType === "mouse" && e.button === 0) anchor = false; }
    function onVis() { if (document.hidden && game && !game.state.over) paused = true; }
    const stopWheel = (e) => e.preventDefault();
    const ro = new ResizeObserver(relayoutSoon);

    function shut() {
      cancelAnimationFrame(raf); clearTimeout(layoutTimer); ro.disconnect();
      window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onKey);
      window.removeEventListener("resize", size); document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerup", onUp);
      srcEls.forEach((e) => { clearTimeout(e._breach); e.classList.remove("breach"); });
      wrap.remove(); html.classList.remove("ship-mode"); ui = null;
      if (opener && opener.focus && opener.offsetParent !== null) opener.focus({ preventScroll: true });
    }

    canvas.addEventListener("pointermove", onPointer); canvas.addEventListener("pointerdown", onPointer);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("wheel", stopWheel, { passive: false });
    window.addEventListener("pointerup", onUp);
    exit.addEventListener("click", shut);
    boostBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); boostReq = true; });
    window.addEventListener("keydown", onKey); window.addEventListener("keyup", onKey);
    window.addEventListener("resize", size); document.addEventListener("visibilitychange", onVis);
    ro.observe(document.body);
    setTimeout(() => hint.classList.add("gone"), 7000);
    setTimeout(layout, 800); // panels finish their reveal transition
    ui = { shut, state: () => game && game.state };
    size(); start(startPos());
  }
  function stat(label, value) { const d = el("div", "sm-stat"); d.append(el("small", null, label), value); return d; }

  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-play]"); if (b) { e.preventDefault(); open(b); } });
  // state() is read-only access for automated tests of the page
  root.ShipMode = { open, state: () => (ui ? ui.state() : null) };
})(typeof window !== "undefined" ? window : globalThis);
