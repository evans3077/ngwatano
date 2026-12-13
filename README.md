# The Kilifi Kamba Community — "NGWATANO"

![Ngwatano Logo](public/images/logo.jpeg)

> **Unity • Leadership • Community Empowerment**  
> The official digital platform for **The Kilifi Kamba Community ("Ngwatano")**—bringing together the Akamba community across Kilifi County and connecting residents directly with endorsed leaders and political aspirants.

---

## 📋 Project Overview

**Ngwatano** is a Kilifi-based community and civic engagement organization dedicated to uniting the Akamba diaspora in Kilifi County and amplifying their collective voice in county and national leadership.

This web platform serves as a central hub where community members and Kilifi voters can:
- Explore the **endorsed slate of aspirants** across all key electoral seats:
  - **Governor** (Kilifi County)
  - **Senator** (Kilifi County)
  - **Women Representative** (Kilifi County)
  - **Member of National Assembly (MP)** (Constituency level)
  - **Member of County Assembly (MCA)** (Ward level)
- Visit **dedicated aspirant profile pages** featuring manifestos, biographies, key development agendas, campaign videos, and community updates.
- Engage directly with the organization and leaders through **member registration**, **event/town-hall schedules**, and **community Q&A / feedback**.

---

## 🎨 Brand Identity & Visual Direction

Derived from the official **The Kilifi Kamba Community "NGWATANO"** emblem:
- **Primary Colors:** Royal Gold / Amber (`#FACC15` / `#EAB308`), Deep Midnight Navy (`#0A0F1C`), Pitch Black (`#000000`), and Crisp White (`#FFFFFF`).
- **Design Ethos:** High-contrast, authoritative, mobile-first (optimized for low-bandwidth mobile browsing across Kilifi County), and accessible to voters of all ages.

---

## ✨ Core Features & Site Architecture

### 1. Public Community & Voter Experience
- **Home / Landing Page:** Hero banner featuring the Ngwatano mission, featured leadership spotlight, upcoming Kilifi community barazas/rallies, and quick navigation by electoral seat.
- **Endorsed Aspirants Directory:** Filterable grid by position (*Governor, Senator, Women Rep, MP, MCA*) and sub-county/ward in Kilifi.
- **Dedicated Aspirant Pages (`/aspirants/[slug]`):**
  - High-resolution portrait, seat vied for, and constituency/ward details.
  - Core manifesto pillars and message to the people of Kilifi.
  - Embedded **Campaign Video Hub** (speeches, interviews, community engagements).
  - Direct **"Ask the Aspirant" / Feedback Form** and social/WhatsApp share links.
- **Community News & Events:** Announcements, voter mobilization drives, and Kilifi town-hall schedules.
- **Community Membership Registration:** Simple onboarding form for Akamba residents in Kilifi to join Ngwatano and receive updates.

### 2. Handover-Ready Admin Dashboard (`/admin`)
Built with future handovers in mind so non-technical organization officials can manage the site effortlessly without editing code:
- **Aspirant Manager:** Add, edit, or archive aspirant profiles, photos, bios, and manifestos.
- **Media & Video Publisher:** Paste YouTube/video links and publish updates to specific aspirant pages.
- **Events & Announcements CMS:** Post upcoming Kilifi meetings and community notices.
- **Inbox & Member Directory:** View and export community registrations and voter questions submitted through the site.

---

## 🛠️ Recommended Tech Stack (Google AI Studio Optimized)

This repository is structured for rapid development and deployment using **Google AI Studio**:
- **Frontend Framework:** React 19 + TypeScript + Vite
- **Styling & UI:** Tailwind CSS + Lucide Icons (responsive, mobile-first layout)
- **Routing:** React Router (clean URLs for individual aspirant pages)
- **Backend, Auth & Database (Handover CMS):** Supabase or Firebase (manages aspirant profiles, video links, form submissions, and secure admin login)
- **Media Hosting:** YouTube / Vimeo embeds for zero-lag video streaming on mobile networks

---

## 📁 Planned Project Structure

```text
ngwatano/
├── public/
│   └── images/
│       └── logo.jpeg          # Official Ngwatano community logo
├── src/
│   ├── components/
│   │   ├── Navbar.tsx         # Branded header with quick seat links
│   │   ├── Footer.tsx         # Kilifi community contacts & social links
│   │   ├── AspirantCard.tsx   # Summary card for directory grids
│   │   └── VideoPlayer.tsx    # Responsive video embed wrapper
│   ├── pages/
│   │   ├── Home.tsx           # Mission, leadership overview & events
│   │   ├── Aspirants.tsx      # Filterable directory (Gov, Sen, Women Rep, MP, MCA)
│   │   ├── AspirantDetail.tsx # Dedicated aspirant profile, manifesto & videos
│   │   ├── Events.tsx         # Kilifi rallies, meetings & announcements
│   │   ├── Join.tsx           # Community member registration
│   │   └── Admin.tsx          # No-code content management dashboard
│   ├── data/
│   │   └── mockAspirants.ts   # Placeholder data ready to swap with live CMS data
│   └── App.tsx
└── README.md
