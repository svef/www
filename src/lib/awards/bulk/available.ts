import { can } from '../status'
import type { EntryStatus } from '../types'
import type { BulkKind } from './plan'

/**
 * Which bulk actions the dashboard's bar offers for a selection: only those that apply to at
 * least one selected entry, by the same entry rules the planners use (plan.ts). Submit needs a
 * draft or withdrawn entry; withdraw a submitted entry in a project the person created.
 * Changing the billing profile applies to any project, so it is offered for any selection.
 *
 * This only decides what is offered. The plan still lists what would be skipped and why (the
 * mixed case), and the run re-checks everything.
 */
export type SelectableProject = {
  role: 'creator' | 'editor'
  entries: readonly { id: string; status: EntryStatus }[]
}

export function availableBulkActions(
  projects: readonly SelectableProject[],
  selected: ReadonlySet<string>,
): BulkKind[] {
  if (selected.size === 0) return []
  let submit = false
  let withdraw = false
  for (const p of projects)
    for (const e of p.entries) {
      if (!selected.has(e.id)) continue
      if (e.status === 'draft' || e.status === 'withdrawn') submit = true
      if (e.status === 'submitted' && can('withdraw', [p.role])) withdraw = true
    }
  return [...(submit ? ['submit' as const] : []), ...(withdraw ? ['withdraw' as const] : []), 'billing']
}
