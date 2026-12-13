# Coding Agent Prompt — NGWATANO Critical Fixes

Copy everything below the line into your coding agent.

---

You are a senior full-stack engineer working on **NGWATANO** (The Kilifi Kamba Community), a civic / community welfare / political aspirant platform for Kilifi County, Kenya.

**Live URL:** https://ngwatano-mye9.vercel.app/  
**Stack assumption:** Next.js (App Router or Pages) deployed on Vercel. Confirm from the repo.

## Mission (in strict priority order)

### P0 — Unblock the product (do these first, nothing else until they work)

1. **Fix routing so every linked page resolves**
   - Current state: only `/` works. These all return 404:
     - `/aspirants`
     - `/aspirants/[slug]` (e.g. `/aspirants/dr-peter-mutua-kilifi-governor`)
     - `/events`
     - `/about`
     - `/join`
     - `/admin`
     - Query variants: `/aspirants?constituency=Kilifi%20North`, `/aspirants?seat=Governor`
   - Likely cause: missing Vercel rewrites / SPA fallback, or pages not generated for static export, or incorrect `trailingSlash` / basePath config.
   - Action:
     - Inspect `next.config.js` / `next.config.mjs`, `vercel.json`, and the `app/` or `pages/` directory.
     - Ensure client-side routes resolve on hard refresh and direct URL entry.
     - For App Router: verify each route has a valid `page.tsx`. For static export, ensure `generateStaticParams` covers aspirant slugs or switch to server/dynamic rendering as needed.
     - Add rewrites if required so all non-file routes fall through to the app.
   - Acceptance: every nav link, homepage CTA, constituency card, seat row, and footer link loads a real page (not 404).

2. **Ship a minimal but functional Aspirants directory + one profile**
   - `/aspirants` must list aspirants with working filters (or at least seat + constituency).
   - At least one full profile (`/aspirants/[slug]`) must render: name, seat, status, short bio/manifesto pillars, video (or data-aware placeholder), WhatsApp share, and a simple inquiry path.
   - Prefer real data already in the codebase. Do not invent fake aspirants if data exists.
   - Keep WhatsApp share pre-filled text working (already present on homepage cards).

3. **Make Events, About, Join, and Admin reachable**
   - Even if content is thin, the routes must exist and not 404.
   - `/join`: basic form (name, phone/WhatsApp, constituency, ward). Mobile-friendly, large touch targets.
   - `/admin`: simple, task-oriented UI suitable for a non-technical successor. No complex dashboard chrome. Clear labels, confirmations on destructive actions.
   - `/events`: timeline or list that matches the homepage “Upcoming Barazas & Notices” cards.
   - `/about`: charter / leadership / pillars content (can pull from homepage pillars if needed).

### P1 — Design & UX fixes (only after P0 routes work)

4. **Reduce badge / numbered-label clutter**
   - Keep status badges only when they change a decision (e.g. Official Flagbearer vs Endorsed).
   - Soften or remove decorative 01–07 numbering on constituencies and seats if it adds noise on mobile.
   - Let names and roles carry hierarchy.

5. **Tighten copy voice**
   - Replace marketing phrasing with plainer community language where easy:
     - “Featured Flagbearers & Endorsed Leaders” → something closer to “Meet the people we are backing” or “Ngwatano Unity Slate”
     - “On-Record Candidate Dossiers” → “Candidate profiles” or “Aspirant profiles”
   - Do not wholesale rewrite every string; prioritize high-visibility homepage and list headings.

6. **Mobile-first navigation for constituencies & seats**
   - Ensure the 7 constituencies and 5 seats are easily tappable on mid-range Android.
   - Prefer stacked cards or a clear select over fragile horizontal strips when space is tight.
   - Filtered aspirant lists must actually load after selection.

7. **Preserve and extend low-data media pattern**
   - Keep “Tap to Load Video — Keeps mobile data usage low”.
   - Apply the same pattern to any aspirant or event videos.
   - Maintain `loading="lazy"` on secondary images. Do not ship oversized unoptimized portraits.

### P2 — Later (do not start until P0 + core P1 are solid)

- Admin workflow safety and plain-language labels for non-technical handover.
- Light, purposeful motion only (no decorative animation tax).
- Join form: constituency → ward cascade, good error states, WhatsApp fallback path.

## Constraints & principles

- Target users: Kilifi County residents and stakeholders on mobile data and mid/low-end Android, plus WhatsApp-heavy traffic.
- Do not introduce heavy client libraries or animations that hurt performance or data cost.
- Prefer existing design tokens (navy / gold / cream) unless a change is required for clarity. Visual redesign is secondary to working journeys.
- Do not invent political content or aspirant data. Use what is already in the project.
- After changes, verify:
  - Hard refresh on each major route does not 404.
  - Mobile viewport (≈375px) remains usable for the aspirant list → profile → WhatsApp path.
  - Homepage CTAs no longer lead to dead ends.

## Delivery

1. Fix routing and make the listed routes real.
2. Confirm `/aspirants` + at least one profile + `/events` + `/join` + `/about` + `/admin` load.
3. Apply the highest-impact P1 cleanups (badges, key copy, mobile nav) only after routes work.
4. Summarize what you changed, which files, and any remaining gaps or risks.

Start by inspecting the project structure, Next.js config, and how routes are currently defined. Then fix the 404s first.
