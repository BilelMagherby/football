# PlayMatch — Find Your Match. Play Together.

PlayMatch is a complete, responsive, **frontend-only** React 19 + TypeScript football community and stadium booking platform designed for Tunisia (with TND pricing and Tunisian locations).

> **Important:** This project is **100% frontend-only**. There is no backend server, no Node.js/Express API, no PostgreSQL database, and no real payment processing. All data is persisted locally in your browser using `localStorage`.

---

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** + **Radix UI** primitives (shadcn/ui architecture)
- **React Router DOM** (public routes + role-protected dashboards)
- **Zustand** with `persist` middleware (`localStorage`)
- **React Hook Form** + **Zod** validation
- **Recharts** for revenue, match, and team analytics
- **Framer Motion** for animations
- **Lucide React** icons + **Sonner** toast notifications + **date-fns**
- **Multilingual (FR / EN / AR)** with French as default and full **Arabic RTL** support (`dir="rtl"`)

---

## Installation & Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Demo Accounts

All demo accounts share the same documented demo password: **`playmatch123`**  
You can also use the **one-click login** buttons on `/login`.

| Role | Email | Password | Dashboard Route |
| :--- | :--- | :--- | :--- |
| **Player** | `player@playmatch.tn` | `playmatch123` | `/dashboard` |
| **Team Manager** | `team@playmatch.tn` | `playmatch123` | `/team/dashboard` |
| **Stadium Owner** | `owner@playmatch.tn` | `playmatch123` | `/owner/dashboard` |
| **Administrator** | `admin@playmatch.tn` | `playmatch123` | `/admin` |

---

## Mock Data Structure

Seed data is organized in `src/data/mock/` and generated with dates relative to today so upcoming matches and bookings are always active:

- `players.ts` — **30 Tunisian players** across Tunis, Ariana, Ben Arous, Manouba, Sousse, Sfax, Monastir, Hammamet, and Nabeul
- `users.ts` — Linked accounts for players, team managers, stadium owners, and admin
- `teams.ts` — **8 amateur teams** with rosters, requests, and opponent challenges
- `stadiums.ts` — **10 stadiums** and **20 pitches** (5v5, 7v7, 11v11, indoor/synthetic/natural)
- `matches.ts` — **20 football matches** (open, full, cancelled, completed) with join requests
- `bookings.ts` — Historical and upcoming reservations in TND
- `reviews.ts` — Stadium, player, and team reviews
- `social.ts` — Conversations, chat messages, notifications, and activity logs
- `plans.ts` — Subscription plans (**Free**, **Player Pro** `9.9 TND/mo`, **Stadium Pro** `39 TND/mo`), simulated payments, reports, and platform settings

---

## `localStorage` Behavior

The application stores state under three keys:

- `playmatch.db` — Full application database (matches, bookings, teams, stadiums, pitches, messages, notifications, users, subscriptions, reviews, reports)
- `playmatch.session` — Current demo logged-in user ID
- `playmatch.lang` — Selected UI language (`fr`, `en`, or `ar`)

To reset all local changes back to the initial demo dataset, sign in as **Administrator** (`admin@playmatch.tn`), open **Admin → Settings**, and click **Reset demo data** (or clear `localStorage` in DevTools).

---

## Current Frontend-Only Limitations

- **Authentication:** Demo login is simulated in `localStorage` and does **not** provide production security.
- **Bookings:** Stadium reservations are simulated locally and are **not** real bookings with physical venues.
- **Payments:** Subscription upgrades use a clearly labeled simulated checkout (test card ending in `0000` simulates a declined card).
- **Uploads:** Stadium image uploads use local browser `FileReader` data URLs (subject to browser `localStorage` quota).
- **Messaging & Notifications:** Persisted locally per browser rather than synced across devices in real time.

---

## Connecting a Future Backend

All data mutations are isolated behind `src/services/index.ts` (currently re-exporting `src/services/mock/*`). Every service method is `async` and returns a uniform `Promise<ServiceResult<T>>`.

To connect a real backend API later:

1. Create `src/services/api/` implementing the same method signatures (`authService`, `matchService`, `playerService`, `teamService`, `stadiumService`, `bookingService`, `subscriptionService`, `socialService`, `adminService`) using `fetch` or `axios`.
2. Replace `src/store/db.ts` reads with server-state hooks (e.g., TanStack Query) or hydrate Zustand from API responses.
3. Swap the exports in `src/services/index.ts` from `./mock/*` to `./api/*`.
4. Replace `useSession` with real HTTP-only cookie / JWT authentication.
