// Empty photo frames are hidden on the live site, so a missing photo never looks unfinished.
// To see where each photo goes, open the page with ?slots in the address (for example
// http://localhost:5173/?slots), or build with VITE_PHOTO_SLOTS=1.
export const showPhotoSlots =
  import.meta.env.VITE_PHOTO_SLOTS === "1" ||
  (typeof location !== "undefined" && /[?&]slots\b/.test(location.search));
