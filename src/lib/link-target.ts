import { localePath, type Locale } from '@/lib/i18n'

/**
 * A link an editor types into the CMS: a page on this site (`/vidburdir`, `/is/innsendingar`,
 * `/frettir/some-slug#top`) or a full `https://` / `http://` address.
 *
 * Site pages may be written in either language, with or without the locale; they are linked
 * in the reader's language through `localePath`, so one value serves both locales.
 */
const EXTERNAL = /^https?:\/\/[^\s/]+\.[^\s]+$/i

/** Payload `validate` for a link field: empty is allowed, anything else must be one of the two forms. */
export function validateLinkTarget(value: unknown): true | string {
  if (value === null || value === undefined || value === '') return true
  if (typeof value !== 'string') return 'Must be text.'
  const v = value.trim()
  if (v.startsWith('/') && !v.startsWith('//') && !/\s/.test(v)) return true
  if (EXTERNAL.test(v)) return true
  return 'Use a page on this site starting with “/” (e.g. /vidburdir) or a full address starting with https://.'
}

/** The href for a stored link in `locale`, or null when there is none or it is not valid. */
export function resolveLinkTarget(value: string | null | undefined, locale: Locale): string | null {
  const v = value?.trim()
  if (!v || validateLinkTarget(v) !== true) return null
  return v.startsWith('/') ? localePath(v, locale) : v
}

/** Payload `validate` for a field that must be a full address (a profile link): empty or `https://…`. */
export function validateExternalUrl(value: unknown): true | string {
  if (value === null || value === undefined || value === '') return true
  if (typeof value === 'string' && EXTERNAL.test(value.trim())) return true
  return 'Use a full address starting with https://.'
}
