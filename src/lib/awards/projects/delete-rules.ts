import { toMs, type DateInput, type EntryStatus } from '../types'

/**
 * When a project can be deleted, kept pure so the dashboard (to show the action) and the
 * service (to allow it) apply the same rule.
 *
 * Deleting is for draft work only: the project's creator may delete it while every entry is
 * still a draft (or it has none), and only while intake is open. A draft has never been
 * submitted (no transition leads back to `draft`), so it has no price lock, no invoice and
 * no staff request. An entry that has been submitted, in any later state including
 * `withdrawn`, keeps the project: leaving the awards means withdrawing it, which keeps the
 * record.
 */
export type DeleteRefusal = 'not_creator' | 'submitted' | 'closed'

export function deleteRefusal(args: {
  role: 'creator' | 'editor' | null
  statuses: readonly EntryStatus[]
  now: DateInput
  intakeClosesBefore: DateInput
}): DeleteRefusal | null {
  if (args.role !== 'creator') return 'not_creator'
  if (args.statuses.some((s) => s !== 'draft')) return 'submitted'
  if (toMs(args.now) >= toMs(args.intakeClosesBefore)) return 'closed'
  return null
}
