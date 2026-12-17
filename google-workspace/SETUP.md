# Google Workspace Setup Guide — EMMF 2027 Operations Hub

This connects all 4 forms on the **East Main Music Fest** website (**Musicians**, **Food Trucks**, **Business Sponsors / Host Venues**, and **Volunteers**) directly to **Google Sheets**, **Google Drive**, and **Gmail** with **$0 monthly hosting cost** and zero server maintenance.

You can set this up first on your test account (**`EastMainMusicFestTest@gmail.com`**) and later repeat the same 5-minute steps on the production committee account (`Eastmainmusicfest@gmail.com` or MADE CDC Google Workspace) — then swap a single URL (`VITE_FORM_ENDPOINT`).

---

## Step 1 — Create the Google Sheet (1 minute)

1. Sign in to Google Drive / Sheets as **`EastMainMusicFestTest@gmail.com`** (or the production account when ready).
2. Create a new Google Sheet and name it:
   **`EMMF 2027 Operations Hub`**
3. Share the Google Sheet with committee members as **Editor** whenever you're ready for them to collaborate.

---

## Step 2 — Paste the Apps Script (2 minutes)

1. In your Google Sheet, click **Extensions → Apps Script** in the top menu.
2. Delete the placeholder `function myFunction() {}` in `Code.gs`.
3. Copy the entire contents of [`google-workspace/Code.gs`](./Code.gs) and paste it into `Code.gs`.
4. Click **Save** (`Ctrl+S` / `Cmd+S`) and rename the project to **`EMMF 2027 Forms Backend`**.

---

## Step 3 — Run the One-Click Setup (1 minute)

1. In the Apps Script top toolbar, select **`setupOperationsHub`** in the function dropdown next to **Run**.
2. Click **Run**.
3. Authorize permissions when Google prompts you (Sheets, Drive, and Gmail):
   - Click **Review permissions** → choose `EastMainMusicFestTest@gmail.com`.
   - If Google shows *"Google hasn't verified this app"*, click **Advanced → Go to EMMF 2027 Forms Backend (unsafe)** → **Allow**. *(Normal for your own private Apps Script.)*
4. Go back to your Google Sheet tab — you will now see all 5 formatted tabs:
   - **`Musicians`** (includes clickable Drive link columns for Promo Photo & Venmo QR + Status dropdown)
   - **`Food Trucks`**
   - **`Sponsors & Venues`**
   - **`Volunteers`**
   - **`Admin Config`** (automatically populated with `EastMainMusicFestTest@gmail.com`!)
5. In Google Drive, you will also see a new **`EMMF 2027 Artist Media`** folder. Share that folder with committee members so anyone can view uploaded artist photos and Venmo QR codes.

---

## Step 4 — Customize Notification Emails (Optional)

Open the **`Admin Config`** tab in your Google Sheet and edit Column B anytime (no coding required):

| Setting | Default / Example | What It Does |
| :--- | :--- | :--- |
| `Default Admin Emails` | `EastMainMusicFestTest@gmail.com` | Receives an email on **every** form submission (comma-separated for multiple people) |
| `Musician Lead Emails` | *(optional)* | Extra email(s) notified on Musician applications |
| `Food Truck Lead Emails` | *(optional)* | Extra email(s) notified on Food Truck inquiries |
| `Sponsor Lead Emails` | *(optional)* | Extra email(s) notified on Business / Sponsor inquiries |
| `Volunteer Lead Emails` | *(optional)* | Extra email(s) notified on Volunteer sign-ups |
| `Send Applicant Auto-Reply` | `TRUE` | Sends an automatic confirmation email + Reference ID to the submitter |

> **Tip:** Every admin alert sets `Reply-To` to the applicant's email address, so committee members can just hit **Reply** in Gmail to respond directly.

---

## Step 5 — Deploy as a Web App (1 minute)

1. In the Apps Script editor, click **Deploy → New deployment**.
2. Click the gear icon next to *Select type* and choose **Web app**.
3. Set:
   - **Description:** `EMMF 2027 Forms v1`
   - **Execute as:** `Me (EastMainMusicFestTest@gmail.com)`
   - **Who has access:** `Anyone` *(required so public website visitors can submit forms without signing into Google)*
4. Click **Deploy** and copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).
5. **Quick health check:** Paste that URL into a browser tab — you should see:
   ```json
   {"ok":true,"service":"East Main Music Fest 2027 Forms Backend","status":"ready",...}
   ```

> **If you ever edit `Code.gs` later:** Click **Deploy → Manage deployments → Edit (pencil icon) → Version: New version → Deploy** so the Web App URL stays the same.

---

## Step 6 — Connect the Website

### Option A: Local Docker Test (Fastest for testing right now)
1. Create a `.env` file in the repo root (copy from `.env.example`):
   ```env
   VITE_FORM_ENDPOINT=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```
2. Rebuild and restart:
   ```bash
   docker compose up -d --build
   ```
3. Submit a test form at `http://localhost:8080` and verify:
   - The row appears in the matching Google Sheet tab
   - Uploaded musician images appear in `Google Drive / EMMF 2027 Artist Media`
   - An admin alert arrives in `EastMainMusicFestTest@gmail.com`

### Option B: Live GitHub Pages Site
1. Open your GitHub repo → **Settings → Secrets and variables → Actions**.
2. Under the **Variables** tab, click **New repository variable**:
   - **Name:** `VITE_FORM_ENDPOINT`
   - **Value:** *(paste your `https://script.google.com/macros/s/.../exec` URL)*
3. Trigger a deploy (push to `main` or click **Actions → Deploy East Main Music Fest to GitHub Pages → Run workflow**).

---

## Step 7 — Add Cloudflare Turnstile Bot Protection (3 minutes, Free)

Cloudflare Turnstile stops automated bots and direct scripts hitting your `/exec` URL while staying automatic/invisible for almost all real visitors.

1. Sign in to the free [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Turnstile** → **Add widget**.
2. Name it **`East Main Music Fest`** and add your hostnames:
   - `eastmainmusicfest.github.io` (and any custom domain you add later)
   - `localhost` (optional, for local Docker testing)
3. Choose **Widget Mode: Managed** (recommended) and click **Create**. You'll get two keys:
   - **Site Key** *(public — goes into website config)*
   - **Secret Key** *(private — goes ONLY into Apps Script)*
4. **Add Secret Key to Apps Script:**
   - Open your Apps Script project (`EMMF 2027 Forms Backend`).
   - Make sure you have the latest [`Code.gs`](./Code.gs) pasted and saved.
   - Click the **gear icon (Project Settings)** on the left sidebar → scroll to **Script Properties** → **Add script property**:
     - Property: **`TURNSTILE_SECRET_KEY`**
     - Value: *(paste your Cloudflare Secret Key)*
   - Click **Save script properties**.
   - Click **Run** on `setupOperationsHub` once if prompted so Google approves external URL verification (`UrlFetchApp`), then **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** (your `/exec` URL stays the same!).
   - Open your `/exec` URL in a browser tab — you should now see `"turnstileRequired": true`.
5. **Add Site Key to the Website:**
   - **GitHub Pages:** Repo **Settings → Secrets and variables → Actions → Variables → New repository variable**:
     - Name: **`VITE_TURNSTILE_SITE_KEY`**
     - Value: *(paste your Cloudflare Site Key)*
     - Re-run the GitHub Pages deploy workflow.
   - **Local Docker:** Add `VITE_TURNSTILE_SITE_KEY=...` to `.env` and run `docker compose up -d --build`.

---

## Moving from Test Account to Production Later
When you are ready to switch from `EastMainMusicFestTest@gmail.com` to your live account (`Eastmainmusicfest@gmail.com` or MADE CDC Workspace):
1. Repeat Steps 1–5 (and copy `TURNSTILE_SECRET_KEY` into the new Apps Script's Script Properties) while signed into the production Google account.
2. Replace `VITE_FORM_ENDPOINT` in GitHub Actions Variables (and `.env` if using Docker) with the new production `.../exec` URL and redeploy.

---

## Built-In Security, Quotas & Abuse Guardrails
- **Cloudflare Turnstile verification:** Blocks bots and direct scripted `/exec` requests before touching Sheets, Drive, or Gmail (automatically enforced once `TURNSTILE_SECRET_KEY` is set in Script Properties).
- **Strict server-side file & payload validation:** `Code.gs` restricts Drive uploads strictly to `JPG`, `PNG`, and `WebP` (blocking `.svg`), enforces the 5 MB image cap, truncates oversized text cells, and escapes formula-injection characters (`=`, `+`, `-`, `@`).
- **Rate limiting:** Caps submissions to **2 per email per form type per hour** (plus a global 60/hour burst cap) using Apps Script `CacheService`.
- **Gmail quota safety net:** Reserves the last **20 emails/day** strictly for committee admin notifications (skipping applicant auto-replies if daily quota gets low).
  - *Google Workspace account:* up to **1,500 emails/day**.
  - *Standard `@gmail.com` account:* up to **100 emails/day**.
- **Emergency Pause Switch:** Set `Pause Submissions` to `TRUE` in the **`Admin Config`** tab anytime to temporarily halt web submissions without touching code.
