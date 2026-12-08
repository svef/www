import { cache } from 'react'
import { getPayload, publicReadArgs } from '@/lib/payload'
import type { Locale } from '@/lib/i18n'
import { getCeremony } from './awards'
import {
  toAwardsMeta,
  toHomeSettings,
  type Copy,
  type HomePageAllLocales,
  type HomeSettings,
} from './home-mapping'

/**
 * Reading the home page's copy.
 *
 * The page reads two sources: the `home-page` global for the copy and whether the events
 * section shows, and `events` (through `./events`) for the posters. A section the global
 * turns off costs no query at all.
 */

export type { Copy, HomeSettings, Lines } from './home-mapping'

/** How many posters the events zig-zag draws, at most (the export's grid holds four). */
export const HOME_EVENT_COUNT = 4

/**
 * The copy on the home page, resolved for a locale. The global is the only source: what
 * an editor has not written is `null`.
 *
 * Cached per request. `depth: 0`: nothing on the global is a relationship that the page
 * still reads.
 */
export const getHomeSettings = cache(async function getHomeSettings(
  locale: Locale,
): Promise<HomeSettings> {
  const payload = await getPayload()
  const doc = (await payload.findGlobal({
    slug: 'home-page',
    ...publicReadArgs,
    depth: 0,
  })) as unknown as HomePageAllLocales
  return toHomeSettings(doc, locale)
})

/**
 * The date · venue line of the Web Awards section: the ceremony the awards page announces
 * when the CMS has one, else the line written in the global.
 */
export const getAwardsMeta = cache(async function getAwardsMeta(
  locale: Locale,
): Promise<Copy | null> {
  const [ceremony, settings] = await Promise.all([getCeremony(locale), getHomeSettings(locale)])
  return toAwardsMeta(ceremony, locale, settings.awardsMeta)
})
