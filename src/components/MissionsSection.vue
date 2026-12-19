<!-- Section 03, "Missions": one card per project. Each card's data-planet attributes
     tell assets/space.js to draw it as a planet in the sky. -->
<template>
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
        <p><a href="carecompare/" target="_blank" rel="noopener">Try the prototype <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a> · <a href="https://github.com/keyhon80/keyhon80.github.io/tree/main/public/carecompare" target="_blank" rel="noopener">Source <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a></p>
        <div class="tags"><span>AI for good</span><span>Hackathon</span><span>HTML</span><span>JavaScript</span><span>Leaflet</span></div>
      </article>

      <article class="panel mission reveal" id="m-headsup" data-planet="Heads Up" data-color="#f08cc6" data-orbit="6" data-size="7" style="--c:#f08cc6">
        <header><div><div class="kicker">Computer vision · Game</div><h3>Heads Up</h3></div><span class="planet" aria-hidden="true"></span></header>
        <span class="badge" style="justify-self:start">Delta Challenge 2026</span>
        <p>A road safety game you play with your head: your webcam checks that you really look left, then right, before you step off the kerb. Four short minigames on phone and headphone distraction, built as a team for Delta Challenge 2026.</p>
        <ul>
          <li>Camera frames are processed in your browser and never uploaded.</li>
          <li>No account, backend, analytics or browser storage.</li>
          <li>Fully playable with mouse, touch or keyboard when the camera is off.</li>
        </ul>
        <p><a href="https://keyhon.me/heads-up/" target="_blank" rel="noopener">Play the game <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a> · <a href="https://github.com/keyhon80/heads-up" target="_blank" rel="noopener">Source <span aria-hidden="true">&#8599;</span><span class="vh"> (opens in a new tab)</span></a></p>
        <div class="tags"><span>Computer vision</span><span>MediaPipe</span><span>JavaScript</span><span>Game design</span></div>
      </article>
    </div>
  </section>
</template>
