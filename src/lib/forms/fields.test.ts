import { describe, expect, it } from 'vitest'
import { normalizeLink } from './fields'

describe('normalizeLink', () => {
  it('adds https:// to an address typed without it', () => {
    expect(normalizeLink('linkedin.com/in/anna')).toBe('https://linkedin.com/in/anna')
  })
  it('keeps an http(s) address', () => {
    expect(normalizeLink('http://anna.is')).toBe('http://anna.is/')
  })
  it('rejects other schemes and hostless input', () => {
    expect(normalizeLink('javascript:alert(1)')).toBeUndefined()
    expect(normalizeLink('mailto:anna@example.is')).toBeUndefined()
    expect(normalizeLink('anna')).toBeUndefined()
  })
  it('passes blank through', () => {
    expect(normalizeLink(undefined)).toBeUndefined()
  })
})
