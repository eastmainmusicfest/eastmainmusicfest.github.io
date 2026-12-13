# East Main Music Fest (EMMF) 2027 — Official Community Hub & Prototype

A clean, modern, mobile-first multi-page website for the **East Main Music Fest** in **Downtown Mason, Ohio** (Saturday, October 9, 2027 • 3:00–7:00 PM • *The Mason Mile*).

Built as both:
1. A central public hub for **attendees**, **musicians**, **local businesses / food trucks**, and **donors / sponsors**.
2. A live clickable prototype for the organizing committee and **MADE CDC** review.
3. A lightweight, GitHub-ready and Docker-ready repository with all content centralized in a single config file.

---

## Tech Stack

- **Vite + React 18 + React Router (`HashRouter`) + Tailwind CSS**
- Zero stock photos — poster-inspired gradients, dot/grid textures, and custom inline SVG music notes & soundwaves
- `HashRouter` + `base: './'` so `/`, `/apply`, and `/support` work with **zero 404s** on GitHub Pages, Netlify, Vercel, or self-hosted Docker/Nginx

### Pages Included
- **`/` — Home Page**: Poster Hero + *MAKE THE MILE* partner bar, Attendees 4-card grid + interactive Event-Day Companion preview, Photo & Video Gallery placeholder strip, Musicians overview + Promo & Repost Kit callout, Get Involved (Food Truck Interest Modal, Businesses/Sponsors, Volunteers), and FAQ Accordion.
- **`/apply` — 2027 Musician Application**: 4-step wizard with progress bar, validation, conditional under-18 guardian fields, social/music vetting links, live image preview uploads (Promo Photo + Venmo QR), 5 required community agreements, localStorage prototype saving, and JSON export.
- **`/support` — Support, Donate & Sponsor**: Community fundraising tracker mockup, side-by-side Community Donations and Local Business Sponsorship / Musician Prize Pot lanes, editable tiers, and MADE CDC governance note.

---

## (a) Local Development

**Requirements:** Node.js 18+ (20 LTS recommended) and `npm`.

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (typically `http://localhost:5173`).

To create a production build in `dist/`:

```bash
npm run build
npm run preview
```

---

## (b) Docker Deployment (Self-Hosting on a Local Server / AI Machine)

This repository includes a multi-stage `Dockerfile` (`node:20-alpine` build → lightweight `nginx:alpine` server) and `docker-compose.yml`.

### Quick Start (Default Port `8080`)

```bash
docker compose up -d --build
```

Then visit `http://<your-server-ip>:8080`.

### Custom Port or Form Webhook

Copy `.env.example` to `.env` and adjust `PORT` or `VITE_FORM_ENDPOINT`:

```bash
cp .env.example .env
# Example: run on port 8095
PORT=8095 docker compose up -d --build
```

### Stopping / Updating

```bash
docker compose down
git pull
docker compose up -d --build
```

---

## (c) GitHub Pages Automatic Deployment

A GitHub Actions workflow is already configured at `.github/workflows/deploy.yml`.

1. Push this repository to GitHub with default branch `main`.
2. In your GitHub repo, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` automatically builds `dist/` and deploys to your GitHub Pages URL.

---

## (d) MADE CDC Handoff Guide

Whether MADE CDC hosts this site directly (GitHub Pages / Netlify / Docker) or uses it as a live visual & functional specification for their **Wix** site, everything is structured for effortless updates.

### 1. Editing All Text, Dates, FAQs, Tiers & Links (`src/data/festivalConfig.js`)

Open [`src/data/festivalConfig.js`](src/data/festivalConfig.js). Every major piece of content lives in clearly labeled sections:

| Section in `festivalConfig.js` | What It Controls |
| --- | --- |
| `event` | Festival name, date (`Saturday, October 9, 2027`), hours, address, Mason Mile description, contact email |
| `stats` | Hero highlight numbers (`27+ Local Performers`, `15+ Downtown Venues`, etc.) |
| `attendees` | Experience cards and the Event-Day Companion preview tabs |
| `musicians` | Bullet points and 2027 Built-In Promo & Repost Kit callout |
| `getInvolved` | Food Trucks, East Main Businesses & Sponsors, and Volunteer card copy |
| `faqs` | Add, edit, or reorder FAQ accordion Q&As |
| `fundraising` | Goal amount (`5000`), raised amount (`0`), donation URL, MADE CDC Support Us link, and 3 editable sponsorship tiers |
| `socialLinks` | Toggle any platform on/off with `enabled: true / false`, update handles/URLs, or remove `comingSoon: true` once live |
| `partners` | MADE CDC, City of Mason, and Warren County Tourism links |
| `musicianAgreements` | The 5 required performance agreement checkboxes |

**Tip for Social Links:** Want to hide TikTok or X until accounts are created? Simply change `enabled: true` to `enabled: false` in `festivalConfig.js`.

**Tip for Logo Badges:** Placeholder vector badges for **MADE CDC** and **City of Mason** live in `src/components/BrandArtwork.jsx` (`MadeCdcBadge` and `CityOfMasonBadge`). Swap the inline `<svg>` with official PNG/SVG logo files placed in `public/`.

---

### 2. Wiring Forms (`src/services/formService.js`)

Both the **2027 Musician Application (`/apply`)** and the **Food Truck Interest Modal** submit through [`src/services/formService.js`](src/services/formService.js).

By default, forms run in **Prototype Mode**:
- Submissions are saved in the browser's `localStorage` so stakeholders can test the entire flow offline or on GitHub Pages.
- Users get a confirmation screen with a Reference ID and a **"Download Submission (JSON)"** button.

When ready for production, set `VITE_FORM_ENDPOINT` (in `.env`, GitHub Actions Secrets, or `docker-compose.yml`) to connect to any backend:

#### Option 1: Formspree (Fastest, Zero-Code Email & CSV Export)
1. Create a free form at [formspree.io](https://formspree.io/) pointing to `Eastmainmusicfest@gmail.com`.
2. Set `VITE_FORM_ENDPOINT=https://formspree.io/f/your_form_id`.
3. Rebuild and deploy — submissions automatically POST as JSON and email the committee.

#### Option 2: Google Sheets via Google Apps Script
1. Open a Google Sheet for **EMMF 2027 Applications**.
2. Go to **Extensions → Apps Script** and paste a simple `doPost(e)` handler that parses `JSON.parse(e.postData.contents)` and appends a row to the sheet.
3. Click **Deploy → New deployment → Web app** (Execute as: *Me*, Access: *Anyone*).
4. Paste the Web App URL into `VITE_FORM_ENDPOINT`.
   *(Note: If browser CORS blocks responses from Apps Script, update `fetch` in `src/services/formService.js` to use `mode: 'no-cors'`.)*

#### Option 3: Wix Velo HTTP Function (Integrating With MADE CDC's Wix Site)
1. In the Wix Editor with Dev Mode enabled, create `backend/http-functions.js`.
2. Export `post_emmfSubmission(request)` to insert incoming JSON into a Wix CMS Collection (e.g., `EmmfMusicianApplications` / `EmmfFoodTrucks`).
3. Set `VITE_FORM_ENDPOINT=https://www.madecdc.org/_functions/emmfSubmission`.

#### Option 4: Webhook / Automation (n8n, Zapier, Make.com)
Point `VITE_FORM_ENDPOINT` directly to any webhook URL to automatically trigger Slack/email alerts, Google Drive uploads, or CRM updates.

---

### 3. Using This Prototype as a Wix Blueprint

If MADE CDC prefers to recreate these pages directly inside Wix:
- **Color Palette:** Deep Indigo `#2E3192`, Royal Purple `#5B2C8E`, Magenta `#C2185B`, Hot Pink `#E91E63`, Sunset Coral `#F25C3B`, Deep Plum `#141124`, Off-White `#FAF8FC`.
- **Fonts:** `Montserrat` (Bold/Black uppercase headlines) + `Inter` (clean body text).
- **Content Source:** Copy all finalized text, FAQ entries, sponsorship tier benefits, and agreement checkboxes directly out of `src/data/festivalConfig.js`.

---

## Contact

Questions or partnership inquiries: **Eastmainmusicfest@gmail.com**

License: [MIT](LICENSE)
