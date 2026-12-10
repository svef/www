import { and, eq, isNull } from 'drizzle-orm'
import { appendEntryEvent } from '../db/entry-event'
import { entry, project, projectEditLock, projectInvitation } from '../db/schema'
import type { AwardsDb } from './db-types'
import { deleteRefusal } from './delete-rules'
import { AwardsError } from './errors'
import { acquireLock, releaseLock, requireLock } from './lock'
import { loadContext, requireRole, type Clock } from './service'

/**
 * Deleting a draft project: the creator removes work that was never submitted. The rule is
 * `deleteRefusal` (delete-rules.ts): creator only, every entry still a draft, intake open.
 *
 * It is a soft delete, like everything in this schema: the project and its entries get
 * `deleted_at`, which every reader already filters on (the dashboard, Stjórnborð lists,
 * counts and exports, the draft reminders), and the rows and their history stay. Open
 * invitations are revoked so a link already in someone's inbox stops working, and
 * `project_deleted` is logged with what was removed.
 *
 * Like every write it holds the edit lock. The dashboard has none, so the lock is taken here
 * when it is free (a project someone else is editing is refused, never forced) and, being
 * meaningless once the project is gone, removed in the same transaction as the delete.
 */
export type DeleteResult = { projectId: string; categories: string[] }

export async function deleteDraftProject(
  db: AwardsDb,
  args: { userId: string; projectId: string } & Clock,
): Promise<DeleteResult> {
  const { userId, projectId } = args
  const now = args.now ?? new Date()
  const role = await requireRole(db, userId, projectId)
  if (role !== 'creator')
    throw new AwardsError('forbidden', 'Only the person who created the project can delete it.')

  // Mine already (the form is open), or free: take it without invalidating an open page's token.
  const got = await acquireLock(db, { projectId, userId, now, ttlMs: args.ttlMs, rotateToken: false })
  if (!got.ok)
    throw new AwardsError('lock_required', `${got.lock.holderName} is editing this project.`, {
      lock: got.lock,
    })

  try {
    return await db.transaction(async (tx) => {
      await requireLock(tx, { projectId, userId, now, ttlMs: args.ttlMs })
      const ctx = await loadContext(tx, projectId)
      const refused = deleteRefusal({
        role,
        statuses: ctx.entries.map((e) => e.status),
        now,
        intakeClosesBefore: ctx.intakeClosesBefore,
      })
      if (refused === 'closed') throw new AwardsError('intake_closed', 'Submissions have closed.')
      if (refused)
        throw new AwardsError(
          'not_deletable',
          'An entry in this project has been submitted; withdraw it instead.',
        )

      await tx
        .update(entry)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(entry.projectId, projectId), isNull(entry.deletedAt)))
      await tx
        .update(project)
        .set({ deletedAt: now, updatedAt: now })
        .where(eq(project.id, projectId))
      const revoked = await tx
        .update(projectInvitation)
        .set({ revokedAt: now })
        .where(
          and(
            eq(projectInvitation.projectId, projectId),
            isNull(projectInvitation.usedAt),
            isNull(projectInvitation.revokedAt),
          ),
        )
        .returning({ id: projectInvitation.id })
      // Locks are released by deleting the row (no soft-deleted ghost may hold the key).
      await tx.delete(projectEditLock).where(eq(projectEditLock.projectId, projectId))
      const categories = ctx.entries.map((e) => e.category)
      await appendEntryEvent(tx, {
        projectId,
        actorUserId: userId,
        type: 'project_deleted',
        data: {
          entryIds: ctx.entries.map((e) => e.id),
          categories,
          revokedInvitations: revoked.length,
        },
      })
      return { projectId, categories }
    })
  } catch (e) {
    // Refused or failed: give back a lock taken for this call; one that was already mine stays.
    if (got.outcome !== 'renewed')
      await releaseLock(db, { projectId, userId, token: got.token, now }).catch((err) =>
        console.error('[awards] delete lock release failed', err),
      )
    throw e
  }
}
