<!-- The first screen: sky canvas, name, pitch and buttons.
     assets/sky.js still draws the sky and fills the console, finding them by id
     (#sky, #top, #readout, #console, #sun-launch). A later step moves that script into this component. -->
<template>
  <div class="hero" id="top">
    <canvas id="sky" aria-hidden="true"></canvas>
    <button class="sun-launch" id="sun-launch" type="button" data-play data-from="sun">Enter ship mode</button>
    <aside class="readout" id="readout" hidden aria-live="polite"></aside>
    <div class="hero-inner">
      <div class="hud">Explorer log · Singapore<span class="wide-only"> · 1.35°N 103.82°E</span></div>
      <h1><span>Key Hon</span></h1>
      <p class="lede">Security-minded engineer building AI systems that are safe to deploy. Information Systems at SMU.</p>
      <div class="cta">
        <a class="btn primary" href="#highlights">Scroll the highlights <span aria-hidden="true">&#8595;</span></a>
        <a class="btn" href="resume.pdf" download>Résumé</a>
        <button class="btn ghost wide-only" type="button" data-play>Ship mode</button>
      </div>
      <div class="console" id="console" role="group" aria-label="Fly to a mission"><span class="hud">Navigate</span></div>
    </div>
  </div>
</template>
