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

### Approved & Built Sample Sites (4 Live)
| # | Business Vertical | Brand Name | Folder (`c:\Users\HP\Downloads\sample-sites\...`) | Explore Route | Design & Animation Highlights | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | **Restaurant** | *Osteria Nocturne* | `osteria-nocturne` | `/explore/osteria-nocturne/` | Espresso `#14110F` / Brass `#C89B54`, `Cormorant Garamond`, MaestroClass animations (word reveal, swap-pill CTA, sticky curtain, tilted `-4°/+4°` rows, dual marquee, sticky stacked tasting deck, bento, FAQ accordion, reservation drawer) | **Built & Approved** |
| 02 | **Cafe (v1)** | *Kissa Roastery* | `kissa-roastery` | `/explore/kissa-roastery/` | Oat `#FAF6F0` / Terracotta `#C46D45`, `Fraunces`, Dialing preloader, hero scroll-blur + Quick-Buy, Pour-into-Cup scroll, 3D stacked-leaf Book Flip menu, 3D stoneware mug + falling beans, velocity skew origins, Kissa for Offices drawer, Pickup Bag | **Built & Approved** |
| 02B | **Cafe (Two-Ink)** | *The Cloud Café* | `cloud-cafe` | `/explore/cloud-cafe/` | `seeingdouble.beer` `#EFE4CD` paper grain + `#0D0D0D` / `#F4A150` two-ink optical masking inside clear glass cup, press-hold sip, level slider, Draw-Your-Own canvas, sloshing crema sections, 3D Cloud Café stoneware mug, tilted thermal Café Tab (`CLOSED` stamp) | **Built & Approved** |
| 03 | **Retail Store** | *ATELIER OBJECTS* | `atelier-objects` | `/explore/atelier-objects/` | `Bureau Nine` monochrome `#FFFFFF` / `#F6F6F6` / `#0C0C0C`, `Geist`, `0px` square geometry, `420vh` sticky scroll-synced 3D Ring Carousel (9 unique lighting, apparel & carry products), buying configurator modal, Bag drawer, sticky telemetry, 3-col GSAP parallax lookbook, 9-cell matrix | **Built & Approved** |

### Remaining Planned Sample Sites (Do Not Build Until User Provides Details / Ideas)
5. **Personal Site** (*Elena Vance* — Executive Advisor / Editorial Creator)
6. **Newsletter** (*SIGNAL WEEKLY* — Independent Publication)
7. **Boutique Fitness / Yoga & Pilates Studio** (*FORM STUDIO*)
8. **Dental / Medical / Wellness Clinic** (*VERDANT DENTAL / CLINIC*)
9. **Local Trades / Auto Detailing / Home Services** (*APEX DETAILING*)
10. **B2B SaaS / AI Tool Landing Page** (*PULSEFLOW*)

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
