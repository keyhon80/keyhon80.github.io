<!-- The homepage. Every part of the page is its own component in src/components/;
     this file only decides the order they appear in. -->
<template>
  <a class="skip" href="#main">Skip to content</a>
  <div class="backdrop" aria-hidden="true"></div>

  <SiteHeader />

  <HeroSection />

  <main id="main">
    <ProfileSection />

    <ExperienceSection />

    <MissionsSection />

    <CertsSection />

    <CtfLog />

    <CrewSection />

    <FlightPlanTeaser />

    <ContactSection />
  </main>

  <SiteFooter />
</template>

<script setup>
// In <script setup>, a component you import can be used in the template straight away.
import SiteHeader from "./components/SiteHeader.vue";
import HeroSection from "./components/HeroSection.vue";
import ProfileSection from "./components/ProfileSection.vue";
import ExperienceSection from "./components/ExperienceSection.vue";
import MissionsSection from "./components/MissionsSection.vue";
import CertsSection from "./components/CertsSection.vue";
import CtfLog from "./components/CtfLog.vue";
import CrewSection from "./components/CrewSection.vue";
import FlightPlanTeaser from "./components/FlightPlanTeaser.vue";
import ContactSection from "./components/ContactSection.vue";
import SiteFooter from "./components/SiteFooter.vue";
</script>
