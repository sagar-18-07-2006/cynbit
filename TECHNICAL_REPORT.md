# Technical Report — Cynbit Careers & BitElevate Path-Matcher + SEO Architecture Upgrade

**Author:** Sagar Maheshwari  
**Role:** Full Stack Developer Intern — Technical Assessment  
**Submission Target:** Improve Cynbit's Website

---

## 1. Problem Statement & Audit Findings

Analyzing Cynbit's existing web experience from both a **candidate** and **developer/crawler** perspective surfaced four high-impact gaps:

1. **Duplicate Host Responses (`www` vs apex):** Both `www` and non-`www` hosts returning HTTP `200` splits crawl budget and canonical signals instead of consolidating to one host via HTTP `301`.
2. **Thin Depth-2 Career Pages & Low Internal Linking:** Role detail pages receive minimal incoming internal links and do not cross-link strongly between open roles and BitElevate learning tracks.
3. **Duplicate Metadata & Missing Job Structured Data:** Role pages need unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, and `JobPosting` JSON-LD (alongside `Organization` schema) so search engines and rich results can parse openings accurately.
4. **Candidate Conversion Gap:** Visitors landing on `/careers` have no fast way to check how their current skills align with open roles, discover which BitElevate track bridges their skill gap, or submit and manage applications in one authenticated flow.

---

## 2. Proposed Solution

This prototype upgrades the **Cynbit Careers & BitElevate** funnel as a full-stack web application:

- **Skill-to-Role & BitElevate Matcher (`/careers`):** Server-side scoring (`POST /api/match`) ranks open roles against selected candidate skills, highlights matched skills, filters by role type/keyword, and points directly to the recommended BitElevate preparation track.
- **Cross-Linked Role & Track Hubs (`/careers/:slug` and `/bitelevate/paths`):** Every role links to its BitElevate track and related open roles, and every BitElevate track links back to active roles—strengthening internal link equity across depth-2 pages.
- **Authenticated Application Portal (`/applications` + Quick Apply modal):** Zod-validated application submission (`POST /api/applications`), private candidate history (`GET /api/applications/me`), and withdrawal (`DELETE /api/applications/:id`) secured by Firebase Google Sign-In and persisted in PostgreSQL.
- **Technical SEO Architecture & Live Inspector (`/seo`):**
  - Express canonical host middleware issues a **`301` permanent redirect** from `www.` to the apex host.
  - Per-route server-side `<head>` injection in `server.ts` replaces `<!--SSR_HEAD_START--> ... <!--SSR_HEAD_END-->` with unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, OpenGraph, Twitter Card tags, and `Organization` / `JobPosting` JSON-LD.
  - Live `/sitemap.xml`, `/robots.txt`, and `/llms.txt` endpoints are generated dynamically from PostgreSQL.

---

## 3. Technical Stack Choices

| Layer | Technology | Rationale |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS v4 | Fast component architecture, strict typing, and responsive editorial UI. |
| Server / API | Express 4 (`server.ts` via `tsx`) | Clean REST API routes, canonical `301` middleware, dynamic XML/text crawler routes, and server-side `<head>` injection on HTML routes. |
| Database & ORM | PostgreSQL (Cloud SQL, `asia-south1`) + Drizzle ORM | Relational integrity between `users`, `bit_elevate_paths`, `roles`, and `applications` with type-safe queries and array columns for skills and responsibilities. *(Note: Drizzle ORM is used in this environment instead of Prisma for native Cloud SQL integration.)* |
| Auth | Firebase Authentication + `firebase-admin` | Popup Google Sign-In on the client with cryptographic Bearer ID token verification on private backend routes. |
| Validation | Zod | Strict runtime schema validation for skill matching and job application submissions. |
| CI & Secrets | Bun + GitHub Actions (`.github/workflows/ci.yml`) | Uses `bun.lock` to avoid npm peer-dependency conflicts (`vite@8` vs `esbuild@0.25`) and materializes `firebase-applet-config.json` from the `FIREBASE_APPLET_CONFIG` GitHub Secret during CI builds. |

---

## 4. Database Schema

Defined in `src/db/schema.ts` and deployed to PostgreSQL:

- **`users`**: `id`, `uid` (unique Firebase UID), `email`, `display_name`, `created_at`
- **`bit_elevate_paths`**: `id`, `slug` (unique), `title`, `summary`, `skills[]`, `duration_weeks`, `level`, `image_url`, `created_at`
- **`roles`**: `id`, `slug` (unique), `title`, `department`, `type`, `experience`, `location`, `summary`, `responsibilities[]`, `skills[]`, `bit_elevate_id` (FK -> `bit_elevate_paths.id`), `created_at`
- **`applications`**: `id`, `user_id` (FK -> `users.id`), `role_id` (FK -> `roles.id`), `full_name`, `email`, `portfolio_url`, `github_url`, `experience`, `note`, `status`, `created_at`

Seeded catalog: **3 BitElevate learning tracks** and **6 Cynbit roles** (5 full-time + 1 BitElevate internship).

---

## 5. API & Crawler Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/roles` | Public | List all open roles with linked BitElevate path |
| `GET` | `/api/roles/:slug` | Public | Fetch single role details |
| `GET` | `/api/paths` | Public | List BitElevate tracks with linked roles |
| `POST` | `/api/match` | Public | Score and sort roles against selected skills and role type |
| `GET` | `/api/applications/count` | Public | Aggregate integer count only (zero PII) |
| `GET` | `/api/applications/me` | Auth (`Bearer`) | List signed-in candidate's applications |
| `POST` | `/api/applications` | Auth (`Bearer`) | Submit validated application linked to user and role |
| `DELETE` | `/api/applications/:id` | Auth (`Bearer`) | Withdraw an application owned by signed-in user |
| `GET` | `/api/seo/audit` | Public | Live JSON report of routes, unique metadata counts, and JSON-LD |
| `GET` | `/sitemap.xml` | Public | Dynamic XML sitemap built from PostgreSQL |
| `GET` | `/robots.txt` | Public | Crawler rules referencing `/sitemap.xml` |
| `GET` | `/llms.txt` | Public | Structured summary index of routes, roles, and tracks |

---

## 6. Verification Results

Verified locally against the running Express server and PostgreSQL database:

- `GET /api/roles` -> `200 OK` (6 roles)
- `GET /api/paths` -> `200 OK` (3 tracks)
- `POST /api/match` (`["Python", "LLM"]`) -> Ranked `AI Engineer` first
- `GET /api/applications/me` (unauthenticated) -> `401 Unauthorized`
- `GET /sitemap.xml`, `/robots.txt`, `/llms.txt`, `/api/seo/audit` -> `200 OK`
- `GET /careers` with `Host: www.cynbit.in` -> `301 Moved Permanently`
- `GET /careers/ai-engineer` -> Server-injected `<title>AI Engineer (Jaipur / Remote) – Cynbit Careers</title>`, route-specific `<link rel="canonical">`, and `"@type":"JobPosting"` JSON-LD
- TypeScript check (`bun run lint`) & production build (`bun run build`) -> Passed with zero errors

---

## 7. Security & Secret Hygiene

- `firebase-applet-config.json` is listed in `.gitignore`; `firebase-applet-config.example.json` documents the required shape without credentials.
- GitHub Actions reads `FIREBASE_APPLET_CONFIG` from repository secrets at build time.
- Private application endpoints enforce Firebase Admin ID token verification and user-ownership checks on reads and deletes.
- All request bodies are validated with Zod and database queries are parameterized via Drizzle ORM.

---

## 8. Submission Links (Update Before Submitting)

- **GitHub Repository:** `https://github.com/sagar-18-07-2006/cynbit`
- **Live Deployed URL:** *(paste your published public URL here after clicking Publish)*
- **Optional Lighthouse / Rich Results Test Screenshot:** *(attach after running on the public URL)*
