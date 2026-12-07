# Review log

Daily site reviews. Each entry lives on a `review/YYYY-MM-DD` branch until Key Hon squash-merges it.

## 2026-12-02

**Reviewed:** live site https://keyhon80.github.io and the repo. The root still served the CareCompare prototype, so a visitor (or recruiter) saw a hackathon app with `noindex`, not a portfolio. No name, no about, no links to other work. No secrets found. CareCompare's external links already use `rel="noopener"`.

**Changed:**
- Moved CareCompare (`index.html`, `README.md`, `screenshots/`) into `carecompare/`. It has no local relative links except the README screenshots, which moved with it, so it works unchanged at `/carecompare/`.
- Added a first portfolio `index.html`: hero, about, three project cards (CareCompare links to `/carecompare/`), contact. Includes title, meta description, favicon, skip link, visible focus, dark mode, and a single `h1` with ordered headings.
- Added a short root `README.md`.
- Why: the domain is the first thing a recruiter clicks. It should say who Key Hon is in five seconds.

**Contact TODOs:** LinkedIn, Medium, email and resume PDF are placeholders (HTML comment in the Contact section) until Key Hon supplies them.

**Next queued:**
1. CTF profile section: CDDC 2024 finalist, TISC 2026 Level 4, CDDC and GreyCTF 2026, TryHackMe Level 12, focus areas.
2. Fill out projects: add FlowState Bot and Heads Up, and an achievements list (MuleRun Ideathon 4th of 18, SMUX Skating).
3. SEO and sharing: Open Graph and Twitter card tags, canonical URL, a share image.

## 2026-12-02 (second pass, with Key Hon's site files)

**Context:** Key Hon shared his space-theme portfolio (from a private workspace zip) and an updated résumé (2 Dec 2026). He will commit and push this himself, so it was prepared as files, not pushed.

**Changed:**
- Replaced the placeholder homepage with his site: `index.html`, `assets/`, `plan/`, `public-map.json`, `.nojekyll`, `.gitignore`, `README.md`. CareCompare stays at `carecompare/`.
- Left out the private workspace files (`CLAUDE.md`, `command-center/`, `vm/`, `docs/`) and `CNAME`. Key Hon decided the portfolio lives at https://keyhon80.github.io with no custom domain.
- `resume.pdf` rebuilt from the new Word résumé with the phone number removed. The only content change was the TryHackMe link (now `Keyhon`).
- Filled both `TODO(Key)` cards: CareCompare (description, link to `/carecompare/`, source) and Delta, renamed to Heads Up (road-safety computer vision minigame, Delta Challenge 2026). Added the paper-trading risk gate and audit trail to Meridian.

**Next queued:**
1. Sharing: `og:image`, `og:url`, canonical URL and a Twitter card. No share image exists yet.
2. Accessibility pass on the space theme: text contrast on panels, focus order around ship mode, and reduced-motion check.
3. Performance: self-host or trim the three Google Fonts families, and lazy-start `game.js` only when ship mode is entered.

## 2026-12-03

**Reviewed:** the space-theme site on `main` (index, `plan/`, `assets/`). The live URL could not be fetched from the review environment, so the review used `main`, which GitHub Pages serves. No secrets found. Every `target="_blank"` link has `rel="noopener"`. Headings are in order and the skip link works.

**Top issues seen:**
1. (Fixed) Sharing: no `og:image`, `og:url`, canonical URL or Twitter card. Pasting the link into LinkedIn, Telegram or WhatsApp showed a text-only preview with no picture. `plan/` had no Open Graph tags at all.
2. Contrast: `--dim` (#6b7594) is 4.32:1 on the page background and 3.92:1 on panels, under the 4.5:1 WCAG AA minimum. It is used for the footer and the small labels on the contact cards.
3. Performance: three Google Fonts families load on every page, and `game.js` (945 lines) loads even when ship mode is never opened.

**Changed:**
- Added `assets/og-card.jpg` (1200x630, 59 KB): a share card in the site's space style with his name, one-line pitch and URL. Only facts already on the site.
- `index.html` and `plan/index.html`: canonical URL, `og:url`, `og:site_name`, `og:image` with size and alt text, and `twitter:card` set to `summary_large_image`. `plan/` also gets its own `og:title` and `og:description`.
- Why: recruiters mostly meet the site as a link in a message or a LinkedIn post. A large preview card with a name and pitch gets more clicks than a bare URL.

**Next queued:**
1. Contrast fix: lighten `--dim` to pass 4.5:1 on panels, and recheck badge and tag colours.
2. Performance: load `game.js` only when ship mode is entered, and trim the Google Fonts request.
3. Accessibility pass on ship mode and the hero console: keyboard order, Escape to exit, reduced motion.

## 2026-12-04

**Reviewed:** `main` after the 3 Dec share card merge (index, `plan/`, `assets/style.css`). The 2026-12-03 branch is merged, so today starts from a clean `main`. Ran a contrast check on every text colour in the theme against the page background and the panels. No secrets found. External links still use `rel="noopener"`.

**Top issues seen:**
1. (Fixed) Contrast: `--dim` (#6b7594) was 3.92:1 on panels and 4.32:1 on the page, under the WCAG AA minimum of 4.5:1. It colours the footer, the small handles on the contact cards and the labels in the `plan/` branch list. On `plan/`, selecting a star faded the other labels to 35% opacity, which is about 2.6:1.
2. Layout: on `plan/` at desktop width, the "Evidence-checked applications" star label runs past the right edge of the chart and gets cut off.
3. Performance: three Google Fonts families load on every page, and `game.js` (945 lines) loads even when ship mode is never opened.

**Changed:**
- `assets/style.css`: `--dim` is now #8590ae (5.6:1 on panels, 6.2:1 on the page). It is still clearly dimmer than `--muted` (7.2:1), so the visual hierarchy stays.
- `assets/style.css`: faded star labels on `plan/` go from 35% to 60% opacity (about 5.8:1). The selected path still stands out.
- Why: low-contrast text is the most common accessibility failure, and it is the first thing an automated audit (Lighthouse, axe) flags. A portfolio aimed at security and governance roles should pass its own audit.

**Next queued:**
1. Fix the clipped star label on the `plan/` chart (keep labels inside the chart bounds).
2. Performance: load `game.js` only when ship mode is entered, and trim the Google Fonts request.
3. Accessibility pass on ship mode and the hero console: keyboard order, Escape to exit, reduced motion.

## 2026-12-05

**Reviewed:** `main` after the 4 Dec contrast merge (index, `plan/`, `assets/`). The 2026-12-04 branch is merged, so today starts from a clean `main`. Rendered `plan/` in a headless browser at 1440px and 390px and measured every star label against the chart edges. No secrets found. Every `target="_blank"` link has `rel="noopener"`, and the one image on the homepage has alt text.

**Top issues seen:**
1. (Fixed) Layout: on `plan/` at desktop width, the "Evidence-checked applications" label ran past the right edge of the chart and was cut off ("Evidence-checked applicati"). The chart reserved a fixed 330 units for labels, which is too little for long titles.
2. Performance: `game.js` (945 lines) loads on every homepage visit even when ship mode is never opened, plus three Google Fonts families.
3. Content: the CEH Master card still has a `TODO(Key)` for a verify link. A verifiable credential link is strong proof for security roles.

**Changed:**
- `assets/plan.js`: after drawing, a new `fit()` measures everything on the chart (stars, lines and labels) and sizes the SVG viewBox to it with a small margin. It re-measures once web fonts finish loading, since they change label widths. Labels hidden on phones are measured too, so a selected star's label still fits.
- Why: the flight plan is meant to show planning and follow-through. A cut-off label looks unfinished, and it was on the one node about job applications.

**Next queued:**
1. Performance: load `game.js` only when ship mode is entered, and trim the Google Fonts request.
2. Accessibility pass on ship mode and the hero console: keyboard order, Escape to exit, reduced motion.
3. Add the CEH Master verify link once Key Hon shares it (EC-Council credential URL).

## 2026-12-06

**Reviewed:** `main` after the 5 Dec chart fix merge (index, `plan/`, `assets/`). The 2026-12-05 branch is merged, so today starts from a clean `main`. Loaded the homepage in a headless browser and logged every network request. No secrets found. Every `target="_blank"` link has `rel="noopener"`. The CEH Master card already has its EC-Council Aspen verify link, so that queued item is done.

**Top issues seen:**
1. (Fixed) Performance: `game.js` (55 KB, 945 lines) downloaded and ran on every homepage visit, even though most visitors never open ship mode.
2. Performance: three Google Fonts families (Space Grotesk, IBM Plex Sans, IBM Plex Mono) load from Google on every page, which blocks text rendering and adds two extra connections.
3. Content: the "AI Ethics and Governance" certificate card still has a `TODO(Key)` for a verify link, so it is the only certificate without proof.

**Changed:**
- New `assets/ship-loader.js` (about 40 lines): `game.js` is only fetched the first time someone clicks a Ship mode button. Hovering or keyboard-focusing the button starts the download early, so the click still feels instant. Once `game.js` has loaded, its own click handler takes over and the loader steps aside. If the download fails, the button gets a tooltip and the next click tries again.
- `index.html`: the `game.js` script tag is replaced by `ship-loader.js`.
- Checked in headless Chromium: `game.js` is not requested on page load; ship mode opens by mouse click and by keyboard (Tab, Enter); closing and reopening behaves exactly like `main`.
- Why: about 55 KB less JavaScript to download and parse on first visit, which helps Lighthouse scores and phones on mobile data. The game is unchanged for anyone who wants it.

**Next queued:**
1. Performance: trim the Google Fonts request (fewer weights) or self-host the fonts.
2. Accessibility pass on ship mode and the hero console: keyboard order, Escape to exit, reduced motion.
3. Add a verify link to the AI Ethics and Governance card once Key Hon shares one, or remove the TODO.

## 2026-12-07

**Reviewed:** `main` plus the unmerged `review/2026-12-06` branch (ship mode lazy loader). Today's branch is built on top of 2026-12-06, so it includes that change. Loaded the homepage and `plan/` in headless Chromium and logged every request. No secrets found. Every `target="_blank"` link has `rel="noopener"`.

**Top issues seen:**
1. (Fixed) Performance and privacy: every page view called fonts.googleapis.com and fonts.gstatic.com for three font families. That is two extra third-party connections before text could render in the right font, and it shares each visitor's IP address with Google.
2. Code hygiene: html-validate reports 15 findings on `index.html` and `plan/index.html`, mostly inline `style` attributes and unescaped characters. None breaks the page, but inline styles make the theme harder to change.
3. Content: the "AI Ethics and Governance" certificate card still has a `TODO(Key)` for a verify link.

**Changed:**
- New `assets/fonts/`: the same 7 font weights as before (Space Grotesk 500/600/700, IBM Plex Sans 400/500/600, IBM Plex Mono 500), latin subset, woff2, about 120 KB in total, from the Fontsource npm packages. All three are under the SIL Open Font License, and the licence files sit next to them.
- `assets/style.css`: 7 `@font-face` rules at the top, with `font-display: swap` and the same latin `unicode-range` Google used. Every character on the site is inside that range.
- `index.html` and `plan/index.html`: the Google Fonts `preconnect` and stylesheet links are replaced with `preload` hints for the two fonts above the fold (Plex Sans 400 for body text, Space Grotesk 700 for the name).
- Checked in headless Chromium: zero external requests on `/` and `/plan/`, no 404s, no console errors, all six used weights report `loaded`, and the screenshot matches `main`. html-validate reports the same 15 pre-existing style findings before and after.
- Why: fewer connections means faster first paint on phones, the site keeps working if Google Fonts is slow or blocked, and a security-focused portfolio that sends no visitor data to third parties is a small but real point in its favour.

**Next queued:**
1. Clear the html-validate findings: move inline styles into `assets/style.css` and escape raw characters.
2. Accessibility pass on ship mode and the hero console: keyboard order, focus return on exit, reduced motion.
3. Add a verify link to the AI Ethics and Governance card once Key Hon shares one, or remove the TODO.
