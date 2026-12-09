import { describe, expect, it } from 'vitest'
import { credentialAnswer } from './credential-answer'
import { encryptCredential } from './crypto'

const row = (r: Partial<Parameters<typeof credentialAnswer>[0][number]> & { value: string }) => ({
  method: 'other',
  label: '',
  usernameEncrypted: null,
  notes: null,
  ...r,
  valueEncrypted: encryptCredential(r.value),
})

describe('credentialAnswer', () => {
  it('reads a password row', () => {
    expect(
      credentialAnswer([row({ method: 'password', usernameEncrypted: encryptCredential('u'), value: 'p', notes: 'n' })]),
    ).toEqual({ method: 'password', username: 'u', password: 'p', notes: 'n' })
  })

  it('reads an other row as its explanation', () => {
    expect(credentialAnswer([row({ value: 'Rafræn skilríki' })])).toEqual({ method: 'other', instructions: 'Rafræn skilríki' })
  })

  it('joins rows from before the login method into one explanation, skipping blanks', () => {
    expect(
      credentialAnswer([row({ label: 'Admin', value: 'a / b', notes: '2FA' }), row({ label: ' ', value: 'second' })]),
    ).toEqual({ method: 'other', instructions: 'Admin\na / b\n2FA\n\nsecond' })
  })
})
