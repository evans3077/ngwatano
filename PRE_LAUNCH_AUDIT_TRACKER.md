# NGWATANO Pre-Launch Audit & Remediation Tracker

This living document records every verified issue from the full pre-launch audit of **NGWATANO — The Kilifi Kamba Community** and tracks remediation across 4 prioritized phases (most critical to least critical). Updated after each phase completes and passes verification.

**Audit Baseline**:
- `npx eslint .` (security rules): passed (`0` warnings/errors)
- `npm run lint` (`tsc --noEmit`): passed
- `bun audit`: `0` vulnerabilities
- Live browser check (`http://localhost:3000`): desktop (`1440×900`) & mobile (`390×844`)

---

## Phase 1 — Critical Launch-Blocking Bugs & Functional Fixes
**Priority**: Critical (Must fix before go-live)  
**Status**: Completed (2026-12-16)

- [x] **1.1 Cloud Catalog Partial-Seed Event Wipeout** (`src/services/publicSnapshotNormalizer.ts`)
  - *Problem*: Adding even 1 aspirant or committee member before running catalog initialization sets `hasCloudCatalog = true`, while `cloudEvents` only reads `params.eventsDocs` and drops all 18 seed events.
  - *Remediation*: Preserved `SEED_DATABASE.events` when `params.eventsDocs.length === 0`, replaced the hardcoded `'2026-12-19'` missing-date fallback with current ISO date fallback, and verified with `src/services/publicSnapshotNormalizer.test.ts`.
- [x] **1.2 Join Page Inverted Radio Ring & Honest WhatsApp Flow** (`src/pages/Join.tsx`)
  - *Problem*: Unselected participation radio cards carried `ring-1 ring-[#8E6300]` while the selected navy card did not; *"Register via WhatsApp"* opened `wa.me/?text=...` with no recipient phone and placeholder `"Community Member / Not provided"` text.
  - *Remediation*: Moved `ring-1 ring-[#8E6300]` strictly to the selected option, added optional `VITE_NGWATANO_WHATSAPP_NUMBER` routing, and updated pre-submission CTA to *"Share Invite on WhatsApp"* / *"Share Summary on WhatsApp"* while keeping post-submission *"Send Copy via WhatsApp"*.
- [x] **1.3 Events Automatic Date Aging, Hover Contrast & Search Fit** (`src/utils/calendarUtils.ts`, `src/pages/Events.tsx`, `src/pages/Home.tsx`)
  - *Problem*: Upcoming vs. Past filters relied strictly on `status !== 'Recap'` instead of comparing `date`/`endDate` against today's date; Events cards had duplicate `border-[#B5AA94]` and fallback `group-hover:text-[#F7D154]` on white; search input clipped mid-word at `lg:w-52`; `Events.tsx` rendered raw `.jpeg` poster instead of `<picture>` `.webp`.
  - *Remediation*: Added `isEventPast` in `calendarUtils.ts` (tested in `src/utils/calendarUtils.test.ts`) and wired across `Events.tsx` & `Home.tsx`, cleaned up hover/border classes, widened search box to `lg:w-64`, and converted poster thumbnail & lightbox to `resolveOptimizedMediaSrc` `<picture>`.
- [x] **1.4 Mobile Announcement Label & Admin Gallery Link Option** (`src/components/Navbar.tsx`, `src/pages/Admin.tsx`)
  - *Problem*: Mobile top notice hardcoded `"Dates"` instead of `announcement.linkLabel`; Admin announcement destination selector omitted `/gallery`.
  - *Remediation*: Rendered truncated `announcement.linkLabel` on mobile and added `/gallery` to `Admin.tsx` announcement destination `<select>`.
- [x] **1.5 Single Semantic `<h1>` on Candidate Profiles** (`src/pages/AspirantDetail.tsx`)
  - *Problem*: Candidate detail rendered duplicate `<h1>` nodes in mobile and desktop wrappers (`h1Count: 2`).
  - *Remediation*: Consolidated into a single responsive heading block (`h1Count === 1` verified on desktop & mobile).

**Phase 1 Verification Log**:
- `npx --yes tsx --test`: 30/30 tests passing across 7 suites (`publicSnapshotNormalizer.test.ts`, `calendarUtils.test.ts`, `communityData.test.ts`, `areaNavigation.test.ts`, `contrastUtils.test.ts`, `seo.test.ts`, `videoUtils.test.ts`).
- `compile_applet` & `npm run lint` (`tsc --noEmit`): passed with 0 errors.
- Live Chromium check (`1440×900` desktop & `390×844` mobile): `/events` search placeholder unclipped (`256px`), card hover text `rgb(91, 61, 0)` on white; `/join` gold ring only on active card; `/aspirants/:slug` single `<h1>` (`1`), zero horizontal overflow across tested routes. *(Minor polish noted for Phase 4: mobile candidate sub-line can omit repeating `homeRoots` when identical to `ward, constituency`.)*

---

## Phase 2 — Security, Privacy & Hosting Hardening
**Priority**: High  
**Status**: Completed (2026-12-16)

- [x] **2.1 Firestore App Check & Co-Sign Abuse Hardening** (`src/firebase.ts`, `src/services/firestoreValidation.ts`, `firestore.rules`, `DRAFT_firestore.rules`, `firestore.rules.test.ts`, `security_spec.md`, `.env.example`)
  - *Problem*: Empty `recaptchaSiteKey` left `/members`, `/inquiries`, and `/inquiryContacts` without client App Check wiring; co-sign bounds, optional email validation, asset URL scheme filtering, and mutual atomic contact cross-checks could be tightened.
  - *Remediation*: Wired lazy App Check initialization (`initializeAppCheck` + `ReCaptchaV3Provider`) in `src/firebase.ts` activated automatically via `recaptchaSiteKey` or `VITE_FIREBASE_RECAPTCHA_SITE_KEY`; hardened `firestore.rules` / `DRAFT_firestore.rules` & `firestoreValidation.ts` with `isSafeAssetOrHttpUrl`, `isValidEmailAddress`, co-sign status + `50000` cap, and `getAfter(...)` mutual `aspirantId`/`senderName` binding; documented variables in `.env.example` and expanded `firestore.rules.test.ts`.
  - *Owner Console Action Before Go-Live*: Deploy updated `firestore.rules` to Firebase (`firebase deploy --only firestore:rules` or paste `firestore.rules` into Firebase Console) and add your reCAPTCHA v3 site key under Firebase App Check (`recaptchaSiteKey` in `firebase-applet-config.json` or `VITE_FIREBASE_RECAPTCHA_SITE_KEY` in Vercel). *(Agent rule deploy call returned permission denied on this runtime.)*
- [x] **2.2 Strip Sample Member PII & Sourcemaps from Production JS** (`src/data/seedData.ts`, `vite.config.ts`)
  - *Problem*: `SEED_DATABASE.members` (unused at runtime) and sample phone numbers were bundled into client JS, and `vite.config.ts` set `sourcemap: true` exposing full TS source publicly.
  - *Remediation*: Cleared `SEED_DATABASE.members = []`, replaced the synthetic chapter phone in `end-sen-1` with `'Mariakani Chapter Desk'`, and set `sourcemap: false` in `vite.config.ts` (`0` `.map` files in `dist/` and zero sample PII strings verified).
- [x] **2.3 CSV Formula Injection Protection** (`src/services/storageService.ts`, `src/services/storageService.test.ts`)
  - *Problem*: `escapeCsvCell` did not neutralize leading `=`, `+`, `-`, `@`, `\t`, or `\r` characters before admin spreadsheet export.
  - *Remediation*: Neutralized leading formula triggers (including leading-space formula prefixes) with leading single-quote escaping, extracted pure testable `buildMembersCsv`/`buildInquiriesCsv` helpers, and verified in `src/services/storageService.test.ts`.
- [x] **2.4 Vercel Caching Order & Security Headers** (`vercel.json`, `index.html`, `src/main.tsx`)
  - *Problem*: `/assets/(.*)` (`immutable`) followed `/assets/aistudio/(.*)` and overwrote its cache header; CSP and `Permissions-Policy` headers were missing.
  - *Remediation*: Reordered `/assets/(.*)` before `/assets/aistudio/(.*)` so hashed bundles stay `immutable` while unhashed photos keep 30-day SWR caching; added `Permissions-Policy` and a strict `Content-Security-Policy` (without `script-src 'unsafe-inline'` by activating Google Fonts via `src/main.tsx` instead of an inline `onload` attribute).
- [x] **2.5 Admin Access Hygiene** (`src/components/Navbar.tsx`, `src/pages/About.tsx`, `src/components/Footer.tsx`)
  - *Problem*: `Admin` sat in main public top navigation alongside visitor pages, and `/about` displayed a public `"Update Leaders in Admin →"` button when committee data rendered.
  - *Remediation*: Removed `Admin` from primary header navigation in `Navbar.tsx` (preserving the quiet `/admin` footer link and direct route) and removed the public `"Update Leaders in Admin →"` link from `About.tsx`.

**Phase 2 Verification Log**:
- `npx eslint .`: passed with `0` security-rules errors or warnings across `firestore.rules` & `DRAFT_firestore.rules`.
- `npx --yes tsx --test`: **38/38 tests passing** across 9 suites (`firestore.rules.test.ts`, `storageService.test.ts`, `publicSnapshotNormalizer.test.ts`, `calendarUtils.test.ts`, `communityData.test.ts`, `areaNavigation.test.ts`, `contrastUtils.test.ts`, `seo.test.ts`, `videoUtils.test.ts`).
- `compile_applet` (`npm run build`) & `npm run lint` (`tsc --noEmit`): passed with 0 errors (`0` `.map` files in `dist/`, `CLEAN_DIST` check confirmed zero sample PII in built assets).
- Live Chromium check (`1440×900` desktop & `390×844` mobile): primary header links `Home / Aspirants / Gallery / Events / About` (no `Admin`), `Footer` keeps `Admin`, `/about` omits `"Update Leaders in Admin"`, `/admin` loads `"Sign in to Ngwatano Admin"`, `#ngwatano-google-fonts` loads cleanly (`media="all"`), `0` console errors, `0` horizontal overflow.

---

## Phase 3 — SEO, Social Sharing & Asset Performance
**Priority**: Medium-High  
**Status**: Next Up

- [ ] **3.1 Canonical Domain Alignment & Sitemap Completeness** (`index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/.well-known/ard.json`, `src/utils/seo.ts`, `src/pages/Gallery.tsx`)
  - *Problem*: Metadata hardcodes `https://ngwatano-kilifi.org` while staging runs at `https://ngwatano-mye9.vercel.app/`; `sitemap.xml` lacks candidate `/aspirants/:slug` entries; `robots.txt` allows `/admin`.
  - *Remediation*: Confirm production domain configuration, add aspirant profile URLs to `sitemap.xml`, disallow `/admin` in `robots.txt`, and centralize site origin configuration.
- [ ] **3.2 Rich `og:image`, `twitter:image` & Dynamic Profile SEO** (`index.html`, `src/utils/seo.ts`, `src/pages/AspirantDetail.tsx`, `src/pages/Admin.tsx`)
  - *Problem*: `twitter:card` is `summary_large_image` with zero `og:image` / `twitter:image` tags anywhere; `/aspirants/:slug` and `/admin` do not call `usePageSeo`.
  - *Remediation*: Add static & dynamic `og:image` / `twitter:image` (including per-candidate portrait previews on `AspirantDetail.tsx`), add `noindex, nofollow` on `/admin` and not-found profiles, and test via `src/utils/seo.test.ts`.
- [ ] **3.3 Real 404 Not Found Page & Conditional Hero Preload** (`src/App.tsx`, `index.html`)
  - *Problem*: Wildcard route redirects unknown paths to `/` (soft-404); `index.html` preloads the Home hero image globally, triggering preload warnings on other routes.
  - *Remediation*: Add a dedicated branded 404 page with `noindex` metadata and remove unused global hero preload on non-home entry points or tighten loading priority.
- [ ] **3.4 Media Bloat & Repo Cleanup** (`public/assets/aistudio/`, `public/images/`, root `.svg` & draft files, `package.json`)
  - *Problem*: `public/assets/aistudio/` totals ~20 MB (including seven 2.2–2.7 MB raw WhatsApp JPEGs and unused images), `public/images/cap 2.jpeg` has a space in its filename, 6 orphaned `.svg` files and draft docs sit in repo root, and `package.json` has no `"test"` script.
  - *Remediation*: Archive/prune unused raw assets, normalize filename (`cap-2.jpeg`), clean up root stray files, and add `"test"` script to `package.json`.

---

## Phase 4 — Bespoke Craft, Layout & UX Polish
**Priority**: Refinement  
**Status**: Pending

- [ ] **4.1 About Hero Visual Cohesion** (`src/pages/About.tsx`)
  - *Problem*: Right column of `/about` hero uses a stark white-bordered SVG box compared to the editorial photography on the homepage.
  - *Remediation*: Replace with a cohesive framed community gathering photograph or bespoke archival plaque matching the warm daylight broadsheet style.
- [ ] **4.2 Leadership Monogram & Portrait Framing Polish** (`src/pages/About.tsx`, `src/components/AspirantCard.tsx`)
  - *Problem*: Leadership placeholder boxes (`GK 01`, `TM 02`, `AM 03`) read slightly ledger-like until real portraits arrive; Irene Kitala's portrait crop sits close to the top edge.
  - *Remediation*: Refine leadership monogram styling into timeless engraved serif seals and fine-tune portrait framing (`object-position` / breathing room).
- [ ] **4.3 Final End-to-End Launch Smoke Test**
  - *Remediation*: Full clean build, all `*.test.ts` suites, ESLint, and Playwright desktop + mobile walkthrough across all routes.
