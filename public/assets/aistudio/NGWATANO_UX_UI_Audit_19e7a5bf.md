# NGWATANO — Design & Usability Audit

**Platform:** The Kilifi Kamba Community — NGWATANO  
**Live URL:** https://ngwatano-mye9.vercel.app/  
**Date:** 13 December 2026  
**Auditor stance:** Principal / Senior UX/UI Designer — candid, high-bar review for real political & community stakeholders in Kilifi County, Kenya.

**Context:** Civic, community welfare, and political aspirant platform covering 7 constituencies (Kilifi North, Kilifi South, Malindi, Magarini, Ganze, Kaloleni, Rabai), 35 wards, and seats across Governor, Senator, Women Representative, MP, and MCA. Target devices: desktop browsers through mid/low-end Android phones on mobile data (including WhatsApp traffic).

---

## 1. Executive Verdict & “AI-Template” Tells

### Critical finding
Almost the entire product is unreachable. Only the homepage (`/`) renders. Every primary journey linked from the nav and homepage CTAs returns a clean 404:

- `/aspirants` and every `/aspirants/:slug`
- `/events`
- `/about`
- `/join`
- `/admin`
- Constituency and seat query links
- “View Schedule”, “Open Interactive Timeline”, “Register as a Member”, “View Dossier”

This is not a polish issue. For a platform meant for Kilifi stakeholders, ward chapters, and aspirant inquiries, the live site currently offers a marketing landing page with dead links. Until routing is fixed, everything else is secondary.

### What works / feels intentional
- Local grounding is real: 7 constituencies, 35 wards, seat ladder (Governor → MCA), NGAAF, barazas, chamas, Akamba framing, Kilifi-specific welfare language.
- Stats (07 / 35 / 09 / 05) and the community photo of a gathering under a “Kilifi County Community Town Hall – Watamu” sign give the page some place-specific weight.
- WhatsApp share CTAs on aspirant cards are the right channel for the audience.
- Explicit “Tap to Load Video — Keeps mobile data usage low” is one of the few genuinely thoughtful low-bandwidth gestures.

### What still reads as high-quality AI / generic civic-SaaS template
- Palette and structure: deep navy → gold accent → off-white body is the default “serious African civic / NGO” skin. Clean, but not distinctive.
- Hero formula is textbook: small gold eyebrow → large display-serif headline with one italicized gold word → two-sentence subcopy → dual CTAs → right-side photo with overlay caption.
- Section rhythm is rigid and repetitive: H2 + right-aligned text link → content block → next identical pattern. No breathing room or hierarchy variation.
- Card system is uniform: soft-shadowed cards, small gold/neutral status pills (“Official Flagbearer”, “Endorsed”, “Major Notice · Baraza”), dual action buttons, micro-counts (“2 videos · 3 pillars”). This is the current AI default for any “directory + profiles” product.
- Copy tone is polished marketing rather than community voice: “Featured Flagbearers & Endorsed Leaders”, “On-Record Candidate Dossiers”, “Four Pillars Guiding Kilifi Chapters”, “Chronological Calendar Preview”. Stakeholders will feel the difference between this and language written by people who actually run barazas.
- Visual hierarchy relies heavily on numbered labels (01–07) and badge clutter. It signals “organized system” more than “trusted local platform.”

**Verdict:** The homepage is competent and locally informed, but still clearly assembled from current AI design patterns. The moment a stakeholder clicks any primary action, the experience collapses. That gap is fatal.

---

## 2. Page-by-Page & Flow UX/UI Critique

### Home (`/`)
- Hero is clear and above-the-fold is usable on desktop. On mobile the primary CTA is appropriately full-width; secondary is outlined. Good.
- Constituency strip (01–07) is useful orientation, but every link is dead. Same for seat rows and “Browse All Aspirants.”
- Unity Slate cards are readable and the WhatsApp buttons are correctly prominent. The repeated badge + dual-button pattern starts to feel mechanical after three cards.
- “Browse Candidates by Seat” list is clean but sparse (1 or 3 aspirants) and again fully non-functional.
- Pillars + video block is one of the stronger sections: interactive selection + data-aware video load. The video placeholder is honest about mobile data.
- Upcoming Barazas cards are scannable (date block, type, title, short description, location). The three-card row works on desktop; on mobile it will stack or require careful horizontal handling.
- Final registration banner is strong placement, but the destination 404s.
- Overall: the homepage does a good job of promising a civic directory and chapter system. It then fails to deliver any of it.

### Aspirants Directory & Profiles (`/aspirants` & `/aspirants/:slug`)
- Cannot be audited live. Every entry point is 404. This is the core product. Until these routes work, filtering by seat/constituency/ward, manifesto/video presentation, inquiry forms, and multi- vs single-aspirant readability cannot be evaluated.
- From homepage cards alone: status badges are overused; “View Dossier” language is slightly bureaucratic for the audience; WhatsApp pre-filled text is solid.

### About, Events & Join (`/about`, `/events`, `/join`)
- All 404. No charter, leadership, timeline, or form can be assessed.
- Homepage event cards and “Open Interactive Timeline” link show the intended model. Without the actual page, scan-ability and interaction smoothness are unknown.
- `/join` form friction (constituency → ward selection, mobile keyboard, WhatsApp fallback) is the highest-risk remaining unknown for low-end Android users.

### Handover Admin (`/admin`)
- 404. Cognitive load, workflow safety, and non-technical successor usability cannot be reviewed. For a platform explicitly built for handover, this is a serious gap.

---

## 3. Visual Craft, Typography, Motion & Mobile/Low-Bandwidth Polish

| Area | Assessment |
|------|------------|
| **Color & contrast** | Navy + gold + cream is high-contrast and readable. Gold on navy works. Secondary text on dark is acceptable. No major WCAG failures visible on the homepage. |
| **Typography** | Display serif for headlines is appropriate for authority. Body is clean. Hierarchy is consistent but safe; there is little character or local typographic flavor. |
| **Spacing & hairlines** | Generous and orderly. The regularity itself contributes to the “template” feel—everything is equally padded. |
| **Motion** | Almost none beyond hover color shifts. Fine for low-end devices; also feels static. |
| **Mobile ergonomics** | Primary CTA is thumb-friendly. Hamburger is present. Constituency and seat rows will need careful responsive treatment (horizontal scroll or stacked cards). Touch targets on cards look adequate. |
| **Image/video weight** | Portraits ~1200px with `loading="lazy"`. Hero is larger. The explicit data-saving video load is the best low-bandwidth decision on the site. Continue that discipline. |
| **WhatsApp** | Correctly elevated. Pre-filled share text is useful. Keep this pattern. |

---

## 4. Prioritized Remediation Plan

### P0 — Critical / High-Visibility (do these first)

**1. Fix routing so every nav and CTA destination exists**  
- *Wrong:* `/aspirants`, profiles, `/events`, `/about`, `/join`, `/admin` all 404.  
- *Why it matters:* Stakeholders and ward members cannot perform any core task. The site currently misrepresents itself as a working platform.  
- *Change:* Configure Vercel/Next.js so client routes resolve (rewrites, `trailingSlash`, or proper static generation / SPA fallback). Verify every homepage link and footer link live.

**2. Stop shipping a single-page marketing shell as the product**  
- *Wrong:* Homepage promises directory, dossiers, timeline, registration, and admin; none of it is reachable.  
- *Why:* Destroys trust with political and community actors who expect operational tools.  
- *Change:* Either ship the full IA or temporarily remove/disable dead links and replace CTAs with honest “Coming soon / contact via WhatsApp” states until routes work.

**3. Make the primary aspirant journey functional on mobile**  
- *Wrong:* Core path (home → Unity Slate / constituency → dossier → WhatsApp/inquiry) is broken.  
- *Why:* This is the main reason the platform exists for Kilifi users.  
- *Change:* Prioritize working `/aspirants` list + one complete profile (filters, manifesto/video, inquiry/WhatsApp) before any further visual polish.

### P1 — High-Value Polish

**4. Reduce badge and numbered-label noise**  
- *Wrong:* “Official Flagbearer”, “Endorsed”, “Major Notice · Baraza”, 01–07 labels everywhere.  
- *Why:* Creates visual clutter and template sameness; weakens hierarchy for users scanning on small screens.  
- *Change:* Keep status only where it changes decision-making (Flagbearer vs others). Drop decorative numbering on seats/constituencies or make it subtler. Let names and roles carry more weight.

**5. Tighten section rhythm and copy voice**  
- *Wrong:* Identical H2 + right-link + card-block pattern; marketing phrasing (“On-Record Candidate Dossiers”, “Featured Flagbearers”).  
- *Why:* Feels generic to stakeholders who know local language and baraza culture.  
- *Change:* Vary section structure (some full-bleed, some denser lists). Rewrite headlines and microcopy in plainer, more direct community language. Prefer “Meet the people we are backing” over “Featured Flagbearers & Endorsed Leaders.”

**6. Constituency & seat navigation that survives mobile data and small screens**  
- *Wrong:* Horizontal strip and list links that currently lead nowhere; risk of cramped or overflowing layout.  
- *Why:* Users need to find “my constituency / my ward” quickly on mid-range Android.  
- *Change:* Make the 7 constituencies large, tappable cards or a clear select that works offline-ish. Seat list should expand in place or lead to a filtered list that actually loads.

**7. Preserve and extend the data-aware media pattern**  
- *Wrong:* Only one video placeholder does this.  
- *Why:* Mobile data cost in Kilifi is real.  
- *Change:* Apply the same “tap to load / low-data first” pattern to any future aspirant videos and event media. Keep portrait images optimized and lazy.

### P2 — Nice-to-Have / Future Handover

**8. Admin clarity and safety for non-technical successor**  
Once `/admin` exists: reduce cognitive load with clear task-oriented sections, confirmations on destructive actions, and plain-language labels. Assume the next admin is not a developer.

**9. Subtle motion and micro-interaction restraint**  
Light, purposeful transitions only. Avoid decorative animation that costs battery or feels SaaS-slick.

**10. Join form friction audit**  
Once live: test constituency → ward cascade, keyboard behavior, error states, and a WhatsApp fallback path on real mid/low-end devices.

---

## Bottom Line

The homepage demonstrates competent craft and genuine local knowledge, but the live product is currently a single working page with a full set of broken journeys. Fix the routing and core aspirant/events/join paths before investing further in visual refinement. Stakeholders will judge the platform by whether they can actually find an aspirant, read a manifesto, share on WhatsApp, check a baraza date, or register for their ward—not by how polished the navy-and-gold hero looks.

---

*Audit conducted against the live deployment. Secondary routes were confirmed 404 at time of review.*
