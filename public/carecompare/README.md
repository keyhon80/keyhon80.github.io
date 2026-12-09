# CareCompare

<p align="center">
  <img src="screenshots/homepage.png" alt="CareCompare home page" width="800">
</p>

**What you will actually pay.**

A prototype that shows Singapore patients their real out-of-pocket cost for a
medical or dental treatment after government subsidies, and surfaces the
schemes they qualify for but are not using.

Built for the Vibe for Good hackathon (Social Impact Catalyst, hosted at The
Trampoline by ACCESS), against challenge statement #2 by Action Community for
Entrepreneurship.

> **This is a prototype.** Every clinic, price, rating and review in it is
> fictional sample data. Subsidy figures are illustrative and are not an
> eligibility decision. See [Data and honesty](#data-and-honesty).

---

## The problem

Singapore's assistance schemes are generous and they are not reaching everyone.
A person deciding where to go for treatment needs three answers that live in
three separate systems and are never joined up at the moment of decision:

1. **Am I eligible?** CHAS tier, age, Merdeka or Pioneer status, household
   income. Held by the agency.
2. **Does this clinic accept it?** Participating provider lists, held
   separately and rarely checked before a visit.
3. **What will it actually cost me?** Private clinic prices are published
   nowhere in Singapore.

SupportGoWhere already solved discovery across 60+ schemes and 16 agencies. It
tells you which schemes exist. It cannot tell you that the clinic you are about
to walk into is not a participating provider, so the subsidy you qualify for
will not apply today.

CareCompare is the layer that closes that gap at the point of care.

---

## What it does

- **Search** a treatment and region, and see every nearby provider sorted by
  **lowest out-of-pocket cost after subsidy**, not by sticker price.
- **My schemes**: surfaces schemes the household qualifies for, each flagged
  `NOT USED YET` where applicable, with a plain-language reason it was
  suggested.
- **Savings line**: how much this visit could cost less, given the profile.
- **Provenance on every price**: `PUBLISHED FEE`, `SURVEYED`, or
  `ESTIMATED RANGE`. The interface never presents a guess as a fact.
- **Real map** of all results, colour-coded by provider type, with per-clinic
  popups showing what you would pay there.
- **Assistant** that explains schemes in plain language, in four languages.
- **Accessibility throughout**, because the target user is often elderly.
## Screenshots

### Search and your schemes
Pick a treatment and region. CareCompare suggests the schemes the demo profile qualifies for, flagging ones it is not using yet.

![CareCompare home page: treatment and region search, with suggested schemes such as CHAS dental subsidy and MediSave flagged "Not used yet"](screenshots/homepage.png)

### What you will actually pay
Providers sorted by out-of-pocket cost after subsidy, with the full price and a provenance tag on every figure.

![Results showing a $31 saving and polyclinics sorted by what you pay after subsidy, each tagged "Published fee"](screenshots/savings.png)

### Map of every result
Every clinic plotted on a real map, colour-coded by provider type, with what you would pay there.

![Map of eastern Singapore with clinic pins and a popup showing "You pay after subsidy $45 to $85"](screenshots/map.png)

### How the price database is built
The four data sources, from published fee schedules to receipt scanning.

![Four-step price database plan: published fee schedules, scraped price lists, direct clinic surveys, receipt scanning](screenshots/finance.png)
---

## Running it

The current build is a **single self-contained HTML file**. There is no build
step, no package install, and no server required.

```bash
# just open it
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

Or serve it, which is closer to production:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

### Network requirements

The page works offline **except for the map**, which loads Leaflet 1.9.4 from
unpkg and basemap tiles from Esri. Without a connection the map area shows
"Map needs an internet connection" and the rest of the page functions normally.

If you need a fully offline build, vendor `leaflet.js` and `leaflet.css` into
the file and swap the tile layer for a static image.

---

## Architecture

The single most important design decision:

> **The AI never generates a number.**

Every price and subsidy figure is computed by deterministic code from a
reference table. The language model layer is confined to intake and
explanation. This is what makes the output auditable, and it is the answer to
"how do you stop it hallucinating someone's benefits".

```
┌─────────────────────────────┐     ┌──────────────────────────────┐
│  Presentation layer         │     │  Assistant layer             │
│  search, cards, map, chat   │     │  scripted intent matching    │
│                             │     │  explains, never computes    │
└──────────────┬──────────────┘     └──────────────┬───────────────┘
               │                                   │
               └─────────────────┬─────────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  Rules engine                │
                  │  fullPrice → subsidy         │
                  │  waterfall → out-of-pocket   │
                  │  deterministic, auditable    │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  Reference data              │
                  │  fees, subsidy bands, GEO    │
                  │  each figure carries a tag   │
                  └──────────────────────────────┘
```

### Key modules

| Area | Functions |
|---|---|
| Pricing | `fullPrice`, `calcLine`, `payText`, `priceRow`, `savingsFor` |
| Search and sort | `runSearch`, `buildResults`, `sortRows`, `byPay`, `distFor` |
| Schemes | `schemesFor`, `renderSchemes`, `renderSavings` |
| Map | `mapBoot`, `renderPins`, `markerIcon`, `popupHtml`, `fitMap` |
| Assistant | `answerFor`, `botReply`, `chatSend`, `renderChips` |
| i18n | `t`, `setLang`, `renderStatic` |

### Content coverage

- **10 treatments**: GP consultation, health screening, blood test, chronic
  disease follow-up, vaccination, scaling and polishing, extraction, dentures,
  filling, dental X-ray.
- **25 providers** across 5 regions (north, south, east, west, central).
- **3 provider types**: Public, Healthier SG GP, Private.
- **Subsidy bands** including CHAS Orange GP and dental, CHAS chronic,
  Healthier SG screening and vaccination, Merdeka Generation public and dental
  top-ups, senior dentures, NAIS and SFL.

---

## Internationalisation

Four languages: **English, 中文, Melayu, தமிழ்**.

All interface text, badges, provenance tags and assistant answers are
translated. Provider names, addresses and review snippets stay in English.
Changing language does not reset the current search.

Strings live in a single `T` object keyed by string id. To add a language, add
the language code to every entry and to the selector in the header.

---

## Accessibility

The target user is often 68 and may not read English first, so this is treated
as a functional requirement rather than a checklist.

- Base font size 18px, never below 16px anywhere
- All interactive targets at least 48x48px
- Text contrast at least 7:1
- Visible focus outlines on every interactive element
- Full keyboard navigation, including the map and the chat resize handle
  (arrow keys, Shift for larger steps)
- Escape steps back rather than jumping out: full screen returns to the panel
  before closing the chat
- No hover-only interactions
- In-chat text scaling: A / A+ / A++
- Chat can be resized by dragging its top-left corner, or expanded to full
  screen

---

## Data and honesty

This matters more than any feature, and it is deliberate.

**Fictional.** Every provider name, price, rating and review is invented. No
real clinic, hospital or chain is named. Nothing in this prototype asserts that
a real provider charges a particular amount.

**Illustrative.** Scheme names such as CHAS, Healthier SG and MediSave are used
factually, but every subsidy figure shown is illustrative and labelled as such.
The tool never presents an eligibility decision.

**Provenance.** Each price carries a tag describing how it is known:

| Tag | Meaning |
|---|---|
| `PUBLISHED FEE` | From an official published fee schedule. Exact. |
| `SURVEYED` | Obtained by contacting the clinic directly. |
| `ESTIMATED RANGE` | Modelled. The weakest claim, and marked as such. |

**Basemap.** Map tiles are real geography. The clinics plotted on them are not.
Coordinates correspond to the real neighbourhood named in each fictional
clinic's address.

### The hard problem

Public and CHAS figures are exact because they are published. **Private clinic
prices are published nowhere in Singapore**, and assembling that dataset is the
actual difficulty, and the moat. Four sources, in order of how quickly each can
be stood up:

1. **Published fee schedules** (polyclinic and CHAS). Official, exact, free.
   Available now.
2. **Clinic-published price lists**, scraped where they exist, with the source
   page and date kept against every figure.
3. **Direct clinic surveys**. Primary research: call and ask the cash price for
   a defined procedure, then tag it as surveyed with a date.
4. **User-submitted receipt scanning**. How coverage scales past a few hundred
   clinics.

---

## Legal posture

Deliberate, and it constrains the language throughout the product.

- The tool **never asserts that a named provider overcharged**. It reports that
  a figure sits above or below a published reference range, notes that this may
  be appropriate in some cases, and suggests what to ask.
- Published benchmarks are **reference ranges, not caps**.
- Bills and treatments are health data under the PDPA. The architecture is
  ephemeral and on-device by design, with no retention.
- CareCompare is not affiliated with any ministry, agency or healthcare
  provider.

---

## Roadmap

**Near term**
- Convert `ESTIMATED RANGE` entries to `SURVEYED` by completing clinic calls
- Real household profile input, replacing the hardcoded demo profile
- Expiry tracking: warn before a scheme lapses, not after

**Medium term**
- Receipt scanning to grow the private price dataset
- Caseworker mode for Family Service Centres and VWOs
- Aggregate view for funders: subsidy capture rate across a cohort

**Regional**
The rules engine is country-agnostic. Only the rule base changes. Expansion
order is driven by data availability and out-of-pocket burden, with the
Philippines first because PhilHealth case rates are published, followed by
Indonesia, Malaysia and Vietnam.

---

## What we measure

**Subsidy capture rate**: the share of support people qualify for that actually
reaches them. Nobody publishes it today, which is itself the finding.

---

## Repository notes

The current deliverable is the single `index.html`. An earlier multi-file
version exists (`server.js`, `lib/store.js`, `public/` with separate CSS and JS
modules) and is not the maintained build.

### Third-party

- [Leaflet](https://leafletjs.com/) 1.9.4, BSD-2-Clause
- Basemap tiles: Esri Light Gray Canvas, with OpenStreetMap as fallback.
  Attribution is rendered in the map control.
