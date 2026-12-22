# svef.is

Website for **SVEF — Samtök vefiðnaðarins** (the Icelandic Web Industry Association).
Public brand site + self-hosted CMS. Bilingual (Icelandic-first, English).

> Repo history note: `main` is a fresh start (Aug 2026). The previous multi-site
> `www` scaffold (2017–2018) is preserved on the **`archive`** branch.

## Stack

- **Next.js 16** (App Router) + **React 19**, TypeScript strict
- **Payload CMS 3** embedded (admin at `/admin`, API at `/api`)
- **Neon Postgres** via `@payloadcms/db-postgres`
- **Cloudflare R2** media storage via `@payloadcms/storage-s3`
- **Mantine v8 + CSS Modules (SCSS)** — no Tailwind
- **Vitest + Testing Library + Playwright + axe** (a11y-first)
- Hosting: **Vercel**

## Getting started

```bash
npm install                  # also generates src/payload-types.ts (postinstall)
cp .env.example .env.local   # fill in Neon + R2 + PAYLOAD_SECRET
                             # (local-only setup: see "Development fixtures")
npm run dev                  # site + Payload admin at /admin
```

`src/payload-types.ts` is generated and gitignored, and the app imports it, so
`npm install` writes it via `postinstall` — that is what keeps a fresh checkout,
CI and a deploy able to typecheck. Re-run `npm run generate:types` after
changing a collection or a global.

## Scripts

| Script | What |
|---|---|
| `dev` / `build` / `start` | Next.js |
| `typecheck` | `tsc --noEmit` |
| `test` / `test:ci` | Vitest (watch / run + coverage) |
| `e2e` / `e2e:a11y` | Playwright (+ axe sweeps) |
| `generate:types` / `generate:importmap` | Payload codegen |
| `seed:dev` | Fill a **local** database with development fixtures (see below) |
| `awards:bucket` | Create the awards uploads bucket if missing and apply its CORS rule (see "Awards uploads") |
| `awards:generate` / `awards:migrate` / `awards:seed` | Awards submission database: generate SQL from the schema / apply it / upsert the 2026 edition and categories (see below) |
| `awards:seed-volume` | Fill a separate local database, `svef_awards_volume`, with a realistic awards volume (about 300 projects, 150 accounts) for timing pages (see "Awards database") |
| `awards:grant-superadmin -- <email>` | Make an existing account a super admin in whatever `AWARDS_DATABASE_URL_UNPOOLED` points at (see "Admin roles") |

## Awards database

The awards submission system keeps its data in a **separate Postgres database**
(Drizzle + `drizzle-kit`, not Payload; Payload never imports it). Code lives in
`src/lib/awards/db/`: `schema.ts` (all tables), `migrations/` (generated SQL plus
the hand-written append-only trigger for `entry_event`), `seed.ts`, `client.ts`
(server-only `getAwardsDb()`).

```bash
# once: create the database next to Payload's, in the local Postgres container
docker exec svef-pg psql -U svef -d postgres -c 'create database svef_awards'
# .env.local (see .env.example): AWARDS_DATABASE_URL and AWARDS_DATABASE_URL_UNPOOLED,
# e.g. postgresql://svef:svef@localhost:5433/svef_awards

npm run awards:migrate       # apply pending migrations (safe to re-run)
npm run awards:seed          # upsert the 2026 edition, group, 18 categories, exclusion
```

After changing `schema.ts`, run `npm run awards:generate -- --name <what_changed>`
and commit the SQL it writes. `awards:migrate` runs in the Vercel build right after
Payload's `migrate`, and `awards:seed` right after that, so every deploy upserts the
edition and categories from `src/lib/awards/data/categories-2026.json`. **That file is the
source of truth for names, prices and dates:** change a price there, not in the database, or
the next deploy puts the file's value back. Prices already locked on submitted entries are
stored on the entry and are not touched. `terms_version` is left alone. The
smoke test `src/lib/awards/db/db.test.ts` migrates and seeds whatever
`AWARDS_DATABASE_URL` points at, and skips when it is unset.

### A realistic volume, for timing

`npm run awards:seed-volume` drops and recreates a database of its own on the same local
server, `svef_awards_volume`, migrates and seeds it, and fills it with about 300 projects
across every category and status (20 of them with no category yet), 150 accounts,
collaborators, answers, open requests and some 3,000 events. It never writes to the database
`AWARDS_DATABASE_URL` names, so the unit tests and the e2e suite are unaffected, and it
refuses to run on Vercel or against a host that is not this machine. `AWARDS_VOLUME_SCALE=10`
multiplies everything, for a headroom check. Serve a production build against it:

```bash
npm run awards:seed-volume
npm run build
AWARDS_DATABASE_URL=postgresql://svef:svef@localhost:5433/svef_awards_volume \
  AWARDS_TEST_SESSION=1 npx next start --port 3200
# act as its super admin with the cookie awards-test-user=<id of vol-000@example.test>
docker exec svef-pg psql -U svef -d postgres -c 'drop database svef_awards_volume'  # when done
```

At this volume (and at ten times it) every admin and portal query runs in well under
20 ms, and every page answers in under 70 ms locally (November 2026).

## Admin roles

Two roles open the admin (Stjórnborð): `admin` and `superadmin`. A super admin can do
everything an admin can; the difference is that admins cannot manage super admins. An admin
cannot change a super admin's roles and cannot grant super admin, and nothing in the
interface grants or removes it. So there is always someone admins cannot demote, and the
admin cannot end up with nobody in it. Admins grant and remove the regular `admin` role on a
user's page; nobody can remove their own.

Super admin is set from the command line, for an account that already exists (sign up
first). It is idempotent and logs a `role_granted` event with no actor:

```bash
npm run awards:grant-superadmin -- someone@example.com
```

It writes to whatever `AWARDS_DATABASE_URL_UNPOOLED` (or `AWARDS_DATABASE_URL`) points at,
and prints the host it used.

## CMS media

Payload's media collection (everything uploaded in the admin) lives in a Cloudflare R2 bucket
served from its custom domain, `assets.svef.is`, where Cloudflare's Image Transformations resize
it on request. The same setup as the other Payload sites. Code: `mediaStorage` in
`src/payload.config.ts`, `src/lib/cloudflare-image.ts` and the global `next/image` loader in
`src/lib/image-loader.ts`.

- **Uploads go straight from the browser to R2** (`clientUploads`), not through a Vercel
  function, which caps a request body at 4.5 MB.
- **Payload's `url` field is the asset-domain URL** (`https://assets.svef.is/media/<file>`), so
  every reader of `media.url` gets a URL Cloudflare can transform. No sizes are generated on
  upload; `next/image` asks Cloudflare for the widths it needs.
- **Locally, with no `R2_*` variables, storage is off**: uploads go to `media/` (gitignored) and
  Payload serves them at `/api/media/file/<file>`, unresized.

Setup, once, in Cloudflare:

1. An R2 bucket, with `assets.svef.is` connected under Settings, Custom Domains (Cloudflare adds
   the proxied DNS record; svef.is is a Cloudflare zone). Leave the `r2.dev` URL off.
2. Transformations enabled for the svef.is zone (Images, Transformations), with `assets.svef.is`
   listed under Sources.
3. An R2 API token with object read and write on this bucket only.
4. A CORS policy on the bucket allowing every origin the admin is opened at. The site is
   served at `www.svef.is` (`svef.is` redirects there), so `www` must be listed:

```json
[
  {
    "AllowedOrigins": [
      "https://www.svef.is",
      "https://svef.is",
      "https://dev.svef.is",
      "http://localhost:3000"
    ],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

Then on Vercel (Production and Preview): `R2_ENDPOINT` (`<account id>.r2.cloudflarestorage.com`),
`R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `NEXT_PUBLIC_ASSET_URL`
(`https://assets.svef.is`), and `NEXT_PUBLIC_IMAGE_TRANSFORMS=on` once step 2 is done. Until
then images are served full size; with it on too early, every `/cdn-cgi/image/...` URL 404s.
`NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.

## Awards uploads

Entrants' presentation images go to a **private** S3-compatible bucket, separate from the
public media bucket. The browser uploads straight to it with a presigned `PUT` (nothing is
proxied through Vercel); the server then reads the object, checks the real type from its magic
bytes, the size (at most 10 MB) and the dimensions (exactly 1080 × 1080), and marks the
`entry_file` row `available` or `rejected` (and deletes the object). Previews, for the entrant
and for staff, are short-lived presigned `GET` URLs. Code: `src/lib/awards/files/`. A daily
cron (`/api/awards/cron/file-cleanup`, `CRON_SECRET` as for the other crons) rejects uploads
that stayed `pending` for over an hour and deletes their objects.

Configuration (`.env.example`): `AWARDS_R2_ENDPOINT` (R2: `https://<account id>.r2.cloudflarestorage.com`),
`AWARDS_R2_BUCKET`, `AWARDS_R2_ACCESS_KEY_ID`, `AWARDS_R2_SECRET_ACCESS_KEY`; the region is `auto`.
The R2 API token needs object read and write on this bucket only.

**CORS rule the bucket needs** (R2 dashboard, bucket, Settings, CORS policy), since the browser
PUTs from the site's origin. List every origin that serves the form (production, previews you
test on). Production is `www.svef.is`, since `svef.is` redirects there: without it every upload
on the live site is refused before a byte is sent, the entrant sees "could not be uploaded", and
the daily sweep later marks the attempt rejected. `npm run awards:bucket` applies this same rule
when pointed at R2:

```json
[
  {
    "AllowedOrigins": ["https://www.svef.is", "https://svef.is", "https://dev.svef.is"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

**Locally**, use MinIO (its Docker Hub image is gone; Chainguard's build is the same server):

```bash
docker run -d --name svef-minio -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=svefminio -e MINIO_ROOT_PASSWORD=svefminio-secret \
  cgr.dev/chainguard/minio:latest server /data --console-address :9001
# .env.local
AWARDS_R2_ENDPOINT=http://localhost:9000
AWARDS_R2_BUCKET=svef-awards-dev
AWARDS_R2_ACCESS_KEY_ID=svefminio
AWARDS_R2_SECRET_ACCESS_KEY=svefminio-secret
npm run awards:bucket        # creates the bucket; MinIO allows every origin itself
```

`npm run e2e` needs this container running, like Postgres (the upload specs skip when
`AWARDS_R2_ENDPOINT` is unset); CI starts one. Quit it when you are done (`docker rm -f svef-minio`).

## Development fixtures

Every content table starts empty, so nothing that reads from Payload can be looked
at until something is in the database. `npm run seed:dev` fills a local database
through Payload's Local API.

**1. Start a local Postgres.** Any Postgres 17 on your machine works; the quickest
is a container:

```bash
docker run -d --name svef-postgres -p 5433:5432 \
  -e POSTGRES_USER=svef -e POSTGRES_PASSWORD=svef -e POSTGRES_DB=svef \
  postgres:17-alpine
```

(If you already have something on 5432, keep the `5433:5432` mapping below.)

**2. Point `.env.local` at it.** `.env.example` ships these empty because the
deployed environments use Neon; for local work set both to the same URL:

```bash
DATABASE_URL=postgresql://svef:svef@localhost:5433/svef
DATABASE_URL_UNPOOLED=postgresql://svef:svef@localhost:5433/svef
PAYLOAD_SECRET=$(openssl rand -hex 32)
```

R2 variables can stay empty — the fixtures create no uploads.

**3. Seed.**

```bash
npm run seed:dev
```

There is no separate migration step **locally**: the Postgres adapter pushes the
schema from the collection definitions on first connect, so an empty database is
created and filled in one run. If `DATABASE_URL` is unset the script stops with
`DATABASE_URL is not set — nothing to seed.`

A hosted database is the other way round: `push` is off on Vercel, and the schema
arrives through a migration that `npm run migrate` applies before the build. Add
one with `npm run migrate:create <name>` whenever a collection changes.

`payload migrate` runs the files in `src/migrations/` in **filename order** (it
sorts the directory; the order in `index.ts` is not used), so `npm run migrate`
works on an empty database only if that order is dependency-safe. Two rules follow:
never rename a migration that has reached a hosted database (Payload records them
by name and would run it again), and keep hand-edits to old ones idempotent.
`20261008_000000_submissions` sorts before `20261008_035238_initial` for historical
reasons, so it creates `payload_migrations` itself (see the comment in the file).
To check that the migrations still describe the schema, run `npm run migrate:create check`
against a scratch database: it should say "No schema changes detected" (answer
no to the prompt; delete anything it generated).

It is idempotent — re-running updates the same rows rather than adding new ones —
and it refuses to run against any host that is not local (`localhost`, `127.0.0.1`,
`::1`, `db`, `postgres`, `db.localtest.me`); anything else is rejected before a
single write.

To mean a remote database, name it:

```bash
SEED_REMOTE_HOST=ep-something.eu-central-1.aws.neon.tech npm run seed:dev
```

A hostname rather than a boolean on purpose. A flag set to `1` and forgotten
still lets a stray `npm run seed:dev` overwrite whatever database happens to be
configured; a hostname only ever matches the one database someone meant, and
has to be written out each time. The copy lives in
`src/scripts/seed-data.ts` and is transcribed from the Claude Design export that is
the design of record, so what renders locally matches the design rather than
invented placeholder text.

These are **fixtures, not content.** Real content entry is a separate piece of work.
Uploads are skipped entirely (R2 is not provisioned), and English is seeded only
where the export actually has English, so the `is` → `en` fallback is exercised.

## End-to-end tests

`npm run e2e` runs the Playwright suite in `e2e/`: a smoke pass over every public
route in both locales (200, one `<h1>`, a content body, no console errors), a
heading-outline check, locale-routing assertions, a nav label → href contract,
internal-link integrity, the news article route, keyboard operability (skip link,
gallery lightbox), a check that the route table matches the filesystem, and
`e2e/a11y/` — axe sweeps against `wcag2a` / `wcag2aa` / `wcag21a` / `wcag21aa`,
including the gallery lightbox in its **open** state. `npm run e2e:a11y` runs only
the sweeps.

It needs the same **seeded local database** as `npm run dev` (see above).
Playwright builds the app and serves it on port `3100` itself — override with
`PLAYWRIGHT_PORT`, or set `PLAYWRIGHT_TEST_BASE_URL` to test an already-running app
(a preview deployment, say) and the build/start is skipped entirely.

```bash
npx playwright install chromium   # once
npm run e2e
```

A local run always builds the current tree. To point it at a server you started
yourself on the same port, set `PLAYWRIGHT_REUSE_SERVER=1` — without it, a stale
server is not silently reused, because a green run against someone else's build
proves nothing about your change.

### What these tests do NOT cover

The suite is a **route-level regression net**, and it is worth being plain about the
ceiling so it is not trusted further than it deserves:

- **No copy is asserted.** A page must render its expected `<h1>` and at least one
  `<section>` or `<article>` — enough to catch a gutted page — but nothing checks
  what it says. Replace every paragraph with lorem ipsum and the suite stays green.
- **No layout or visual checks.** No snapshots, no visual regression.
- **Link targets are checked for existence, not correctness.** A link is verified to
  resolve to a route the site has; that it is the *right* route is only pinned where
  `locale-routing.spec.ts` or `links.spec.ts` says so explicitly.
- **Chromium only, desktop only.** No Firefox, WebKit or mobile viewport.
- **No form submission**, and no authenticated or `/admin` surface.
- **Only one article is visited.** `article.spec.ts` takes the first card on the
  news index; it does not sweep every article, and it does not cover the
  `EmptyState` (the fixtures always have news) or the `publishedAt <= now` filter.

That is a deliberate scope. Per-page content assertions belong with the PR that
builds the page.

### Adding a route

A new page under `src/app/(app)/[locale]/` belongs in the `PAGES` table in
`e2e/pages.ts`, and `routes.spec.ts` fails if you forget — it walks the app
directory in both directions, so it also catches a `PAGES` entry whose page has
been deleted.

A route with a **dynamic segment** cannot be a fixed path, so it is declared in
`DYNAMIC_ROUTES` instead and covered by a spec of its own that resolves a real
value at runtime (`article.spec.ts` does this for `/frettir/[slug]`, taking the
first card on the news index rather than hard-coding a fixture slug). Declaring it
is not optional either: an undeclared dynamic shape is treated as a dead link.

### Tracked exceptions

Three allowlists, all the same shape and all carrying the same bargain — an entry
names the issue that will remove it, and a guard test asserts the problem **still
reproduces**, so fixing the issue turns the suite red until the entry is deleted.
An exclusion cannot quietly outlive its reason.

| File | Holds |
|---|---|
| `e2e/a11y/known-issues.ts` | Accepted axe violations, scoped to one rule, the specific elements that produce them, and an exact node count per URL (`#34`) |
| `e2e/known-links.ts` | Links that are knowingly dead — placeholders for pages not yet built (`#19`, `#20`, `#26`, `#23`) |
| `e2e/known-console-errors.ts` | Accepted console errors — currently empty |

Anything outside these fails the run. The mechanism works: entries for `#59` (the
lightbox close button), `#24` (news card self-links) and `#60` (the RSC prefetch
404 on English pages) were deleted when those issues landed, because their guard
tests went red and said so.

### CI

`.github/workflows/ci.yml` runs the suite as a second job on every pull request.
**It is not a required check**: `dev` has no branch protection rule and the repo has
no rulesets, so a red run does not block a merge. Making it required is a repository
settings change that has not been done.

## Localization

Icelandic is served at the root (`/`); English lives under `/en`. Routing is handled
in [`src/proxy.ts`](src/proxy.ts) (Next 16 Proxy) rewriting to an internal `[locale]`
segment. Payload content uses field-level localization (IS default, EN fallback).
Winner archives, press, and bylaws are Icelandic-only (see planning docs).

## Structure

```
src/
  app/(app)/[locale]/   # public site (is | en)
  app/(payload)/        # Payload admin + API
  payload/              # collections, globals, config
  lib/                  # payload client, i18n, bylaws, theme
  styles/               # global SCSS + design tokens
```

## Not yet wired (next steps)

- **Design system** — translate the exported design into `src/styles/tokens.scss` +
  the Mantine theme, then build real components (current chrome is placeholder).
- **Storybook** — planned (`@storybook/nextjs-vite` + a11y addon); init pending.

## Bylaws

The bylaws (Lög SVEF) on `/um-svef` are fetched at build time from the README of the
public [`svef/Laws`](https://github.com/svef/Laws) repository, which is the association's
single source of truth for them. This repo deliberately keeps no second copy. A GitHub
Action on `svef/Laws` pings a Vercel Deploy Hook, so editing the bylaws rebuilds the site.

- **The source URL is not configurable.** It is pinned to the `HEAD` ref of `svef/Laws` in
  `src/lib/bylaws.ts`. `HEAD` follows whatever that repo's default branch is (it is
  `master`), so it is self-correcting. Do not add an environment override: a stale value in
  a hosting dashboard is exactly how this page silently broke.
- **A failed fetch fails the build, on purpose.** A page that quietly renders without the
  association's governing document is worse than a build that fails.
- **Transient failures are retried** (3 attempts, 500 ms linear backoff), because
  `raw.githubusercontent.com` is unauthenticated and rate-limits by IP, and Vercel build IPs
  are shared. A 404/410 is not retried — it means the source moved, and should fail fast.
- **`BYLAWS_ALLOW_DEGRADED=1` is the escape hatch**, off by default. During a GitHub
  incident, set it to unblock an unrelated deploy: the build warns instead of failing, and
  the page renders a visible notice linking to `svef/Laws` in place of the text. Unset it as
  soon as the incident is over.

Planning docs live outside this repo in the personal working tree (`.local/svef/`).
