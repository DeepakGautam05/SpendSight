# SpendSight — Architecture & Learning Guide

> A living guide to how **SpendSight** works, written in plain English. Every file we create or update is documented below so you can follow how the frontend, backend, database, and animations connect together.

---

## 1. Project Overview (In Simple Words)

**SpendSight** is a mobile-first web app (and installable Progressive Web App) built for Indian users to track daily UPI and cash expenses in Rupees (`₹`).

Instead of boring spreadsheets, SpendSight focuses on speed and clarity:
- **3-Tap Manual Entry:** Open the calculator-style keypad, tap an amount, pick a category chip (like *Food & Chai* or *Travel & Metro*), and hit Save.
- **Monthly Snapshot:** Immediately see how much you spent this month, browse your recent transactions grouped by day, and filter by category.
- **Future Phases:** Charts and category budgets (Phase 2), scanning GPay/PhonePe/Paytm screenshots with AI (Phase 3), sharing screenshots directly from UPI apps (Phase 4), and AI spending insights (Phase 5).

---

## 2. Folder Structure

```text
d:\Spendsight\
├── public/                 # Static assets (Lottie animations, app icons, manifest in Phase 4)
├── supabase/               # SQL database schema, Row Level Security rules, and starter triggers
└── src/
    ├── app/                # Next.js App Router pages and server-side API route handlers
    │   ├── api/            # Backend HTTP endpoints (transactions, categories, future AI routes)
    │   ├── add/            # Calculator-style 3-tap expense entry screen
    │   ├── insights/       # Monthly charts & AI insights screen (placeholder in Phase 1)
    │   ├── login/          # Sign-in and Sign-up authentication screen
    │   ├── scan/           # UPI screenshot scanner screen (placeholder in Phase 1)
    │   └── settings/       # Theme toggle, category manager, and account settings
    ├── components/         # Reusable React UI pieces
    │   ├── add/            # Calculator keypad and category chip selector
    │   ├── home/           # Monthly hero total card, filters, and transaction list
    │   ├── layout/         # App shell, bottom navigation bar, and theme switcher
    │   ├── settings/       # Category manager and sign-out controls
    │   └── ui/             # Reusable shadcn-style primitives (Button, Card, Input, Skeleton)
    └── lib/                # Shared TypeScript types, Zod validators, formatting helpers, and Supabase clients
        └── supabase/       # Browser and server Supabase client factories
```

---

## 3. Full Tools & Libraries List

| Tool / Library | Purpose | Why We Chose It |
| --- | --- | --- |
| **Next.js (App Router)** | Full-stack React framework (pages + backend API routes) | Lets us write frontend pages and secure server-side API endpoints in one project without a separate Express server. |
| **TypeScript** | Adds strict types to JavaScript | Catches typos and data-shape bugs (like missing `amount` or wrong date format) before the code even runs. |
| **Tailwind CSS** | Utility-first CSS styling | Fast mobile-first styling, responsive layouts, and dark/light theme support without managing huge CSS files. |
| **shadcn/ui patterns (`clsx`, `tailwind-merge`, `cva`)** | Accessible, clean UI component primitives | Gives us full ownership of component code (unlike black-box component libraries) with clean styling variants. |
| **Supabase (PostgreSQL + Auth + RLS)** | Cloud database and user authentication | Gives us a real Postgres database, email/password login, and Row Level Security so users can never see each other's expenses. |
| **Zod** | Runtime schema validation | Validates form inputs and API request payloads so bad or empty data never reaches the database. |
| **Motion (`motion/react`)** | React physics & spring animation library | Powers spring key presses on the calculator pad and smooth, staggered list entrances while respecting `prefers-reduced-motion`. |
| **Lottie (`lottie-react`)** | Lightweight vector animation player | Plays crisp JSON animations (like the checkmark after saving and empty-state illustration) with tiny file sizes. |
| **Lucide React** | Clean vector icon set | Consistent, sharp icons for categories, bottom navigation, and buttons. |
| **next-themes** | Dark/light theme manager | Sets Dark Mode as default and switches cleanly to Light Mode without screen flicker on reload. |

---

## 4. Data Flow Diagrams (Text)

### A. Manual Entry (Phase 1)
```text
User taps keypad digits + category chip + Save
  -> Client builds payload { amount, category_id, merchant, note, date, source: 'manual' }
  -> POST /api/transactions
  -> Server checks Supabase user session (401 if not logged in)
  -> Zod validates amount > 0, valid UUID, valid date
  -> Supabase inserts row into `transactions` (RLS verifies auth.uid() = user_id)
  -> API returns 201 Created with saved transaction
  -> UI plays Lottie checkmark (<400ms) & refreshes monthly total + transaction list
```

### B. Screenshot Scan (Planned: Phase 3)
```text
User picks UPI screenshot -> Browser compresses image (<1MB)
  -> POST /api/scan (rate-limited) -> Server sends image to Vision AI
  -> AI returns JSON -> Zod validates { amount, merchant, date, upi_ref, status }
  -> Server checks duplicate via (upi_ref + amount + date)
  -> UI opens Review screen (never auto-saves) -> User confirms -> POST /api/transactions
```

### C. Share from UPI App (Planned: Phase 4)
```text
User shares screenshot in GPay/PhonePe/Paytm -> Android/PWA Share Target sends POST to /share
  -> Service Worker / Route caches shared image temporarily -> Opens Review screen
  -> Runs same Vision AI + Duplicate check -> User confirms -> Saved to Supabase
```

### D. AI Insights (Planned: Phase 5)
```text
User opens Insights -> Server fetches user's transactions from Supabase
  -> TypeScript/SQL computes totals, category %, and month-over-month deltas (NO LLM math)
  -> Only summarised numbers sent to LLM -> LLM writes short "where to cut" tips -> Displayed on card
```

---

## 5. File-by-File Changelog

### 📄 .env.example
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Lists the environment variable names needed to run SpendSight locally without exposing real secrets.
- **Tools / libraries used:** Standard `.env` configuration format used by Next.js.
- **Why this tool:** Next.js automatically loads `.env.local` on startup and keeps private keys out of Git via `.gitignore`.
- **What happens step by step:**
  1. Developer copies `.env.example` to `.env.local`.
  2. Developer pastes their Supabase Project URL and Anon Key.
  3. Next.js injects `NEXT_PUBLIC_*` values safely into the app at build/dev time.
- **Connected files:** `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/proxy.ts`.
- **Animation notes (if any):** None.

### 📄 supabase/schema.sql
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Defines the `categories` and `transactions` PostgreSQL tables, indexes, Row Level Security (RLS) policies, and a signup trigger that creates starter Indian expense categories.
- **Tools / libraries used:** PostgreSQL, Supabase Auth (`auth.users`), Row Level Security (RLS), PL/pgSQL trigger.
- **Why this tool:** RLS enforces data privacy inside the database itself — even if a client bug happened, Postgres refuses to return another user's rows.
- **What happens step by step:**
  1. Creates `categories` and `transactions` tables with foreign keys to `auth.users`.
  2. Adds indexes on `(user_id, date desc)` and `upi_ref` for fast queries and future duplicate checks.
  3. Enables RLS and attaches `SELECT`, `INSERT`, `UPDATE`, `DELETE` policies checking `auth.uid() = user_id`.
  4. Attaches a trigger on `auth.users` so every new signup automatically receives 8 starter categories (Food & Chai, Groceries, Travel & Metro, etc.).
- **Connected files:** All API routes in `src/app/api/*` read and write these two tables.
- **Animation notes (if any):** None.

### 📄 src/lib/utils.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Holds small helper functions for merging Tailwind class names, formatting Indian Rupees (`₹`), formatting dates/months, and checking if Supabase environment variables exist.
- **Tools / libraries used:** `clsx`, `tailwind-merge`, JavaScript `Intl.NumberFormat("en-IN")`.
- **Why this tool:** `Intl.NumberFormat("en-IN")` formats Indian lakhs/crores commas (`₹1,24,500`) natively without installing a heavy currency library; `tailwind-merge` prevents conflicting utility classes.
- **What happens step by step:**
  1. Components pass numbers to `formatINR(amount)` to get `₹` strings.
  2. Date headers call `formatDateGroupLabel()` to turn `YYYY-MM-DD` into `Today`, `Yesterday`, or `12 Nov`.
  3. Server pages call `hasSupabaseEnv()` before querying Supabase so missing `.env.local` keys show a friendly setup screen instead of crashing.
- **Connected files:** Used by `src/proxy.ts`, `src/app/page.tsx`, `src/components/home/*`, `src/components/add/*`, `src/components/settings/*`.
- **Animation notes (if any):** None.

### 📄 src/lib/types.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Defines TypeScript interfaces for `Category`, `Transaction`, and the 8 starter Indian UPI categories (`DEFAULT_CATEGORIES`).
- **Tools / libraries used:** TypeScript interfaces.
- **Why this tool:** Sharing one source of truth for data shapes ensures the API routes and React components always agree on field names.
- **What happens step by step:**
  1. Imported at compile time by API routes, server pages, and UI components.
  2. `DEFAULT_CATEGORIES` is read when seeding a new user's categories.
- **Connected files:** `src/lib/supabase/seed.ts`, `src/app/api/*`, `src/components/*`.
- **Animation notes (if any):** None.

### 📄 src/lib/validations.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Defines Zod validation schemas for creating transactions and creating/updating categories.
- **Tools / libraries used:** `zod`.
- **Why this tool:** Validates untrusted HTTP JSON bodies on the server and gives beginner-friendly error messages when a field is invalid.
- **What happens step by step:**
  1. API routes pass incoming JSON to `schema.safeParse(body)`.
  2. If validation fails, the route immediately returns `400 Bad Request` with the first readable error message.
  3. If validation passes, strongly typed `parsed.data` goes to Supabase.
- **Connected files:** `src/app/api/transactions/route.ts`, `src/app/api/categories/route.ts`, `src/app/api/categories/[id]/route.ts`.
- **Animation notes (if any):** None.

### 📄 src/lib/supabase/client.ts & src/lib/supabase/server.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Creates Supabase clients tailored for browser Client Components (`client.ts`) and Next.js Server Components/API routes (`server.ts`).
- **Tools / libraries used:** `@supabase/ssr`, Next.js `cookies()`.
- **Why this tool:** `@supabase/ssr` stores the login session in HTTP cookies so both server and client know who is logged in without exposing secrets.
- **What happens step by step:**
  1. Browser components (like login and sign-out) call `createClient()` from `client.ts`.
  2. Server pages and API routes `await createClient()` from `server.ts`, which reads the user's session cookie via `cookies()`.
- **Connected files:** `src/app/login/page.tsx`, `src/components/settings/settings-view.tsx`, `src/app/page.tsx`, `src/app/api/*`.
- **Animation notes (if any):** None.

### 📄 src/lib/supabase/seed.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Checks if a signed-in user has zero categories and inserts the 8 starter Indian categories if needed.
- **Tools / libraries used:** `@supabase/supabase-js`.
- **Why this tool:** Acts as a safety net alongside the SQL trigger so even users created before the trigger ran still get starter categories automatically.
- **What happens step by step:**
  1. Counts rows in `categories` for `userId`.
  2. If count is `0`, upserts `DEFAULT_CATEGORIES` with `ignoreDuplicates: true`.
- **Connected files:** `src/app/page.tsx`, `src/app/add/page.tsx`, `src/app/settings/page.tsx`, `src/app/api/categories/route.ts`.
- **Animation notes (if any):** None.

### 📄 src/proxy.ts & src/app/auth/callback/route.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** `proxy.ts` (Next.js 16's replacement for `middleware.ts`) refreshes Supabase auth cookies on every request and redirects unauthenticated users to `/login`; `callback/route.ts` exchanges email-confirmation codes for a session.
- **Tools / libraries used:** Next.js 16 `proxy`, `@supabase/ssr`.
- **Why this tool:** Next.js 16 renamed `middleware.ts` to `proxy.ts`; running session refresh here keeps auth seamless across tabs and reloads.
- **What happens step by step:**
  1. Request hits `proxy.ts`.
  2. If `.env.local` is not configured yet, request passes through to show the setup banner.
  3. Otherwise `supabase.auth.getUser()` verifies and refreshes cookies.
  4. Unauthenticated visitors to protected pages are redirected to `/login`; logged-in visitors on `/login` are redirected to `/`.
- **Connected files:** `src/lib/utils.ts`, `src/app/login/page.tsx`.
- **Animation notes (if any):** None.

### 📄 src/app/globals.css & src/components/providers.tsx & src/app/layout.tsx
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Sets up SpendSight's dark-first glassmorphism design tokens, mobile-native touch rules (16px inputs to prevent iOS zoom, `100dvh`, `overscroll-behavior: none`), fonts, and global theme + motion providers.
- **Tools / libraries used:** Tailwind CSS v4, `next-themes`, `motion/react` (`MotionConfig`), `next/font/google` (`Plus_Jakarta_Sans`, `Geist_Mono`).
- **Why this tool:** Defining CSS tokens and `MotionConfig reducedMotion="user"` at the root keeps colors, easing curves, and accessibility consistent everywhere.
- **What happens step by step:**
  1. `layout.tsx` sets mobile viewport tags (`viewportFit: "cover"`) and loads fonts.
  2. `Providers` mounts `ThemeProvider` (default `"dark"`) and `MotionConfig` (`reducedMotion="user"`).
  3. `globals.css` provides `.glass-card`, `.pressable`, and `@media (prefers-reduced-motion: reduce)` fallbacks.
- **Connected files:** Wraps every page in `src/app/`.
- **Animation notes (if any):** Defines `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` and `.pressable` (`scale(0.97)` on `:active` in 140ms) via CSS transitions for instant tactile button feedback.

### 📄 public/lottie/checkmark.json & public/lottie/empty-wallet.json & src/components/lottie-animation.tsx
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Provides lightweight vector animations for the save confirmation checkmark and empty transaction state, wrapped in a reusable React component.
- **Tools / libraries used:** `lottie-react`, `motion/react` (`useReducedMotion`).
- **Why this tool:** Lottie JSON files are tiny (~1KB) and draw crisp animated SVG paths that feel polished without video files.
- **What happens step by step:**
  1. `LottieAnimation` fetches the JSON file from `/public/lottie/`.
  2. Checks `useReducedMotion()` and disables looping/autoplay if the user prefers reduced motion.
- **Connected files:** `src/components/add/add-expense-view.tsx`, `src/components/home/transaction-list.tsx`.
- **Animation notes (if any):** Uses Lottie (`lottie-react`) for celebration and empty-state delight (`checkmark.json` runs in 24 frames at 60fps = 400ms).

### 📄 src/components/ui/* & src/components/category-icon.tsx
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Reusable shadcn-style UI building blocks (`Button`, `Card`, `Input`, `Skeleton`) and a category icon mapper (`CategoryIcon`).
- **Tools / libraries used:** `class-variance-authority`, `lucide-react`, Tailwind CSS.
- **Why this tool:** Keeps UI styles consistent across screens without duplicating long Tailwind class strings.
- **What happens step by step:**
  1. Pages and feature components import `<Button>`, `<Card>`, `<Input>`, or `<CategoryIcon name="utensils" />`.
- **Connected files:** Used by `login/page.tsx`, `home/*`, `add/*`, `settings/*`.
- **Animation notes (if any):** `Button` uses CSS `.pressable` (`scale(0.97)` on `:active`) for fast 140ms press feedback.

### 📄 src/components/layout/bottom-nav.tsx & app-shell.tsx & theme-toggle.tsx
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Renders the mobile-first app container (`AppShell`), the 5-tab bottom navigation bar (`Home`, `Scan`, `Add (+)`, `Insights`, `Settings`), and the dark/light mode toggle button.
- **Tools / libraries used:** Next.js `Link`/`usePathname`, `motion/react`, `next-themes`, `lucide-react`.
- **Why this tool:** Keeps navigation reachable by thumb on mobile with safe-area padding (`env(safe-area-inset-bottom)`).
- **What happens step by step:**
  1. `AppShell` wraps page content with a subtle entrance animation and reserves bottom padding so content isn't hidden under `BottomNav`.
  2. `BottomNav` highlights the active route using `usePathname()`.
  3. `ThemeToggle` reads `useSyncExternalStore` to safely switch between dark and light themes without hydration mismatch.
- **Connected files:** Used by Home, Add, Scan, Insights, and Settings pages.
- **Animation notes (if any):** `AppShell` uses Motion (`opacity` + GPU `transform: translateY(8px)` -> `0px`, 220ms `ease-out`) for smooth page entry, disabled under reduced motion.

### 📄 src/app/api/categories/route.ts & src/app/api/categories/[id]/route.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Backend REST endpoints to list, create, update, and delete the logged-in user's expense categories.
- **Tools / libraries used:** Next.js Route Handlers, Supabase Server Client, Zod.
- **Why this tool:** Server-side API routes keep validation centralized and enforce auth checks before touching Postgres.
- **What happens step by step:**
  1. `GET` verifies user -> seeds starter categories if empty -> returns sorted categories.
  2. `POST` verifies user -> validates with `createCategorySchema` -> inserts row -> handles duplicate names (`409`).
  3. `PATCH` / `DELETE` verify user and match `eq("user_id", user.id)` before updating/deleting.
- **Connected files:** `src/components/settings/category-manager.tsx`.
- **Animation notes (if any):** None.

### 📄 src/app/api/transactions/route.ts & src/app/api/transactions/[id]/route.ts
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Backend REST endpoints to fetch monthly transactions (with optional category filter and server-calculated monthly total), create new expenses, and delete transactions.
- **Tools / libraries used:** Next.js Route Handlers, Supabase Server Client, Zod.
- **Why this tool:** Doing the monthly sum in TypeScript on the server ensures accurate numbers without relying on client state or AI.
- **What happens step by step:**
  1. `GET /api/transactions?month=YYYY-MM` verifies user -> computes month start/end dates -> queries `transactions` joined with `categories` -> returns `{ month, monthlyTotal, transactions }`.
  2. `POST /api/transactions` validates payload with `createTransactionSchema` -> inserts into `transactions` -> returns `201`.
  3. `DELETE /api/transactions/[id]` verifies user and deletes the matching row.
- **Connected files:** `src/components/home/home-dashboard.tsx`, `src/components/add/add-expense-view.tsx`.
- **Animation notes (if any):** None.

### 📄 src/app/login/page.tsx
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Provides the Sign In and Sign Up screen powered by Supabase Auth.
- **Tools / libraries used:** `@supabase/ssr` browser client, Next.js `useRouter`, Lucide icons.
- **Why this tool:** Clean email/password login lets you test multi-user isolation (RLS) locally in seconds without configuring third-party OAuth keys.
- **What happens step by step:**
  1. User toggles between Sign In and Sign Up and enters email + password.
  2. Calls `supabase.auth.signInWithPassword` or `supabase.auth.signUp`.
  3. On success, redirects to `/` and refreshes server components.
- **Connected files:** `src/proxy.ts`, `src/app/auth/callback/route.ts`.
- **Animation notes (if any):** Uses CSS `.pressable` on tabs and submit button.

### 📄 src/app/page.tsx & src/components/home/*
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** The Home screen displaying the monthly total card, month switcher, category filter pills, and date-grouped transaction list with delete confirmation.
- **Tools / libraries used:** Next.js Server Components, `motion/react` (`animate`, `motion.div`), Lottie empty state, `Skeleton`.
- **Why this tool:** Loading initial data on the server gives instant first paint, while client state handles fast month/category filtering.
- **What happens step by step:**
  1. Server `page.tsx` verifies session, seeds categories if needed, and fetches current month transactions.
  2. `HomeDashboard` renders `MonthlyHeroCard`, category chips, and `TransactionList`.
  3. Switching months or categories calls `GET /api/transactions` and shows `Skeleton` placeholders while loading.
  4. Tapping trash shows a 2-step inline check/cancel confirm before calling `DELETE /api/transactions/[id]`.
- **Connected files:** `src/app/api/transactions/route.ts`, `src/app/api/transactions/[id]/route.ts`.
- **Animation notes (if any):** `MonthlyHeroCard` uses Motion `animate()` over 350ms (`ease-out`) for the `₹` count-up effect; `TransactionList` staggers rows by 35ms (capped at 240ms) using GPU `transform: translateY` + `opacity`; empty state plays `empty-wallet.json` via Lottie.

### 📄 src/app/add/page.tsx & src/components/add/*
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** The calculator-style 3-tap expense entry screen (`/add`) with quick-add chips (`+₹50`, `+₹100`, `+₹500`), category selector, optional note, date picker, and save celebration.
- **Tools / libraries used:** `motion/react` (`motion.button` springs), `lottie-react` (`checkmark.json`), `fetch("/api/transactions")`.
- **Why this tool:** A built-in calculator keypad prevents mobile keyboard pop-up lag and lets you enter an expense in 3 taps.
- **What happens step by step:**
  1. User taps keypad digits (or types on a physical keyboard) and picks a category chip.
  2. User taps Save -> `POST /api/transactions` validates and stores the row.
  3. On success, displays the `checkmark.json` Lottie card with instant "Add Another" and "View Home" buttons.
- **Connected files:** `src/app/api/transactions/route.ts`, `public/lottie/checkmark.json`.
- **Animation notes (if any):** Keypad keys use `motion.button` with `whileTap={{ transform: "scale(0.93)" }}` and a crisp spring (`stiffness: 520, damping: 28`); save success plays `checkmark.json` in 400ms via Lottie.

### 📄 src/app/settings/page.tsx & src/components/settings/*
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Settings screen showing the user's account, Sign Out button, theme switcher, and full category manager (create/list/delete categories with icon, color, and optional monthly limit).
- **Tools / libraries used:** Supabase browser client (`signOut`), `ThemeToggle`, `fetch("/api/categories")`.
- **Why this tool:** Keeping category creation and monthly limit setup in Settings keeps the Home and Add screens uncluttered.
- **What happens step by step:**
  1. Server loads user email and categories.
  2. User can toggle Dark/Light mode, add custom categories, or delete unused ones via `/api/categories`.
  3. Clicking Sign Out clears the Supabase session and routes back to `/login`.
- **Connected files:** `src/app/api/categories/route.ts`, `src/app/api/categories/[id]/route.ts`.
- **Animation notes (if any):** Uses CSS `.pressable` micro-feedback on swatches, icon pickers, and buttons.

### 📄 src/app/scan/page.tsx & src/app/insights/page.tsx
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Clean Phase 2/3/5 preview pages for the Scan and Insights bottom-nav tabs so every navigation button works cleanly without 404 errors.
- **Tools / libraries used:** Next.js App Router, `AppShell`, `Card`, `Button`.
- **Why this tool:** Having working routes for all 5 bottom navigation items lets you test the full navigation shell in Phase 1.
- **What happens step by step:**
  1. Tapping Scan or Insights in the bottom bar opens a glass card previewing the upcoming phase with a quick link back to Add or Home.
- **Connected files:** `src/components/layout/bottom-nav.tsx`.
- **Animation notes (if any):** Inherits `AppShell` page transition.

### 📄 postcss.config.mjs & next.config.ts & package.json
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Configures PostCSS with `@tailwindcss/postcss`, enables Next.js 16 `cacheComponents` and `partialPrefetching`, and runs Next.js dev/build with `--webpack` for reliable Tailwind v4 CSS compilation on Windows.
- **Tools / libraries used:** `@tailwindcss/postcss`, Next.js 16 Webpack bundler.
- **Why this tool:** `@tailwindcss/postcss` compiles Tailwind v4 reliably across Windows and CI environments where Turbopack's experimental CSS loader worker can fail to attach.
- **What happens step by step:**
  1. `npm run dev` or `npm run build` starts Next.js with `--webpack`.
  2. `postcss.config.mjs` runs `@tailwindcss/postcss` over `src/app/globals.css`.
  3. All Tailwind utility classes and custom glassmorphism styles are bundled into `.next/static/css/`.
- **Connected files:** `src/app/globals.css`, `src/app/layout.tsx`.
- **Animation notes (if any):** None.

### 📄 src/components/setup-required-banner.tsx
- **Phase / Date:** Phase 1 — 2026-12-01
- **What this file does:** Displays a friendly setup checklist card if `.env.local` is missing Supabase credentials instead of crashing with an error page.
- **Tools / libraries used:** React Server/Shared Component, `Card`, Lucide icons.
- **Why this tool:** Makes local onboarding easy when first cloning or testing the repo before pasting Supabase keys.
- **What happens step by step:**
  1. Server pages call `hasSupabaseEnv()`.
  2. If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is still a placeholder or missing, `SetupRequiredBanner` renders with instructions to copy `.env.example` and run `supabase/schema.sql`.
- **Connected files:** `src/app/page.tsx`, `src/app/add/page.tsx`, `src/app/settings/page.tsx`.
- **Animation notes (if any):** None.
