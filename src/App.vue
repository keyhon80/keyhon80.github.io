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

    <section class="block wrap" id="missions" aria-labelledby="missions-h">
      <div class="section-head reveal">
        <div class="hud">03 · Missions</div>
        <h2 id="missions-h">Things I've built and am building</h2>
        <p>Each planet in the sky above is one of these. Security decisions are part of every design, not an afterthought.</p>
      </div>
      <div class="missions">
        <article class="panel mission reveal" id="m-meridian" data-planet="Meridian" data-color="#f0b660" data-orbit="2" data-size="11" style="--c:#f0b660">
          <header><div><div class="kicker">Fintech · AI</div><h3>Meridian</h3></div><span class="planet" aria-hidden="true"></span></header>
          <span class="badge dev" style="justify-self:start">In development</span>
          <p>An AI-assisted stock analysis and charting platform with live market data and a Claude analysis desk.</p>
          <ul>
            <li>The Anthropic key never reaches the browser: requests go through a Cloudflare Worker relay.</li>
            <li>Rate limits and a hard spend cap so a public demo can't run up a bill.</li>
            <li>A paper-trading agent sits behind a rule-enforced risk gate, and every decision goes into a hash-chained audit trail.</li>
          </ul>
          <div class="tags"><span>Claude API</span><span>Cloudflare Workers</span><span>JavaScript</span><span>Market data</span></div>
        </article>

        <article class="panel mission reveal" id="m-flowstate" data-planet="FlowState Bot" data-color="#7fd6ff" data-orbit="1" data-size="9" style="--c:#7fd6ff">
          <header><div><div class="kicker">Agents · Cloud</div><h3>FlowState Bot</h3></div><span class="planet" aria-hidden="true"></span></header>
          <span class="badge live" style="justify-self:start">Running daily</span>
          <p>An always-on Claude agent on a free-tier cloud VM that sends my daily briefs over Telegram: a market digest, Singapore weather and air quality, and my plan for the day.</p>
          <ul>
            <li>Only allowlisted Telegram accounts can talk to it.</li>
            <li>The agent can run pre-approved commands only, and tokens are rotated.</li>
            <li>Secrets live in one env file on the VM, never in code or logs.</li>
          </ul>
          <div class="tags"><span>Claude Code</span><span>GCP e2-micro</span><span>Telegram Bot API</span><span>cron</span><span>Linux</span></div>
        </article>

        <article class="panel mission reveal" id="m-advai" data-planet="Adversarial AI" data-color="#ff8a78" data-orbit="3" data-size="10" style="--c:#ff8a78">
          <header><div><div class="kicker">AI security</div><h3>Adversarial AI lab</h3></div><span class="planet" aria-hidden="true"></span></header>
          <span class="badge" style="justify-self:start">Charted</span>
          <p>Research and demos on attacking and defending AI systems, starting with LLM and agent security. First up: proof-of-concept notebooks for FGSM evasion attacks and label-flipping data poisoning, each paired with a defence.</p>
          <div class="tags"><span>Python</span><span>PyTorch</span><span>Jupyter</span><span>Prompt injection</span></div>
        </article>

        <article class="panel mission reveal" id="m-acm" data-planet="Agent Containment" data-color="#b59bff" data-orbit="4" data-size="8" style="--c:#b59bff">
          <header><div><div class="kicker">Ideathon · AI safety</div><h3>Agent Containment Monitor</h3></div><span class="planet" aria-hidden="true"></span></header>
          <span class="badge award" style="justify-self:start">4th of 18 teams</span>
          <p>A concept for watching what autonomous AI agents do and containing them when they step outside policy. Placed 4th of 18 teams at the SMU.AI x Alibaba Cloud MuleRun Ideathon 2026.</p>
          <div class="tags"><span>Agent security</span><span>Monitoring</span><span>Policy</span></div>
        </article>

        <article class="panel mission reveal" id="m-carecompare" data-planet="CareCompare" data-color="#6fd3a0" data-orbit="5" data-size="8" style="--c:#6fd3a0">
          <header><div><div class="kicker">Hackathon · Social impact</div><h3>CareCompare</h3></div><span class="planet" aria-hidden="true"></span></header>
          <span class="badge award" style="justify-self:start">Semi-finalist</span>
          <p>Shows Singapore patients what a treatment will actually cost them after government subsidies, and flags the schemes they qualify for but are not using. Semi-finalist at the Vibe for Good AI-for-social-impact hackathon 2026.</p>
          <p><a href="carecompare/" target="_blank" rel="noopener">Try the prototype <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a> · <a href="https://github.com/keyhon80/Carecompare" target="_blank" rel="noopener">Source <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a></p>
          <div class="tags"><span>AI for good</span><span>Hackathon</span><span>HTML</span><span>JavaScript</span><span>Leaflet</span></div>
        </article>

        <article class="panel mission reveal" id="m-headsup" data-planet="Heads Up" data-color="#f08cc6" data-orbit="6" data-size="7" style="--c:#f08cc6">
          <header><div><div class="kicker">Computer vision · Game</div><h3>Heads Up</h3></div><span class="planet" aria-hidden="true"></span></header>
          <span class="badge" style="justify-self:start">Delta Challenge 2026</span>
          <p>A road-safety minigame driven by computer vision, built for the Delta Challenge 2026.</p>
          <div class="tags"><span>Computer vision</span><span>Game design</span></div>
        </article>
      </div>
    </section>

    <section class="block wrap" id="clearances" aria-labelledby="clearances-h">
      <div class="section-head reveal">
        <div class="hud">04 · Clearances</div>
        <h2 id="clearances-h">Certifications, training and awards</h2>
      </div>
      <div class="certs">
        <article class="panel cert reveal" style="--c:#7fd6ff">
          <div class="cert-head"><span class="issuer" aria-hidden="true">EC</span><div class="kicker">EC-Council · Jul 2024</div></div>
          <h3>Certified Ethical Hacker Master (CEHv12)</h3>
          <p>Master is awarded for passing both the CEH knowledge exam and the hands-on CEH Practical.</p>
          <a class="verify" href="https://aspen.eccouncil.org/VerifyBadge?type=certification&amp;a=xEB+vyIE2Wap2llqt7BvSnKziyKwDem86u/cf05wG58=" target="_blank" rel="noopener">Verify on EC-Council Aspen &#8599;</a>
        </article>
        <article class="panel cert reveal" style="--c:#5fd0c8">
          <div class="cert-head"><span class="issuer" aria-hidden="true">MF</span><div class="kicker">Magnet Forensics · Jun 2023 to Jun 2025</div></div>
          <h3>Magnet Certified Forensic Examiner</h3>
          <p>Digital evidence acquisition and analysis, the same skills behind my forensics CTF work.</p>
          <a class="verify" href="https://drive.google.com/file/d/1Vacze6G-EXwOi_tgly7VjMhXLxNUQN9Q/view" target="_blank" rel="noopener">View certificate &#8599;</a>
        </article>
        <article class="panel cert reveal" style="--c:#b59bff">
          <div class="cert-head"><span class="issuer" aria-hidden="true">AI</span><div class="kicker">Associate level · Sep 2023</div></div>
          <h3>AI Ethics and Governance</h3>
          <p>Responsible AI principles and governance frameworks, the starting point for my AI governance track.</p>
          <!-- TODO(Key): add a verify link here if this certificate has one -->
        </article>
        <article class="panel cert reveal" style="--c:#f0b660">
          <div class="cert-head"><span class="issuer" aria-hidden="true">AC</span><div class="kicker">Alibaba Cloud · Mar 2023</div></div>
          <h3>Alibaba Cloud Associate: Big Data</h3>
          <p>Data processing and analytics on Alibaba Cloud.</p>
          <a class="verify" href="https://xuecdn2.aliyunedu.net/img_744c1d261788485a98fb046070399ed1.png" target="_blank" rel="noopener">View certificate &#8599;</a>
        </article>
      </div>
      <div class="lists">
        <div class="panel reveal">
          <h3>Training</h3>
          <ul class="rows">
            <li data-spawn><b>Windows Penetration Testing Essentials</b><span>CodeRed (EC-Council) · May 2023</span></li>
            <li data-spawn><b>Cyber Defense path</b><span>TryHackMe · Apr 2023</span></li>
            <li data-spawn><b>Machine Learning Foundations: Calculus</b><span>LinkedIn Learning · Mar 2023</span></li>
            <li data-spawn><b>Jr Penetration Tester path</b><span>TryHackMe · Feb 2023</span></li>
          </ul>
        </div>
        <div class="panel reveal">
          <h3>Awards</h3>
          <ul class="rows">
            <li data-spawn><b>4th of 18 teams</b><span>SMU.AI x Alibaba Cloud MuleRun Ideathon · 2026</span></li>
            <li data-spawn><b>Semi-finalist</b><span>Vibe for Good hackathon · 2026</span></li>
            <li data-spawn><b>Finalist</b><span>CDDC (DSTA), Team Ban Mian · 2024</span></li>
            <li data-spawn><b>1st runner-up</b><span>SP S.E.E.D Code League · 2021</span></li>
            <li data-spawn><b>Edusave Certificate of Academic Achievement</b><span>MOE · 2022 and 2023</span></li>
            <li data-spawn><b>Edusave Scholarship</b><span>MOE · 2017 to 2019</span></li>
            <li data-spawn><b>EAGLES Award, Student Leaders Award, Colours Award</b><span>MOE and Evergreen Secondary · 2019</span></li>
          </ul>
        </div>
      </div>
    </section>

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
</script>
