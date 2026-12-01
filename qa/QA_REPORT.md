# Portfolio Publication — QA Report

Date: 2026-12-01

## Verification result

**PASS — the StockMate and Go-Back-N revisions are verified locally and in production.**

- Repository: `https://github.com/MasterZephyr/Portfolio`
- Production: `https://damilola-durodola.vercel.app`

## Changed or reviewed

- Built a dependency-free static portfolio at `career/portfolio-site/`.
- Replaced the long single page with a compact Overview / Projects / Skills / Contact workspace.
- Added desktop view navigation and a thumb-friendly mobile bottom navigation.
- Replaced seven stacked project cards with one project selector and one active evidence panel.
- Preserved All / Software Engineering / IT project and skill filtering.
- Balanced the SWE and IT capability panels at four evidence-backed rows each.
- Expanded a selected SWE-only or IT-only skills panel across the full grid.
- Kept seven honestly labelled projects while replacing the featured COMP 3490
  renderer with StockMate and its stable `#stockmate-inventory-tracker` anchor.
- Added hash routing so direct project links activate the correct view and project.
- Added the two final one-page résumé PDFs as local download assets.
- Added static Vercel configuration and dependency-free validation scripts.
- Preserved five verified public repository links and the verified QuestMap Pro
  live demo. StockMate has no public source link because it is team/course-owned.
- Kept No Proximity visible as an unhosted concept and removed the unsupported PRD/TRD-stage claim.

## Checks run

- `npm run check` — passed.
- JavaScript syntax validation — passed.
- Required content/anchor validation — passed.
- Resume asset signatures, sizes, links, and hashes — passed.
- Browser QA using installed Playwright/Chromium — passed at:
  - desktop: 1440 × 1000;
  - tablet: 820 × 1180;
  - mobile: 390 × 844.
- Project filters — passed with 7 All, 5 Software Engineering, and 4 IT projects.
- View switching — only one workspace view is visible at a time.
- Project explorer — only one project detail is visible at a time.
- Project deep links — activate the Projects view and requested project.
- Project evidence links — five repository URLs and the QuestMap Pro demo match the hosting manifest.
- StockMate contribution disclosure — starts collapsed, expands by pointer and
  keyboard, and contains three implementation-specific contribution points.
- Project evidence controls — actionability checks passed at desktop, tablet, and mobile widths.
- Skill filtering — passed for All, Software Engineering, and IT audiences.
- Filtered skill panels — use the full available grid width without an empty column.
- Resume endpoints — returned HTTP 200 with `application/pdf`.
- Production homepage and both résumé endpoints — returned HTTP 200 without authentication.
- Production project hashes — activate the matching project view client-side.
- Keyboard skip link — first focus target, visible on focus, and reaches main content.
- Mobile touch targets — at least 44 pixels.
- Horizontal overflow — none at tested widths.
- Console and page errors — none.

## Evidence captured

- `desktop-{overview,projects,skills,contact}.png`
- `tablet-{overview,projects,skills,contact}.png`
- `mobile-{overview,projects,skills,contact}.png`
- `{desktop,tablet,mobile}-stockmate.png`
- `browser-qa.json`

## Scroll reduction

- Previous mobile single page: 7,376 pixels tall.
- New mobile views: Overview 1,666; Projects 1,065; Skills 1,315; Contact 844 pixels.
- Previous desktop single page: 5,414 pixels tall.
- New desktop Projects view fits within the tested 1,000-pixel viewport; Overview is 1,248 pixels tall.

## Product notes

- Visual direction: deep navy, restrained mint/blue accents, serif display type,
  and an evidence-led workspace influenced by CF Studio's compact view switching.
- The experience is mobile-first, keyboard accessible, and respects reduced-motion preferences.
- The site uses Damilola Durodola's own name and visual identity throughout.
- Private identifiers are excluded from the public-facing content.
- Security+ remains “in progress.”
- QuestMap Pro is identified as an in-development build with verified source and demo links.
- No Proximity is clearly identified as an unhosted concept; no repository or supporting artifact is claimed.
- Course projects remain labelled as coursework.
- StockMate is explicitly labelled as team coursework with Dami's scope limited
  to category viewing, editing, safe deletion, SQLite relationship handling,
  and focused verification.

## Publication status

The verified revision was committed and pushed as `16ab60f`, then deployed to
the existing production project as Vercel deployment
`dpl_8VEvkzY2fZhA7G5mYQWJjkWLtB7g`.

- Production: `https://damilola-durodola.vercel.app`
- StockMate: `https://damilola-durodola.vercel.app/#stockmate-inventory-tracker`
- Production browser QA passed at desktop, tablet, and mobile sizes.
- The live Software Engineering and IT résumé files match the committed PDFs byte-for-byte.
- No private StockMate source or unrelated Vesper workspace file was published.

## Go-Back-N reviewer-package enhancement — 2026-11-24

**Verification result:** PASS locally and in production.

- Reframed the public GitHub action as **View case study** so the evidence-only
  repository is not misrepresented as the complete coursework source.
- Added a **Request source access** action for controlled private review.
- Added a compact verified-runnable state with nine transfer scenarios, PCAP
  verification, and fresh-clone evidence.
- Added an initially collapsed three-step reviewer path using semantic
  `details`/`summary` controls.
- `npm run check` and the Playwright desktop/tablet/mobile suite passed.
- The reviewer disclosure expanded by keyboard and pointer at every tested width.
- No horizontal overflow, runtime errors, or mobile proof-label truncation remained.
- Captured `desktop-go-back-n.png` and `mobile-go-back-n.png` as focused evidence.
