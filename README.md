# Nexora client

Nexora is a marketplace for digital products. This Next.js App Router project currently displays a lightweight starter page. It runs independently of the Express API. No public deployment yet.

## Start locally

Use Node.js 24 and npm 11. The local baseline is Node 24.18.1 with npm 11.16.0. Run these commands from this repository in PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Use `npm` on macOS or Linux. Run `ci` on a fresh checkout or after lockfile changes. Stop the dev server with Ctrl+C before reinstalling on Windows because native files may be locked.

Open [localhost:3000](http://localhost:3000). The page lives in `src/app/page.tsx`. The root layout sets metadata and imports the Tailwind stylesheet. Starter rendering uses system fonts and requires no third-party font download.

No environment file is required yet. The optional `.env.example` documents a future server-side API origin. Keep real values in `.env.local`. Never put a secret in a NEXT_PUBLIC variable.

## Local checks

Run the following commands in order.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with automatic updates |
| `npm run lint` | Check code with ESLint |
| `npm run typecheck` | Check strict TypeScript without emitting JavaScript |
| `npm run build` | Produce the production build |
| `npm test` | Run a local HTTP smoke test on a free port |
| `npm start` | Serve the production build after building |

Type checking generates route types before running TypeScript. The smoke test loads the built app, requests the homepage and checks for a Nexora heading. Rebuild before testing changes.

## Tools

Next.js, React, React DOM, TypeScript, Tailwind CSS with its Turbopack loader, ESLint and eslint-config-next. The built-in Node test runner needs no extra test library.
