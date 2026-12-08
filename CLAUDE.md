# CLAUDE.md — svef.is

Conventions for this repository, for both people and coding agents.

## What this is

The website for **SVEF — Samtök vefiðnaðarins**, the Icelandic Web Industry Association.

SVEF exists to share knowledge and raise professional standards in Icelandic web work, and
runs the Icelandic Web Awards — including an award for accessibility. This codebase is the
association's own shop window, so it is held to the standards the association advocates:
accessible, fast, well tested, and readable by someone seeing it for the first time. When a
trade-off comes up, favour the choice that would hold up as an example.

## Stack

- **Next.js 16** (App Router) + **React 19**, TypeScript `strict`
- **Payload CMS 3**, embedded — admin at `/admin`, API at `/api`
- **Neon Postgres** via `@payloadcms/db-postgres`; **Cloudflare R2** media via `@payloadcms/storage-s3`
- **Mantine v8 + CSS Modules (SCSS)** — no Tailwind
- **Vitest** + Testing Library, **Playwright** + axe, **Storybook**
- **npm** only (never pnpm/yarn). Hosting: Vercel.

## Layout

```
src/
  app/(app)/[locale]/   # public site (is | en)
  app/(payload)/        # Payload admin + API (framework files)
  app/(landing)/        # temporary landing one-pager, served at /is and /en
  payload/              # collections, globals
  components/           # colocated .tsx + .module.scss + .stories.tsx
  lib/                  # payload client, i18n, theme, site-mode
  styles/               # tokens.scss + globals.scss
```

## Branches and what each renders

`src/lib/site-mode.ts` holds a compile-time `LANDING_ONLY` constant, so behaviour is pinned
per branch rather than by environment variable:

- **`main`** — `LANDING_ONLY = true` → only the landing one-pager is served. Vercel production → svef.is.
- **`dev`** — `LANDING_ONLY = false` → the full site under construction. **Default branch**; branch from here.

Both branches carry the whole codebase. `main` is not "the landing branch" — it holds the
full site too, with the flag turned on so only the landing is reachable. The flag decides
*what is served*, never *what exists*.

`dev` carries the full-site work and diverges from `main` as that work lands. **Never
rebase or reset `dev` to match `main`** — the two are not meant to stay one commit apart,
and forcing it discards merged work. Do keep `dev` current, though: merge or fast-forward
`main` into it whenever `main` gains work, so branching from `dev` never silently drops
something (svef/www#112).

A landing-only fix — a date that has passed, a typo on the one-pager — targets `main`
directly, since that is what production renders. Anything else branches from `dev`.

Launch is a deliberate cutover: `dev` merges into `main` and the constant flips.

**The flag outlives the launch.** It is standing capability, not scaffolding: a way to put
the site behind a single page temporarily, for example around the Awards. So the cutover
flips `LANDING_ONLY` to `false` and leaves the `(landing)` route group, the proxy branch
and the allowlist in place. Two consequences worth keeping in mind:

- After the cutover **nothing exercises the landing path in normal operation**, so it can
  rot unnoticed and the first person to need it finds out the hard way. Keep a test on it.
- The allowlist in `src/proxy.ts` (`LANDING_PAGES`) decides what stays reachable while the
  flag is on. Today that is the two forms (`/abendingar`, `/erindi`) and the awards
  submissions page (`/innsendingar`). For a future blackout it would likely be a different
  set, so treat it as configuration rather than a fixed list.

## Routing and language

- **Every page lives under an explicit locale prefix: `/is` and `/en`.** The root is not a
  page — it only decides which language to redirect to, and for now that is always
  Icelandic. Neither usual signal is trustworthy here: SVEF serves one country, so
  geolocation says nothing about language, and Icelanders commonly run their browser in
  English, so `Accept-Language` would send native speakers to the English page.
- Handled in `src/proxy.ts` (Next 16 Proxy — the rename of `middleware.ts`). This routing
  is permanent: `LANDING_ONLY` changes *what* renders at a locale, never *where* things
  live, so the URLs survive the cutover from landing page to full site unchanged.
- **Pages are named in the reader's language**: `/is/vidburdir` and `/en/events`. The
  directories under `src/app/(app)/[locale]/` keep their Icelandic names and the proxy
  rewrites the English form onto them, so only the visible URL changes. The map is
  `src/lib/i18n/routes.ts`.
- **Build links with `localePath()`, never by hand.** It translates the page name along
  with the prefix, so an English page links to `/en/events` rather than `/en/vidburdir` —
  which exists, but only as a redirect to it.
- **Document slugs are localized** (svef/www#98): a document has one slug per locale, and a
  URL carrying the other language's slug redirects to the right one.
- While `LANDING_ONLY` is set, `/is` and `/en` are rewritten to `/landing/<locale>`, an
  internal path reached only by that rewrite. A short allowlist in `src/proxy.ts` lets a
  few real pages through alongside it — currently the two forms and `/innsendingar`, which
  already live under `(app)/[locale]`. The cutover drops the rewrite and the allowlist, not
  the pages.
- **Some built pages are switched off** with `HIDDEN_PAGES` in `src/lib/i18n/routes.ts`:
  today the Web Awards page, the membership sign-up and the FAQ. A hidden page answers 404
  in both languages, and the nav, footer, home page, sitemap and Open Graph cards drop it.
  Build links with `localePath()` and pass lists through `withoutHiddenLinks()` so that
  holds; un-hiding a page is removing its key there (a CMS switch is svef/www#111).
- Payload uses field-level localization: `is` default, `en` with fallback.
- Some content is Icelandic-only by decision: the awards winners archive, press, and the bylaws.
- **Interface copy is Icelandic. Code, comments, commits, issues and PRs are English.**

## Design system

Tokens live in `src/styles/tokens.scss` and are mirrored by the Mantine theme in
`src/lib/theme.ts`. Use tokens; don't hard-code values.

- Dark canvas `#09060C`, Shy White `#FCFBFE`, Electric Violet `#8917E1`, with red / pink /
  yellow accents for emphasis and large shapes — not body text.
- **The brand is sharp/blocky: no rounded corners.** The radius tokens are `0` deliberately.
- Type: **Archivo** for display and text (variable: `wdth` 62–125, `wght` 100–900) and
  Overpass Mono for small uppercase labels, loaded with `next/font`. **Never commit a
  licensed font** — this repository is public. The design exports are set in Roc Grotesk,
  which is licensed; Archivo stands in for it (#121 has the `font-stretch` remapping).
- The recurring violet block motif is the brand's signature device; use it to frame and
  punctuate, not as wallpaper.

### Working from a design

The design of record depends on the surface:

- **The full site** (pages and the design system) — Claude Design exports, kept as
  self-contained HTML alongside the maintainer's working notes. They carry the real markup,
  CSS values and assets, so work from the export itself. **The current one is the November
  2026 redesign, `.local/svef/redesign/svef-website/index.html`; its decisions are in #121**
  and override the export wherever the two disagree.
- **The temporary landing page** — a Figma file. Extract it with Figma's design-to-code
  (`get_design_context`) to get the real geometry and exported assets; those assets are
  committed under `public/landing/`.

Whichever it is:

- **Never rebuild a design from a screenshot.** Screenshots lose the real shapes, spacing
  and assets, and the result will not match. Go to the export.
- **Check the result in a browser at desktop and mobile widths** and compare it against the
  design before calling it done.
- CSS Modules fail silently: a class that doesn't exist resolves to `undefined` and the
  element renders unstyled. Confirm styling visually rather than assuming.

## Accessibility

Treated as a requirement, not a pass at the end:

- Semantic HTML, full keyboard operability, visible focus states, a skip link.
- AA contrast on the dark canvas — verify accent colours rather than assuming.
- Honour `prefers-reduced-motion`; meaningful `alt` text on media.
- axe runs in Storybook and in the Playwright sweeps; keep both clean.

## Content and CMS

- Collections and globals live in `src/payload/`. Read content in Server Components through
  Payload's **Local API** (`payload.find()`), not over HTTP.
- `src/payload-types.ts` and `src/app/(payload)/admin/importMap.js` are **generated**
  (`npm run generate:types`, `npm run generate:importmap`). Regenerate them; never hand-edit.
- If a field the design needs doesn't exist in the content model, extend the model or open an
  issue — don't approximate it in the UI.
- **Page copy lives in the CMS and only there.** Headings, intros and running text come from
  the globals: `home-page`, `about-page`, `page-text` (every other page's heading and intro),
  `site-settings` (footer, site name and description). An empty field renders nothing — no
  dictionary text stands in for it. The dictionaries (`src/lib/i18n`) hold the interface:
  buttons, form labels and errors, screen-reader labels, empty states, and page *names* (menu,
  footer links, browser tab, link-preview cards). `seed-dev.ts` fills the globals locally.

### Rendering: static plus ISR, not `force-dynamic`

Public pages are **prerendered and revalidated**, and CI builds against a real Postgres
service container so a page that reads Payload at build time works there too:

- `export const revalidate = 300` on any route that reads Payload. Five minutes — long
  enough that the page is a cached file in practice, short enough that an editor who hits
  publish sees the change while still looking. Revalidation is lazy, so an unread route
  costs nothing. Read "Five minutes" as a floor, not a deadline — see below.
- **Most public pages have no dynamic segment of their own.** Seven of the eight page
  pairs are this case: `/frettir`, `/vidburdir`, `/um-svef` and the rest. They need
  `revalidate` and nothing else — no `generateStaticParams`, because the only segment
  that varies is `[locale]` and the layout above already generates it.
- A route that *adds* a dynamic segment gets its own `generateStaticParams`. Next calls
  it **once per parent param set, passing those params in** (`{ params: { locale: 'is' } }`,
  then `{ locale: 'en' }`), and crosses what you return with them. So:
  - **Use the parent params when the segment varies by locale.** Some content is
    Icelandic-only by decision — the awards winners archive, press, the bylaws. Returning
    the same list for both locales prerenders an `/en/…` page for every item that has no
    English; return the params for `is` and an empty array for `en`.
  - **Use them when the slug itself is localized**, too. Since svef/www#98 a document has
    one slug per locale, so `/frettir/[slug]` and `/vidburdir/[slug]` pass the locale to
    `listNewsSlugs` / `listEventSlugs` and return that language's slugs (an entry with no
    English slug falls back to its Icelandic one). The page then redirects a slug from the
    other language to the right one.
  - **Ignore them only when the segment really is the same in both languages**: return
    one list and let Next do the crossing.
- **Pass `pagination: false` to the `payload.find()` behind `generateStaticParams`.**
  Payload's `find` defaults to `limit: 10`. Without it a collection of hundreds
  prerenders its first ten pages and serves the rest through `dynamicParams` — green
  build, `●` in the route table, every page working, nobody any the wiser. The dev
  fixtures are too small to reproduce it, so the rule has to catch it.
- Apply the same visibility filter the page applies (`publishedAt <= now` for news): a
  prerendered page is a file written at build time, so anything scheduled must be left
  out and left to `dynamicParams`.
- **Never `export const dynamic = 'force-dynamic'`.** It opts the route out of the
  full-route cache and disables `revalidate`, so every visit is a function invocation plus
  a database round-trip plus a Payload init. If a page seems to need it, say why rather
  than reaching for it.

#### `revalidate` is a staleness floor, in both directions

`publishedAt <= now` is evaluated when a page is *rendered*, not when it is *requested*,
and a `notFound()` is cached exactly like a 200 — the full-route cache stores the 404
response with the route's `revalidate`:

```
$ curl -sI localhost:3000/frettir/framtidar-frett-2027
HTTP/1.1 404 Not Found
x-nextjs-cache: HIT
Cache-Control: s-maxage=300, stale-while-revalidate=31535700
```

So the request that crosses a boundary **gets the stale answer** and only triggers the
regeneration; the request after it gets the fresh one. Crossing a date therefore costs
one revalidation window **plus one throwaway request**, and on a site with this little
traffic that second request can be a long time coming.

This cuts both ways, and the second direction is the one to worry about:

- **Publishing by date is late.** An article whose date passes keeps 404ing for the
  window, and the first request afterwards still gets the cached 404.
- **Unpublishing by date does not work.** An article moved back into the future — or
  otherwise pulled — **stays publicly readable, and stays listed on the index**, for the
  window plus a request. `publishedAt` is not an embargo and not a takedown.

On-demand revalidation (svef/www#67) fixes the half of this that involves a save:
every collection and global that feeds a public page has `afterChange`/`afterDelete`
hooks (`src/payload/hooks/`) that flush the pages it appears on, so **an editor's save —
including moving a date into the future, or deleting — is live on the next request.**
It cannot help with a date that simply *arrives*: no hook fires then, so a scheduled
article still appears one window plus a request after its date. Do not lean on
`publishedAt` for anything that has to go live at a particular moment.

Two rules for keeping the hooks honest:

- **A page that starts reading a collection or global must be added to its entry in
  `src/payload/hooks/paths.ts`**, and a new collection must go in that map or in its
  `NOT_PUBLIC` list (a test enforces the second half, not the first). A missing entry
  fails silently: the save works and the page stays stale for the window.
- **Revalidate the directory path, never the public one.** The cache is keyed on the
  path a page was rendered at, which is the Icelandic directory: the English news index
  is cached as `/en/frettir`, and `/en/news` (a proxy rewrite) has no entry to flush.
  This is the one place `localePath()` is wrong, and a test rejects English page names.

## The local gate

Run before opening a PR:

```bash
npm run typecheck && npm run lint && npm run test:ci && npm run build
npm run e2e          # where the change touches rendered pages
```

**`npm run build` and `npm run e2e` both need a running, seeded local database**
(README, "Development fixtures"). The build is not exempt: public pages are prerendered,
and prerendering a page that reads Payload means connecting to Postgres at build time. A
stopped or unseeded database fails the build with a connection error from deep inside
Payload, which reads like a code problem and is not one — start the database and seed it.

`npm run e2e` builds the app and serves it itself. It covers every public route in both
locales; a new page belongs in the `PAGES` table in `e2e/pages.ts`, or in `DYNAMIC_ROUTES` with a
spec of its own if it has a dynamic segment — a test enumerates the filesystem and
fails if you forget.

It is a **route-level** net: it checks a page loads, is accessible, has a sound
heading outline and links only to real routes. It does **not** assert page copy
beyond the `<h1>` and the presence of a content body. Content assertions
belong with the PR that builds the page. See the README for the full list of what it
does not cover, and for the three tracked-exception allowlists.

CI runs the same checks. **CI is not a required check** — `dev` has no branch
protection and the repo has no rulesets, so a red run does not block a merge. Local
verification is the gate; that is not a figure of speech.

## Git and pull requests

- Branch from **`dev`**. One issue ↔ one PR, squash-merged.
- **Exception, until launch:** while the site is not live, redesign work (#121) does not go
  through pull requests. Each issue is built in its own worktree and branch, then the
  maintainer's integrating session rebases it onto `dev` and pushes, so every change shows on
  dev.svef.is as it lands. The local gate still applies before anything reaches `dev`.
- Commit messages and PR descriptions are plain and descriptive. **No AI attribution** in
  commits or PR text.
- PR descriptions say what a human should verify. For UI changes, **describe what you checked
  at desktop and mobile widths** — which routes, which widths, what you compared against, and
  what you found. Don't commit screenshots or push them to a side branch; the description is
  the record.
- **Search existing issues before filing** — follow-ups belong on the board, not in a comment.

## Working as an agent in this repo

- Work in a **git worktree per issue** (`_work/www-<issue>`), never in a shared checkout.
  **Never `git stash`** — the stash is shared.
- Move the issue on the project board as you go: starting → In progress, PR open → In review.
- **Never merge.** A person merges, and sets the issue Done.
- **During the redesign (#121):** commit on your issue branch in your worktree, but **do not
  push, open a PR, or touch `dev`** — the integrating session does that. Only one agent at a
  time changes the Payload schema, since every worktree shares the local database.
- **Every branch pushed to GitHub gets a Vercel preview build, and every build runs
  `npm run migrate` (`vercel.json`) against the Preview environment's database — which is
  currently the production database, deliberately.** So pushing *any* branch that carries a
  new migration applies it to production. **Until launch, migrations are approved in
  advance** (the maintainer's standing decision, #121): every piece of content on the site is
  a placeholder, so there is nothing to lose. Still, migrations reach production only through
  `dev` — never push a side branch "for safekeeping". After launch, a migration needs the
  maintainer's explicit OK before anything carrying it is pushed.
- **While `dev` and `main` share a database, only additive migrations go through `dev`.**
  `main` still runs the old code against the same tables, so a migration that drops or
  renames a column `main` still declares breaks production. Drops and renames wait for the
  cutover (#35 lists the ones held back).
- Run the full local gate before pushing.
- If you're blocked, stop and say precisely what and why. Don't improvise around it.
- Report what you actually did, including what didn't work.

## Planning

The plan of record is **GitHub issues** on this repo plus the
[SVEF web project board](https://github.com/orgs/svef/projects/2) — not documents.
Labels: `area:*`, `size:*`, `blocked`, `redesign`. Milestones: `v1 - full-site launch`, `v2 - member portal`.
Decisions are recorded as a comment on the issue they affect.
