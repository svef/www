import type { LoginAccess } from '../login'
import { decryptCredential } from './crypto'

type CredentialRow = {
  method: string
  label: string
  usernameEncrypted: Buffer | null
  valueEncrypted: Buffer
  notes: string | null
}

/**
 * The live credential rows of a project as the `loginInformation` answer. Normally one row.
 * Rows from before the login method existed were free text (a label, a value and notes, possibly
 * several), so they are joined into one `other` explanation for the owner to tidy up.
 */
export function credentialAnswer(rows: readonly CredentialRow[]): LoginAccess {
  const [first] = rows
  if (rows.length === 1 && first.method === 'password') {
    return {
      method: 'password',
      username: first.usernameEncrypted ? decryptCredential(first.usernameEncrypted) : '',
      password: decryptCredential(first.valueEncrypted),
      ...(first.notes ? { notes: first.notes } : {}),
    }
  }
  const parts = rows.map((r) =>
    [r.label, decryptCredential(r.valueEncrypted), r.notes].filter((x) => x && x.trim()).join('\n'),
  )
  return { method: 'other', instructions: parts.join('\n\n') }
}
