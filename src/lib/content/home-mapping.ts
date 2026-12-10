import type { Locale } from '@/lib/i18n'
import { formatLongDate } from '@/lib/dates'
import type { AllLocales } from '@/lib/localized'
import type { HomePage } from '@/payload-types'
import { localesOf, toCopy, toLines, type Copy } from './page-text-mapping'

/**
 * Shaping the `home-page` global.
 *
 * Pure, for the same reasons as `./awards-mapping.ts`: `./home.ts` owns the Payload read
 * and calls in here, so the re-typing a `locale: 'all'` read forces happens in one place
 * and what an unsaved global means is unit tested without a database.
 *
 * The global is the only source of the page's copy. A field empty in both languages is
 * `null` (an empty list for the line-by-line headings), and the page leaves it out.
 */

export type { Copy } from './page-text-mapping'

type Group<T> = { [K in keyof T]?: AllLocales<string> } | null | undefined
type Rows = AllLocales<{ id?: string | null; text?: string | null }[]>

/** The `home-page` global as a `locale: 'all'` read actually returns it. */
export type HomePageAllLocales = Omit<
  HomePage,
  | 'heroLines'
  | 'heroPrimaryLabel'
  | 'heroSecondaryLabel'
  | 'introBand'
  | 'awardsSection'
  | 'eventsSection'
  | 'aboutSection'
> & {
  heroLines?: Rows
  heroPrimaryLabel?: AllLocales<string>
  heroSecondaryLabel?: AllLocales<string>
  introBand?: Group<{ text: string }>
  awardsSection?:
    | (Group<{ meta: string; teaser: string; openLinkLabel: string }> & { lines?: Rows })
    | null
  eventsSection?: Group<{ heading: string; lead: string; linkLabel: string }>
  aboutSection?: Group<{ heading: string; text: string; linkLabel: string }>
}

/** A heading set one line per row, and the language it is in. */
export type Lines = { lines: string[]; locale: Locale; lang: Locale | undefined }

export type HomeSettings = {
  /** The headline, one entry per line. Empty when nothing is written. */
  hero: Lines
  primaryLabel: Copy | null
  /** The first button's target as the editor typed it; resolved per locale by the page. */
  primaryLink: string | null
  secondaryLabel: Copy | null
  secondaryLink: string | null
  /** The statement in the intro band. */
  introText: Copy | null
  awardsLines: Lines
  /** The date · venue line for when no edition has a ceremony date. */
  awardsMeta: Copy | null
  awardsTeaser: Copy | null
  awardsOpenLabel: Copy | null
  showUpcomingEvents: boolean
  eventsHeading: Copy | null
  eventsLead: Copy | null
  eventsLinkLabel: Copy | null
  aboutHeading: Copy | null
  aboutText: Copy | null
  aboutLinkLabel: Copy | null
  /** Every language the copy above is actually in, for the translation note. */
  locales: Locale[]
}

/**
 * The global, resolved for a locale.
 *
 * The old one-sentence `heroSentence` is deliberately not read: the headline is set on
 * separate lines, and one long line is what ran off the screen (#129).
 *
 * The section switch's default is applied here rather than trusted from Payload:
 * `defaultValue` on a global field applies when a document is *created*, so a `home-page`
 * that no editor has ever opened comes back with every flag `undefined`. Showing a section
 * is the default and hiding one is the deliberate act.
 */
export function toHomeSettings(doc: HomePageAllLocales, locale: Locale): HomeSettings {
  const c = (field: AllLocales<string>) => toCopy(field, locale)
  const settings = {
    hero: toLines(doc.heroLines, 'text', locale),
    primaryLabel: c(doc.heroPrimaryLabel),
    primaryLink: doc.heroPrimaryLink?.trim() || null,
    secondaryLabel: c(doc.heroSecondaryLabel),
    secondaryLink: doc.heroSecondaryLink?.trim() || null,
    introText: c(doc.introBand?.text),
    awardsLines: toLines(doc.awardsSection?.lines, 'text', locale),
    awardsMeta: c(doc.awardsSection?.meta),
    awardsTeaser: c(doc.awardsSection?.teaser),
    awardsOpenLabel: c(doc.awardsSection?.openLinkLabel),
    showUpcomingEvents: doc.showUpcomingEvents ?? true,
    eventsHeading: c(doc.eventsSection?.heading),
    eventsLead: c(doc.eventsSection?.lead),
    eventsLinkLabel: c(doc.eventsSection?.linkLabel),
    aboutHeading: c(doc.aboutSection?.heading),
    aboutText: c(doc.aboutSection?.text),
    aboutLinkLabel: c(doc.aboutSection?.linkLabel),
  }

  const lines = [settings.hero, settings.awardsLines].filter((l) => l.lines.length > 0)
  return {
    ...settings,
    locales: [
      ...lines.map((l) => l.locale),
      ...localesOf(
        settings.primaryLabel,
        settings.secondaryLabel,
        settings.introText,
        settings.awardsMeta,
        settings.awardsTeaser,
        settings.awardsOpenLabel,
        settings.eventsHeading,
        settings.eventsLead,
        settings.eventsLinkLabel,
        settings.aboutHeading,
        settings.aboutText,
        settings.aboutLinkLabel,
      ),
    ],
  }
}

/**
 * The date · venue line of the Web Awards section.
 *
 * The ceremony the awards page is about (`getCeremony`) supplies it: its date, and its venue
 * when one is set. With no such edition it is the editor's line from the global, or nothing.
 */
export function toAwardsMeta(
  ceremony: { ceremonyDate: string; venue: string | null } | null,
  locale: Locale,
  written: Copy | null,
): Copy | null {
  const date = ceremony ? formatLongDate(ceremony.ceremonyDate, locale) : ''
  if (!ceremony || !date) return written
  return {
    text: [date, ceremony.venue?.trim()].filter(Boolean).join(' · '),
    locale,
    lang: undefined,
  }
}
