import type { Locale } from '@/lib/i18n'
import { pickLocalized, type AllLocales } from '@/lib/localized'
import { isFeedbackSubject, type FeedbackSubject } from '@/lib/forms/options'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

/**
 * Shaping the `page-text` global (and the CMS copy elsewhere) for a page.
 *
 * Kept free of Payload so it can be unit tested. The CMS is the only source of this text:
 * a field with nothing in either language resolves to `null`, and the page shows nothing
 * in its place.
 */

/** One piece of CMS copy, resolved for a page. */
export type Copy = {
  text: string
  /** The language it is written in. */
  locale: Locale
  /** `lang` for the element, or undefined when it is the page's own language. */
  lang: Locale | undefined
}

/** A localized text field, or `null` when it is empty in both languages. */
export function toCopy(field: AllLocales<string>, locale: Locale): Copy | null {
  const picked = pickLocalized(field, locale)
  if (picked.value === null) return null
  return {
    text: picked.value,
    locale: picked.locale,
    lang: picked.locale === locale ? undefined : picked.locale,
  }
}

/**
 * A localized array of rows (`[{ text }]` per language): the locale's own non-blank rows,
 * else Icelandic's, else none.
 */
export function toLines<K extends string>(
  field: AllLocales<readonly Partial<Record<K, string | null>>[]>,
  key: K,
  locale: Locale,
): { lines: string[]; locale: Locale; lang: Locale | undefined } {
  const rows = (l: Locale) =>
    (field?.[l] ?? []).map((row) => (row[key] ?? '').trim()).filter(Boolean)
  const own = rows(locale)
  if (own.length > 0) return { lines: own, locale, lang: undefined }
  const is = rows('is')
  if (is.length === 0) return { lines: [], locale, lang: undefined }
  return { lines: is, locale: 'is', lang: locale === 'is' ? undefined : 'is' }
}

/** One step of a schedule: when, and what happens. */
export type ScheduleStep = { when: string; what: string }

/**
 * A localized array of schedule rows (`[{ when, what }]` per language): the locale's own
 * complete rows, else Icelandic's, else none. A row missing either half is dropped.
 */
export function toSchedule(
  field: AllLocales<readonly { when?: string | null; what?: string | null }[]>,
  locale: Locale,
): { steps: ScheduleStep[]; locale: Locale; lang: Locale | undefined } {
  const rows = (l: Locale) =>
    (field?.[l] ?? [])
      .map((row) => ({ when: (row.when ?? '').trim(), what: (row.what ?? '').trim() }))
      .filter((row) => row.when && row.what)
  const own = rows(locale)
  if (own.length > 0) return { steps: own, locale, lang: undefined }
  const is = rows('is')
  if (is.length === 0) return { steps: [], locale, lang: undefined }
  return { steps: is, locale: 'is', lang: locale === 'is' ? undefined : 'is' }
}

/** Whether a rich-text node has any text in it: an editor opened and left empty has none. */
export function hasText(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false
  const n = node as { text?: unknown; children?: unknown[] }
  if (typeof n.text === 'string' && n.text.trim() !== '') return true
  return Array.isArray(n.children) && n.children.some(hasText)
}

export type TitledSection = { title: string; text: SerializedEditorState }

/**
 * A localized array of titled rich-text sections (`[{ title, text }]` per language): the
 * locale's own complete sections, else Icelandic's, else none. A section missing its title
 * or with no text is dropped.
 */
export function toSections(
  field: AllLocales<readonly { title?: string | null; text?: SerializedEditorState | null }[]>,
  locale: Locale,
): { sections: TitledSection[]; lang: Locale | undefined } {
  const rows = (l: Locale) =>
    (field?.[l] ?? []).flatMap((row) => {
      const title = (row.title ?? '').trim()
      return title && row.text && hasText(row.text.root) ? [{ title, text: row.text }] : []
    })
  const own = rows(locale)
  if (own.length > 0) return { sections: own, lang: undefined }
  const is = rows('is')
  return { sections: is, lang: is.length > 0 && locale !== 'is' ? 'is' : undefined }
}

/** Fill `{name}` placeholders an editor's text carries; an unknown one is left as written. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : whole,
  )
}

/** Fill the placeholders of a piece of copy, keeping its language. */
export function fillCopy(
  copy: Copy | null,
  values: Record<string, string | number>,
): Copy | null {
  return copy && { ...copy, text: fill(copy.text, values) }
}

export type FeedbackSubjectRow = { value: FeedbackSubject; label: Copy }

/**
 * The feedback form's subjects, in the editor's order. A row whose value the inbox does
 * not know, a value listed twice, or a row with no label in either language is dropped.
 */
export function toFeedbackSubjects(
  rows: readonly { subject?: string | null; label?: AllLocales<string> }[] | null | undefined,
  locale: Locale,
): FeedbackSubjectRow[] {
  const seen = new Set<string>()
  const out: FeedbackSubjectRow[] = []
  for (const row of rows ?? []) {
    const value = row.subject
    if (!isFeedbackSubject(value) || seen.has(value)) continue
    const label = toCopy(row.label, locale)
    if (!label) continue
    seen.add(value)
    out.push({ value, label })
  }
  return out
}

/** The languages a set of resolved copy is in, for the translation note. */
export function localesOf(...copies: ({ locale: Locale } | null | undefined)[]): Locale[] {
  return copies.filter((c): c is { locale: Locale } => Boolean(c)).map((c) => c.locale)
}
