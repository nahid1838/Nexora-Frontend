# Nexora client

Nexora is a marketplace for digital products. The starter homepage includes session controls. Authentication uses the Express backend through the same-origin /api rewrite. No public deployment yet.

## Authentication

Start the configured API on port 5000 and visit http://localhost:3000/register or /login. Registration needs a full name, HTTPS image URL, email and a password with at least six characters including both uppercase and lowercase letters. Refresh the homepage to check session restoration and use Sign out to end it. Google appears only if the backend has both credentials. Keep all auth secrets on the server.

The browser uses an HttpOnly session cookie. The sign-in check holds a five-minute JWT only for the protected member request. The session query stores the safe member summary. Automated return-path checks run with npm test.

## Protected navigation

After login, members land on their own /dashboard/buyer, /dashboard/seller or /dashboard/admin route. /profile resolves to the corresponding profile. A Buyer may return to /checkout. These routes currently show a shared sign-in confirmation while the actual marketplace and dashboard pages await their phases. Google uses the dashboard resolver by default.

The server guard checks the session and protected /api/me using the trusted internal API. It redirects guests to login, wrong roles to /unauthorized and service failures to a retry screen. Call requireMember again before loading private page data. The server guard memoizes only within one render. Do not rely on a layout alone to protect data. Sign out clears the query cache and signals other tabs. Back/forward cache restoration forces a fresh check.

## Start locally

Use Node.js 24 and npm 11. The local baseline is Node 24.18.1 with npm 11.16.0. Run these commands from this repository in PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Use `npm` on macOS or Linux. Run `ci` on a fresh checkout or after lockfile changes. Stop the dev server with Ctrl+C before reinstalling on Windows because native files may be locked.

Open [localhost:3000](http://localhost:3000). The page lives in `src/app/(market)/page.tsx`. The root layout sets metadata, self-hosts Inter and loads Tailwind.

The default Express origin is http://localhost:5000. To change it, copy `.env.example` to `.env.local` and set API_ORIGIN without a trailing slash or path. Restart Next.js and rebuild after changes because rewrites are compiled at build time. Set the deployment origin before building. Never put a secret in a NEXT_PUBLIC variable.

For Vercel, set `API_ORIGIN` in the frontend project for Production and any Preview deployments. Use the HTTPS backend origin only, such as `https://api.example.org`. Using the frontend domain would loop the proxy. Keep Vercel system variables enabled so the build can detect `VERCEL_ENV`. No frontend environment file is required. After redeploying, check `/api/health` on the frontend domain and test a protected dashboard link while signed out and after signing in.

## Where code belongs

- `src/app` owns routing. Parentheses group public pages without changing the URL. Later, protected pages will use a nested layout and role dashboards will live under dashboard. Keep page components thin.
- `src/components/brand/Logo.tsx` uses the original ribbon and pixel motif recreated in `public/brand`. Choose surface="light" or surface="dark" for the wordmark, or compact for the mark alone. Shared controls will live under components/ui when needed.
- `src/lib/env` separates the public API path from server configuration. Use browserApi in browser code and serverApi in Server Components. Import neither inside the other. Both use the Axios factory in lib/api/client.ts. Pass the selected client to getHealth. Only send relative paths.
- `src/providers/QueryProvider.tsx` keeps one TanStack Query cache per mounted provider for interactive data. Server Components can await requests directly. Never put private environment values into client props or query keys.
- Future feature-specific forms, requests and hooks belong together in src/features/<feature>. Create each folder with its first real file.

Keep TypeScript strict. Use unknown for untrusted errors and narrow before reading. Avoid explicit any. Name components in PascalCase, functions in camelCase and tests by behavior. Put HTTP checks in tests/*.test.mjs and use isolated local servers for repeatable tests.

## Local checks

Run the following commands in order.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with automatic updates |
| `npm run lint` | Check code with ESLint |
| `npm run typecheck` | Check strict TypeScript without emitting JavaScript |
| `npm run build` | Produce the production build |
| `npm test` | Run a local HTTP smoke test on a free port |
| `npm run test:proxy` | With both apps running, verify health and structured 404 through the Next.js origin. Override TEST_SITE_ORIGIN for a different client port |
| `npm start` | Serve the production build after building |

Type checking generates route types before running TypeScript. The smoke test loads the built app, requests the homepage and checks for a Nexora heading. Rebuild before testing changes.

## Tools

Next.js, React, React DOM, TypeScript, Tailwind CSS with its Turbopack loader, ESLint, eslint-config-next, Axios, TanStack Query, server-only and @fontsource-variable/inter. The built-in Node test runner needs no extra test library.
