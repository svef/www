import { describe, expect, it } from 'vitest'
import { encryptCredential } from './crypto'
import { ENCRYPTION_OVERHEAD, loginStandIn } from './credential-shape'

describe('loginStandIn', () => {
  it('matches the encryption overhead, so an encrypted blank reads as blank', () => {
    expect(encryptCredential('').length).toBe(ENCRYPTION_OVERHEAD)
    expect(encryptCredential('a').length).toBe(ENCRYPTION_OVERHEAD + 1)
  })

  it('is undefined with no rows', () => {
    expect(loginStandIn([])).toBeUndefined()
  })

  it('keeps the blanks of a password login', () => {
    expect(loginStandIn([{ method: 'password', usernameBytes: 40, valueBytes: ENCRYPTION_OVERHEAD }])).toEqual({
      method: 'password',
      username: '•',
      password: undefined,
    })
  })

  it('reads an other login, and several legacy rows, as one explanation', () => {
    expect(loginStandIn([{ method: 'other', usernameBytes: null, valueBytes: 50 }])).toEqual({ method: 'other', instructions: '•' })
    expect(
      loginStandIn([
        { method: 'other', usernameBytes: null, valueBytes: ENCRYPTION_OVERHEAD },
        { method: 'other', usernameBytes: null, valueBytes: 31 },
      ]),
    ).toEqual({ method: 'other', instructions: '•' })
    expect(loginStandIn([{ method: 'other', usernameBytes: null, valueBytes: ENCRYPTION_OVERHEAD }])).toEqual({
      method: 'other',
      instructions: undefined,
    })
  })
})
