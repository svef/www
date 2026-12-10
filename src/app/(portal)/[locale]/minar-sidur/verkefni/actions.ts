'use server'

import { planBulk, runBulk, type BulkResult } from '@/lib/awards/bulk/service'
import type { BulkKind, BulkPlan } from '@/lib/awards/bulk/plan'
import { getAwardsDb } from '@/lib/awards/db/client'
import { deleteDraftProject, type DeleteResult } from '@/lib/awards/projects/delete'
import { AwardsError, type ActionResult } from '@/lib/awards/projects/errors'
import { getCurrentUserId, getRequestNow } from '@/lib/awards/session'

/**
 * Server actions for the dashboard's bulk actions. Thin, like the project form's: identify the
 * caller and the clock, validate the shape of the request, call the service.
 */
export type BulkInput = { kind: BulkKind; entryIds: string[]; billingProfileId?: string }

const KINDS: readonly BulkKind[] = ['submit', 'withdraw', 'billing', 'delete']
const MAX_ENTRIES = 500

function valid(input: BulkInput): boolean {
  return (
    KINDS.includes(input.kind) &&
    Array.isArray(input.entryIds) &&
    input.entryIds.length <= MAX_ENTRIES &&
    input.entryIds.every((id) => typeof id === 'string') &&
    (input.billingProfileId === undefined || typeof input.billingProfileId === 'string')
  )
}

async function run<T>(
  input: BulkInput,
  fn: (userId: string, now: Date) => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    if (!valid(input)) throw new AwardsError('invalid_input', 'The selection is not valid.')
    const userId = await getCurrentUserId()
    return { ok: true, value: await fn(userId, await getRequestNow()) }
  } catch (e) {
    if (e instanceof AwardsError) return { ok: false, error: e.toPayload() }
    console.error('[awards] bulk action failed', e)
    return { ok: false, error: { code: 'unexpected', message: 'Something went wrong.' } }
  }
}

/** What the action would do right now, for the confirmation. Changes nothing. */
export async function planBulkAction(input: BulkInput): Promise<ActionResult<BulkPlan>> {
  return run(input, (userId, now) => planBulk(getAwardsDb(), { ...input, userId, now }))
}

/** Does it, project by project, and reports what was done and what was skipped. */
export async function runBulkAction(input: BulkInput): Promise<ActionResult<BulkResult>> {
  return run(input, (userId, now) => runBulk(getAwardsDb(), { ...input, userId, now }))
}

/** Deletes a project whose entries are all drafts (deleteDraftProject decides; this identifies the caller). */
export async function deleteDraftProjectAction(projectId: string): Promise<ActionResult<DeleteResult>> {
  try {
    if (typeof projectId !== 'string' || !UUID.test(projectId))
      throw new AwardsError('invalid_input', 'The project is not valid.')
    const userId = await getCurrentUserId()
    const now = await getRequestNow()
    return { ok: true, value: await deleteDraftProject(getAwardsDb(), { userId, projectId, now }) }
  } catch (e) {
    if (e instanceof AwardsError) return { ok: false, error: e.toPayload() }
    console.error('[awards] delete draft failed', e)
    return { ok: false, error: { code: 'unexpected', message: 'Something went wrong.' } }
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
