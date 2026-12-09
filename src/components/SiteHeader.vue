<!-- The sticky bar at the top: name on the left, section links on the right.
     App.vue uses it as <SiteHeader />. assets/space.js still finds it by its class, .topbar. -->
<template>
  <header class="topbar">
    <div class="wrap">
      <a class="brand" href="#top"><span class="sig" aria-hidden="true">KH</span>Key Hon</a>
      <nav class="nav" aria-label="Sections">
        <a href="#profile" class="opt">Profile</a>
        <a href="#experience" class="opt">Experience</a>
        <a href="#missions">Missions</a>
        <a href="#clearances" class="opt">Certs</a>
        <a href="#ctf" class="opt">CTF log</a>
        <a href="plan/">Flight plan</a>
        <a href="#comms" class="opt2">Contact</a>
      </nav>
    </div>
  </header>
</template>
