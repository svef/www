import { describe, expect, it } from 'vitest'
import { ENTRY_STATUSES } from '../types'
import { deleteRefusal } from './delete-rules'

const CLOSES = '2027-02-01T00:00:00Z'
const OPEN = '2027-01-10T12:00:00Z'
const base = { role: 'creator' as const, statuses: ['draft' as const], now: OPEN, intakeClosesBefore: CLOSES }

describe('deleteRefusal', () => {
  it('lets the creator delete a project of drafts while intake is open', () => {
    expect(deleteRefusal(base)).toBeNull()
    expect(deleteRefusal({ ...base, statuses: ['draft', 'draft'] })).toBeNull()
  })

  it('lets the creator delete a project with no categories yet', () => {
    expect(deleteRefusal({ ...base, statuses: [] })).toBeNull()
  })

  it('is the creator’s alone', () => {
    expect(deleteRefusal({ ...base, role: 'editor' })).toBe('not_creator')
    expect(deleteRefusal({ ...base, role: null })).toBe('not_creator')
  })

  it.each(ENTRY_STATUSES.filter((s) => s !== 'draft'))(
    'refuses once any entry has been submitted (%s): that is a withdraw',
    (status) => {
      expect(deleteRefusal({ ...base, statuses: ['draft', status] })).toBe('submitted')
    },
  )

  it('refuses from the moment intake closes', () => {
    expect(deleteRefusal({ ...base, now: '2027-01-31T23:59:59.999Z' })).toBeNull()
    expect(deleteRefusal({ ...base, now: CLOSES })).toBe('closed')
  })
})
