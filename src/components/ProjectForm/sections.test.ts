import { describe, expect, it } from 'vitest'
import { fieldErrorsByKey, sectionStatuses, SECTIONS, UNPLACED_FIELDS } from './sections'

describe('sections', () => {
  it('places every field definition in a section', () => {
    expect(UNPLACED_FIELDS).toEqual([])
  })

  it('groups every field of a blocked section into exactly one block, in order', () => {
    for (const s of SECTIONS.filter((x) => x.blocks))
      expect(s.blocks!.flatMap((b) => b.fields)).toEqual(s.fields)
  })

  it('titles a block with its field only when it holds one field', () => {
    for (const b of SECTIONS.flatMap((s) => s.blocks ?? []).filter((b) => b.titled))
      expect(b.fields).toHaveLength(1)
  })

  it('has the seven sections in order', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual([
      'categories',
      'project',
      'questions',
      'people',
      'image',
      'billing',
      'review',
    ])
  })

  it('starts incomplete, and ticks sections as their fields pass', () => {
    expect(sectionStatuses([], {}).categories).toBe('incomplete')
    const s = sectionStatuses(['marketing-website'], {
      title: 'T',
      description: 'D',
      links: ['https://example.is'],
      campaignPeriod: { start: '2026-01-01', end: '2026-02-01' },
    })
    expect(s.categories).toBe('complete')
    expect(s.project).toBe('complete')
    expect(s.questions).toBe('complete')
    expect(s.people).toBe('incomplete')
  })

  it('leaves the image section check to the form, as it is optional', () => {
    expect(sectionStatuses(['app'], {}).image).toBe('later')
  })

  it('ticks billing once a profile is chosen', () => {
    expect(sectionStatuses(['app'], {}).billing).toBe('incomplete')
    expect(sectionStatuses(['app'], {}, 'b1').billing).toBe('complete')
  })

  it('ticks the review only when nothing is missing, without waiting for the terms', () => {
    const done = {
      title: 'T',
      description: 'D',
      appLinks: ['https://example.is'],
      owners: [{ name: 'A', email: 'a@example.is' }],
      publicCredit: 'A',
    }
    expect(sectionStatuses(['app'], done).review).toBe('incomplete')
    expect(sectionStatuses(['app'], done, 'b1').review).toBe('complete')
    expect(sectionStatuses(['app'], { ...done, title: '' }, 'b1').review).toBe('incomplete')
  })

  it('counts a section with no visible questions as complete once a category is chosen', () => {
    expect(sectionStatuses(['app'], {}).questions).toBe('complete')
  })

  it('needs the login details in the Logged-In Platform category', () => {
    const base = { title: 'T', description: 'D', links: ['https://example.is'] }
    expect(sectionStatuses(['logged-in-platform'], base).project).toBe('incomplete')
    expect(
      sectionStatuses(['logged-in-platform'], { ...base, loginInformation: { method: 'other' } }).project,
    ).toBe('incomplete')
    expect(
      sectionStatuses(['logged-in-platform'], { ...base, loginInformation: { method: 'other', instructions: 'Rafræn skilríki' } }).project,
    ).toBe('complete')
  })

  it('reports submit-mode errors by field', () => {
    expect(fieldErrorsByKey(['app'], {}).title?.[0].code).toBe('required')
  })
})
