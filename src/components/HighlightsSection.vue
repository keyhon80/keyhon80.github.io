<!-- Section 01, "Highlights": the strongest grades and awards, one per screen as you scroll.
     The list lives in src/data/highlights.js. A rail on the left shows where you are in the story,
     and numbers count up the first time they come into view. -->
<template>
  <section class="block highlights" id="highlights" aria-labelledby="highlights-h">
    <div class="wrap">
      <div class="section-head reveal">
        <div class="hud">01 · Highlights</div>
        <h2 id="highlights-h">The record, one moment at a time</h2>
      </div>
    </div>

    <div class="wrap moments-wrap">
      <nav class="rail" aria-label="Highlights">
        <a v-for="(h, i) in highlights" :key="h.id" :href="'#hl-' + h.id"
           :class="{ on: active === i }" :style="{ '--c': h.color }"
           :aria-current="active === i ? 'true' : null">
          <i aria-hidden="true"></i><span>{{ h.rail }}</span>
        </a>
      </nav>

      <ol class="moments">
        <li v-for="(h, i) in highlights" :key="h.id" :id="'hl-' + h.id" ref="items" :data-i="i"
            class="moment reveal" :class="{ 'has-photo': hasPhoto(h), flip: i % 2 === 1 }"
            :style="{ '--c': h.color }" data-spawn>
          <div class="moment-text">
            <p class="fig" :style="{ '--fs': figSize(h) }">
              <span class="fig-num">{{ shown[i] }}</span>
              <span v-if="h.sub" class="fig-sub">{{ h.sub }}</span>
            </p>
            <div class="moment-body">
              <div class="kicker">{{ h.kicker }}</div>
              <h3>{{ h.title }}</h3>
              <p>{{ h.text }}</p>
              <a v-if="h.link" class="more" :href="h.link.href" target="_blank" rel="noopener">{{ h.link.label }} <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a>
            </div>
          </div>
          <PhotoFrame :photo="h.photo" shape="tall" />
        </li>
      </ol>
    </div>

    <div class="wrap">
      <div class="also reveal">
        <h3>Also</h3>
        <ul>
          <li v-for="a in alsoAwards" :key="a.what"><b>{{ a.what }}</b><span>{{ a.where }} · {{ a.when }}</span></li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import PhotoFrame from "./PhotoFrame.vue";
import { highlights, alsoAwards } from "../data/highlights.js";
import { showPhotoSlots } from "../photoSlots.js";

const items = ref([]);
const active = ref(0);
let watchActive = null, watchCount = null;

const hasPhoto = (h) => !!(h.photo && (h.photo.src || (showPhotoSlots && h.photo.slot)));

// Long words get a smaller size so they always fit on one line (cqi = % of the text column's width).
// figScale in the data shrinks a figure with wide letters, such as one in capitals.
const figSize = (h) => (Math.min(30, 165 / Math.max(h.figure.length, 1)) * (h.figScale || 1)).toFixed(1) + "cqi";

// What each big figure shows right now. Counting numbers start at 0 just before they scroll in.
const shown = ref(highlights.map((h) => h.figure));

function countUp(i) {
  const { to, decimals = 0 } = highlights[i].count;
  const start = performance.now(), dur = 1300;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - t, 3);
    shown.value[i] = t < 1 ? (to * eased).toFixed(decimals) : highlights[i].figure;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

onMounted(() => {
  if (!("IntersectionObserver" in window)) return;

  // The rail follows whichever highlight is in the middle of the screen.
  watchActive = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) active.value = Number(e.target.dataset.i);
  }, { rootMargin: "-45% 0px -45% 0px" });
  items.value.forEach((el) => watchActive.observe(el));

  // Count-up, only when motion is welcome and the number is still below the screen.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // (Vue does not promise that a v-for ref array keeps the list's order, so go by data-i.)
  const byIndex = (i) => items.value.find((el) => Number(el.dataset.i) === i);
  const waiting = highlights
    .map((h, i) => (h.count && byIndex(i) && byIndex(i).getBoundingClientRect().top > window.innerHeight ? i : -1))
    .filter((i) => i >= 0);
  if (!waiting.length) return;
  watchCount = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      countUp(Number(e.target.dataset.i));
      watchCount.unobserve(e.target);
    }
  }, { threshold: 0.35 });
  waiting.forEach((i) => {
    shown.value[i] = (0).toFixed(highlights[i].count.decimals || 0);
    watchCount.observe(byIndex(i));
  });
});

onBeforeUnmount(() => {
  if (watchActive) watchActive.disconnect();
  if (watchCount) watchCount.disconnect();
});
</script>
