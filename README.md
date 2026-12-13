# NGWATANO — The Kilifi Kamba Community

Official web platform for **The Kilifi Kamba Community ("Ngwatano")**, connecting residents across all seven constituencies and 35 wards of Kilifi County with endorsed candidates, baraza schedules, and ward chapter registration.

## Features

- **Home (`/`)**: Overview of Kilifi constituencies, featured Unity Slate candidates, electoral seat directory, low-data campaign video remarks, chapter priorities, and upcoming barazas.
- **Aspirants Directory (`/aspirants`) & Profiles (`/aspirants/:slug`)**: Filter candidates by seat, constituency, ward, endorsement status, or keyword; read biographies, priorities, and remarks; watch tap-to-load campaign videos; share on WhatsApp; and submit ward questions or endorsement notes.
- **Events & Baraza Schedule (`/events`)**: Chronological Kilifi calendar with upcoming and archived notices, month/constituency filters, `.ics` calendar export, poster previews, and WhatsApp sharing.
- **About & Committee (`/about`)**: Community welfare foundations, chapter structure, searchable Executive and Constituency/Ward Coordinator directory, charter guidelines, and outreach gallery.
- **Ward Registration (`/join`)**: Constituency-to-ward member registration with direct WhatsApp fallback.
- **Community Admin (`/admin`)**: Passcode-protected management console for updating aspirants, campaign videos, events, top announcement notices, committee members, member/inquiry CSV exports, and full JSON backup/restore.

## Local Development

```bash
npm install
npm run dev
```

Build and typecheck:

```bash
npm run lint
npm run build
```
