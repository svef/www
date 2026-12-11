import { describe, expect, it } from 'vitest'
import { isHiddenPath, isLocale, localePath } from '@/lib/i18n'
import { OLD_SITE_REDIRECTS } from './old-site-redirects'

describe('OLD_SITE_REDIRECTS', () => {
  it.each(OLD_SITE_REDIRECTS)('$source lands on a live page, in its public name', ({ destination }) => {
    const [, locale] = destination.split('/')
    expect(isLocale(locale)).toBe(true)
    if (!isLocale(locale)) return
    // Already the public name in that language: `localePath` leaves it unchanged.
    expect(localePath(destination, locale)).toBe(destination)
    expect(isHiddenPath(destination)).toBe(false)
  })

  it('has no duplicate sources and no trailing slashes', () => {
    const sources = OLD_SITE_REDIRECTS.map((r) => r.source)
    expect(new Set(sources).size).toBe(sources.length)
    for (const s of sources) expect(s.endsWith('/')).toBe(false)
  })
})
