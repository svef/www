import { describe, expect, it } from 'vitest'
import { parseSender } from './email-from'

describe('parseSender', () => {
  it('splits a named sender', () => {
    expect(parseSender('SVEF <svef@svef.is>')).toEqual({ name: 'SVEF', address: 'svef@svef.is' })
    expect(parseSender('"Íslensku vefverðlaunin" <awards@svef.is>')).toEqual({
      name: 'Íslensku vefverðlaunin',
      address: 'awards@svef.is',
    })
  })

  it('gives a bare address the fallback name', () => {
    expect(parseSender(' svef@svef.is ')).toEqual({ name: 'SVEF', address: 'svef@svef.is' })
    expect(parseSender('<svef@svef.is>', 'Vefur')).toEqual({ name: 'Vefur', address: 'svef@svef.is' })
  })

  it('is null for nothing or something that is not an address', () => {
    expect(parseSender(undefined)).toBeNull()
    expect(parseSender('  ')).toBeNull()
    expect(parseSender('SVEF')).toBeNull()
    expect(parseSender('[SENSITIVE]')).toBeNull()
  })
})
