# NGWATANO — The Kilifi Kamba Community

Official web platform for **The Kilifi Kamba Community ("Ngwatano")**, connecting residents across all seven constituencies and 35 wards of Kilifi County with endorsed candidates, baraza schedules, and ward chapter registration.

## Features

- **Home (`/`)**: Overview of Kilifi constituencies, featured Unity Slate candidates, electoral seat directory, low-data campaign video remarks, chapter priorities, and upcoming barazas.
- **Aspirants Directory (`/aspirants`) & Profiles (`/aspirants/:slug`)**: Filter candidates by seat, constituency, ward, endorsement status, or keyword; read biographies, priorities, and remarks; watch tap-to-load campaign videos; share on WhatsApp; and submit ward questions or endorsement notes.
- **Events & Baraza Schedule (`/events`)**: Chronological Kilifi calendar with upcoming and archived notices, month/constituency filters, `.ics` calendar export, poster previews, and WhatsApp sharing.
- **About & Committee (`/about`)**: Community welfare foundations, chapter structure, searchable Executive and Constituency/Ward Coordinator directory, charter guidelines, and outreach gallery.
- **Ward Registration (`/join`)**: Constituency-to-ward member registration with rate limiting, honeypot spam protection, and direct WhatsApp fallback.
- **Community Admin (`/admin`)**: Server-verified passcode management console for updating aspirants, campaign videos, events, top announcement notices, committee members, member/inquiry CSV exports, and full JSON backup/restore.

## Architecture

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4.
- **Backend API**: Express 5 server (`server.ts` + `server/`) using `mysql2` with strictly parameterized SQL queries, input validation, honeypot spam protection, and rate limiting.
- **Database**: MySQL 8.0+ / MariaDB 10.4+ (`server/schema.sql` and `server/seed.sql`).
- **Offline / Preview Fallback**: When the MySQL database is not configured or unreachable, the frontend gracefully displays bundled initial data in read-only mode.

## HostAfrica cPanel MySQL & Deployment Setup

1. **Create the MySQL database**:
   - In HostAfrica cPanel, open **MySQL® Databases** (or **Manage My Databases**).
   - Create a database (e.g. `cpaneluser_ngwatano`) and a MySQL user with a strong password, then assign **ALL PRIVILEGES** to that user on the database.
2. **Import the schema and seed data**:
   - Open **phpMyAdmin**, select your new database, and open the **Import** tab.
   - First import `server/schema.sql` to create the tables (`aspirants`, `videos`, `events`, `announcements`, `committee_members`, `ward_registrations`, `resident_inquiries`, and `app_settings`).
   - Next import `server/seed.sql` to load the initial Ngwatano directory, events, committee, and announcement (safe to re-run).
3. **Configure environment variables**:
   - Copy `.env.example` to `.env` (or add these directly in HostAfrica's **Setup Node.js App** environment variables panel — never expose them in the frontend or commit `.env`):
     - `PORT=3000` (or the port assigned by HostAfrica)
     - `DB_HOST=localhost` (or your HostAfrica MySQL hostname)
     - `DB_PORT=3306`
     - `DB_NAME=` your database name
     - `DB_USER=` your database username
     - `DB_PASSWORD=` your database password
     - `DB_SSL=false` (set `true` if connecting over SSL)
     - `ADMIN_PASSCODE=` strong passcode for `/admin` sign-in (if omitted, `/admin` allows a one-time initial passcode claim stored as a salted hash)
     - `VITE_NGWATANO_WHATSAPP_NUMBER=` optional WhatsApp contact number
     - `VITE_SITE_URL=` canonical public URL (e.g. `https://yourdomain.co.ke`)
4. **Build and start the application**:
   - Install dependencies and build the production bundle:
     ```bash
     npm install
     npm run build
     ```
   - Start on **Node.js 22+** with `npm start` (`node server.ts`), or on **Node.js 20** with `npx tsx server.ts`.

## Local Development

```bash
npm install
npm run dev
```

Typecheck, test, and build:

```bash
npm run lint
npm test
npm run build
```

## API Overview

- `GET /api/health` — Server and database connection status.
- `GET /api/bootstrap` — Public snapshot of aspirants, events, announcement, committee, and public endorsement notes (omits sender phone/email).
- `GET /api/aspirants`, `GET /api/aspirants/:idOrSlug`, `POST|PUT|DELETE /api/aspirants` (admin writes).
- `GET /api/videos`, `POST|PUT|DELETE /api/videos` (admin writes).
- `GET /api/events`, `POST|PUT|DELETE /api/events` (admin writes).
- `GET /api/announcements`, `PUT|POST /api/announcements` (admin writes).
- `GET /api/committee`, `PUT /api/committee/reorder`, `POST|PUT|DELETE /api/committee` (admin writes).
- `POST /api/registrations` (public, rate-limited + honeypot), `GET|DELETE /api/registrations` (admin only).
- `GET /api/inquiries` (public endorsement notes only, no private contact info), `POST /api/inquiries` (public, rate-limited + honeypot), `POST /api/inquiries/:id/cosign` (public), `PATCH|DELETE /api/inquiries/:id` (admin only).
- `GET /api/admin/session`, `POST /api/admin/setup`, `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/data`, `GET /api/admin/backup`, `POST /api/admin/restore`, `POST /api/admin/seed`.
