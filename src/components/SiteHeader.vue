<!-- The sticky bar at the top: name on the left, section links on the right.
     App.vue uses it as <SiteHeader />. assets/space.js still finds it by its class, .topbar. -->
<template>
  <header class="topbar">
    <div class="wrap">
      <a class="brand" href="#top"><span class="sig" aria-hidden="true">KH</span>Key Hon</a>
      <nav class="nav" aria-label="Sections">
        <a href="#highlights">Highlights</a>
        <a href="#journey">Journey</a>
        <a href="#work">Work</a>
        <a href="#credentials" class="opt">Credentials</a>
        <a href="plan/" class="opt">Flight plan</a>
        <a href="#comms" class="opt2">Contact</a>
      </nav>
    </div>
  </header>
</template>
