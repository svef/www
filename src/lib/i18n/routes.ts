import type { Locale } from './index'

/**
 * The public name of each page, per language.
 *
 * The key is the name on disk under `src/app/(app)/[locale]/`, which stays
 * Icelandic — renaming directories would be churn for no gain, and the proxy
 * rewrites the English form onto them. Only the URL a reader sees changes.
 *
 * The English names are the ones the interface already uses for these pages, so
 * the address bar and the navigation agree: the nav says "Web Awards" and the
 * URL says `/en/web-awards`.
 */
export const ROUTE_SEGMENTS = {
  vefverdlaunin: { is: 'vefverdlaunin', en: 'web-awards' },
  vidburdir: { is: 'vidburdir', en: 'events' },
  frettir: { is: 'frettir', en: 'news' },
  'um-svef': { is: 'um-svef', en: 'about' },
  stjorn: { is: 'stjorn', en: 'board' },
  'log-svef': { is: 'log-svef', en: 'bylaws' },
  'spurt-og-svarad': { is: 'spurt-og-svarad', en: 'faq' },
  myndir: { is: 'myndir', en: 'photos' },
  skraning: { is: 'skraning', en: 'membership' },
  'hafa-samband': { is: 'hafa-samband', en: 'contact' },
  innsendingar: { is: 'innsendingar', en: 'submissions' },
  // Nominating someone, or yourself, for the awards jury.
  domnefnd: { is: 'domnefnd', en: 'jury' },
  // The signed-in portal: everyone's own pages, and the admin (Stjórnborð) for SVEF.
  'minar-sidur': { is: 'minar-sidur', en: 'my-pages' },
  stjornbord: { is: 'stjornbord', en: 'admin' },
  // Awards accounts (svef/www#158).
  nyskraning: { is: 'nyskraning', en: 'sign-up' },
  innskraning: { is: 'innskraning', en: 'sign-in' },
  'gleymt-lykilord': { is: 'gleymt-lykilord', en: 'forgot-password' },
  'endurstilla-lykilord': { is: 'endurstilla-lykilord', en: 'reset-password' },
  'stadfesta-netfang': { is: 'stadfesta-netfang', en: 'verify-email' },
} as const

/** A sub-page's name per language, and the names of the sub-pages under it. */
export interface NestedName {
  is: string
  en: string
  children?: Readonly<Record<string, NestedName>>
}

/**
 * Names *under* a page, per language, for the pages that have fixed sub-pages
 * (`/is/minar-sidur/verkefni/nytt` ↔ `/en/my-pages/projects/new`). Keyed on the parent's
 * directory name, then on each child's Icelandic name, as deep as the sub-pages go.
 *
 * A segment that names no sub-page at its level (a project id, a token) is data, not a
 * name: it and everything after it travel untouched.
 */
export const NESTED_SEGMENTS: Readonly<
  Partial<Record<RouteKey, Readonly<Record<string, NestedName>>>>
> = {
  'minar-sidur': {
    verkefni: { is: 'verkefni', en: 'projects', children: { nytt: { is: 'nytt', en: 'new' } } },
    adgangur: { is: 'adgangur', en: 'account' },
    // Accepting an invitation to edit a project (svef/www#165): `/is/minar-sidur/bod/<token>`.
    bod: { is: 'bod', en: 'invite' },
  },
  stjornbord: {
    verkefni: { is: 'verkefni', en: 'projects' },
    beidnir: { is: 'beidnir', en: 'requests' },
    notendur: { is: 'notendur', en: 'users' },
    domnefnd: { is: 'domnefnd', en: 'jury' },
    verkfaeri: { is: 'verkfaeri', en: 'tools' },
  },
}

/**
 * Pages that are built but switched off: they answer 404, and every link,
 * nav item and sitemap entry that points at them is dropped.
 *
 * On hold for now: the Web Awards page for more design work (svef/www#128), the
 * membership sign-up while membership is re-thought (svef/www#106), and the FAQ
 * until it has questions worth answering. This is the one switch — the pages,
 * components, collections and forms all stay, so un-hiding a page is a one-line
 * change: remove its key here. Everything else (the 404 in the page, the nav,
 * footer, home page, sitemap, Open Graph cards and the e2e route sweep) follows
 * from this set, so nothing else needs touching.
 *
 * svef/www#111 may later move this switch into the CMS; if so this set is the
 * place to read it from, and `isHiddenPage` stays the only thing callers use.
 */
export const HIDDEN_PAGES: ReadonlySet<RouteKey> = new Set<RouteKey>([
  'vefverdlaunin',
  'skraning',
  'spurt-og-svarad',
])

/**
 * Pages that stay up but are not linked to: every link, nav item and sitemap entry that
 * points at them is dropped, and the page itself still answers at its URL, so a link
 * already shared keeps working.
 *
 * Today the jury nomination form, held back for now (2026-12-10), and the photos page,
 * which has no galleries yet. Un-linking ends with removing the key here.
 */
export const UNLINKED_PAGES: ReadonlySet<RouteKey> = new Set<RouteKey>(['domnefnd', 'myndir'])

/** Whether the page with this directory name is currently left unlinked. */
export function isUnlinkedPage(key: RouteKey): boolean {
  return UNLINKED_PAGES.has(key)
}

/** Whether the page with this directory name is currently switched off. */
export function isHiddenPage(key: RouteKey): boolean {
  return HIDDEN_PAGES.has(key)
}

/**
 * Whether a path or href points at a hidden page, or at anything beneath one.
 *
 * Takes the path in either language, with or without a locale prefix, so it
 * works on the hrefs the site actually renders (`/en/web-awards`, `/skraning`)
 * as well as on directory names. A query string, hash or absolute URL is not a
 * concern of the caller's: only the first path segment is read. External and
 * `mailto:` links are never hidden pages.
 */
export function isHiddenPath(path: string): boolean {
  const key = pageKeyOf(path)
  return key !== undefined && isHiddenPage(key)
}

/**
 * Whether a link to this path should be left out: the page is switched off
 * (`HIDDEN_PAGES`) or left unlinked (`UNLINKED_PAGES`). Same path rules as `isHiddenPath`.
 */
export function isUnlinkedPath(path: string): boolean {
  const key = pageKeyOf(path)
  return key !== undefined && (isHiddenPage(key) || isUnlinkedPage(key))
}

/** The directory name a site path's first segment names, or undefined. */
function pageKeyOf(path: string): RouteKey | undefined {
  if (!path.startsWith('/')) return undefined
  const [, first = '', second = ''] = path.split(/[?#]/)[0].split('/')
  const segment = first === 'is' || first === 'en' ? second : first
  return toInternalSegment(segment)
}

/** Drops the entries whose `href` points at a hidden or unlinked page. */
export function withoutHiddenLinks<T extends { href: string }>(links: readonly T[]): T[] {
  return links.filter((link) => !isUnlinkedPath(link.href))
}

/** The directory name on disk, which is also the Icelandic public name. */
export type RouteKey = keyof typeof ROUTE_SEGMENTS

/**
 * Every public name back to its directory, in every language.
 *
 * Built once rather than searched each time, and it holds the Icelandic names
 * too, so a path that is already internal maps to itself.
 */
const TO_INTERNAL: ReadonlyMap<string, RouteKey> = new Map(
  (Object.keys(ROUTE_SEGMENTS) as RouteKey[]).flatMap((key) =>
    Object.values(ROUTE_SEGMENTS[key]).map((name) => [name, key] as const),
  ),
)

/** The directory a public segment belongs to, or `undefined` if it names no page. */
export function toInternalSegment(segment: string): RouteKey | undefined {
  return TO_INTERNAL.get(segment)
}

/** What a page is called in `locale`. Unknown segments are returned untouched. */
export function toPublicSegment(segment: string, locale: Locale): string {
  const key = toInternalSegment(segment)
  return key ? ROUTE_SEGMENTS[key][locale] : segment
}

/** The child of `level` that `segment` names, in any language, as [directory name, names]. */
function findChild(
  level: Readonly<Record<string, NestedName>> | undefined,
  segment: string,
): [string, NestedName] | undefined {
  if (!level) return undefined
  for (const [internal, names] of Object.entries(level)) {
    if (names.is === segment || names.en === segment) return [internal, names]
  }
  return undefined
}

/**
 * Walks the sub-page names after `key`, mapping each known one with `pick` and stopping at
 * the first segment that names nothing (an id), which is kept with the rest as it came.
 */
function mapNested(
  key: RouteKey,
  rest: readonly string[],
  pick: (internal: string, names: NestedName) => string,
): string[] {
  const out: string[] = []
  let level = NESTED_SEGMENTS[key]
  let i = 0
  for (; i < rest.length; i++) {
    const found = findChild(level, rest[i])
    if (!found) break
    out.push(pick(found[0], found[1]))
    level = found[1].children
  }
  return [...out, ...rest.slice(i)]
}

/**
 * The segments of a path (after the locale), with the page name and any known
 * sub-page names written in `locale`. Segments that name nothing are returned
 * as they came, so `['minar-sidur', 'verkefni', '<uuid>']` keeps its id.
 */
export function toPublicSegments(segments: readonly string[], locale: Locale): string[] {
  const [head, ...rest] = segments
  if (head === undefined) return []
  const key = toInternalSegment(head)
  if (!key) return [...segments]
  return [ROUTE_SEGMENTS[key][locale], ...mapNested(key, rest, (_, names) => names[locale])]
}

/** The same path as directory names on disk: what the proxy rewrites onto. */
export function toInternalSegments(segments: readonly string[]): string[] {
  const [head, ...rest] = segments
  if (head === undefined) return []
  const key = toInternalSegment(head)
  if (!key) return [...segments]
  return [key, ...mapNested(key, rest, (internal) => internal)]
}
