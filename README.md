# SYNERG — COHESION Operating Surface (v0.4)

Next.js 14 App Router + TypeScript + Tailwind + three.js + LiveKit + Supabase.
Public operating surface for the COHESION SYNERGY ecosystem and the home of the
ORBITL / SOLEA voice terminal.

> Future domain: **COHZN.com**
> Current build target: **Vercel**

---

## Local Development

Prereqs: Node 18+ / 20+.

```bash
cd synerg-next
npm install
cp .env.example .env.local   # fill in any keys you have
npm run dev
```

Open <http://localhost:3000>.

The site is fully functional with **zero environment variables**:

- LiveKit voice (`/orbitl/solea`) responds with a clear "offline in this environment" message until `LIVEKIT_API_KEY` + `LIVEKIT_API_SECRET` are supplied.
- The asset map (`/community-asset-map`) reads from `public/data/cohesion-real-resources.json` whenever Supabase is not configured.
- Form submissions (`/join`) are accepted and acknowledged in-memory; persistence activates automatically when Supabase env vars are present.

---

## Deploy to Vercel (5 steps)

1. **Push** this repo (or the `synerg-next/` directory) to GitHub.
2. **Import** the project on <https://vercel.com/new>. Vercel detects Next.js automatically — keep the defaults.
3. **Add Environment Variables** from `.env.example` (production scope):
   - `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` (required for voice)
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (required for persistence)
   - `SYNERG_DIRECTIVE_TOKEN` (required for the directive ingestion endpoint)
4. **Deploy.** First build takes about 2 minutes.
5. **(Optional) Seed Supabase** locally pointed at production:
   ```bash
   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
   ```

When the deployment is live, point the `COHZN.com` apex + `www` CNAME at the Vercel domain in DNS.

---

## Routes Shipped

Eighteen routes, all server-rendered with App Router unless marked client.

| Route                          | Purpose                                                |
| ------------------------------ | ------------------------------------------------------ |
| `/`                            | Underwater 3D hero + full architecture overview        |
| `/ecosystem/synergy-hubs`      | Synergy Hubs micro-campus model                        |
| `/ecosystem/colabs-synrg-tech` | CoLabs + SYNRG Tech applied R&D layer                  |
| `/ecosystem/synergy-living`    | Synergy Living residency + housing logic               |
| `/ecosystem/cohesion-wellness` | COHESION Wellness continuum-of-care                    |
| `/ecosystem/face-market`       | FACE Market cultural marketplace                       |
| `/ecosystem/synergy-pods`      | Synergy Pods deployable modular units                  |
| `/community-asset-map`         | Civic resource map (Leaflet, public + private layers)  |
| `/landbank-relief-directory`   | Landbank + relief directory                            |
| `/deployable-markets`          | 2026 deployable corridor framework                     |
| `/whitepaper`                  | COHESION SYNERGY whitepaper sections                   |
| `/partnership`                 | Seven-track partnership framework                      |
| `/investor-portal`             | Private investor surface (in-memory passphrase: `cohesion`) |
| `/the-council`                 | Eight council groups + unity code                      |
| `/field-notes`                 | Public dispatches + categories                         |
| `/join`                        | Application form (9 entry pathways)                    |
| `/dashboard`                   | ORBITL operating intelligence dashboard                |
| `/orbitl/solea`                | SOLEA live voice terminal + audio-reactive orb         |

API routes:
- `POST /api/livekit/token` — LiveKit access tokens (server-signed)
- `POST /api/orbitl/directive` — Bearer-auth directive ingestion
- `GET  /api/asset-map/feed?market=...` — Resource feed
- `POST /api/asset-map/submit` — Public submission with validation + rate limit
- `POST /api/applications` — Join form intake

---

## Operating Principles

- **No client storage.** No `localStorage`, no `sessionStorage`, no cookies for app state. All app state lives in React memory.
- **Source-backed copy.** Every claim about COHESION SYNERGY traces to the architecture and governance source documents.
- **Compliance language.** Capital references are preliminary, informational, and subject to legal, financial, and municipal review.
- **One persistent orb cursor** rides across every route from a fixed root-layout canvas — never unmounted.
- **CO mark on every viewport.** Inline SVG in the header at every size including 375px mobile, plus the chrome 3D mark in the underwater hero.

---

## Build

```bash
npm run build
```

The build must complete with zero TypeScript errors before deploy.

---

## License & Use

Private operating surface. Internal partner use. No public redistribution.
