// Loads ship mode (game.js, about 55 KB) only when someone asks for it, instead of on every visit.
// Hovering or focusing a "Ship mode" button starts the download early, so the click still feels instant.
// After game.js has loaded, its own click handler takes over and this file does nothing.
(function () {
  "use strict";
  let loading = null;

  function load() {
    if (window.ShipMode) return Promise.resolve();
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "assets/game.js";
        s.onload = resolve;
        s.onerror = () => { loading = null; s.remove(); reject(new Error("ship mode failed to load")); };
        document.head.append(s);
      });
    }
    return loading;
  }

  const playButton = (e) => e.target.closest && e.target.closest("[data-play]");

  document.addEventListener("click", (e) => {
    const b = playButton(e);
    if (!b || window.ShipMode) return; // already loaded: game.js handles the click
    e.preventDefault();
    b.setAttribute("aria-busy", "true");
    load()
      .then(() => window.ShipMode.open(b))
      .catch(() => { b.title = "Ship mode could not load. Check your connection and try again."; })
      .finally(() => b.removeAttribute("aria-busy"));
  });

  // Warm up on intent: pointer over the button, or keyboard focus on it
  const warm = (e) => { if (playButton(e)) load().catch(() => {}); };
  document.addEventListener("pointerover", warm);
  document.addEventListener("focusin", warm);
})();
