import { cache } from 'react'
import { getPayload, publicReadArgs } from '@/lib/payload'
import type { Locale } from '@/lib/i18n'
import type { AllLocales } from '@/lib/localized'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  toCopy,
  toFeedbackSubjects,
  toLines,
  toSchedule,
  type Copy,
  type FeedbackSubjectRow,
  type ScheduleStep,
} from './page-text-mapping'

export type { Copy, FeedbackSubjectRow } from './page-text-mapping'
export { fill, fillCopy, localesOf } from './page-text-mapping'

/**
 * Reading the `page-text` global: the heading and intro of the pages that have no global
 * of their own, and the running text on some of them.
 *
 * Every value is the CMS's or `null`; nothing in the code stands in for an empty field.
 */

type Text = AllLocales<string>

/** The global as a `locale: 'all'` read returns it (Payload types the single-locale shape). */
type PageTextAllLocales = {
  events?: { title?: Text; lead?: Text } | null
  news?: { title?: Text; lead?: Text } | null
  photos?: { title?: Text; lead?: Text } | null
  about?: { title?: Text } | null
  board?: { title?: Text } | null
  bylaws?: {
    title?: Text
    process?: {
      heading?: Text
      repoLead?: Text
      howTo?: Text
      howToEnd?: Text
      meeting?: Text
      article8?: Text
    } | null
  } | null
  contact?: { title?: Text; lead?: Text; directHeading?: Text } | null
  submissions?: {
    title?: Text
    lead?: Text
    categoriesLead?: Text
    needTitle?: Text
    need?: AllLocales<{ item?: string | null }[]>
    ctaTitle?: Text
    ctaOpen?: Text
    ctaBefore?: Text
    ctaClosed?: Text
    juryTitle?: Text
    juryText?: Text
  } | null
  feedback?: {
    title?: Text
    lead?: Text
    heading?: Text
    subjects?: { subject?: string | null; label?: Text }[] | null
  } | null
  talk?: { title?: Text; lead?: Text; heading?: Text; intro?: Text } | null
  jury?: {
    title?: Text
    lead?: Text
    body?: AllLocales<SerializedEditorState>
    timelineTitle?: Text
    timeline?: AllLocales<{ when?: string | null; what?: string | null }[]>
    heading?: Text
    intro?: Text
  } | null
}

export type PageHeadCopy = { title: Copy | null; lead: Copy | null }

export type PageText = {
  events: PageHeadCopy
  news: PageHeadCopy
  photos: PageHeadCopy
  about: { title: Copy | null }
  board: { title: Copy | null }
  bylaws: {
    title: Copy | null
    process: {
      heading: Copy | null
      repoLead: Copy | null
      howTo: Copy | null
      howToEnd: Copy | null
      meeting: Copy | null
      article8: Copy | null
    }
  }
  contact: PageHeadCopy & { directHeading: Copy | null }
  submissions: PageHeadCopy & {
    categoriesLead: Copy | null
    needTitle: Copy | null
    need: { lines: string[]; locale: Locale; lang: Locale | undefined }
    ctaTitle: Copy | null
    ctaOpen: Copy | null
    ctaBefore: Copy | null
    ctaClosed: Copy | null
    juryTitle: Copy | null
    juryText: Copy | null
  }
  feedback: PageHeadCopy & { heading: Copy | null; subjects: FeedbackSubjectRow[] }
  talk: PageHeadCopy & { heading: Copy | null; intro: Copy | null }
  jury: PageHeadCopy & {
    /** What being on the jury involves; null when empty in both languages. */
    body: { data: SerializedEditorState; lang: Locale | undefined } | null
    timelineTitle: Copy | null
    timeline: { steps: ScheduleStep[]; lang: Locale | undefined }
    heading: Copy | null
    intro: Copy | null
  }
}

export function toPageText(doc: PageTextAllLocales | null | undefined, locale: Locale): PageText {
  const c = (field: Text) => toCopy(field, locale)
  const head = (g?: { title?: Text; lead?: Text } | null): PageHeadCopy => ({
    title: c(g?.title),
    lead: c(g?.lead),
  })
  const p = doc?.bylaws?.process
  const s = doc?.submissions
  return {
    events: head(doc?.events),
    news: head(doc?.news),
    photos: head(doc?.photos),
    about: { title: c(doc?.about?.title) },
    board: { title: c(doc?.board?.title) },
    bylaws: {
      title: c(doc?.bylaws?.title),
      process: {
        heading: c(p?.heading),
        repoLead: c(p?.repoLead),
        howTo: c(p?.howTo),
        howToEnd: c(p?.howToEnd),
        meeting: c(p?.meeting),
        article8: c(p?.article8),
      },
    },
    contact: { ...head(doc?.contact), directHeading: c(doc?.contact?.directHeading) },
    submissions: {
      ...head(s),
      categoriesLead: c(s?.categoriesLead),
      needTitle: c(s?.needTitle),
      need: toLines(s?.need, 'item', locale),
      ctaTitle: c(s?.ctaTitle),
      ctaOpen: c(s?.ctaOpen),
      ctaBefore: c(s?.ctaBefore),
      ctaClosed: c(s?.ctaClosed),
      juryTitle: c(s?.juryTitle),
      juryText: c(s?.juryText),
    },
    feedback: {
      ...head(doc?.feedback),
      heading: c(doc?.feedback?.heading),
      subjects: toFeedbackSubjects(doc?.feedback?.subjects, locale),
    },
    talk: {
      ...head(doc?.talk),
      heading: c(doc?.talk?.heading),
      intro: c(doc?.talk?.intro),
    },
    jury: {
      ...head(doc?.jury),
      body: richText(doc?.jury?.body, locale),
      timelineTitle: c(doc?.jury?.timelineTitle),
      timeline: toSchedule(doc?.jury?.timeline, locale),
      heading: c(doc?.jury?.heading),
      intro: c(doc?.jury?.intro),
    },
  }
}

/**
 * A localized rich-text field: the locale's own, else Icelandic's, else null. An editor
 * state with no text in it (a field opened and left empty) counts as empty.
 */
function richText(field: AllLocales<SerializedEditorState>, locale: Locale) {
  const filled = (l: Locale) => {
    const data = field?.[l]
    return data && hasText(data.root) ? data : null
  }
  const own = filled(locale)
  if (own) return { data: own, lang: undefined }
  const is = filled('is')
  return is ? { data: is, lang: locale === 'is' ? undefined : ('is' as const) } : null
}

function hasText(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false
  const n = node as { text?: unknown; children?: unknown[] }
  if (typeof n.text === 'string' && n.text.trim() !== '') return true
  return Array.isArray(n.children) && n.children.some(hasText)
}

/** The `page-text` global for a locale, cached per request. */
export const getPageText = cache(async function getPageText(locale: Locale): Promise<PageText> {
  const payload = await getPayload()
  const doc = (await payload.findGlobal({
    slug: 'page-text',
    ...publicReadArgs,
    depth: 0,
  })) as unknown as PageTextAllLocales
  return toPageText(doc, locale)
})

/** The `PageHead` props for a page's heading and intro. An empty title renders an empty `<h1>`. */
export function headProps(head: { title: Copy | null; lead?: Copy | null }) {
  return {
    title: head.title?.text ?? '',
    titleLang: head.title?.lang,
    lede: head.lead?.text,
    ledeLang: head.lead?.lang,
  }
}
