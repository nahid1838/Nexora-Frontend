# Nexora Client — Frontend

Frontend application for **Nexora — Digital Product Marketplace**, built with **Next.js 16 (App Router)**, **React 19**, and **TypeScript**.

> **Discover. Create. Elevate.**

Nexora is a multi-vendor marketplace where independent creators publish and sell digital products and customers discover, compare, purchase, and securely download them. This repository contains the complete browser experience: public storefront, product discovery, AI-assisted recommendations, cart and checkout, buyer/seller/admin dashboards, and account management.

- **Backend repository:** <https://github.com/nahid1838/Nexora-Backend>
- **Parent workspace README:** project overview, assignment details, and combined setup instructions live in the root `README.md` of the assignment workspace.

## Main Features

- **Public marketplace**
  - Home page with hero search, featured products, trending products, featured creators, verified customer reviews, recently added products, and seller call-to-action.
  - Explore catalog with server-side search, category/price/rating/file-type filters, sorting, and pagination preserved in the URL.
  - Product details with gallery previews, pricing, discount, seller link, verified reviews, file type/size, and tags.
  - Public creator storefronts and information pages (About, Contact, Privacy Policy, Terms & Conditions).
- **AI product finder**
  - Natural-language product recommendations in the Explore experience, backed by the Express API and Gemini.
  - Loading, empty, fallback, and error states with retry support.
- **Authentication & accounts**
  - Register and login with email/password, optional Google sign-in.
  - Protected profile, cart, checkout, wishlist, payment result, and dashboard routes.
  - Role-aware navigation and dashboards for Buyer, Seller, and Admin.
- **Buyer tools**
  - Server-backed cart, checkout summary, and Stripe hosted Checkout redirect.
  - Wishlist and product comparison (up to three products).
  - Verified-purchase reviews with create, edit, and delete.
  - Buyer dashboard: overview, purchase history, downloads, reviews, and profile.
- **Seller dashboard**
  - Seller application form with Pending/Approved/Rejected status.
  - Overview analytics, product listings (create, edit, archive), sales ledger, earnings (90% seller share), read-only reviews, and profile editing.
- **Admin dashboard**
  - Analytics overview with charts, user management, seller applications, product moderation, order and payment monitoring, and review moderation.
- **Feedback & accessibility**
  - Route-level loading states, branded access-check loading gate, error boundaries, retry actions, empty states, unauthorized and 404 pages.
  - Keyboard-friendly dialogs, semantic status messages, and `prefers-reduced-motion` support.

## Frontend Technology Stack

| Technology | Version | Role |
| --- | --- | --- |
| Next.js | `16.5.3` | App Router, server components, route layouts, rewrites, production build |
| React / React DOM | `19.3.1` | UI runtime and server components |
| TypeScript | `^5` | Strict type checking |
| Tailwind CSS | `4.3.3` | Utility-first styling (compiled through `@tailwindcss/turbopack`) |
| shadcn/ui pattern | — | Accessible UI primitives built on Radix UI and Tailwind |
| Motion (Framer Motion) | `^15.0.3` | Animations and transitions via `motion/react` |
| TanStack Query | `^5.108.8` | Client-side server-state management and caching |
| Axios | `^1.22.0` | Typed HTTP client |
| Lucide React | `^1.94.0` | Interface icons |
| Inter Variable | `^5.3.2` | Self-hosted variable font |

The application uses **Tailwind CSS** across most pages. The **Home Page** and **Admin Dashboard** currently use custom CSS Modules as a deliberate learning decision to strengthen CSS layout, spacing, and responsive design skills. **shadcn/ui** components are used where appropriate, and **Motion** drives viewport reveals, subtle hover effects, and loading animations. The Admin Dashboard is planned to be migrated from custom CSS to Tailwind CSS and shadcn/ui in a future iteration.

## npm Dependencies

The lists below match `package.json` exactly.

### Runtime dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | `16.5.3` | React framework with App Router, server components, and API rewrites |
| `react` | `19.3.1` | Component runtime |
| `react-dom` | `19.3.1` | DOM renderer for React |
| `motion` | `^15.0.3` | Framer Motion animations (`motion/react`) |
| `@tanstack/react-query` | `^5.108.8` | Server-state fetching, caching, and mutations |
| `axios` | `^1.22.0` | HTTP client used by the API transport layer |
| `lucide-react` | `^1.94.0` | SVG icon set |
| `@radix-ui/react-dialog` | `^1.3.6` | Accessible dialog primitive used by shadcn-style components |
| `@radix-ui/react-slot` | `^1.5.4` | Slot primitive for composable UI components |
| `class-variance-authority` | `^0.7.1` | Variant styling for shared UI components |
| `clsx` | `^2.1.1` | Conditional class name helper |
| `tailwind-merge` | `^3.7.3` | Merges conflicting Tailwind utility classes |
| `@fontsource-variable/inter` | `^5.3.2` | Self-hosted Inter variable font |
| `server-only` | `^0.0.1` | Guard that prevents server modules from being imported into client code |

### Development dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `tailwindcss` | `4.3.3` | Tailwind CSS v4 engine |
| `@tailwindcss/turbopack` | `4.3.3` | Tailwind loader for Next.js Turbopack |
| `typescript` | `^5` | TypeScript compiler |
| `eslint` | `^10` | Linting |
| `eslint-config-next` | `16.5.3` | Next.js ESLint rules |
| `@types/node` | `^20` | Node.js type definitions |
| `@types/react` | `^19` | React type definitions |
| `@types/react-dom` | `^19` | React DOM type definitions |

Testing uses Node.js's built-in test runner, so no additional test framework is installed.

## Project Structure

```text
nexora-client/
├── public/
│   └── brand/                     # Nexora logo mark and brand assets
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout, metadata, Inter font
│   │   ├── globals.css            # Tailwind import and theme tokens
│   │   ├── not-found.tsx          # Global 404 page
│   │   ├── (market)/              # Public and protected marketplace routes
│   │   │   ├── page.tsx           # Home page
│   │   │   ├── layout.tsx         # Public shell (navbar, footer)
│   │   │   ├── loading.tsx, error.tsx
│   │   │   ├── explore/           # Catalog with search, filters, sorting, pagination
│   │   │   ├── products/[id]/     # Product details
│   │   │   ├── creators/[id]/     # Public creator storefront
│   │   │   ├── cart/              # Buyer cart
│   │   │   ├── compare/           # Product comparison
│   │   │   ├── become-a-seller/   # Seller application
│   │   │   ├── about/, contact/, privacy-policy/, terms-and-conditions/
│   │   │   ├── login/, register/
│   │   │   ├── purchase/[action]/[id]/   # Payment return handling
│   │   │   ├── unauthorized/
│   │   │   └── (protected)/       # profile, checkout, payment result, wishlist
│   │   └── dashboard/             # Authenticated role dashboards
│   │       ├── page.tsx           # Role redirect resolver
│   │       ├── buyer/             # Overview, purchases, reviews, profile
│   │       ├── seller/            # Overview, products, sales, earnings, reviews, profile
│   │       └── admin/             # Overview, users, sellers, products, orders, payments, reviews
│   ├── components/
│   │   ├── brand/                 # Logo component
│   │   ├── feedback/              # AccessLoading, LoadingState, EmptyState, FeedbackPage
│   │   ├── marketplace/           # ProductCard, catalog filters, highlights, gallery, reviews UI
│   │   ├── navigation/            # Navbar, AccountMenu, MobileMenu, Footer, LinkPending
│   │   └── ui/                    # shadcn-style primitives (button, sheet, breadcrumb, avatar)
│   ├── features/
│   │   ├── admin/                 # Admin analytics, shells, moderation screens and APIs
│   │   ├── auth/                  # Auth forms, session menu, protected layout boundary
│   │   ├── buyers/                # Buyer shell, overview, profile editor
│   │   ├── cart/                  # Cart UI and API
│   │   ├── checkout/              # Checkout, payment result, download button
│   │   ├── purchases/             # Buyer purchase history
│   │   ├── recommendations/       # AI finder UI, API client, outcome states
│   │   ├── reviews/               # Review editor and list
│   │   ├── selections/            # Wishlist and comparison hooks/components
│   │   └── sellers/               # Seller application, dashboard, product forms
│   ├── lib/
│   │   ├── api/                   # Axios transport, browser/server clients, health check
│   │   ├── auth/                  # Server guard, session helpers, return-path logic
│   │   ├── env/                   # API origin/path configuration
│   │   └── utils.ts               # `cn` class-name helper
│   └── providers/                 # TanStack Query provider
├── tests/                         # Node test-runner checks (HTTP, auth, proxy, deployment)
├── components.json                # shadcn/ui configuration
├── next.config.ts                 # Rewrites, image hosts, Tailwind loader, cache settings
└── package.json
```

## Environment Variables

Copy `.env.example` to `.env.local` before running the app.

| Variable | Required | Description |
| --- | --- | --- |
| `API_ORIGIN` | Required for Vercel preview/production; local default is `http://localhost:5000` | Origin of the Express API (protocol, host, port; no trailing slash or path). Used by `next.config.ts` to rewrite `/api/*` requests and by the server-side API client. In deployed environments it must be an HTTPS origin. |

Notes:

- `VERCEL_ENV` is provided automatically by Vercel and is used to detect preview/production deployments. Do not set it manually.
- Never place secrets in frontend variables. All sensitive keys stay on the Express server.
- Next.js compiles rewrites at build time: restart the dev server and rebuild after changing `API_ORIGIN`.

## Getting Started

### Prerequisites

- **Node.js 24** and **npm 11** (baseline verified with Node.js 24.18.1 and npm 11.16.0).
- The Nexora backend running and reachable at `API_ORIGIN` (default <http://localhost:5000>).

### Installation & Development

```bash
git clone https://github.com/nahid1838/Nexora-Frontend.git nexora-client
cd nexora-client
npm ci
cp .env.example .env.local     # PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

- Use `npm ci` on a fresh checkout or after lockfile changes. Use `npm install` only when intentionally changing dependencies.
- On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`.
- Stop running dev servers before reinstalling on Windows, because native files may be locked.
- The frontend expects the Express API to be running on port `5000` (start it from the `nexora-server` repository).

### Production Build Locally

```bash
npm run build
npm start
```

### Available Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `next dev` | Start the development server with hot reload |
| `build` | `next build` | Create the production build |
| `start` | `next start` | Serve the production build |
| `lint` | `eslint` | Run ESLint |
| `typecheck` | `next typegen && tsc --noEmit` | Generate route types and run strict TypeScript checks |
| `test` | `node --test tests/*.test.mjs` | Run the Node.js test suite |
| `test:proxy` | `node tests/proxy.mjs` | With both applications running, verify health and structured 404 through the Next.js origin (`TEST_SITE_ORIGIN` overrides the client origin) |
| `test:deployment` | `node tests/deployment.mjs` | Run read-only health checks against the deployed frontend and backend aliases (`TEST_SITE_ORIGIN` / `TEST_API_ORIGIN` override the defaults) |

## How the Frontend Talks to the API

- **Browser requests** use relative `/api/*` paths through a typed Axios client. Next.js rewrites `/api/:path*` to `${API_ORIGIN}/api/:path*`, keeping session cookies same-origin.
- **Server Components** use a separate server-only client pointed at `API_ORIGIN`; browser code never imports server configuration.
- **Authentication guard:** protected layouts and pages call `requireMember(...)`, which checks the Better Auth session and the Express `/api/me` endpoint through the trusted internal API. Guests are redirected to login, authenticated users with the wrong role go to `/unauthorized`, and service failures land on a retry screen.
- **Session handling:** the HttpOnly session cookie is owned by Better Auth. A short-lived bearer token (obtained from `/api/auth/token`) authenticates protected API requests; users never see or manage tokens directly.
- **Data fetching:** TanStack Query manages interactive server state in client components; server components fetch catalog data directly for fast first renders.
- **AI finder:** the Explore page posts to `/recommendations` through the same-origin API. Client code handles loading, cancellation, empty results, fallback notices, and errors.

## Checks

Run these from the repository root:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm test` uses the built-in Node test runner and covers the API transport, authentication return paths, catalog and filtering behavior, admin and seller flows, dashboard access, payment status mapping, and feedback states. Rebuild before `npm run test:proxy` or the homepage smoke checks if the build output is stale.

## Deployment Notes (Vercel)

- The frontend is deployed and working at <https://nexora-client-mocha.vercel.app>, connected to the live backend API at <https://nexora-server-zeta.vercel.app>.
- Set `API_ORIGIN` in the Vercel project to the HTTPS backend origin (`https://nexora-server-zeta.vercel.app`) with no `/api` suffix. Using the frontend domain would loop the proxy.
- Keep Vercel's system environment variables enabled so `VERCEL_ENV` is available.
- Preview deployments may be protected by Vercel Authentication; verify production separately.
- After deployment, confirm `/api/health` on the frontend domain returns JSON and test a protected dashboard link while signed out and while signed in.

## Security Notes

- Session cookies are HttpOnly and owned by Better Auth; the frontend never stores passwords or provider secrets.
- Access decisions are enforced by the Express API. Frontend guards improve navigation and user experience but are not the security boundary.
- Private product downloads are requested through `/api/orders/:id/downloads/:productId`; the browser never receives storage credentials or permanent file URLs.
- No real keys, tokens, or credentials are stored in this repository; `.env*` files are ignored except the placeholder `.env.example`.
