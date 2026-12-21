<!-- Section 02, "Journey": work, study, leadership and competitions, newest first, each with room
     for a photo of you during it. The list lives in src/data/journey.js. -->
<template>
  <section class="block journey" id="journey" aria-labelledby="journey-h">
    <div class="wrap">
      <div class="section-head reveal">
        <div class="hud">02 · Journey</div>
        <h2 id="journey-h">Where I've been, and what I did there</h2>
      </div>
      <ol class="chapters">
        <li v-for="c in chapters" :key="c.id" :id="c.id" class="chapter reveal"
            :class="{ 'has-photo': hasPhoto(c) }" data-spawn
            v-bind="planetAttrs(c)">
          <time class="when">{{ c.when }}</time>
          <div class="chapter-body">
            <h3>{{ c.title }}</h3>
            <div class="org kicker">{{ c.org }}</div>
            <p>{{ c.text }}</p>
            <p v-if="c.links" class="links">
              <a v-for="l in c.links" :key="l.href" :href="l.href" target="_blank" rel="noopener">{{ l.label }} <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a>
            </p>
          </div>
          <PhotoFrame :photo="c.photo" shape="wide" />
        </li>
      </ol>
      <p class="earlier reveal">
        <span class="hud">Earlier</span>
        <span v-for="e in earlier" :key="e.what">{{ e.what }} <small>{{ e.when }}</small></span>
      </p>
    </div>
  </section>
</template>

<script setup>
import PhotoFrame from "./PhotoFrame.vue";
import { chapters, earlier } from "../data/journey.js";
import { showPhotoSlots } from "../photoSlots.js";

const hasPhoto = (c) => !!(c.photo && (c.photo.src || (showPhotoSlots && c.photo.slot)));

// A chapter with a planet shows up in the hero sky; assets/sky.js reads these attributes.
const planetAttrs = (c) => c.planet
  ? { "data-planet": c.planet.name, "data-color": c.planet.color, "data-orbit": c.planet.orbit, "data-size": c.planet.size }
  : {};
</script>
