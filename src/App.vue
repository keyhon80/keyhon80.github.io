<!-- The homepage. Every part of the page is its own component in src/components/;
     this file only decides the order they appear in. The story runs: who I am (hero),
     the strongest results (highlights), what I did (journey), what I built (work),
     how to check it (credentials), a short about, then contact. -->
<template>
  <a class="skip" href="#main">Skip to content</a>
  <div class="backdrop" aria-hidden="true"></div>

  <SiteHeader />

  <HeroSection />

  <main id="main">
    <HighlightsSection />

    <JourneySection />

    <WorkSection />

    <CredentialsSection />

    <AboutSection />

    <ContactSection />
  </main>

  <SiteFooter />
</template>

<script setup>
// In <script setup>, a component you import can be used in the template straight away.
import SiteHeader from "./components/SiteHeader.vue";
import HeroSection from "./components/HeroSection.vue";
import HighlightsSection from "./components/HighlightsSection.vue";
import JourneySection from "./components/JourneySection.vue";
import WorkSection from "./components/WorkSection.vue";
import CredentialsSection from "./components/CredentialsSection.vue";
import AboutSection from "./components/AboutSection.vue";
import ContactSection from "./components/ContactSection.vue";
import SiteFooter from "./components/SiteFooter.vue";
</script>
