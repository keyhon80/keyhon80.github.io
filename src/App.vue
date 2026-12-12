<!-- The homepage. It is being split into components in src/components/, a few sections a day.
     Sections still written out here move into their own files in later steps. -->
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

    <section class="block wrap" aria-labelledby="plan-h">
      <div class="panel plan-teaser reveal">
        <div>
          <div class="hud" style="margin-bottom:10px">07 · Flight plan</div>
          <h2 id="plan-h">Where I'm heading next</h2>
          <p>A live star chart of my goals and how they feed into each other, exported from the private planning tool I built for myself. Only what I choose to publish shows up.</p>
        </div>
        <a class="btn primary" href="plan/">Open the star chart</a>
      </div>
    </section>

    <section class="block wrap" id="comms" aria-labelledby="comms-h">
      <div class="section-head reveal">
        <div class="hud">08 · Comms</div>
        <h2 id="comms-h">Open a channel</h2>
        <p>Internships in security, AI or fintech engineering, CTF teams, or anything on this page: I'd like to hear from you.</p>
      </div>
      <div class="comms">
        <a class="panel reveal link" href="https://www.linkedin.com/in/key-hon-tham/" rel="me noopener" style="--c:#7fd6ff">
          <span class="peek" aria-hidden="true">
            <!-- To use a real photo later: drop it in assets/ and swap this span for <img class="avatar" src="assets/profile.jpg" alt=""> -->
            <span class="avatar">KH</span>
            <span class="peek-title">Tham Key Hon</span>
            <span class="peek-sub">Information Systems @ SMU</span>
          </span>
          <span>LinkedIn</span><b>Connect</b><small>in/key-hon-tham</small>
        </a>
        <a class="panel reveal link" href="https://github.com/keyhon80" rel="me noopener" style="--c:#6fd3a0">
          <span class="peek" aria-hidden="true">
            <span class="grid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
            <span class="peek-title mono">git push origin main</span>
          </span>
          <span>GitHub</span><b>Source code</b><small>keyhon80</small>
        </a>
        <a class="panel reveal link" href="https://medium.com/@thamkeyhon" rel="me noopener" style="--c:#e8ecf8">
          <span class="peek" aria-hidden="true">
            <svg class="mark" viewBox="0 0 64 36"><ellipse cx="18" cy="18" rx="18" ry="18"/><ellipse cx="46" cy="18" rx="9" ry="17"/><ellipse cx="60" cy="18" rx="3.2" ry="15.5"/></svg>
            <span class="titles">
              <span>Network Services 2 ~ TryHackMe</span>
              <span>Linux Fundamentals Part 3 ~ TryHackMe</span>
              <span>Linux Fundamentals Part 2 ~ TryHackMe</span>
              <span>Linux Fundamentals Part 1 ~ TryHackMe</span>
            </span>
          </span>
          <span>Medium</span><b>Writeups</b><small>@thamkeyhon</small>
        </a>
        <a class="panel reveal link" href="https://tryhackme.com/p/Keyhon" rel="me noopener" style="--c:#ff8a78">
          <span class="peek" aria-hidden="true">
            <span class="term mono"><span>$ whoami</span><span>keyhon</span><span>$ cat level</span><span>12</span></span>
          </span>
          <span>TryHackMe</span><b>Training log</b><small>Keyhon · Level 12</small>
        </a>
        <a class="panel reveal link" href="resume.pdf" download style="--c:#f0b660">
          <span class="peek" aria-hidden="true">
            <svg class="paper" viewBox="0 0 48 60"><path d="M4 2h28l12 12v42a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M32 2v12h12"/><path d="M10 24h26M10 31h26M10 38h20M10 45h24"/></svg>
            <span class="peek-sub">Résumé · PDF</span>
          </span>
          <span>Résumé</span><b>Download PDF</b><small>Updated Dec 2026</small>
        </a>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap">
      <span>© 2026 Key Hon</span>
      <span>Built with Vue, CSS and a canvas. No trackers. Hover the sun.</span>
    </div>
  </footer>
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
</script>
