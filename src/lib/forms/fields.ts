import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n'
import type { FieldErrors } from './state'

/**
 * Reading and checking submitted form fields, shared by the form actions. Not a
 * `'use server'` module: those may only export async functions.
 */

/** Trimmed string, or `undefined` when the field was blank. */
export function text(data: FormData, key: string): string | undefined {
  const raw = data.get(key)
  if (typeof raw !== 'string') return undefined
  const value = raw.trim()
  return value === '' ? undefined : value
}

/** The honeypot (`<Honeypot />`): a field no person can see, so only a bot fills it in. */
export function looksAutomated(data: FormData): boolean {
  return text(data, 'website') !== undefined
}

/** `is`/`en` as submitted by the form, falling back rather than failing. */
export function localeOf(data: FormData): string {
  const value = text(data, 'locale')
  return value && isLocale(value) ? value : DEFAULT_LOCALE
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function checkLength(
  errors: FieldErrors,
  field: string,
  value: string | undefined,
  max: number,
): void {
  if (value && value.length > max) errors[field] = 'tooLong'
}

/**
 * A link as typed, made absolute: people write `linkedin.com/in/anna` far more often than
 * the full URL. `undefined` for anything that still is not an http(s) address with a host.
 */
export function normalizeLink(value: string | undefined): string | undefined {
  if (!value) return undefined
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
    if (!url.hostname.includes('.')) return undefined
    return url.toString()
  } catch {
    return undefined
  }
}
