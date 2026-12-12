# PROJECT CONTEXT & AGENT HANDOFF

> **MANDATORY AGENT INSTRUCTION:**
> 1. **Read this entire file before starting any task** in `portfolio akshat` or `c:\Users\HP\Downloads\sample-sites`.
> 2. **Always update this file immediately after completing, modifying, or fixing anything** (status, new sites, routes, file paths, commands, or open items) so any future agent with zero memory can resume seamlessly.

---

## 1. Project Goal
Build a suite of distinct, production-grade sample websites for different business verticals under `c:\Users\HP\Downloads\sample-sites\<slug>`, and connect them to Akshat Ambasta's main portfolio (`c:\Users\HP\Downloads\portfolio akshat`) via a dedicated **`/explore`** showcase page where prospective clients can browse demos and click through to **`/explore/<demo-slug>/`** to experience each live site.

---

## 2. Current Status & Inventory

### Main Portfolio
- **Path:** `c:\Users\HP\Downloads\portfolio akshat`
- **Stack:** React 19, Vite 8, TypeScript, Tailwind CSS v4, Lenis, Motion, Three.js / R3F, `oxlint`.
- **Key Routes:**
  - `/` — 6-act 3D editorial scrollytelling portfolio (`HeroLanding`, `WhySystemsSection`, `HorizontalShowcaseSection`, `ZoomWipeSection`, `DiagonalDeckSection`, `GlassCoalescenceSection`, `LenisFooter`).
  - `/explore` — Showcase gallery of live sample websites (`src/components/explore/ExplorePage.tsx`, `src/data/exploreSamples.ts`).
  - `/explore/<slug>/` — Live static builds of each approved sample site synced into `public/explore/<slug>/` via `scripts/sync-samples.js`.

### Finalized & Live Sample Sites (8 Live — Synced on `/explore`)
| # | Business Vertical | Brand Name | Folder (`c:\Users\HP\Downloads\sample-sites\...`) | Explore Route | Design & Animation Highlights | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | **Restaurant** | *Osteria Nocturne* | `osteria-nocturne` | `/explore/osteria-nocturne/` | Espresso `#14110F` / Brass `#C89B54`, `Cormorant Garamond`, MaestroClass animations (word reveal, swap-pill CTA, sticky curtain, tilted `-4°/+4°` rows, dual marquee, sticky stacked tasting deck, bento, FAQ accordion, reservation drawer) | **Live** |
| 02 | **Cafe (v1)** | *Kissa Roastery* | `kissa-roastery` | `/explore/kissa-roastery/` | Oat `#FAF6F0` / Terracotta `#C46D45`, `Fraunces`, Dialing preloader, hero scroll-blur + Quick-Buy, Pour-into-Cup scroll, 3D stacked-leaf Book Flip menu, 3D stoneware mug + falling beans, velocity skew origins, Kissa for Offices drawer, Pickup Bag | **Live** |
| 03 | **Cafe (Two-Ink)** | *The Cloud Café* | `cloud-cafe` | `/explore/cloud-cafe/` | `seeingdouble.beer` `#EFE4CD` paper grain + `#0D0D0D` / `#F4A150` two-ink optical masking inside clear glass cup, press-hold sip, level slider, Draw-Your-Own canvas, sloshing crema sections, 3D Cloud Café stoneware mug, tilted thermal Café Tab (`CLOSED` stamp) | **Live** |
| 04 | **Retail Store** | *ATELIER OBJECTS* | `atelier-objects` | `/explore/atelier-objects/` | `Bureau Nine` monochrome `#FFFFFF` / `#F6F6F6` / `#0C0C0C`, `Geist`, `0px` square geometry, `420vh` sticky scroll-synced 3D Ring Carousel (9 unique lighting, apparel & carry products), buying configurator modal, Bag drawer, sticky telemetry, 3-col GSAP parallax lookbook, 9-cell matrix | **Live** |
| 05 | **Personal Site** | *Elena Vance* | `elena-vance` | `/explore/elena-vance/` | Warm Stone `#F3F2EE` / Slate `#1C232B` / Forest `#2E5A44`, `Instrument Serif` + `Plus Jakarta Sans`, Lenis reading progress hairline, editorial portrait & study photography, interactive `EssayDrawer` reader, `BookingDrawer` brief flow | **Live** |
| 06 | **Newsletter** | *SIGNAL WEEKLY* | `signal-weekly` | `/explore/signal-weekly/` | Warm Stone `#F3F2EE` / Deep Slate `#1C232B` / Forest `#2E5A44`, UMBRA-inspired GSAP ScrollTrigger choreography (perforated `#142` stub tear & dock into 2x2 grid with `580px` dwell pin, archive row hover with tilted floating cover, 6-edition fan-to-row settle, horizontal split membership slide-in), `IssueReaderDrawer`, `SubscribeModal` | **Live** |
| 07 | **Boutique Fitness / Yoga & Pilates** | *FORM STUDIO* | `form-studio` | `/explore/form-studio/` | Behance `259754687` (*Ollie Energy*) pop-editorial structure tuned for movement (`#5BC0DE`, `#EFECE3`, `#F2447A`, `#DDF247`, `#101013`), GSAP continuous double-inked scroll ribbon, spring-tilt taped Polaroid hero, Movement Lab curve scrubber, binder-clipped Rooms switcher, Weekly Timetable + `StudioNoteModal` canvas, Intro Locker reveal, guided 4-7-8 Breath Pacer, `BookingDrawer` | **Live** |
| 08 | **Auto Detailing & Protection** | *APEX DETAILING* | `apex-detailing` | `/explore/apex-detailing/` | LUMEN-inspired optical inspection light-tunnel aesthetic (`#0A0B0D` / `#121418` / `#F5B754` / `#F4F4F6`), cursor-tracked halogen spot + GSAP scroll beam sweep, `clip-path` Before/After Swirl vs. Mirror-Gloss `InspectionSlider`, stacked opacity crossfade 4-stage Light Tunnel workflow, live Vehicle/Stage/Add-on Quote Estimator, `BayBookingDrawer` | **Live** |

*(All finalized sample sites are live on `/explore`; unbuilt queue items removed from `/explore` per user direction.)*

---

## 3. Environment & Important Engineering Notes
- **Windows PowerShell Execution Policy:** Bare `npm` / `npx` is blocked (`npm.ps1` policy). Always run **`npm.cmd`** and **`npx.cmd`**.
- **Subpath Compatibility:** Every sample site uses `base: './'` in `vite.config.ts` and **relative `./images/...` paths** (never `/images/...`) so their `dist/` builds work identically at root (`localhost:5174`) and under `/explore/<slug>/`.
- **Syncing Sample Sites into Main Portfolio:** Whenever a sample site is added or updated, rebuild it (`npm.cmd run build`) and run `node scripts/sync-samples.js` inside `c:\Users\HP\Downloads\portfolio akshat` (also wired into `npm.cmd run build`).

---

## 4. Changelog (Keep Fresh!)
- **2026-12-10:** Initialized `PROJECT_CONTEXT.md` handoff system and `.agents/rules/project-context.md`.
- **2026-12-10:** Completed `/explore` showcase & `/explore/<slug>/` live demo integration:
  - Converted all image references in the 4 approved sample sites (`osteria-nocturne`, `kissa-roastery`, `cloud-cafe`, `atelier-objects`) to relative `./images/...` paths and rebuilt each cleanly.
  - Added `scripts/sync-samples.js` (wired into `npm.cmd run build`) to sync each sample site's `dist/` into `public/explore/<slug>/`.
  - Built `src/data/exploreSamples.ts` and `src/components/explore/ExplorePage.tsx` (category filters `All`, `Restaurant`, `Cafe`, `Retail`, `Upcoming`; 4 live demos + 6 queued verticals) and integrated client-side `/explore` routing in `src/App.tsx` plus `exploreDirectoryIndexPlugin` in `vite.config.ts` (`base: '/'`).
  - Added `EXPLORE` entry points in `Navbar.tsx`, `LenisFooter.tsx`, and inline in `HeroLanding.tsx` CTA bar (`VIEW PROJECTS` | `EXPLORE SITES` | `GET IN TOUCH`, rather than top-right corner).
  - Verified `npm.cmd run lint` (0 errors), `npm.cmd run build`, and Playwright browser checks across `/`, `/explore` (desktop `1440×900` + mobile `390×844` with zero overflow), and all 4 `/explore/<slug>/` demos (`0` console errors, `0` failed requests).
  - Simplified `/explore` card copy to concise, story-driven one-liners and removed technical stack pills (`Lenis`, `GSAP`, `Three.js`, etc.) and card subheadings from `ExplorePage.tsx` and `exploreSamples.ts`.
  - **2026-12-11:** Upgraded `/explore` to the Codrops `ScrollAnimationsGrid` (`index11.html`) Floor Grid architecture:
    - Unmounted the portfolio's background `PersistentCanvas` 3D model when `isExplorePage` is active in `src/App.tsx`.
    - Built `src/components/explore/FloorGridStage.tsx` (1:1 pixel-matched Three.js perspective camera, subdivided `PlaneGeometry(1, 1, 24, 24)` vertex floor-bend shader with `pow(shade, 2.2)` darkening, `getCoverUv` aspect framing, Lenis + `gsap.ticker` dirty sync, procedural `QUEUE-0X` canvas textures, and `prefers-reduced-motion` GSAP `ScrollTrigger` `fadeOnScroll` fallback).
    - Rebuilt `src/components/explore/ExplorePage.tsx` and `src/index.css` around a clean ordered 2-per-row floor grid (`grid-cols-2`, centered `max-w-[780px]`), top `#8058B0` atmospheric glow, smooth caption reveal as cards stand upright, and verified zero console/network errors across `1440×900` and `390×844` plus clean `npm.cmd run lint` & `npm.cmd run build`.
    - Anchored `/assets` in `.gitignore` so sample site bundles inside `public/explore/<slug>/assets/` commit cleanly for remote static deployments.
- **2026-12-12:** Installed 24 design, UI craft, and animation skills globally (`~/.gemini/config/skills/`) and into the project (`.agents/skills/`): `taste-skill` (`Leonxlnx/taste-skill`), `impeccable` (`pbakaus/impeccable`), and all 22 skills from `emilkowalski/skills`.
- **2026-12-12:** Built sample site #04 (**Personal Site — *Elena Vance***) at `c:\Users\HP\Downloads\sample-sites\elena-vance`:
  - Crafted with `Instrument Serif`, `Plus Jakarta Sans`, warm stone `#F3F2EE` + deep slate `#1C232B` + forest `#2E5A44` palette, Lenis reading progress rule, editorial portrait & study photography (`elena-portrait.jpg`, `elena-study.jpg`), Advisory Practice rows, interactive `EssayDrawer` reader, Speaking timeline, and `BookingDrawer` brief form.
  - Verified `oxlint src` (0 errors, 0 warnings), `tsc -b && vite build` (`1.53s`), and desktop (`1440×900`) + mobile (`390×844`) rendering on `http://localhost:5178/` (`0` console errors, `0` failed requests, `0` horizontal overflow).
- **2026-12-12:** Marked `elena-vance` as **Built & Approved** per user confirmation, and built sample site #05 (**Newsletter — *SIGNAL WEEKLY***) at `c:\Users\HP\Downloads\sample-sites\signal-weekly`:
  - Replicated the three `UMBRA: Cinema Website` (Behance `258515819`) GSAP ScrollTrigger + hover animations using the warm stone/slate/forest palette (`#F3F2EE` / `#1C232B` / `#2E5A44`): perforated `#142` dispatch stub tear & scroll-dock into `Recent dispatches` (with a `580px` reading dwell pin before scrolling into the archive), Archive row hover with tilted floating cover, 6-edition staggered fan-to-row scroll settle, and horizontal split membership slide-in.
  - Added 4 generated editorial cover assets (`cover-atrium.jpg`, `cover-instruments.jpg`, `cover-library.jpg`, `cover-coast.jpg`), `IssueReaderDrawer`, `SubscribeModal`, and searchable/filterable archive.
  - Verified `oxlint src` (0 errors), `tsc -b && vite build` (`922ms`), and live preview on `http://localhost:5179/`.
- **2026-12-12:** Built sample site #06 (**Boutique Fitness / Yoga & Pilates Studio — *FORM STUDIO***) at `c:\Users\HP\Downloads\sample-sites\form-studio`:
  - Structured around Behance `259754687` (*Ollie Energy*) pop-editorial architecture tuned for a Reformer Pilates & Yoga house (`#5BC0DE`, `#EFECE3`, `#F2447A`, `#DDF247`, `#101013`), featuring a GSAP scroll-drawn double-inked hot-pink ribbon, mouse-spring taped Polaroid hero, diagonal split philosophy band, dark Movement Lab discipline switcher with parabolic intensity curve scrubber, binder-clipped `THE ROOMS.` showcase, interactive `WEEKLY TIMETABLE` + `StudioNoteModal` drawing pad, Passes/Class Packs + Intro Locker reveal, live 4-7-8 Breathing Pacer, and `BookingDrawer`.
  - Generated 4 bespoke studio photographs (`form-reformer.jpg`, `form-vinyasa.jpg`, `form-mobility.jpg`, `form-sanctuary.jpg`) and verified `oxlint src` (`0` errors), `tsc -b && vite build` (`833ms`), and live preview on `http://localhost:5180/`.
- **2026-12-12:** Marked `form-studio` as **Built & Approved** and built sample site #07 (**Local Trades / Auto Detailing / Home Services — *APEX DETAILING***) at `c:\Users\HP\Downloads\sample-sites\apex-detailing`:
  - Designed around Behance `258362035` (*LUMEN*) optical light-tunnel inspection metaphors adapted for auto detailing (`#0A0B0D`, `#121418`, `#F5B754` amber inspection light, `#F4F4F6`, `#E11D48`): cursor-tracked halogen beam + GSAP scroll light sweep, `InspectionSlider` (`62 GU` swirls vs `98.4 GU` ceramic), 4-stage sticky light-tunnel workflow, live `$` bay configurator (`VehicleClass` + `STAGE 01–03` + add-ons), and `BayBookingDrawer`.
  - Generated 4 bespoke studio photographs (`apex-hero-porsche.jpg`, `apex-paint-swirls.jpg`, `apex-paint-mirror.jpg`, `apex-ceramic-beads.jpg`), passed `oxlint src` (`0` errors) and `tsc -b && vite build` (`634ms`), and launched on `http://localhost:5181/`.
  - Applied `impeccable`/`emil-design-eng` craft polish pass: removed Stage card summary subheadings in `BUILD YOUR PROTECTION SPEC` and step descriptions in `FOUR STAGES TO GLASS`, removed redundant section eyebrow kickers, rewrote remaining copy in plain customer-friendly language, added stacked opacity crossfade on `#process` stage images, added `aria-pressed` states, custom amber range thumb/scrollbar/caret styling, and tightened mobile badge spacing.
- **2026-12-12 (Final Sync & Live Previews):** Finalized all **8** sample sites (`osteria-nocturne`, `kissa-roastery`, `cloud-cafe`, `atelier-objects`, `elena-vance`, `signal-weekly`, `form-studio`, `apex-detailing`), removed unbuilt queue items from `/explore`, ordered `/explore` sequence to `1, 3, 6, 7, 2, 5, 8, (4)` with the sparse 8-column `index11.html` asymmetric Floor Grid layout, synced all 8 bundles via `scripts/sync-samples.js`, added lazy scaled `1440×900` live `<iframe>` card previews (`LiveViewportThumb`) plus interactive `LivePreviewModal` (`createPortal` with Desktop/Mobile viewport & Prev/Next controls) in `ExplorePage.tsx`, scoped `oxlint` to `src scripts`, and pushed cleanly to `origin/main`.
