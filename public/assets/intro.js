// Cinematic intro. The visitor lands on one glowing dot; hovering it (or tapping, or Enter)
// sets off a Big Bang: a flash and shockwave, a burst of neon fractals and sacred geometry,
// then the matter settles into a swirling spiral galaxy, before the title appears and the page
// fades in behind it.
//
// Everything is drawn live in the browser with plain WebGL (no libraries), so it starts at once.
// The "3D render" look comes from the post-processing: bloom, chromatic aberration, a camera
// shake and film grain. An image can ride a galaxy arm: set data-skater on #intro in index.html
// to a square transparent PNG or SVG (with no data-skater, the galaxy plays on its own).
//
// Plays on the first page load of a visit. Skipped for links to a section (#...) and repeat
// loads; add ?intro to the address to see it again. Skip button and Esc end it at any time.
// With prefers-reduced-motion it shows one still frame and the title instead of the animation.
(function () {
  "use strict";
  const root = document.documentElement;
  const el = document.getElementById("intro");
  if (!el) return;
  if (!root.classList.contains("intro-on")) { el.remove(); return; }

  const app = document.getElementById("app");
  const dot = el.querySelector(".intro-dot");
  const skip = el.querySelector(".intro-skip");
  const enter = el.querySelector(".intro-enter");
  const canvas = el.querySelector(".intro-gl");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Timeline, in seconds after the bang
  const CHARGE = 0.45;  // the dot collapses before it explodes
  const TITLE = 4.9;    // title appears
  const END = 8.8;      // page fades in (the finished galaxy holds for a moment first)

  let state = "idle", startAt = 0, raf = 0, R = null, titled = false;

  if (app) { app.inert = true; app.setAttribute("inert", ""); }

  function finish(fast) {
    if (state === "out") return;
    state = "out";
    try { sessionStorage.setItem("kh-intro", "1"); } catch (e) { /* private mode: fine */ }
    if (el.contains(document.activeElement)) document.activeElement.blur();
    if (app) { app.inert = false; app.removeAttribute("inert"); }
    el.classList.add("out");
    if (fast) el.classList.add("fast");
    root.classList.remove("intro-on");
    window.removeEventListener("keydown", onKey);
    setTimeout(() => {
      cancelAnimationFrame(raf);
      if (R) { const lose = R.gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      el.remove();
    }, fast ? 400 : 1100);
  }

  function showTitle() {
    if (titled) return;
    titled = true;
    el.classList.add("titled");
    enter.hidden = false;
  }

  function start() {
    if (state !== "idle") return;
    if (reduce) { still(); return; }
    state = "play";
    el.classList.add("play");
    if (!R) { // no WebGL: CSS burst instead
      el.classList.add("nogl");
      setTimeout(showTitle, (CHARGE + 2.4) * 1000);
      setTimeout(() => finish(false), (CHARGE + 6) * 1000);
      return;
    }
    startAt = performance.now();
    loop();
  }

  // Reduced motion: one still frame of the finished galaxy, the title, then the page.
  function still() {
    state = "still";
    el.classList.add("play", "still");
    if (R) R.render(5.6); else el.classList.add("nogl");
    showTitle();
    setTimeout(() => finish(true), 2600);
  }

  let frames = 0, slow = 0;
  function loop() {
    raf = requestAnimationFrame(loop);
    const now = performance.now();
    const t = (now - startAt) / 1000 - CHARGE;
    if (t >= 0 && !el.classList.contains("banged")) el.classList.add("banged");
    if (t >= TITLE) showTitle();
    if (t >= END && state === "play") finish(false);
    if (R.gl.isContextLost()) { finish(true); return; }
    // If the device struggles, drop the resolution once rather than stutter.
    if (t > 0.3 && frames < 45) {
      if (R.last && now - R.last > 34) slow++;
      if (++frames === 45 && slow > 20) R.lower();
    }
    R.last = now;
    R.render(t);
  }

  function onKey(e) { if (e.key === "Escape") finish(true); }

  dot.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") start(); });
  dot.addEventListener("click", start);
  skip.addEventListener("click", () => finish(true));
  enter.addEventListener("click", () => finish(false));
  window.addEventListener("keydown", onKey);

  try { R = makeRenderer(canvas, el.dataset.skater); } catch (e) { R = null; el.dataset.glError = String(e && e.message || e).slice(0, 300); }
  if (!R) el.classList.add("nogl");

  // For checking the look: ?intro&introframe=3.5 shows a still of that moment (seconds after the bang).
  const hold = /[?&]introframe=([\d.]+)/.exec(location.search);
  if (hold && R) {
    const ht = parseFloat(hold[1]);
    state = "still";
    el.classList.add("play", "banged");
    if (ht >= TITLE) showTitle();
    R.render(ht);
    setTimeout(() => R.render(ht), 800); // again once the skater image has loaded
  }

  // ------------------------------------------------------------------------------------------
  // WebGL renderer
  function makeRenderer(canvas, skaterSrc) {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: "high-performance" });
    if (!gl) return null;

    const QUAD_VS = `
attribute vec2 a_pos; varying vec2 v_uv;
void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }`;

    // Background: deep space, nebula swirl, shockwave rings, a 6-fold kaleidoscopic fractal
    // and expanding flower-of-life circles (the "sacred geometry").
    const BG_FS = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res; uniform float u_t;
vec3 neon(float x){
  float s = 0.5 + 0.5 * sin(x * 6.2831);
  return mix(vec3(0.05, 0.85, 1.0), vec3(1.0, 0.12, 0.8), s) + vec3(0.3, 0.1, 0.6) * pow(1.0 - abs(2.0 * s - 1.0), 3.0);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float asp = u_res.x / u_res.y;
  vec2 p = (v_uv - 0.5) * vec2(asp, 1.0) * 2.0;
  if (asp < 1.0) p /= asp * 1.1;               // portrait: keep the geometry inside the width
  float t = u_t, tt = max(t, 0.0);
  float alive = smoothstep(0.0, 1.0, t);
  float r = length(p), a = atan(p.y, p.x);
  vec3 col = vec3(0.0);

  // stars and nebula appear as the universe forms
  float st = step(0.9975, hash(floor(gl_FragCoord.xy / 1.5)));
  col += st * (0.35 + 0.65 * hash(floor(gl_FragCoord.xy / 1.5) + 7.0)) * alive * (0.7 + 0.3 * sin(t * 3.0 + gl_FragCoord.x));
  float sw = 0.5 + 0.5 * sin(a * 2.0 - log(r + 0.05) * 3.5 - tt * 0.7);
  col += mix(vec3(0.35, 0.05, 0.5), vec3(0.02, 0.35, 0.55), sw) * sw * exp(-r * 1.4) * 0.22 * alive;
  col += vec3(1.0, 0.85, 0.7) * exp(-r * 9.0) * 0.5 * alive;

  // shockwaves
  float s1 = tt * 2.2, s2 = max(t - 0.12, 0.0) * 1.6;
  col += vec3(0.75, 0.95, 1.0) * exp(-abs(r - s1) * 30.0) * exp(-tt * 1.3) * step(0.0, t) * 1.4;
  col += vec3(1.0, 0.3, 0.9) * exp(-abs(r - s2) * 22.0) * exp(-tt * 1.1) * step(0.12, t);

  // recursive kaleidoscopic fractal (6-fold, like sacred geometry), revealed inside the
  // shockwave front, strongest during the burst, then a faint lattice behind the galaxy
  float grow = 1.0 - exp(-tt * 1.3);
  float env = smoothstep(0.0, 0.3, t) * (0.07 + 0.93 * exp(-max(t - 0.9, 0.0) * 1.4));
  if (env > 0.001) {
    vec2 q = p * (1.6 - 0.9 * grow);
    float ang = tt * 0.22;
    q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;
    float qa = atan(q.y, q.x), qr = length(q);
    float seg = 6.2831 / 6.0;
    qa = abs(mod(qa, seg) - seg * 0.5);
    q = vec2(cos(qa), sin(qa)) * qr;
    vec3 f = vec3(0.0);
    float prev = length(q);
    for (int i = 0; i < 9; i++) {
      q = abs(q) / dot(q, q) - vec2(0.78 + 0.04 * sin(tt * 0.7), 0.52);
      float l = length(q);
      f += neon(float(i) * 0.11 + tt * 0.08) * exp(-abs(l - prev) * 3.0) * 0.09;
      prev = l;
    }
    float reveal = 1.0 - smoothstep(s1 * 0.7, s1 * 0.95 + 0.05, r);
    col += pow(f * 2.2, vec3(1.6)) * 1.1 * env * reveal;
  }

  // flower of life: seven circles that bloom outward and fade as the galaxy forms
  float fenv = smoothstep(0.05, 0.4, t) * exp(-max(t - 0.9, 0.0) * 1.4);
  if (fenv > 0.001) {
    float R0 = 0.12 + 0.75 * grow;
    float fl = exp(-abs(r - R0) * 120.0);
    for (int k = 1; k < 7; k++) {
      float th = float(k) * 1.0472 + tt * 0.25;
      fl += exp(-abs(length(p - R0 * vec2(cos(th), sin(th))) - R0) * 120.0);
    }
    col += mix(vec3(0.3, 0.95, 1.0), vec3(1.0, 0.35, 0.9), 0.5 + 0.5 * sin(a * 3.0 + tt)) * fl * 0.55 * fenv;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

    // Particles: each star knows where the explosion throws it and where its galaxy arm will be,
    // and blends from one to the other; the GPU does all the motion, so it stays smooth.
    const PT_VS = `
attribute vec4 a_s;
uniform float u_t, u_asp, u_f, u_dist, u_px, u_trail, u_skr, u_skph;
uniform mat3 u_cam;
varying vec3 v_col; varying float v_a;
const float ARMS = 4.0;
const vec3 CYAN = vec3(0.15, 0.9, 1.0);
const vec3 MAG = vec3(1.0, 0.18, 0.82);
float armAngle(float r){ return 1.45 * log(r / 0.06); }
float spin(float r, float t){ return t * (0.18 + 0.12 / (0.3 + r)); }
void main(){
  float t = u_t, tt = max(t, 0.0);
  float k = a_s.x, f1 = fract(a_s.z * 13.7), f2 = fract(a_s.w * 7.31), f3 = fract(a_s.w * 91.7);
  vec3 g; vec3 base; float bright;
  if (u_trail > 0.5) {
    // light trail behind the skater, on the skater's arm
    float r = u_skr + 0.012 + a_s.y * 0.42;
    float th = u_skph + armAngle(r) + spin(r, t) + (f1 - 0.5) * 0.05;
    g = vec3(cos(th) * r, (f2 - 0.5) * 0.02, sin(th) * r);
    base = mix(CYAN, MAG, step(0.5, f3)) * 2.2;
    bright = exp(-a_s.y * 5.0) * smoothstep(0.0, 0.02, a_s.y);
  } else if (k < 0.12) {
    // bulge: warm, round core
    float r = 0.02 + 0.34 * pow(a_s.y, 1.6);
    float ph = a_s.w * 6.2831, cz = f1 * 2.0 - 1.0, sz = sqrt(1.0 - cz * cz);
    g = vec3(sz * cos(ph + spin(r, t)), cz * 0.55, sz * sin(ph + spin(r, t))) * r;
    base = mix(vec3(1.0, 0.82, 0.6), vec3(1.0, 0.95, 0.9), f2);
    bright = 0.85;
  } else if (k < 0.965) {
    // spiral arms, alternating cyan and magenta
    float r = 0.06 + 1.25 * pow(a_s.y, 0.8);
    float arm = floor(a_s.z * ARMS);
    float off = (f1 - 0.5) * (f1 - 0.5) * sign(f1 - 0.5) * 4.0;   // most stars near the arm's middle
    float th = arm * 6.2831 / ARMS + armAngle(r) + spin(r, t) + off * (0.28 + 0.35 * (1.0 - r));
    r += (f2 - 0.5) * 0.07;
    g = vec3(cos(th) * r, (a_s.w - 0.5) * 0.09 * exp(-r * 1.4), sin(th) * r);
    base = mod(arm, 2.0) < 0.5 ? CYAN : MAG;
    base = mix(base, vec3(0.62, 0.42, 1.0), smoothstep(0.6, 1.0, abs(off)) * 0.7);
    base = mix(base, vec3(1.0), (1.0 - smoothstep(0.0, 0.25, abs(off))) * 0.35 + exp(-r * 4.0) * 0.4);
    if (f3 > 0.985) base = vec3(1.0, 0.85, 0.45);
    bright = 0.6 + 0.4 * f3;
  } else {
    // halo: dim violet dust
    float r = 0.4 + 1.6 * a_s.y;
    float ph = a_s.w * 6.2831 + t * 0.05, cz = f1 * 2.0 - 1.0, sz = sqrt(1.0 - cz * cz);
    g = vec3(sz * cos(ph), cz * 0.6, sz * sin(ph)) * r;
    base = vec3(0.55, 0.4, 1.0);
    bright = 0.35;
  }

  // the bang throws everything out in a sphere, then gravity swirls it into the galaxy
  vec3 d;
  { float ph = a_s.w * 6.2831, cz = a_s.y * 2.0 - 1.0, sz = sqrt(1.0 - cz * cz); d = vec3(sz * cos(ph), cz, sz * sin(ph)); }
  vec3 e = d * (0.25 + 2.4 * fract(a_s.z * 29.3)) * (1.0 - exp(-tt * 3.2));
  float m = smoothstep(0.6, 3.3, t + (a_s.x - 0.5) * 0.9);
  float sw = tt * 1.1 * (1.0 - m);
  e = vec3(cos(sw) * e.x - sin(sw) * e.z, e.y, sin(sw) * e.x + cos(sw) * e.z);
  vec3 pos = u_trail > 0.5 ? g : mix(e, g, m * m * (3.0 - 2.0 * m));

  vec3 c = u_cam * pos;
  float z = c.z + u_dist;
  float heat = exp(-tt * 1.4) * (1.0 - m);
  v_col = mix(base, vec3(1.0, 0.93, 0.8) * 1.5, heat);
  v_a = bright * (0.78 + 0.22 * sin(t * 3.0 + a_s.w * 60.0)) * step(0.0, t);
  if (z < 0.08 || t < 0.0) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); gl_PointSize = 0.0; return; }
  gl_Position = vec4(c.x * u_f / z / u_asp, c.y * u_f / z, 0.0, 1.0);
  float size = 1.1 + 2.6 * pow(f2, 8.0);
  if (k < 0.12) size *= 1.25;
  if (u_trail > 0.5) size = 2.2 + 2.5 * exp(-a_s.y * 6.0);
  gl_PointSize = max(size * (u_px / 700.0) * (2.6 / z) * (1.0 + 2.0 * heat), 1.0);
}`;

    const PT_FS = `
precision mediump float;
varying vec3 v_col; varying float v_a;
void main(){
  vec2 d = gl_PointCoord - 0.5;
  float q = dot(d, d) * 4.0;
  if (q > 1.0) discard;
  gl_FragColor = vec4(v_col * v_a * 1.6 * exp(-q * 3.0) * (1.0 - q), 1.0);
}`;

    const SK_VS = `
attribute vec2 a_pos;
uniform vec2 u_c; uniform float u_s, u_ang, u_asp, u_flip;
varying vec2 v_uv;
void main(){
  v_uv = vec2(a_pos.x * u_flip * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  vec2 p = a_pos * u_s * 0.5;
  float c = cos(u_ang), s = sin(u_ang);
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  p.x /= u_asp;
  gl_Position = vec4(u_c + p, 0.0, 1.0);
}`;
    const SK_FS = `
precision mediump float;
varying vec2 v_uv; uniform sampler2D u_tex; uniform float u_a;
void main(){ gl_FragColor = texture2D(u_tex, v_uv) * u_a; }`;

    // 9-tap Gaussian blur, run at quarter resolution for the bloom
    const BLUR_FS = `
precision mediump float;
varying vec2 v_uv; uniform sampler2D u_tex; uniform vec2 u_dir; uniform float u_th;
void main(){
  vec3 c = texture2D(u_tex, v_uv).rgb * 0.227;
  c += (texture2D(u_tex, v_uv + u_dir * 1.385).rgb + texture2D(u_tex, v_uv - u_dir * 1.385).rgb) * 0.316;
  c += (texture2D(u_tex, v_uv + u_dir * 3.231).rgb + texture2D(u_tex, v_uv - u_dir * 3.231).rgb) * 0.070;
  gl_FragColor = vec4(max(c - u_th, 0.0) * (1.0 + u_th * 2.0), 1.0);
}`;

    // Final image: chromatic aberration, bloom, the flash, tone mapping, vignette and grain
    const COMP_FS = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_scene, u_bloom;
uniform float u_ca, u_flash, u_bk, u_time;
uniform vec2 u_shake;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 uv = v_uv + u_shake;
  vec2 d = uv - 0.5;
  vec2 o = d * u_ca;
  vec3 c;
  c.r = texture2D(u_scene, uv + o).r + texture2D(u_bloom, uv + o * 1.6).r * u_bk;
  c.g = texture2D(u_scene, uv).g + texture2D(u_bloom, uv).g * u_bk;
  c.b = texture2D(u_scene, uv - o).b + texture2D(u_bloom, uv - o * 1.6).b * u_bk;
  c += u_flash * vec3(1.0, 0.97, 0.92) * (1.0 - dot(d, d) * 1.4);
  c = 1.0 - exp(-c * 1.5);
  c *= 1.0 - dot(d, d) * 0.85;
  c += (hash(gl_FragCoord.xy + u_time) - 0.5) * 0.03;
  gl_FragColor = vec4(c, 1.0);
}`;

    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    function program(vs, fs) {
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
      return { p, u, a: (name) => gl.getAttribLocation(p, name) };
    }

    const bg = program(QUAD_VS, BG_FS), pt = program(PT_VS, PT_FS), sk = program(SK_VS, SK_FS);
    const blur = program(QUAD_VS, BLUR_FS), comp = program(QUAD_VS, COMP_FS);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    // Fewer stars on small or low-power screens
    const small = Math.min(window.innerWidth, window.innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4;
    const N = small ? 20000 : 42000, NT = 900; // stars in the galaxy
    const seeds = new Float32Array((N + NT) * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    const ptBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

    // Skater texture
    let skTex = null;
    if (skaterSrc) {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        c.getContext("2d").drawImage(img, 0, 0, 512, 512);
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        skTex = tex;
      };
      img.src = skaterSrc;
    }

    function target(w, h) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w, h };
    }
    function drop(t) { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); } }

    let scale = small ? 0.85 : 1, W = 0, H = 0, scene = null, ba = null, bb = null;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = window.innerWidth * dpr * scale, h = window.innerHeight * dpr * scale;
      const cap = 2.4e6 / (w * h); // keep the pixel count reasonable on big, sharp screens
      if (cap < 1) { w *= Math.sqrt(cap); h *= Math.sqrt(cap); }
      W = Math.max(2, Math.round(w)); H = Math.max(2, Math.round(h));
      canvas.width = W; canvas.height = H;
      drop(scene); drop(ba); drop(bb);
      scene = target(W, H);
      const bw = Math.max(1, W >> 2), bh = Math.max(1, H >> 2);
      ba = target(bw, bh); bb = target(bw, bh);
    }
    resize();
    window.addEventListener("resize", resize);

    function useQuad(prog) {
      gl.useProgram(prog.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const loc = prog.a("a_pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }

    // Camera: shared by the particle shader and the skater, so the skater stays on the arm.
    function camera(t) {
      const tt = Math.max(t, 0);
      const ease = 1 - Math.exp(-tt * 0.45);
      const tilt = 1.42 - 0.45 * ease, yaw = tt * 0.07;
      const exit = smooth(END - 1.1, END + 0.6, t);
      const asp = W / H;
      const c = Math.cos(yaw), s = Math.sin(yaw), cb = Math.cos(tilt), sb = Math.sin(tilt);
      // rows of Rx(tilt) * Ry(yaw)
      const m = [c, 0, s, sb * s, cb, -sb * c, -cb * s, sb, cb * c];
      return {
        m, asp,
        dist: 1.85 + 0.6 * ease - 0.8 * exit,
        f: 1.55 * Math.min(1, asp / 0.9),
        gl: new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]])
      };
    }
    function smooth(a, b, x) { const k = Math.min(Math.max((x - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); }
    // Same arm formula as the shader; ph picks the arm (0, 1/4, 1/2 or 3/4 of a turn)
    function armPoint(r, t, ph) {
      const th = ph + 1.45 * Math.log(r / 0.06) + t * (0.18 + 0.12 / (0.3 + r));
      return [Math.cos(th) * r, 0, Math.sin(th) * r];
    }
    function project(cam, p) {
      const m = cam.m;
      const x = m[0] * p[0] + m[1] * p[1] + m[2] * p[2];
      const y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2];
      const z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + cam.dist;
      return [x * cam.f / z / cam.asp, y * cam.f / z, z];
    }

    // The skater rides arm 0 from the rim toward the core between these times
    const SK_IN = 3.0, SK_OUT = END + 0.4;
    function skaterR(t) { return 1.3 - 0.92 * smooth(SK_IN, SK_OUT, t); }
    // Pick the arm whose ride keeps the skater on screen and clear of the title.
    let skPh = 0, skAsp = 0;
    function pickArm() {
      let best = Infinity;
      for (let k = 0; k < 4; k++) {
        const ph = k * Math.PI / 2;
        let bad = 0;
        for (let t = SK_IN + 0.3; t <= END; t += 0.25) {
          const cam = camera(t), p = project(cam, armPoint(skaterR(t), t, ph));
          const half = 0.6 * (2.4 / p[2]) * (cam.f / 1.55);
          bad += Math.max(0, Math.abs(p[0]) + half / cam.asp * 0.5 - 0.9) + Math.max(0, p[1] + half * 1.1 - 0.92);
          if (t > TITLE - 0.5) bad += Math.max(0, -0.3 - (p[1] - half * 0.1));
          bad += Math.max(0, -0.85 - p[1]);
        }
        if (bad < best) { best = bad; skPh = ph; }
      }
      skAsp = W / H;
    }

    function render(t) {
      const cam = camera(t);
      const skr = skaterR(t);
      if (skAsp !== W / H) pickArm();

      // 1. scene
      gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fb);
      gl.viewport(0, 0, W, H);
      gl.disable(gl.BLEND);
      useQuad(bg);
      gl.uniform2f(bg.u.u_res, W, H);
      gl.uniform1f(bg.u.u_t, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(pt.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
      const la = pt.a("a_s");
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 0, 0);
      gl.uniform1f(pt.u.u_t, t);
      gl.uniform1f(pt.u.u_asp, cam.asp);
      gl.uniform1f(pt.u.u_f, cam.f);
      gl.uniform1f(pt.u.u_dist, cam.dist);
      gl.uniform1f(pt.u.u_px, Math.min(W, H));
      gl.uniform1f(pt.u.u_skr, skr);
      gl.uniform1f(pt.u.u_skph, skPh);
      gl.uniformMatrix3fv(pt.u.u_cam, false, cam.gl);
      gl.uniform1f(pt.u.u_trail, 0);
      gl.drawArrays(gl.POINTS, 0, N);
      const skA = skaterSrc ? smooth(SK_IN, SK_IN + 0.6, t) : 0; // no image, no rider and no trail
      if (skA > 0) { gl.uniform1f(pt.u.u_trail, 1); gl.drawArrays(gl.POINTS, N, NT); }

      if (skTex && skA > 0) {
        const p0 = project(cam, armPoint(skr, t, skPh));
        const p1 = project(cam, armPoint(Math.max(skr - 0.03, 0.07), t, skPh));
        let dx = (p1[0] - p0[0]) * cam.asp, dy = p1[1] - p0[1];
        const flip = dx < 0 ? -1 : 1;
        if (flip < 0) { dx = -dx; dy = -dy; }
        const ang = Math.max(-0.8, Math.min(0.8, Math.atan2(dy, dx))); // stays mostly upright
        const size = 0.6 * (2.4 / p0[2]) * (cam.f / 1.55);
        // lift the sprite so the wheels (y = 179 of 200 in the image) sit on the arm
        const lift = size * (0.5 - (200 - 179) / 200);
        const cx = p0[0] - Math.sin(ang) * lift / cam.asp, cy = p0[1] + Math.cos(ang) * lift;
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        useQuad(sk);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, skTex);
        gl.uniform1i(sk.u.u_tex, 0);
        gl.uniform2f(sk.u.u_c, cx, cy);
        gl.uniform1f(sk.u.u_s, size);
        gl.uniform1f(sk.u.u_ang, ang);
        gl.uniform1f(sk.u.u_asp, cam.asp);
        gl.uniform1f(sk.u.u_flip, flip);
        gl.uniform1f(sk.u.u_a, skA);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.BLEND);

      // 2. bloom
      useQuad(blur);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(blur.u.u_tex, 0);
      const passes = [[scene, ba, 2 / W, 0, 0.45], [ba, bb, 0, 1 / bb.h, 0], [bb, ba, 2 / ba.w, 0, 0], [ba, bb, 0, 2 / bb.h, 0]];
      for (const [src, dst, dx, dy, th] of passes) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
        gl.viewport(0, 0, dst.w, dst.h);
        gl.bindTexture(gl.TEXTURE_2D, src.tex);
        gl.uniform2f(blur.u.u_dir, dx, dy);
        gl.uniform1f(blur.u.u_th, th);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // 3. final image
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      useQuad(comp);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene.tex); gl.uniform1i(comp.u.u_scene, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bb.tex); gl.uniform1i(comp.u.u_bloom, 1);
      gl.activeTexture(gl.TEXTURE0);
      const tt = Math.max(t, 0);
      const flash = t < 0 ? 0 : (t < 0.06 ? t / 0.06 * 1.6 : 1.6 * Math.exp(-(t - 0.06) * 9));
      const shake = t > 0 && t < 0.9 ? 0.012 * Math.exp(-t * 4) : 0;
      gl.uniform1f(comp.u.u_flash, flash);
      gl.uniform1f(comp.u.u_ca, 0.006 + 0.05 * Math.exp(-tt * 2.5) * (t > 0 ? 1 : 0));
      gl.uniform1f(comp.u.u_bk, 1.35);
      gl.uniform1f(comp.u.u_time, (t * 60) % 1000);
      gl.uniform2f(comp.u.u_shake, (Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    return {
      gl, render, last: 0,
      lower() { if (scale > 0.6) { scale *= 0.7; resize(); } }
    };
  }
})();
