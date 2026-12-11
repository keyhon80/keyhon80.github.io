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

    <section class="block wrap" id="ctf" aria-labelledby="ctf-h" data-planet="CTF log" data-color="#5fd0c8" data-orbit="7" data-size="6">
      <div class="section-head reveal">
        <div class="hud">05 · CTF log</div>
        <h2 id="ctf-h">Capture the flag, mostly forensics</h2>
        <p>I compete regularly in Singapore CTFs and publish writeups of what I learn on <a href="https://medium.com/@thamkeyhon" rel="me noopener">Medium</a>. TryHackMe Level 12 as <a href="https://tryhackme.com/p/Keyhon" rel="me noopener">Keyhon</a>.</p>
      </div>
      <div class="log">
        <ol class="panel timeline reveal">
          <li data-spawn><time>2026</time><div><b>TISC (CSIT)</b><span>Reached Level 4 of The InfoSecurity Challenge.</span></div></li>
          <li data-spawn><time>2026</time><div><b>CDDC (DSTA) and GreyCTF (NUS)</b><span>Competed in both.</span></div></li>
          <li data-spawn><time>2024</time><div><b>CDDC (DSTA)</b><span>Finalist with Team Ban Mian.</span></div></li>
          <li data-spawn><time>2023</time><div><b>TryHackMe</b><span>Completed the Jr Penetration Tester and Cyber Defense paths, and wrote up the rooms along the way.</span></div></li>
        </ol>
        <div class="panel focus reveal">
          <h3>Focus areas</h3>
          <div class="skill"><b>Forensics</b><span>LSB steganography, memory dumps, image forensics, malware reversing and analysis</span></div>
          <div class="skill"><b>Adversarial AI</b><span>LLM hacking and prompt injection</span></div>
          <div class="skill"><b>Web exploitation</b><span>JWT attacks, Burp Suite, PortSwigger Web Security Academy</span></div>
          <div class="skill"><b>Cryptography</b><span>AES, RSA</span></div>
          <div class="skill"><b>OSINT</b><span>Open-source investigation</span></div>
        </div>
      </div>
    </section>

    <section class="block wrap" id="crew" aria-labelledby="crew-h">
      <div class="section-head reveal">
        <div class="hud">06 · Crew</div>
        <h2 id="crew-h">Leadership, and life off the keyboard</h2>
      </div>
      <div class="crew">
        <article class="panel job reveal">
          <div class="kicker">Apr 2022 to Apr 2023</div>
          <h3>Vice-President, SP Skates</h3>
          <ul>
            <li>Coordinated proposals for new equipment and urban skate sessions.</li>
            <li>Set up the club's publications and built its website.</li>
            <li>Organised and ran the Skates Competition 2023.</li>
          </ul>
        </article>
        <article class="panel job reveal">
          <div class="kicker">Apr 2022 to Apr 2023</div>
          <h3>Vice-President, SP Mixed Martial Arts</h3>
          <ul>
            <li>Handled the club's administration.</li>
            <li>Organised and ran the Annual General Meeting 2022.</li>
            <li>Helped run a bonding camp with SP Skates and other clubs.</li>
          </ul>
        </article>
        <div class="panel offduty reveal">
          <h3>Off duty</h3>
          <p>Maths for fun, and anything on wheels or feet: inline skating, running and cycling.</p>
          <div class="tags"><span>Math</span><span>Inline skating</span><span>Running</span><span>Cycling</span></div>
        </div>
      </div>
    </section>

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
</script>
