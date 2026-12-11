# CivicPulse Bengaluru — Nagawara (BBMP Ward 23) Community Indicators Dashboard

**Problem Statement:**
> *Develop a dashboard presenting selected community indicators such as education, sanitation, roads, water and public facilities.*

## 3 Easy Ways to Share & Present

### 1. Easiest Way to Share with a Friend (`nagawara-ward23-portable.html`)
Send the single standalone file **`nagawara-ward23-portable.html`** via WhatsApp, Telegram, Email, or Google Drive.
- Your friend just **double-clicks the `.html` file** in any browser (Chrome, Edge, Safari, Firefox) — **no Node.js, no install, no server, and no internet needed**.
- Every interactive feature (Overview, Nagawara GIS Map, Domain Explorer with live metric edits, Policy Simulator, Field Survey CRUD persisted in `localStorage`, CSV download, Print/PDF) works seamlessly.
- To regenerate this portable file anytime: `npm run build:portable`

### 2. Share as a Live Website Link (Static Hosting — Free & Instant)
Because the frontend automatically detects when no backend server is running and switches to its built-in browser engine, you can drag-and-drop the `dist/` folder to **Netlify Drop** (`app.netlify.com/drop`) or host `dist/` on **GitHub Pages / Vercel** to get an instant public `https://...` URL to send to friends and teachers.

### 3. Present Full-Stack Mode (Node.js + SQLite) in Front of Your Teacher
```bash
cd nagawara-community-dashboard
./start.sh
```
Or manually:
```bash
npm install
npm run build
npm start
```
Then open **http://localhost:3000** (runs on built-in `node:sqlite` WAL database at `data/nagawara_civic.db`).

## Verification Tests
```bash
npm test
```
