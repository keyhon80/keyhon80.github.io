<!-- Section 04, "Credentials": certifications with a link to check each one, and training. -->
<template>
  <section class="block credentials" id="credentials" aria-labelledby="credentials-h">
    <div class="wrap">
      <div class="section-head reveal">
        <div class="hud">04 · Credentials</div>
        <h2 id="credentials-h">Certifications and training</h2>
      </div>
      <ul class="cred-list reveal">
        <li v-for="c in certs" :key="c.name" :class="{ 'has-img': c.img }" data-spawn>
          <img v-if="c.img" class="cert-img" :src="c.img.src" :alt="c.img.alt" loading="lazy" decoding="async">
          <b>{{ c.name }}</b>
          <span>{{ c.issuer }} · {{ c.when }}</span>
          <a v-if="c.href" :href="c.href" target="_blank" rel="noopener">{{ c.label }} <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a>
        </li>
      </ul>
      <details class="training reveal">
        <summary>Training ({{ training.length }})</summary>
        <ul class="cred-list">
          <li v-for="t in training" :key="t.name"><b>{{ t.name }}</b><span>{{ t.where }} · {{ t.when }}</span></li>
        </ul>
      </details>
    </div>
  </section>
</template>

<script setup>
import { certs, training } from "../data/credentials.js";
</script>
