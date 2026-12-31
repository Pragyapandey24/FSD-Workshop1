# CloudWise – Cloud Service Model and Cost Advisor

Initial foundation setup for **CloudWise**, a Cloud Computing hackathon web application built for **ABES Cloud**.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Database (deferred):** Neon PostgreSQL (via `DATABASE_URL`)
- **Deployment Target:** Vercel

## Folder Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── config/route.ts       # GET public ABES Cloud config + readiness
│   │   └── health/route.ts       # GET runtime, pricing & DB env status
│   ├── advisor/page.tsx          # Cloud Advisor route shell
│   ├── autoscaling/page.tsx      # Auto-scaling Simulator route shell
│   ├── calculator/page.tsx       # Cost Calculator route shell
│   ├── compare/page.tsx          # Compare Scenarios route shell
│   ├── methodology/page.tsx      # How We Decide route shell
│   ├── scenarios/page.tsx        # Saved Scenarios route shell (DB pending)
│   ├── globals.css
│   ├── layout.tsx                # Shared root layout & AppShell
│   └── page.tsx                  # CloudWise Dashboard
├── components/
│   ├── dashboard/                # Dashboard cards & readiness matrix
│   ├── layout/                   # AppShell, Sidebar, Header, NavIcon
│   └── ui/                       # Badge, Card, ModulePlaceholder
├── config/
│   ├── abes-cloud.ts             # Central ABES Cloud pricing & system params
│   └── navigation.ts             # Single source of truth for sidebar routes
└── utils/
    ├── cn.ts                     # Lightweight className helper
    ├── format.ts                 # Safe formatters for nullable rates/values
    └── system-status.ts          # Config readiness & DB env presence checks
```

## Important Design Guarantees

- **No invented pricing values:** Every rate and unverified system parameter in `src/config/abes-cloud.ts` is explicitly `null` until the official ABES Cloud rate card is provided.
- **No paid services or external APIs:** Uses only open-source packages.
- **No fake database functionality:** Neon PostgreSQL connectivity is deferred; `/api/health` only checks whether `DATABASE_URL` is present in the environment.

## Running Locally

1. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
2. (Optional) Copy environment template for later Neon setup:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

- `npm run dev` — Start local development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type check
