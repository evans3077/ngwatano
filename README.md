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
   - **Important**: This backend uses `mysql2` and expects **MySQL 8.0+ / MariaDB 10.4+** (from HostAfrica cPanel *MySQL® Databases* / *phpMyAdmin*). It will not run directly against PostgreSQL.
   - Open **phpMyAdmin**, select your new database, and open the **Import** tab.
   - First import `server/schema.sql` to create the tables (`aspirants`, `videos`, `events`, `announcements`, `committee_members`, `ward_registrations`, `resident_inquiries`, and `app_settings`).
   - Next import `server/seed.sql` to load the initial Ngwatano directory, events, committee, `seed_meta`, and announcement (safe to re-run).
3. **Upload files & match `PassengerAppRoot` in cPanel (`Setup Node.js App`)**:
   - Create a folder **outside** `public_html`, e.g. `/home/<cpanel-username>/ngwatano`, and upload all project files directly inside it (`package.json`, `app.cjs`, `server.ts`, `server/`, `src/`, `public/`, `index.html`, `vite.config.ts`, `tsconfig.json`, `scripts/`).
   - Make sure the zip did **not** extract into a nested subfolder (for example `/home/<cpanel-username>/ngwatano/ngwatano-main/package.json` will cause **`PassengerAppRoot does not exist`** or startup failures).
   - In cPanel → **Setup Node.js App**:
     - **Node.js version**: `20.x` or `22.x`
     - **Application mode**: `Production`
     - **Application root**: `ngwatano` *(this sets `PassengerAppRoot "/home/<cpanel-username>/ngwatano"` and MUST point to the exact folder containing `package.json` and `app.cjs`)*
     - **Application URL**: your domain (e.g. leave blank / `/` for root domain)
     - **Application startup file**: `app.cjs` *(do not set `server.ts` directly — Phusion Passenger requires a `.cjs`/`.js` startup file)*
4. **Configure environment variables**:
   - Add these in cPanel **Setup Node.js App** → **Environment variables** (or copy `.env.example` to `.env` inside `/home/<cpanel-username>/ngwatano/` — never expose them in the frontend or commit `.env`):
     - `NODE_ENV=production`
     - `PORT=3000` (Passenger overrides this automatically when active)
     - `DB_HOST=localhost` (or your HostAfrica MySQL hostname)
     - `DB_PORT=3306`
     - `DB_NAME=` your database name
     - `DB_USER=` your database username
     - `DB_PASSWORD=` your database password
     - `DB_SSL=false` (set `true` if connecting over SSL; optionally set `DB_SSL_REJECT_UNAUTHORIZED=false` if HostAfrica uses a shared/self-signed MySQL cert, or provide a PEM/file path in `DB_SSL_CA`)
     - `DATABASE_URL=` optional single MySQL connection URI (alternative to `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME`)
     - `ADMIN_PASSCODE=` strong passcode for `/admin` sign-in (always takes precedence; required in production if MySQL is not configured, otherwise a salted scrypt hash can be claimed once via `/admin`)
     - `SESSION_SECRET=` random secret string (`>= 32` characters) used to sign admin session cookies so sessions persist across Phusion Passenger worker restarts
     - `ALLOW_IFRAME_PREVIEW=false` (keeps `X-Frame-Options: DENY` and strict `Content-Security-Policy` active in production; set `true` only for embedded preview iframes)
     - `VITE_NGWATANO_WHATSAPP_NUMBER=` optional WhatsApp contact number
     - `VITE_SITE_URL=` canonical public URL (e.g. `https://yourdomain.co.ke`) — also update static `<link rel="canonical">`, `og:url`, `public/robots.txt`, and `public/sitemap.xml` when moving to a custom domain, then rebuild
5. **Install, build, and start**:
   - In **Setup Node.js App**, click **Run NPM Install**, then click **Run JS Script** → **`build`** (or run `npm install && npm run build` via cPanel Terminal inside `/home/<cpanel-username>/ngwatano`, which generates both `dist/` and `dist-server/server.mjs`), then click **Restart**.
   - Alternatively, if your server does not allow building on cPanel, run `npm run build` locally and upload `dist/`, `dist-server/`, `app.cjs`, `package.json`, `package-lock.json` (or run `npm install --omit=dev` on cPanel) into your Application root.
   - Note on reverse-proxy cookies & security headers: Express enforces `Cache-Control: no-store` on `/api/*`, adapts session cookies automatically (`SameSite=Lax; Secure` over HTTPS on HostAfrica, `SameSite=Lax` over plain local HTTP, `SameSite=None; Partitioned` in HTTPS iframe previews), and applies `Strict-Transport-Security`, `X-Frame-Options: DENY`, and `Content-Security-Policy` in production.

## Local Development

```bash
npm install
npm run dev
```

Typecheck, lint, test, and build:

```bash
npm run lint
npx eslint .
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
