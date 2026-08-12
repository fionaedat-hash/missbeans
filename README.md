# MissBean ☕

A meticulously curated guide to exceptional coffee shops. MissBean is a mobile-first web app that feels like a design magazine — hand-picked cafés, beautiful interiors, editorial writing, and a map you actually want to browse.

## Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/start) (React 19 + Vite 7)
- **Styling**: Tailwind CSS v4, custom design system in `src/styles/app.css`
- **Maps**: Google Maps JavaScript API + Places API (nearby search, autocomplete, photos, ratings)
- **Auth**: Firebase Authentication (Google, Apple, email/password)
- **Database**: Firestore (favorites), Neon Postgres (legacy — being phased out)
- **AI summaries**: heuristic server function in `src/lib/aiSummary.ts` (swappable for OpenAI/Anthropic)

## Getting Started

Requires [Bun](https://bun.sh) (v1.1+).

```bash
bun install
bun run dev
```

Open the printed localhost URL. The app is mobile-first — use the device toolbar (e.g. 390px width) to see it as designed.

## Environment Variables

Create a `.env` file in the project root. All vars are optional at dev time (the app degrades gracefully), but **Firebase vars are required for sign-in and favorites to work**.

| Variable | Required for | Where to get it |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Auth + favorites | Firebase console → Project settings |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth + favorites | Firebase console (usually `your-app.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Auth + favorites | Firebase console |
| `VITE_FIREBASE_APP_ID` | Auth + favorites | Firebase console |
| `VITE_GOOGLE_MAPS_API_KEY` | Map + Places | Google Cloud Console → APIs & Services |

**Google Maps note:** the map works without the env var — there's a fallback key baked into `src/routes/map.tsx` — but it's rate-limited and not suitable for production. Create your own key (enable Maps JavaScript API + Places API) and set `VITE_GOOGLE_MAPS_API_KEY` before launch.

**Firebase note:** when you create the Firebase project, enable Google, Apple, and Email/Password sign-in under Authentication → Sign-in method, and create a `favorites` collection in Firestore (the app writes documents with id `{userId}_{cafeId}`).

## Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Dev server with HMR |
| `bun run build` | Production build |
| `bun run start` | Serve the production build on port 3000 |
| `bun run publish` | Build + restart the server on port 3000 (used by the cto.new hosting) |
| `bun run go-live` | Deploy to Vercel (needs `VERCEL_TOKEN`) |

## Project Structure

```
src/
├── components/    # UI components (CafeDetailSheet, CafeResultCard, AuthCard, BottomNav, …)
├── data/          # Curated café data (cafes.ts, mapStyle.ts)
├── lib/           # firebase.ts, authContext.tsx, favorites.ts, aiSummary.ts, distance.ts
├── routes/        # TanStack routes: /, /discover, /map, /cafes/:id, /membership, /saved, /signin, /signup, …
└── styles/        # app.css — the full design system (palette, typography, motion)
```

## Key Routes

- `/` — landing page
- `/discover` — the core experience: map + result cards + bottom sheet
- `/map` — full-screen map discovery
- `/cafes/:id` — café detail page
- `/membership` — MissBean Coffee Club (pricing, premium gating)
- `/saved` — your favorites (Firestore)
- `/signin` / `/signup` — auth with editorial design

## Monetization

- **Curated Memberships** ($7/mo or $60/yr) — premium content gating via `PremiumGate`; Stripe checkout not yet wired up
- **Cafe Partnerships** — featured profiles (planned)
- **Brand Collaborations** — city guides, merch (planned)

## Design System

Warm, tactile, editorial. See the tokens at the top of `src/styles/app.css`:

- Cream `#FBF7F4` · Espresso `#3C2415` · Taupe `#7D6D63` · Caramel `#C4A882` · Sage `#DCEBD9`
- Headlines: **Playfair Display** · Body: **Inter**
- Calm motion: sheets glide 420ms, cards 220ms, soft layered shadows
