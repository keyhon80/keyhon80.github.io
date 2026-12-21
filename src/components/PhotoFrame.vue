<!-- One photo of Key Hon during an activity. With no src it renders nothing on the live site,
     or a labelled empty frame when photo slots are switched on (see src/photoSlots.js). -->
<template>
  <figure v-if="photo && photo.src" class="photo" :class="shape">
    <img :src="photo.src" :alt="photo.alt || ''" loading="lazy" decoding="async"
         :style="photo.position ? { objectPosition: photo.position } : null">
    <figcaption v-if="photo.caption">{{ photo.caption }}</figcaption>
  </figure>
  <figure v-else-if="showPhotoSlots && photo && photo.slot" class="photo slot" :class="shape" aria-hidden="true">
    <span class="slot-in">
      <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 7h3l2-2h6l2 2h3v12H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
      <b>Photo</b>
      <span>{{ photo.slot }}</span>
    </span>
  </figure>
</template>

<script setup>
import { showPhotoSlots } from "../photoSlots.js";

defineProps({
  photo: { type: Object, default: null },
  // "tall" (4:5, for highlights) or "wide" (3:2, for the journey)
  shape: { type: String, default: "wide" },
});
</script>
