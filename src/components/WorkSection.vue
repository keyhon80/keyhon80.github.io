<!-- Section 03, "Work": the projects, one row each. The list lives in src/data/work.js.
     Each row is also a planet in the hero sky: assets/sky.js reads the data-planet attributes,
     and the .mission class lets "Fly to mission" find and highlight the row. -->
<template>
  <section class="block work" id="work" aria-labelledby="work-h">
    <div class="wrap">
      <div class="section-head reveal">
        <div class="hud">03 · Work</div>
        <h2 id="work-h">Things I've built</h2>
        <p>Each planet in the sky at the top is one of these.</p>
      </div>
      <div class="projects">
        <article v-for="p in projects" :key="p.id" :id="p.id" class="mission project reveal"
                 :style="{ '--c': p.planet.color }"
                 :data-planet="p.name" :data-color="p.planet.color" :data-orbit="p.planet.orbit" :data-size="p.planet.size">
          <header>
            <div class="kicker">{{ p.kicker }}</div>
            <h3><span class="planet" aria-hidden="true"></span>{{ p.name }}</h3>
            <span class="badge" :class="p.badge.tone">{{ p.badge.text }}</span>
            <figure v-if="p.shot" class="shot">
              <img :src="p.shot.src" :alt="p.shot.alt" loading="lazy" decoding="async" width="1200" height="750">
            </figure>
          </header>
          <div class="project-body">
            <p>{{ p.text }}</p>
            <ul v-if="p.points">
              <li v-for="pt in p.points" :key="pt">{{ pt }}</li>
            </ul>
            <p v-if="p.links" class="links">
              <a v-for="l in p.links" :key="l.href" :href="l.href" target="_blank" rel="noopener">{{ l.label }} <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a>
            </p>
            <div class="tags"><span v-for="t in p.tags" :key="t">{{ t }}</span></div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { projects } from "../data/work.js";
</script>
