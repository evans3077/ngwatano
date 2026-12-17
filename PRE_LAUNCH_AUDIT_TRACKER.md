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
**Status**: Completed (2026-12-16)

- [x] **3.1 Canonical Domain Alignment & Sitemap Completeness** (`index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/.well-known/ard.json`, `src/utils/seo.ts`, `src/pages/Gallery.tsx`, `.env.example`)
  - *Problem*: Metadata hardcoded `https://ngwatano-kilifi.org` while live deployment runs at `https://ngwatano-mye9.vercel.app/`; `sitemap.xml` lacked candidate `/aspirants/:slug` entries; `robots.txt` allowed `/admin`.
  - *Remediation*: Aligned static canonical/OG/sitemap/robots/ARD URLs to `https://ngwatano-mye9.vercel.app`, centralized `getSiteOrigin` in `src/utils/seo.ts` (with optional `VITE_SITE_URL` override documented in `.env.example`) and wired it in `Gallery.tsx`, added all active `/aspirants/:slug` profile routes to `sitemap.xml`, and added `Disallow: /admin` across all crawler blocks in `robots.txt`.
- [x] **3.2 Rich `og:image`, `twitter:image` & Dynamic Profile SEO** (`index.html`, `public/images/og-default.jpg`, `src/utils/seo.ts`, `src/pages/AspirantDetail.tsx`, `src/pages/Admin.tsx`)
  - *Problem*: `twitter:card` was `summary_large_image` with zero `og:image` / `twitter:image` tags anywhere; `/aspirants/:slug` and `/admin` did not call `usePageSeo`.
  - *Remediation*: Generated compressed `1200×630` `public/images/og-default.jpg` fallback share preview, added static & dynamic `og:image`/`twitter:image` tags (`og:type="profile"` + `ProfilePage`/`Person` JSON-LD on `AspirantDetail.tsx`), enforced `noindex, nofollow` on `/admin` and not-found profiles while resetting `index, follow` on public routes, and expanded `src/utils/seo.test.ts`.
- [x] **3.3 Real 404 Not Found Page & Conditional Hero Preload** (`src/pages/NotFound.tsx`, `src/App.tsx`, `index.html`)
  - *Problem*: Wildcard route redirected unknown paths to `/` (soft-404); `index.html` preloaded the Home hero image globally, triggering preload warnings on other routes.
  - *Remediation*: Created `src/pages/NotFound.tsx` (`robots: 'noindex, nofollow'`) wired to `*` in `src/App.tsx`, and removed the unused global `<link rel="preload" as="image">` from `index.html` while keeping `fetchPriority="high"` on slide 0 inside `HeroMemberShowcase.tsx`.
- [x] **3.4 Media Bloat & Repo Cleanup** (`public/assets/aistudio/`, `public/images/`, `src/assets/icons/`, `src/components/BrandIcons.tsx`, `package.json`)
  - *Problem*: `public/assets/aistudio/` totaled ~20 MB (including unused WhatsApp JPEGs/PNGs and 2.2–2.7 MB unoptimized fallbacks), `public/images/cap 2.jpeg` had a space in its filename, 6 icon `.svg` files and `DRAFT_firestore.rules` sat in repo root, and `package.json` had no `"test"` script.
  - *Remediation*: Removed 7 unused media files and compressed the 4 group JPEG fallbacks (reducing `public/assets/aistudio/` from 20 MB to 4.7 MB), renamed `cap 2.jpeg` to `cap-2.jpeg` and updated references in `communityMedia.ts` & `About.tsx`, moved the 6 brand `.svg` files into `src/assets/icons/` (updated `BrandIcons.tsx`), removed redundant `DRAFT_firestore.rules`, and added `"test"` script to `package.json`.

**Phase 3 Verification Log**:
- `npm test` (`tsx --test src/**/*.test.ts firestore.rules.test.ts`): **54/54 tests passing** across 9 suites (including expanded `src/utils/seo.test.ts` assertions for `getSiteOrigin`, `resolveShareImageUrl`, `buildAspirantJsonLd`, `og:image`, `robots.txt`, and `sitemap.xml`).
- `npx eslint .`: passed with `0` errors or warnings.
- `compile_applet` (`npm run build`) & `npm run lint` (`tsc --noEmit`): passed cleanly.
- Live Chromium check (`1440×900` desktop & `390×844` mobile): `/`, `/aspirants/hon-joseph-munyoki-nzioka-senator` (`og:type="profile"`, portrait `og:image`, `ProfilePage` JSON-LD), `/admin` (`noindex, nofollow`), `/aspirants/nonexistent-profile` (`noindex, nofollow`), `/missing-page-check` (branded 404, single `<h1>`, `noindex, nofollow`, zero overflow), and `/about` (`brokenImgs: []`, `robots` reset to `index, follow`) all verified with `0` console errors and `0` warnings.

---

## Phase 4 — Bespoke Craft, Layout & UX Polish
**Priority**: Refinement  
**Status**: Completed (2026-12-16)

- [x] **4.1 About Hero Visual Cohesion** (`src/pages/About.tsx`)
  - *Problem*: Right column of `/about` hero used a white-bordered SVG box hidden on mobile/tablet compared to the editorial photography on the homepage.
  - *Remediation*: Replaced with a framed daylight courtyard delegation photograph (`COMMUNITY_PHOTOS[1]`, responsive WebP `srcSet` + high priority fetch, `16/10` on mobile and `4/3` on desktop) paired with an archival figure plaque (*Kilifi County Delegation*, link to `/gallery`) and clean hairline-divided community statistics below across all screen sizes.
- [x] **4.2 Leadership Monogram & Portrait Framing Polish** (`src/pages/About.tsx`, `src/data/communityLeadership.ts`, `src/data/communityMedia.ts`, `src/components/AspirantCard.tsx`, `src/pages/Aspirants.tsx`, `src/pages/AspirantDetail.tsx`, `src/pages/Home.tsx`, `src/utils/areaNavigation.ts`)
  - *Problem*: Leadership placeholder boxes (`GK 01`, `TM 02`, `AM 03`) looked ledger-like without connecting stewards to their recordings; Irene Kitala's landscape `1600×1066` portrait and Priscillah Kissangi's braided bun sat close to crop edges under a uniform `50% 14%` crop; mobile/strip sublines duplicated identical `ward, constituency` strings in `homeRoots`.
  - *Remediation*: Upgraded steward cards into double-ring architectural serif seals (`Steward I / II / III`, `GK / TM / AM`) linked directly to their verified YouTube addresses on `@kilifikambaunity`; added tailored per-asset `objectPosition` framing (`60% 5%` for Irene Kitala, `50% 4%` for Priscillah Kissangi, `50% 10%` for Hon. Joseph Munyoki Nzioka) across all cards, detail portraits, thumbnails, and gallery grids; added tested `hasDistinctHomeRoots` deduplication in `areaNavigation.ts` so ward candidates avoid repeating identical area text while countywide origins (`Mariakani, Kaloleni Sub-County`) stay prominent.
- [x] **4.3 Final End-to-End Launch Smoke Test**
  - *Remediation*: Verified clean `vite build`, TypeScript (`tsc --noEmit`), ESLint (`npx eslint .`), all `*.test.ts` suites, and Playwright Chromium desktop (`1440×900`), compact laptop (`1280×720`), and mobile (`390×844`) inspections across all routes.

**Phase 4 Verification Log**:
- `npm test`: **55/55 tests passing** across 9 suites (including new `hasDistinctHomeRoots` coverage in `src/utils/areaNavigation.test.ts` and curated portrait/leadership integrity checks in `src/data/communityData.test.ts`).
- `npx eslint .`: passed with `0` errors or warnings.
- `compile_applet` (`npm run build`) & `npm run lint` (`tsc --noEmit`): passed cleanly.
- Live Chromium check (`1440×900` desktop, `1280×720` laptop, `390×844` mobile): verified `/about` framed courtyard hero visible cleanly at desktop & mobile, engraved leadership circular seals (`Patron / Steward I`, `Spokesperson / Steward II`, `Chairman / Steward III`) with YouTube links, clean headroom on Hon. Joseph Munyoki Nzioka, Priscillah Kissangi, and Irene Kitala portraits across directory cards & detail profiles, deduplicated area roots on Sabaki/Sokoni profiles (`hasRootsLabel: false`, `hasDuplicatedSubline: false`) with countywide Mariakani roots preserved (`keepsMariakaniRoots: true`), `0` broken images, `0` horizontal overflow, and `0` console errors or warnings.

---

## Phase 5 — HostAfrica Node.js + MySQL Migration & Zero-Trust Audit Remediation
**Priority**: Critical (HostAfrica Go-Live)  
**Status**: Completed (2026-12-17)

- [x] **5.1 Removal of Leftover Firebase Modules & Root Clutter** (`package.json`, `eslint.config.js`, `src/`, root)
  - *Problem*: Leftover Firebase/Firestore client modules and test (`src/firebase.ts`, `src/services/firebaseDatabase.ts`, `src/services/firestoreRestClient*.ts`, `src/services/firestoreValidation.ts`, `firestore.rules*`, `firebase-*.json`, `security_spec.md`) imported uninstalled `firebase/*` packages, breaking `npm run lint`, `npm test`, and `npm run build`; 6 duplicate root `.svg` files sat outside `src/assets/icons/`; `eslint.config.js` had zero active lint rules.
  - *Remediation*: Deleted all leftover Firebase files and duplicate root `.svg` icons, installed TypeScript + React Hooks ESLint plugins (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`), and activated real static analysis + React Hooks rules across `src/` and `server/`.
- [x] **5.2 MySQL Pooling, SSL & Auth Session Hardening** (`server/db.ts`, `server/auth.ts`, `server.ts`, `server/app.ts`)
  - *Problem*: `server/db.ts` ignored `DATABASE_URL` and lacked `DB_SSL_REJECT_UNAUTHORIZED`/`DB_SSL_CA` options plus clean pool retirement; `verifyAdminPasscode` masked MySQL outages as `401` or stale cache; plain HTTP `localhost` rejected `SameSite=None; Secure` cookies on reload; `X-Requested-With` could bypass mismatched `Origin` checks; `/api` lacked `Cache-Control: no-store`; production CSP/HSTS/`X-Frame-Options` were missing from Express; SPA fallback served `index.html` for missing `.well-known/*` or asset extensions.
  - *Remediation*: Added `DATABASE_URL` URI parsing, SSL CA/cert toggles, and `.unref()` pool drain timer in `server/db.ts`; added adaptive cookie policy (`SameSite=Lax` on local HTTP, `SameSite=Lax; Secure` on HostAfrica HTTPS, `SameSite=None; Secure; Partitioned` in HTTPS iframe previews), strict `Origin` precedence before `X-Requested-With`, honest `503` on MySQL outage during login/setup, `SESSION_SECRET` production warning, `Cache-Control: no-store` on `/api/*`, production HSTS/`X-Frame-Options`/CSP headers, explicit `/.well-known/ard.json` + `HEAD` SPA handling alongside `404` for missing `.well-known/*` / static files in `server.ts`, and startup/shutdown guards.
- [x] **5.3 Repository Data Integrity & Catalog Authority** (`server/repository.ts`, `src/services/publicSnapshotNormalizer.ts`, `src/services/apiClient.ts`)
  - *Problem*: Normal `upsertAspirant` / `upsertEvent` edits reset custom `sort_order`; video `ON DUPLICATE KEY UPDATE` could reassign a video ID owned by another candidate; `ER_DUP_ENTRY` was uncaught in `createVideo`/`createRegistration`/`createInquiry`; `syncDatabaseSnapshot` silently skipped malformed records; deleting seeded aspirants/events resurrected them from `SEED_DATABASE` when `hasSeedMeta` was ignored by `publicSnapshotNormalizer.ts`; `DELETE` routes returned `200` even when no row existed.
  - *Remediation*: Preserved existing `sort_order` on normal updates, verified video ownership before replacing candidate videos, mapped duplicate key errors to HTTP `409`, rejected invalid backup items with explicit `400` errors in `syncDatabaseSnapshot`, returned `404` on missing `DELETE` targets, stamped `seed_meta` on catalog mutations (`markCatalogManaged`), and wired `hasSeedMeta` through `/api/bootstrap` and `buildPublicDatabaseSnapshot` so intentionally deleted seed records remain deleted.
- [x] **5.4 Frontend State, Validation & Touch-Target Fixes** (`src/context/NgwatanoDataContext.tsx`, `src/pages/Aspirants.tsx`, `src/pages/Admin.tsx`, `src/pages/Join.tsx`, `src/components/HeroMemberShowcase.tsx`)
  - *Problem*: Stale `database` closures in event/committee/inquiry actions; race resetting `isAdminRef` during initial `refreshPublicData`; `toggleCoSign` silently stored local co-signs when DB/API failed; `Aspirants.tsx` retained old `?q=` query after navigating back to `/aspirants`; `Admin.tsx` toast timer overlapped and lacked client-side 1.8 MB upload guard; `Join.tsx` lacked notes combined-length guard aligned with `VALIDATION_LIMITS.notesMax`; hero carousel dots had `8px` hit targets.
  - *Remediation*: Added `databaseRef`, synchronous `isAdminRef` updates on login/setup, and honest co-sign revert+throw on API errors; cleared `searchQuery` when `?q=` leaves URL; added debounced `toastTimerRef` and 1.8 MB backup guard; aligned `Join.tsx` input bounds with `VALIDATION_LIMITS`; wrapped hero dots in `36×36` clickable buttons while keeping the `8px` visual dot.
- [x] **5.5 Environment & Deployment Documentation** (`.env.example`, `README.md`, `PRE_LAUNCH_AUDIT_TRACKER.md`)
  - *Remediation*: Documented `NODE_ENV`, `SESSION_SECRET`, `DATABASE_URL`, `DB_SSL_REJECT_UNAUTHORIZED`, `DB_SSL_CA`, `ALLOW_IFRAME_PREVIEW`, MySQL/MariaDB requirement, and HostAfrica cPanel Passenger instructions.

---

**Overall Pre-Launch Status**: **All 5 Phases Completed (Ready for HostAfrica Node.js + MySQL Deployment — configure environment variables in cPanel Node.js App and import `server/schema.sql` + `server/seed.sql` into phpMyAdmin)**.


