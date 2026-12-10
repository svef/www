import { describe, expect, it } from 'vitest'
import { availableBulkActions, type SelectableProject } from './available'

const mine: SelectableProject = {
  role: 'creator',
  entries: [
    { id: 'd1', status: 'draft' },
    { id: 's1', status: 'submitted' },
    { id: 'w1', status: 'withdrawn' },
    { id: 'e1', status: 'eligible' },
  ],
}
const theirs: SelectableProject = {
  role: 'editor',
  entries: [
    { id: 'd2', status: 'draft' },
    { id: 's2', status: 'submitted' },
  ],
}
const offered = (...ids: string[]) => availableBulkActions([mine, theirs], new Set(ids))

describe('availableBulkActions', () => {
  it('offers nothing for an empty selection', () => {
    expect(offered()).toEqual([])
  })

  it('drafts only: submit and billing, never withdraw', () => {
    expect(offered('d1')).toEqual(['submit', 'billing'])
    expect(offered('d1', 'd2')).toEqual(['submit', 'billing'])
  })

  it('a withdrawn entry can be submitted again', () => {
    expect(offered('w1')).toEqual(['submit', 'billing'])
  })

  it('submitted entries the person created: withdraw and billing, not submit', () => {
    expect(offered('s1')).toEqual(['withdraw', 'billing'])
  })

  it('a submitted entry in someone else’s project does not offer withdraw', () => {
    expect(offered('s2')).toEqual(['billing'])
  })

  it('a mixed selection offers every action that applies to at least one entry', () => {
    expect(offered('d1', 's1')).toEqual(['submit', 'withdraw', 'billing'])
    expect(offered('d2', 's1')).toEqual(['submit', 'withdraw', 'billing'])
  })

  it('later states are neither submittable nor withdrawable', () => {
    expect(offered('e1')).toEqual(['billing'])
  })

  it('ignores ids that are not on the list', () => {
    expect(offered('nope')).toEqual(['billing'])
  })
})
