import { describe, expect, it } from 'vitest'
import { resolveLinkTarget, validateLinkTarget } from './link-target'

describe('link targets', () => {
  it('accepts site paths and full addresses, and empty', () => {
    for (const v of ['/vidburdir', '/is/innsendingar', '/en/events', '/frettir/a-slug#top', 'https://example.is', 'http://aranja.com/x?y=1', '', null, undefined]) {
      expect(validateLinkTarget(v), String(v)).toBe(true)
    }
  })

  it('rejects anything else', () => {
    for (const v of ['vidburdir', '//evil.example', 'javascript:alert(1)', 'mailto:svef@svef.is', 'https://', '/with space']) {
      expect(validateLinkTarget(v), v).not.toBe(true)
    }
  })

  it('links a site page in the reader’s language, whichever language it was written in', () => {
    expect(resolveLinkTarget('/vidburdir', 'en')).toBe('/en/events')
    expect(resolveLinkTarget('/en/events', 'is')).toBe('/is/vidburdir')
    expect(resolveLinkTarget('/innsendingar', 'is')).toBe('/is/innsendingar')
  })

  it('leaves a full address alone and drops empty or invalid values', () => {
    expect(resolveLinkTarget('https://aranja.com', 'is')).toBe('https://aranja.com')
    expect(resolveLinkTarget('  ', 'is')).toBeNull()
    expect(resolveLinkTarget('javascript:alert(1)', 'is')).toBeNull()
    expect(resolveLinkTarget(null, 'is')).toBeNull()
  })
})
