import { and, asc, eq, isNull } from 'drizzle-orm'
import type { AwardsDb } from '../db/client'
import { appendEntryEvent } from '../db/entry-event'
import { credential, entry, project } from '../db/schema'
import type { LoginAccess } from '../login'
import { credentialAnswer } from '../projects/credential-answer'

export type DecryptedLogin = LoginAccess

export class StaffEntryNotFound extends Error {
  constructor() {
    super('Entry not found.')
    this.name = 'StaffEntryNotFound'
  }
}

export class NoLoginDetails extends Error {
  constructor() {
    super('The project has no login details.')
    this.name = 'NoLoginDetails'
  }
}

async function projectOf(tx: Pick<AwardsDb, 'select'>, entryId: string): Promise<string> {
  const [row] = await tx
    .select({ projectId: entry.projectId })
    .from(entry)
    .innerJoin(project, eq(project.id, entry.projectId))
    .where(and(eq(entry.id, entryId), isNull(entry.deletedAt), isNull(project.deletedAt)))
  if (!row) throw new StaffEntryNotFound()
  return row.projectId
}

const liveRows = (tx: Pick<AwardsDb, 'select'>, projectId: string) =>
  tx
    .select()
    .from(credential)
    .where(and(eq(credential.projectId, projectId), isNull(credential.deletedAt)))
    .orderBy(asc(credential.createdAt), asc(credential.id))

/**
 * Decrypts a project's login details for a staff member, and leaves the audit trail first:
 * the `credentials_viewed` event and the decryption share one transaction, so there is no
 * view without a row and no row without a view. Called once per button press; the result is
 * returned to the caller and not kept anywhere. `null` when the project has none.
 *
 * The event names who looked and which login method was shown, never the values (the log is
 * append-only and is read by staff in the entry view). Callers must have checked `requireStaff()`.
 */
export async function viewCredentials(
  db: AwardsDb,
  input: { entryId: string; actorUserId: string },
): Promise<DecryptedLogin | null> {
  return db.transaction(async (tx) => {
    const projectId = await projectOf(tx, input.entryId)
    const rows = await liveRows(tx, projectId)
    const login = rows.length ? credentialAnswer(rows) : null

    await appendEntryEvent(tx, {
      projectId,
      entryId: input.entryId,
      actorUserId: input.actorUserId,
      type: 'credentials_viewed',
      data: { method: login?.method ?? null },
    })
    return login
  })
}

/**
 * Staff mark the project's login as reviewed: they have checked that an `other` login (electronic
 * ID, an invitation …) can actually be used by the jury. Recorded on the live credential row, so
 * an edit by the owner (which writes a new row) clears it, and logged as a `login_reviewed` event.
 */
export async function markLoginReviewed(
  db: AwardsDb,
  input: { entryId: string; actorUserId: string; now: Date },
): Promise<void> {
  await db.transaction(async (tx) => {
    const projectId = await projectOf(tx, input.entryId)
    const rows = await liveRows(tx, projectId)
    if (!rows.length) throw new NoLoginDetails()
    await tx
      .update(credential)
      .set({ reviewedAt: input.now, reviewedBy: input.actorUserId })
      .where(and(eq(credential.projectId, projectId), isNull(credential.deletedAt)))
    await appendEntryEvent(tx, {
      projectId,
      entryId: input.entryId,
      actorUserId: input.actorUserId,
      type: 'login_reviewed',
      data: { method: credentialMethod(rows) },
    })
  })
}

/** The method of a project's live credential rows, without decrypting: legacy and several rows read as `other`. */
export function credentialMethod(rows: readonly { method: string }[]): 'password' | 'other' {
  return rows.length === 1 && rows[0].method === 'password' ? 'password' : 'other'
}
