# Nexora frontend styling migration

## Start here

Read this entire file and the local AGENTS.md. Work from nexora-client only. Follow the installed Next.js guides in node_modules/next/dist/docs/ before writing code. Check the handoff table below. On first use, perform **Part 00 only**, report your findings and stop. A request to read this guide does not authorize a full migration.

The current rendered website is the design specification. Preserve every route, interaction and visual state. The only goal is to replace selected CSS Module styling from Phases 04–08 with the frontend tools already used by Nexora. The owner is working toward an assignment deadline. A smaller verified change is preferable to an uncertain conversion.

## Boundaries

- Only change styling in the approved part, plus its handoff entry in this file. Preserve paths, exports, props, component names, copy, icons, images, layout, DOM order, semantic elements, focus order and accessible names. Reuse existing components. Keep code readable for a junior developer. Avoid extra files, barrel exports and new abstraction layers.
- Never edit nexora-server, planning files, API clients, middleware, authentication or permission logic, data fetching, validators, form handlers, query keys, cookies, storage, payment logic or database code. Do not change routes, redirect targets, Next.js caching, server/client boundaries, build configuration, dependencies, lockfiles, environment files or secrets.
- Leave Phases 11–13 untouched, including Seller and Buyer dashboards, Cart and Checkout. The public seller application is Phase 07, separate from the Seller Dashboard. Leave UserAvatar and shared product components for later. Test affected consumers without editing them.
- No package installs, upgrades, shadcn CLI regeneration, new CSS frameworks, code generators, AI-generated images, external uploads, paid services or real transactions. Never print credentials. Use local browser screenshots with synthetic data only. Do not commit screenshots or build output.
- Never stage, commit, push, reset, stash, clean or discard the owner's work. Check git status and pre-existing diffs before each part. If an edit would overlap unrelated work, leave it intact and report the conflict. Never stop an existing user-run server.
- One approved part per turn. Before edits, state the scope, files, dependencies and checks. After verification, give the report below and stop. The owner reviews, manually tests, commits and explicitly approves the next part. A successful test or commit alone is not approval. Never automatically proceed to a reserved part.

## Migration order and handoff

Paths are relative to src. Market means app/(market). Marketplace means components/marketplace. Inspect actual imports first. The files listed are inspection starting points, not permission to edit every importer. If a part is too large, propose smaller reviewable slices before editing.

| Part | Status | Scope and starting files | Manual acceptance checks |
| --- | --- | --- | --- |
| 00 | Next | Read-only audit. Inventory tracked CSS, map imports and shared selectors, inspect scripts and existing utilities. Record baseline checks and affected routes in chat only. | Identify existing issues, screenshot capability and the smallest safe Part 01 diff. No file edits. |
| 01 | Waiting | Legal pages together because they share Marketplace/LegalPage.tsx and LegalPage.module.css. | /privacy-policy and /terms-and-conditions, anchor navigation, long text, sticky positioning and mobile wrapping. |
| 02 | Waiting | Market/about page and about.module.css only. | /about illustrations, section widths, alignment and spacing. |
| 03 | Waiting | Market/contact page and contact.module.css only. | /contact FAQ open/closed, keyboard controls, links and wrapping. |
| 04 | Waiting | Marketplace/PageBanner and its module. | Compare all banner consumers. Preserve the distinct Become a Seller hero. |
| 05 | Waiting | components/navigation footer and footer.module.css. | Links, columns, back-to-top, hover, keyboard and mobile layout. |
| 06 | Waiting | Market/become-a-seller page, CreatorArtwork and seller.module.css. Exclude application form. | Custom animated hero, artwork, CTA, reduced motion and all visible role states. |
| 07 | Waiting | Homepage static sections. Start with Marketplace/WhyChooseNexora only. | Benefits layout, icon positioning and hover effects. |
| 08 | Waiting | Marketplace/SellerCta only. | CTA visibility, links, responsive artwork and animation timing. |
| 09 | Waiting | Marketplace/CustomerReviews only. | Review text, controls, overflow and motion where present. |
| 10 | Waiting | components/feedback and feedback.module.css. | Existing loading, empty, error, retry, unauthorized and missing-page states. |
| 11 | Waiting | features/auth presentation and auth.module.css only. | /login, /register, Google action, validation, busy states, password visibility, keyboard and unchanged redirects. |
| 12 | Waiting | features/sellers application.module.css and existing form presentation only. | Buyer form, validation, pending, rejected and resubmission displays using safe existing states. Do not submit real applications. |
| 13 | Waiting | components/navigation navbar and navbar.module.css. | Signed-out and role menus, avatar fallback, retry state, sticky behavior, drawer, Escape and focus return. |
| 14 | Waiting | Homepage hero and discovery presentation only. Inspect Marketplace/MarketplaceHero, DiscoveryPanel and Discovery.module.css. | Compare / and /explore. Preserve search, URL parameters, category links and responsive breakpoints. Leave shared selectors in place. |
| 15 | Waiting | Homepage section wrappers and MarketplaceHighlights only. Exclude product cards, product data and shared grids that affect other routes. | Trending products and featured creators stay in separate rows. Compare featured and recent sections, counts, gaps and loading states. |
| 16 | Waiting | Scoped cleanup and regression review of approved parts. Audit components/ui/public.module.css, SectionHeading and Breadcrumb. Retain anything used outside scope. | Repeat route matrix, inspect remaining imports, list intentional CSS exceptions and hand off to Codex. |

**Reserved for Codex or separate explicit authorization, in this order**

1. ProductCard, ProductPreview and all shared product grids, including Phase 08 cards. Check every consumer including dashboards and checkout.
2. Phase 09 catalog, search, filters, sort, pagination, creator storefronts and remaining shared discovery styles.
3. Phase 09 product details, gallery, purchase controls and interactive states.
4. Phase 10 Admin Dashboard layout and themes, then analytics, users, seller reviews and product moderation in separate steps. Include shared avatar styling only with explicit approval.

Do not start these reserved tasks under the ordinary “next part” instruction. Stop after Part 16 even if CSS Modules remain.

## How to convert a part

1. Establish the baseline before editing. Run `git status --short`, `git diff`, `git diff --cached` and `git ls-files "*.css"`. Search all of src for the module filename, imported aliases, bracket lookups, composed classes, global selectors, descendant rules, keyframes, data attributes and CSS variables. Check layouts, loading/error routes and consumers outside the approved part. Use literal paths for Next.js route groups and dynamic segments in PowerShell.
2. Inspect the current rendered page and computed styles. Capture local before screenshots of affected routes and states at 320, 390, 768, 1024 and 1440 CSS pixels and immediately around relevant breakpoints. Use matching browser, zoom, device scale, scroll position, fonts, theme, session, data and viewport height. Wait for fonts and images. Compare animations separately at matching points. Reuse the owner's running local app or run the existing npm dev script on a free port if compatible. Never change origin settings to make a preview work.
3. Map each selector and state to its exact equivalent. Preserve the black, crimson and white palette, Inter typography, gradients, alpha, borders, shadows, line heights, gaps, sizing, stacking, scroll behavior, aspect ratios, pseudo-elements and pointer behavior. Match the original media query boundaries and cascade. Never round a value to a nearby design token. For example, use `gap-[18px]` for 18px when no exact utility exists. Check computed styles because Tailwind resets, units and specificity can change the result.
4. Use installed Tailwind CSS v4 with complete, statically discoverable utility strings. Use the existing cn helper from @/lib/utils for conditional classes when useful. Avoid dynamically constructed utility names, repeated long strings, inline style dumps, blanket !important and moving CSS into globals.css. Preserve src/app/globals.css, its Tailwind import and existing theme. Keep genuine runtime values dynamic.
5. Reuse existing shadcn/ui components such as components/ui/button.tsx and sheet.tsx only when semantics, appearance, focus, keyboard behavior and sizing remain identical. Never overwrite shared defaults or nest interactive controls. Keep native elements if a replacement would change behavior.
6. For existing animations use the installed Motion for React package via motion/react where appropriate in existing client components. Preserve triggers, timing, delays, easing, transforms, repeat behavior and reduced-motion handling. Simple hover and focus transitions can use Tailwind. Never add animation or convert a server component to a client component just for styling. Keep minimal scoped CSS for complex keyframes or selectors when exact parity would otherwise be lost. Report the exception.
7. Edit the existing TSX in small groups. Preserve JSX logic, refs, keys, event handlers, form names, button types, disabled conditions, links, ARIA and image optimization. Avoid unrelated formatting. If an exact migration requires out-of-scope changes, keep that styling unchanged and explain why.
8. Remove a migrated rule only after confirming no remaining caller or dependent selector needs it. Delete a module only when all consumers are migrated and repository search confirms zero references. Never delete shared CSS merely because one route no longer imports it. In particular, Discovery.module.css serves both the homepage and /explore, and public.module.css has multiple consumers.

## Verification gate for every implementation part

Run from nexora-client using the existing package scripts. On Windows use npm.cmd if PowerShell blocks npm.ps1. Check each exit code separately. Do not suppress errors or change tests to obtain a pass.

```sh
npm run typecheck
npm run lint
npm test
npm run build
git diff --check
git status --short
git diff --stat
```

- Compare with the baseline. Inspect the full diff and untracked files. Fix regressions introduced in the current part only. Report pre-existing failures separately. Never change configuration to bypass a check.
- Repeat the before screenshots after migration. Compare side by side or with an available local visual diff tool. Check for layout shift, clipping, horizontal page overflow, wrong wrapping, changed focus rings, hover, active, disabled, loading and error states. Test keyboard navigation, reduced motion and browser console for hydration errors. Smoke-test all shared consumers, including protected routes when an authorized test session is available.
- No unexplained visual differences are acceptable. If the browser, credentials, data or tooling are unavailable, state precisely which checks remain unverified. Never invent results. Do not mark a part complete or continue while checks are failing or visual review is pending. If parity cannot be achieved, restore only your own affected edits without overwriting existing work and report the blocker.
- For Parts 01–16 update only the current status cell and the handoff note below. Use **Blocked** or **Awaiting owner review**. Mark a prior part **Approved** only after explicit owner confirmation. Part 00 is chat-only, so record its approval when starting Part 01. Never change the main project roadmap.

## End-of-part report

- Part number, scope, exact changed files and retained CSS with reasons.
- Actual check results, compared routes, viewport widths and unverified states.
- Short manual testing checklist with URLs and expected behavior.
- One suggested frontend commit message, for example `refactor(ui): migrate legal page styles to Tailwind without visual changes`. Omit for the read-only audit.
- Next proposed part. Stop and wait for explicit approval.

## Latest handoff

No migration performed. Start with Part 00. Do not assume a new session has approval to edit files.
