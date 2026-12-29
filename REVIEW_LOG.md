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

## 2026-12-08

**Reviewed:** `main` after the 7 Dec self-hosted fonts merge (`review/2026-12-07` has no changes left that `main` lacks, so today starts from a clean `main`). Rendered `/` and `/plan/` in headless Chromium and logged every request. No secrets found. Every `target="_blank"` link has `rel="noopener"`, and every image has alt text. From today the main goal is moving the site to Vue 3 + Vite in small daily steps.

**Top issues seen:**
1. (Done) Migration step 1: the site had no build setup, so Vue could not be added yet.
2. SEO trade-off of step 1: the homepage text is now rendered by JavaScript, so the raw HTML only holds the head tags (title, description, share card) and a short `<noscript>` line. Google runs JavaScript, and link previews only read the head, so nothing visible breaks, but a later step should prerender the page at build time (Vue's own `vue/server-renderer`, no new dependency).
3. Code hygiene: the 15 html-validate findings from 7 Dec (inline styles) are still open. They move with the markup into `App.vue` and are easier to fix once it is split into components.

**Changed:**
- Added `package.json` (Vue 3.5, Vite 8, `@vitejs/plugin-vue`), `package-lock.json`, `vite.config.js`, `src/main.js` and `src/App.vue`. `App.vue`'s template is the old `<body>` markup, unchanged except the footer line, which no longer says "No frameworks".
- `index.html` keeps the `<head>` (now with `/assets/...` paths) and gets `<div id="app">`, the Vue entry script and a `<noscript>` fallback. The three plain scripts (`space.js`, `sky.js`, `ship-loader.js`) still load with `defer`, after the Vue entry, so they find the page already rendered.
- Moved `assets/`, `carecompare/`, `plan/`, `resume.pdf`, `public-map.json` and `.nojekyll` into `public/`, which Vite copies to the site unchanged. Bundled code goes to `/build/` so it never mixes with `public/assets/`.
- Added `.github/workflows/deploy.yml`: on every push to `main`, it runs `npm ci` and `npm run build` and deploys `dist/` to Pages. Permissions are only `contents: read`, `pages: write` and `id-token: write`; no secrets.
- `.gitignore` now ignores `node_modules/` and `dist/`. README updated for the new deploy and preview.
- Template whitespace is set to `preserve` so spacing between inline elements stays exactly as before.
- Checked: `npm ci` and `npm run build` pass. In `vite preview`, `/`, `/plan/`, `/carecompare/`, `/resume.pdf`, `/assets/og-card.jpg` and `/public-map.json` all return 200. In headless Chromium, `/` and `/plan/` have no console errors, no 404s and no third-party requests; the visible text matches `main` word for word (apart from the footer line), the page height is the same (6592 px), all 43 `.reveal` blocks fade in, and ship mode still loads `game.js` only on click. Screenshots match `main`.
- Why: Key Hon wants to learn Vue. This step adds the build and deploy pipeline without changing what visitors see, so every later step is a small Vue change on a working base.
- Vue concept: single-file components (`.vue` files) and mounting an app with `createApp(App).mount("#app")`.

**Next queued:**
1. Components: split `App.vue` into `SiteHeader.vue` and `HeroSection.vue` in `src/components/`.
2. Components: `MissionsSection.vue` and `CertsSection.vue`.
3. Components: `CtfLog.vue` and `ContactSection.vue` (and the remaining sections), so `App.vue` only lists components.

## 2026-12-09

**Reviewed:** `main` and the two open branches. `review/2026-12-07` is already on `main`. `review/2026-12-08` (migration step 1, the Vue + Vite scaffold) is not merged yet, so today's branch is built on top of it and includes it. Merge only `review/2026-12-09`. Rendered `/` and `/plan/` from both builds in headless Chromium. No secrets found. Every `target="_blank"` link has `rel="noopener"`, and every image has alt text.

**Top issues seen:**
1. (Done) Migration step 2, part 1: `App.vue` was one 364-line template, which is hard to read and change.
2. Reminder: before the merge that brings step 1 to `main` is pushed, GitHub Pages must be switched to "GitHub Actions" as its source (Settings > Pages), or the live site breaks until it is.
3. Still open from 8 Dec: the homepage text is rendered by JavaScript, so a later step should prerender it at build time for search engines.

**Changed:**
- New `src/components/SiteHeader.vue` (the top bar and section links) and `src/components/HeroSection.vue` (sky canvas, name, pitch, buttons and the Navigate console). Their markup is moved from `App.vue` unchanged.
- `App.vue` imports both in `<script setup>` and uses them as `<SiteHeader />` and `<HeroSection />`. It is now 37 lines shorter.
- `assets/space.js` and `assets/sky.js` still find these elements by class and id, which works because the components render before those scripts run.
- Checked: `npm ci` and `npm run build` pass. In `vite preview`, `/` and `/plan/` have no console errors, no 404s and no third-party requests. The rendered page HTML is identical to the 8 Dec build (ignoring the sun's animated position), the page height matches, the Navigate console still gets its 7 buttons, and ship mode still loads `game.js` only on click. Screenshots match.
- Vue concept: components. A `.vue` file is a reusable piece of the page; you import it and use it like an HTML tag.

**Next queued:**
1. Components: `ProfileSection.vue` and `ExperienceSection.vue`.
2. Components: `MissionsSection.vue` and `CertsSection.vue`.
3. Components: `CtfLog.vue`, the crew and flight plan sections, `ContactSection.vue` and `SiteFooter.vue`, so `App.vue` only lists components.

## 2026-12-10

**Reviewed:** `main` after the 9 Dec squash merge (migration step 1 plus the header and hero components). The "Deploy to GitHub Pages" workflow ran green on that commit, so the Pages source switch to GitHub Actions worked. No `review/` branches are left open. Built `main` and today's branch and rendered `/` and `/plan/` from both in headless Chromium. No secrets in the repo or the workflow. Every `target="_blank"` link has `rel="noopener"`, and every image has alt text.

**Top issues seen:**
1. (Done) Migration step 2, part 2: the Pilot profile and Flight log sections were still written out inside `App.vue`.
2. Still open from 8 Dec: the homepage text is rendered by JavaScript, so a later step should prerender it at build time for search engines.
3. Still open: inline `style` attributes on the mission cards (`style="justify-self:start"` on every badge). They are easier to clean up once missions are data-driven in step 3.

**Changed:**
- New `src/components/ProfileSection.vue` (section 01: bio, stats, skills, languages) and `src/components/ExperienceSection.vue` (section 02: jobs and the education timeline). Their markup is moved from `App.vue` unchanged, only re-indented.
- `App.vue` imports both and uses `<ProfileSection />` and `<ExperienceSection />` inside `<main>`. It is 70 lines shorter.
- Checked: `npm ci` and `npm run build` pass. In `vite preview`, `/` and `/plan/` have no console errors, no 404s and no third-party requests. The rendered `<main>` HTML is identical to `main`'s build, and the page height matches (6666 px). The only screenshot differences are the animated star canvases.
- Vue concept: a component's template can have any root element; here each component's root is a `<section>`, so the page's HTML and the CSS that targets it do not change.

**Next queued:**
1. Components: `MissionsSection.vue` and `CertsSection.vue`.
2. Components: `CtfLog.vue`, the crew and flight plan sections, `ContactSection.vue` and `SiteFooter.vue`, so `App.vue` only lists components.
3. Data-driven sections (step 3): move projects into `src/data/missions.js` and render them with `v-for` and props.

## 2026-12-11

**Reviewed:** `main` after Key Hon's 10 Dec merge ("migration to vue"), which contains the profile and experience components. `origin/review/2026-12-10` still exists but has nothing `main` lacks, so today starts from a clean `main`. Built `main` and today's branch and rendered `/` and `/plan/` from both in headless Chromium. No secrets in the repo or the workflow. Every `target="_blank"` link has `rel="noopener"`, and every image has alt text.

**Top issues seen:**
1. (Done) Migration step 2, part 3: the Missions and Clearances sections were still written out inside `App.vue`.
2. Still open from 8 Dec: the homepage text is rendered by JavaScript, so a later step should prerender it at build time for search engines.
3. Still open: the "AI Ethics and Governance" card has a `TODO(Key)` for a verify link, and every mission badge has an inline `style="justify-self:start"`. Both are easier to handle once the sections are data-driven in step 3.

**Changed:**
- New `src/components/MissionsSection.vue` (section 03: the six project cards) and `src/components/CertsSection.vue` (section 04: certificate cards, training and awards). Their markup is moved from `App.vue` unchanged, only re-indented.
- `App.vue` imports both and uses `<MissionsSection />` and `<CertsSection />` inside `<main>`. It is 112 lines shorter.
- The mission cards keep their `data-planet`, `data-color`, `data-orbit` and `data-size` attributes, so `assets/space.js` still draws one planet per project.
- Checked: `npm ci` and `npm run build` pass. In `vite preview`, `/` and `/plan/` have no console errors, no 404s and no third-party requests. The rendered `<main>` HTML is identical to `main`'s build, the page height matches (6758 px), and all 7 planets are still found.
- Vue concept: the component tree. `App.vue` is now mostly a list of child components, and the browser still sees one ordinary page, because each component simply renders its HTML in the place where its tag is used.

**Next queued:**
1. Components: `CtfLog.vue` and `CrewSection.vue`.
2. Components: `FlightPlanTeaser.vue`, `ContactSection.vue` and `SiteFooter.vue`, so `App.vue` only lists components.
3. Data-driven sections (step 3): move projects into `src/data/missions.js` and render them in `MissionsSection.vue` with `v-for` and a `MissionCard.vue` component that takes props.

## 2026-12-12

**Reviewed:** `main` (last merge: 10 Dec, profile and experience components) and the open branches. `review/2026-12-11` (missions and certifications components) is not merged yet, so today's branch is built on top of it and includes it. Merge only `review/2026-12-12`. `origin/review/2026-12-10` has nothing `main` lacks and can be deleted. Built today's branch and `review/2026-12-11` and rendered `/` and `/plan/` from both in headless Chromium. No secrets in the repo or the workflow. Every `target="_blank"` link has `rel="noopener"`, and every image has alt text.

**Top issues seen:**
1. (Done) Migration step 2, part 4: the CTF log and Crew sections were still written out inside `App.vue`.
2. Still open from 8 Dec: the homepage text is rendered by JavaScript, so a later step should prerender it at build time for search engines.
3. Still open: the flight plan teaser heading has an inline `style="margin-bottom:10px"`, and the comms cards set `--c` inline. Worth a tidy-up when those sections become components tomorrow.

**Changed:**
- New `src/components/CtfLog.vue` (section 05: CTF timeline and focus areas) and `src/components/CrewSection.vue` (section 06: club leadership and off-duty interests). Their markup is moved from `App.vue` unchanged, only re-indented.
- `App.vue` imports both and uses `<CtfLog />` and `<CrewSection />` inside `<main>`. It is 50 lines shorter.
- The CTF section keeps its `data-planet` attributes, so `assets/space.js` still draws it as a planet.
- Checked: `npm ci` and `npm run build` pass. In `vite preview`, `/` and `/plan/` have no console errors, no 404s and no third-party requests. The rendered `<main>` HTML is identical to the `review/2026-12-11` build, and the page height matches (6758 px).
- Vue concept: component names. A component's tag name comes from the name you import it as in `<script setup>`; multi-word names like `CtfLog` are recommended so they never clash with real HTML tags.

**Next queued:**
1. Components: `FlightPlanTeaser.vue`, `ContactSection.vue` and `SiteFooter.vue`, so `App.vue` only lists components.
2. Data-driven sections (step 3): move projects into `src/data/missions.js` and render them in `MissionsSection.vue` with `v-for` and a `MissionCard.vue` component that takes props.
3. Data-driven sections (step 3): move CTF results into `src/data/ctf.js` and render the timeline in `CtfLog.vue` with `v-for`.

## 2026-12-13

**Reviewed:** `main` (last merge: 10 Dec, profile and experience components) and the open branches. `review/2026-12-11` and `review/2026-12-12` are not merged yet; `review/2026-12-12` already contains `review/2026-12-11`, so today's branch is built on top of `review/2026-12-12` and includes both. Merge only `review/2026-12-13`. `origin/review/2026-12-10` has nothing `main` lacks. Built today's branch and `review/2026-12-12` and rendered `/` and `/plan/` from both in headless Chromium. No secrets in the repo or the workflow. Every `target="_blank"` link has `rel="noopener"`, and every image has alt text.

**Top issues seen:**
1. (Done) Migration step 2, last part: the Flight plan teaser, Comms section and footer were still written out inside `App.vue`.
2. Still open from 8 Dec: the homepage text is rendered by JavaScript, so a later step should prerender it at build time for search engines.
3. Still open: inline styles (`style="margin-bottom:10px"` on the flight plan heading, `--c` colours on the comms cards, `justify-self:start` on mission badges). The comms colours and badges become props or data in step 3.

**Changed:**
- New `src/components/FlightPlanTeaser.vue` (section 07), `src/components/ContactSection.vue` (section 08: the five contact cards) and `src/components/SiteFooter.vue`. Their markup is moved from `App.vue` unchanged, only re-indented.
- `App.vue` now only lists components: the skip link, the backdrop and eleven component tags. It is 78 lines shorter. Migration step 2 is complete.
- Checked: `npm ci` and `npm run build` pass. In a local server, `/` and `/plan/` have no console errors, no 404s and no third-party requests. The rendered `<main>` and footer HTML match the `review/2026-12-12` build (the only difference is Vue writing `margin-bottom: 10px` with a space), and the page height matches (6758 px).
- Vue concept: template-only components. A `.vue` file with just a `<template>` block is still a full component; you add `<script setup>` only when it needs data or logic.

**Next queued:**
1. Data-driven sections (step 3): move projects into `src/data/missions.js` and render them in `MissionsSection.vue` with `v-for` and a `MissionCard.vue` component that takes props.
2. Data-driven sections (step 3): move CTF results into `src/data/ctf.js` and render the timeline in `CtfLog.vue` with `v-for`.
3. Data-driven sections (step 3): move the contact cards into `src/data/contacts.js` and pass each card's colour as a prop instead of an inline style.

## 2026-12-22 (redesign: the experience direction)

**Context:** Key Hon asked to keep going in the "experience" direction of the Big Bang intro, make the page more focused and minimal, lead with his strongest grades and awards as visitors scroll, and add photos of him during each activity. Built on `review/2026-12-20-intro` with `review/2026-12-19-heads-up` merged in, so merge only `review/experience-redesign`.

**Changed:**
- New order: hero, Highlights, Journey, Work, Credentials, About, Contact. Profile, Flight log, Missions, Clearances, CTF log, Crew and the flight plan teaser are folded into these; the flight plan stays in the nav and footer.
- Highlights: one result per screen (3.71 GPA, CEH Master, CDDC 2024 finalist, 4th of 18 at the MuleRun Ideathon, SMUX Skating president 2027, TISC 2026 Level 4), a sticky rail that tracks where you are, a count-up on numbers, and scroll-driven reveals (`animation-timeline: view()`, falling back to the usual `.reveal` fade). Smaller wins sit in an "Also" list.
- Fewer boxes: hairlines and space instead of panels in the new sections. Sky planets, "Fly to mission" (`.mission` rows) and ship mode spawns (`data-spawn`) still work.
- Content moved into `src/data/*.js` and rendered with `v-for` (migration step 3).
- `PhotoFrame.vue`: one photo per highlight and journey chapter. Empty frames are hidden on the live site; `?slots` shows them. No photos yet.
- `assets/space.js`: nebula tints for the new section ids.
- Checked: `npm run build` passes. Rendered in headless Chromium at 1440 and 390 px with no console errors or 404s, no sideways overflow, and all 7 planets found.

**Next queued:**
1. Add Key Hon's photos (resized, EXIF stripped) to `public/assets/photos/` and set `photo.src` in the data files.
2. Prerender the homepage text at build time for search engines (open since 8 Dec).
3. Update `og:description` once the new wording settles.


## 2026-12-26 (redesign follow-up)

**Context:** Key Hon asked to remove the inline skater and the inline skating parts of the site, and to make it feel more like a galaxy.

**Changed:**
- Intro: no skater and no light trail (`data-skater` removed, `assets/intro-skater.svg` deleted; `intro.js` draws a rider only when `data-skater` is set). The title line is now "Security · AI". More stars in the galaxy (42,000, or 20,000 on small screens), and the finished galaxy stays on screen about a second longer before the page fades in.
- Content: removed the SMUX Skating highlight, the SMUX Skating and skate coach journey chapters, SP Skates (the chapter is now SP Mixed Martial Arts only) and inline skating from About.
- Galaxy feel: a Milky Way band (fine stars, a violet haze, a bright core and a dark dust lane) across the hero sky (`assets/sky.js`), and a softer version that drifts with the scroll backdrop and repeats seamlessly (`assets/space.js`).
- Checked: `npm run build` passes. Intro frames and the page rendered in headless Chromium at 1440 and 390 px with no console errors.
- Phone layout (Key Hon's screenshot showed the star map over his name and the planet card over the Navigate buttons): under 760 px the hero reserves space above the text and `sky.js` fits the solar system into that space; the planet card is solid, above everything, and sits at the top; the coordinates and the Ship mode button are hidden on phones. The contact section had no side margins on phones (`section.block` overrode `.wrap`), so it now wraps its content like the other sections. Checked every screen at 360 x 700 and 412 x 760: nothing wider than the screen, no overlaps, no console errors.
- Wording (Key Hon's ask): the SMUX Skating presidency is back as a leadership chapter that says what he does in the club, with no vote counts. The rest of the copy is plainer: no "again", "specialty" or slogan lines, and the CTF and hackathon chapters no longer repeat the results the highlights already show. Added his first-term SMU GPA (3.85) to the SMU chapter.
- Poly GPA off the page (Key Hon's ask): the first highlight is now his SMU term 1 GPA (3.85), the SP chapter no longer gives a GPA, and the Edusave Certificate of Academic Achievement moved to the "Also" list. `resume.pdf` is his own file and was not changed.
- STANDCON 2024 (Key Hon's ask): a new highlight after CEH Master for presenting his SP final-year project, AI Network Watcher, at STANDCON 2024, also noted in the SP chapter, with a short description from his LinkedIn. `figScale` in the highlight data shrinks a figure with wide capital letters.
- Bot name (Key Hon's ask, website only): "FlowState Bot" is now "Telegram Personal Assistant Bot" on the page and in `public-map.json`, and its tags say "Cloud VM" instead of the provider. The bot itself is untouched. The page never had a bot handle, link or screenshot. The build now applies that name itself (see below), so a fresh export from the Command Center no longer brings the old title back.
- Review round from the main chat:
  - Photos: empty photo frames already render nothing on the live site, and each section switches to its no-photo layout. Checked the build without `?slots` at 1440 and 390 px: it reads as finished. The preview now shows that version too.
  - Bot name sticks: `scripts/public-names.js` sets the public title of node `bot` in `public-map.json` on every build and in the dev server, and swaps the old name out of any node text. Tested by putting "FlowState Bot" back in the source file: the built file and the dev server both served the new name. Command Center and the bot are untouched. Old commits are left as they are.
  - The longer name ran into "Meridian" on the star chart, so the chart shows a short label, "Telegram bot" (new optional `label` field in `plan.js`). The detail panel and the list use the full name.
  - The flight plan's menu still pointed at the old sections (`#missions`, `#ctf`). It now reads Highlights, Journey, Work, Flight plan, Contact, like the home page.


## 2026-12-28 (Meridian card wording)

**Context:** Key Hon picked this fix from a review of his projects. Two lines on the Meridian card said more than is built.

**Changed:**
- "Rate limits and a hard spend cap, so a public demo can't run up a bill" is now "The relay accepts only approved models, short plain-text chats and capped replies, so stray requests can't run up a bill". There is no public demo, and the relay's code does enforce those limits.
- "every decision goes into a hash-chained audit trail" is now "every run is logged and reviewed". The hash-chained journal is only in Meridian Alpha's plan and isn't built. Orders do go through risk limits in code, and each run writes a dated journal that the daily and weekly reviews read.
- Built on `review/experience-redesign`, so merging this branch brings in the redesign too. The live site's old Missions card goes away when the redesign is merged.

## 2026-12-28 cache fix
- After the redesign went live, Key Hon's browser showed the new page with the old `assets/style.css` it had saved, so the highlights rendered as plain lists. The files in `public/assets` keep the same URL on every deploy.
- `vite.config.js` now adds `?v=<content hash>` to every stylesheet and script that `index.html` and `plan/index.html` load, and to the `game.js` URL in `ship-loader.js`. A changed file gets a new URL, so no browser mixes old and new files again.
- Checked: build passes; served `dist/`, home page and `/plan/` load with no errors or 404s, ship mode loads the versioned `game.js`, highlights render styled.

## 2026-12-29 flight plan chart and checker name
- Key Hon's ask: make the flight plan chart flow more smoothly, make it dynamic and draggable, and sort the stars into their areas.
- `assets/plan.js` chart rewritten. Each area (branch) has its own direction around the résumé, which stays at the centre, with a soft glow and the area's name. A small physics loop keeps stars near their area, pulls linked stars together and keeps stars and labels from overlapping or leaving the frame. Labels sit on the outer side of each star.
- Links are curves, with a slow moving dash showing which way each one feeds. Stars drift slightly. Both stop for people who ask their system for reduced motion.
- Stars can be dragged with a mouse or a finger; the others react, and the dragged star settles back into its area when let go. A click without moving still selects the star. The page's touch scrolling still works outside the stars.
- Phones now show every label (the old rule hid them), and the chart is 540px tall there.
- Removed the name "itsa10but": the node's text now says "a résumé evidence checker that a friend built", and its id is "applications". `scripts/public-names.js` applies both on every build, so a new Command Center export can't bring the name back.
- Checked: build passes, no console errors or 404s at 1440 and 390 px, no label overlaps, nothing outside the frame, drag and click both work.
- Follow-up the same day: Key Hon found the area layout messy and asked for a waterfall or funnel look. The chart is now a top-down funnel: skills and interests (Leadership, Languages, Trading, Security, each its own column), then Builds, then Proof of work, narrowing into the résumé, with the career pipeline below it and "Where I'm heading" at the bottom. A soft funnel shape sits behind the tiers and only narrows above the résumé.
- Stars inside a column are stacked in the order they feed each other, and each row is ordered by where its feeders sit, so links cross less. Links fall straight down as S-curves; the one link that skips past the résumé (Adversarial AI research to Where I'm heading) runs down the outside, and the link from the résumé back up to "This site" is faint.
- Dragging still works; a let-go star springs back to its place and pulls linked stars a little while it moves. The chart's height now follows the layout, so there's no empty space on phones, where the top tier wraps onto two lines.
- Checked at 1440 and 390 px: no overlaps, nothing outside the frame, drag and click work, no errors.
- Second follow-up (29 Dec): "This site" is now "keyhon.me", in the middle of Proof of work, with Writeups on the right. CTFs & hackathons now also feeds Writeups. Each tier has its own look: skill areas are small planets (some ringed), builds, proof of work and the career pipeline are twinkling stars, the résumé is a slowly turning spiral galaxy, and Where I'm heading is a black hole with a glowing disk. The page's intro line explains the stages.
- Descriptions refreshed to match the rest of the site (SMUX Skating, CTF practice, CTFs & hackathons, Writeups, GitHub projects, Adversarial AI research, Telegram bot, Internships, keyhon.me, now In flight). These, the new link and the name all live in `scripts/public-names.js` too, so a new Command Center export doesn't undo them. `public-map.json` is dated 2026-12-29.

## 2026-12-29 screenshots, certificate image and headshot
- Work: Heads Up shows its start screen (captured from the heads-up repo running locally, camera off) and CareCompare shows the home page screenshot already in `public/carecompare/screenshots/`. Both sit under the project's name, in `public/assets/shots/`. Meridian is kept private, and the Telegram bot, Agent Containment Monitor and Adversarial AI lab have no public screen, so they have none yet.
- Credentials: Magnet Certified Forensics Examiner shows its badge and the "awarded to" part of the certificate, taken from the PDF the site already links to. The crop leaves out the dates, the signature and the footer; the certificate has no ID number. `public/assets/certs/mcfe.jpg`.
- Not found: a CEH Master badge (the verify page shows credential details, so it wasn't captured), an AI Ethics and Governance certificate, and the Alibaba Cloud certificate (its linked image wouldn't load, so that link may be broken).
- Contact: Key Hon's headshot is now the LinkedIn card's photo, both in the hover card and as a small round photo on the card itself (hover cards are hidden on touch screens). `public/assets/photos/key-hon.jpg`, 480px.
- All images were re-saved as JPEG with no EXIF or other metadata.
- Checked at 1440 and 390 px: images load, no errors, no sideways scroll.
