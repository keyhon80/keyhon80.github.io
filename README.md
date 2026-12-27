# keyhon80.github.io

Live at https://keyhon.me (https://keyhon80.github.io redirects there).

My portfolio, built as an experience: a Big Bang intro, a star map where each planet is a project, then a quiet scroll story that shows one result per screen, with photos from each activity. Being moved to Vue 3 + Vite one small step at a time (see `REVIEW_LOG.md`). Plain CSS and canvas, no trackers.

- `index.html` + `src/`: the homepage. `src/main.js` starts Vue and `src/App.vue` lists the sections in order: hero star map (`assets/sky.js`), highlights (strongest grades and awards, one per screen, with a side rail and count-up numbers), journey (work, study, leadership and CTFs, newest first), work (projects), credentials, about, contact with hover previews
- `src/data/`: the page's content as plain lists. Edit these, not the components, to change wording, reorder the highlights or add a project: `highlights.js`, `journey.js`, `work.js`, `credentials.js`
- Photos: put JPGs in `public/assets/photos/` and set `photo.src` (for example `"/assets/photos/cddc-2024.jpg"`) and `photo.alt` on the highlight or journey chapter. An entry with no photo simply shows without one. To see every empty frame and what it is waiting for, open the page with `?slots` (for example http://localhost:5173/?slots). Keep photos around 1600 px on the long side, and strip location data (EXIF) before committing them.
- `public/`: files copied into the site as they are, at the same URLs (`/assets/...`, `/plan/`, `/carecompare/`, `/resume.pdf`, `/public-map.json`)
- `assets/game.js`: Ship mode. Hover the sun (or press "Ship mode") and a ship launches over the page itself. It chases the pointer in any direction and fires on its own; hold the mouse to stop and aim, Space to boost. The page scrolls with the ship, enemies slide out from behind panels (`.panel` and `[data-spawn]` elements), and every few kills you level up and pick one of 12 upgrades. The ship evolves at levels 4, 8 and 12, and a Warden boss arrives every 5 levels. No assets and no network requests, so it works offline. The rules (`createGame`) have no DOM, so they can be balance-tested in Node. Calm by design: no screen shake or flashing, and fewer particles under `prefers-reduced-motion`.
- `assets/space.js`: the backdrop below the hero. Three star layers drift at different speeds as you scroll, with short faint streaks on a fast scroll, and a soft nebula eases to each section's colour. A thin progress line runs under the top bar. It only animates while the page moves and is static under `prefers-reduced-motion`.
- `resume.pdf`: public copy of the Word résumé (2 Dec 2026), with the phone number removed. It still shows the email.
- `carecompare/`: the CareCompare hackathon prototype, served at `/carecompare/` (its source is the `public/carecompare/` folder of this repo)
- `REVIEW_LOG.md`: daily review notes and the queue of next improvements
- `plan/`: read-only star chart of my public roadmap, rendered from `public-map.json` (`assets/plan.js`)
- `scripts/public-names.js`: public names that the build puts into `public-map.json`, so a node can keep its working name in the Command Center
- `public-map.json`: exported from my private Command Center. It holds only nodes marked public, and for each one only the public title, branch, status, progress, position and public text.

## Design rules
- Animation is slow and optional. It stops when the hero is off screen or the tab is hidden, and it is fully static under `prefers-reduced-motion`.
- The canvas is decorative. The "Navigate" buttons and the sections below give the same content to keyboards, screen readers and recruiters skimming on a phone.
- All data from JSON goes into the DOM through `textContent`, never `innerHTML`.
- Project links (demos like `carecompare/` and source repos) open in a new tab, so the portfolio stays open behind them. Use `target="_blank" rel="noopener"`, a visible `&#8599;` and the hidden "(opens in a new tab)" text, like the CareCompare card.

## Before going public (checklist)
- [x] Add `resume.pdf` to the root (public copy, phone number removed)
- [x] Real links for LinkedIn, GitHub (keyhon80), Medium and TryHackMe (Keyhon)
- [ ] Optional: drop a profile photo in `assets/` for the LinkedIn hover preview (see the comment in `index.html`)
- [x] Fill in the Heads Up (Delta Challenge) and CareCompare descriptions
- [ ] Refresh `public-map.json` from the Command Center's "Public snapshot" button
- [ ] Run gitleaks over the full history: `gitleaks detect --source . --log-opts="--all"`
- [ ] Never link the Command Center artifact or include any of its private data

## Deploy: GitHub Pages
This repo is a GitHub Pages user site, served at https://keyhon.me through the `CNAME` file. On every push to `main`, the workflow in `.github/workflows/deploy.yml` runs `npm ci` and `npm run build`, and publishes the `dist/` folder.

1. Settings, then Pages: source is "GitHub Actions".
2. Keep **Enforce HTTPS** ticked.
3. Keep the `CNAME` file (`keyhon.me`). Other repos with Pages turned on appear under the same domain, for example https://keyhon.me/heads-up/.
4. Watch each deploy in the Actions tab.

Other projects get their own repos and are linked from the Missions section. A small static demo can also live in a folder under `public/`, like `public/carecompare/`.

## Local preview
Needs Node.js LTS. Run `npm install` once, then:
- `npm run dev`: live preview at http://localhost:5173 that reloads as you edit. In dev, open the flight plan at http://localhost:5173/plan/index.html.
- `npm run build` then `npm run preview`: the exact site that will be deployed, at http://localhost:4173.
