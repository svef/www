import type { LoginAccess } from '../login'

/** Version byte, IV and tag around the ciphertext (`crypto.ts`): an encrypted blank is this long. */
export const ENCRYPTION_OVERHEAD = 29

/** What can be known about a credential row without decrypting it. */
export type CredentialShape = {
  method: string
  /** `octet_length` of the encrypted username, null when there is none. */
  usernameBytes: number | null
  /** `octet_length` of the encrypted password or explanation. */
  valueBytes: number
}

const filled = (bytes: number | null) => (bytes ?? 0) > ENCRYPTION_OVERHEAD

/**
 * A stand-in for the `loginInformation` answer with the same shape and the same blanks as the
 * real one, every filled value replaced by a bullet, so validation can say whether the login
 * part is complete without the key or the values. Rows from before the login method existed
 * read as one `other` explanation, as `credentialAnswer` reads them.
 */
export function loginStandIn(rows: readonly CredentialShape[]): LoginAccess | undefined {
  if (!rows.length) return undefined
  const mark = (bytes: number | null) => (filled(bytes) ? '•' : undefined)
  const [only] = rows
  if (rows.length === 1 && only.method === 'password')
    return { method: 'password', username: mark(only.usernameBytes), password: mark(only.valueBytes) }
  return { method: 'other', instructions: rows.some((r) => filled(r.valueBytes)) ? '•' : undefined }
}
