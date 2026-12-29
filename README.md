# Cynbit Careers & BitElevate Path-Matcher

A full-stack upgrade prototype for **Cynbit Technologies** that improves the Careers and BitElevate discovery funnel with an interactive skill-to-role matcher, authenticated application tracking backed by PostgreSQL, and technical SEO fixes (canonical `301` redirects, per-route SSR metadata, `JobPosting` JSON-LD, and dynamic crawler endpoints).

## Key Features

- **Interactive Skill-to-Role Matcher (`/careers`):** Select technical skills to score and rank open roles via `POST /api/match`, filter by role type (`Full-Time` / `Internship`), search by keyword, and jump directly to linked BitElevate preparation tracks.
- **Role Detail & Cross-Linking (`/careers/:slug`):** Dedicated pages with overview, responsibilities, core stack, linked BitElevate track, related open roles, and inspectable `JobPosting` JSON-LD structured data.
- **BitElevate Career Paths (`/bitelevate/paths`):** Structured learning tracks fetched from PostgreSQL and cross-linked directly to open engineering roles.
- **Authenticated Application Portal (`/applications`):** Google Sign-In (Firebase Auth) protects `POST /api/applications`, `GET /api/applications/me`, and `DELETE /api/applications/:id` so candidates can submit, review, and withdraw applications privately.
- **Live Technical SEO Inspector (`/seo`):** Inspect unique per-route `<title>`, `<meta name="description">`, canonical URLs, JSON-LD schemas, `/sitemap.xml`, `/robots.txt`, and `/llms.txt` generated directly from the database.
- **Canonical Host Hygiene:** Express middleware permanently redirects `www.` requests to the apex host with HTTP `301`.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend:** Express 4 (`server.ts` via `tsx`) with Vite SSR head injection for per-route SEO metadata
- **Database:** PostgreSQL (Cloud SQL) + Drizzle ORM (`src/db/schema.ts`)
- **Authentication:** Firebase Authentication (Google Sign-In popup + server-side `firebase-admin` ID token verification)
- **Validation:** Zod
- **Package Manager & CI:** Bun (`bun.lock`) + GitHub Actions (`.github/workflows/ci.yml`)

## Project Structure

```text
server.ts                           # Express API, 301 canonical redirect, SSR head injection, sitemap/robots/llms.txt
src/
  App.tsx                           # Client router & shared catalog/auth state
  db/
    schema.ts                       # PostgreSQL Drizzle tables (users, bit_elevate_paths, roles, applications)
    drizzle.config.ts               # Drizzle Kit config (uses SQL_* env vars)
    index.ts                        # pg.Pool connection pool
    queries.ts                      # Type-safe query functions with error handling
  lib/
    firebase.ts                     # Client Firebase Auth helper
    firebase-admin.ts               # Server-side token verifier
    seo.ts                          # Meta & Organization / JobPosting JSON-LD builders
  middleware/
    auth.ts                         # Express Bearer token verification middleware
  components/
    HomeView.tsx                    # Editorial landing page & live database metrics
    CareersView.tsx                 # Skill matcher & role directory
    RoleDetailView.tsx              # Depth-2 role detail page with JSON-LD inspector
    BitElevateView.tsx              # Learning tracks linked to roles
    ApplyModal.tsx                  # Validated application submission modal
    ApplicationsView.tsx            # Protected candidate application tracker
    SeoAuditView.tsx                # Live SEO & crawler file inspector
firebase-applet-config.example.json # Template for FIREBASE_APPLET_CONFIG
```

## Setup & Environment Variables

1. **Install dependencies:**
   ```bash
   bun install
   ```
2. **Configure environment variables:**
   - `SQL_HOST` — PostgreSQL host or Cloud SQL Unix socket path
   - `SQL_USER` / `SQL_PASSWORD` / `SQL_DB_NAME` — Runtime database credentials
   - `SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` — Admin credentials for pushing schema via Drizzle Kit
   - `APP_URL` — Public base URL used in canonical links, `/sitemap.xml`, `/robots.txt`, and `/llms.txt`
3. **Configure Firebase config:**
   Copy `firebase-applet-config.example.json` to `firebase-applet-config.json` and fill in your Firebase project values. (For GitHub Actions CI, add the full JSON as the `FIREBASE_APPLET_CONFIG` repository secret.)
4. **Push database schema:**
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts --force
   ```
5. **Run locally or build:**
   ```bash
   bun run dev
   bun run lint
   bun run build
   ```

## Verification

See [`TECHNICAL_REPORT.md`](./TECHNICAL_REPORT.md) for the problem analysis, architecture decisions, and verified endpoint behavior.
