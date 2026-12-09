import { describe, expect, it } from 'vitest'
import { missingForDraft } from './missing'

const base = {
  categories: ['marketing-website'],
  entryCategory: 'marketing-website',
  answers: {},
  entryAnswers: {},
  hasImage: false,
  termsAccepted: false,
}
const keys = (m: ReturnType<typeof missingForDraft>) => m.map((i) => i.fieldKey)

describe('missingForDraft', () => {
  it('lists the required fields of an empty draft, with labels in both languages, once each', () => {
    const m = missingForDraft(base)
    expect(keys(m)).toEqual(expect.arrayContaining(['title', 'description', 'owners', 'links', 'campaignPeriod', 'publicCredit', 'termsAccepted']))
    expect(new Set(keys(m)).size).toBe(m.length)
    for (const i of m) {
      expect(i.label.is).toBeTruthy()
      expect(i.label.en).toBeTruthy()
    }
  })

  it('drops what is answered', () => {
    const m = missingForDraft({
      ...base,
      answers: { title: 'Sól', description: 'Lýsing' },
      termsAccepted: true,
    })
    for (const k of ['title', 'description', 'termsAccepted']) expect(keys(m)).not.toContain(k)
    expect(keys(m)).toContain('owners')
  })

  it('asks for login details only in the Logged-In Platform category', () => {
    expect(keys(missingForDraft(base))).not.toContain('loginInformation')
    const loggedIn = { ...base, categories: ['logged-in-platform'], entryCategory: 'logged-in-platform' }
    expect(keys(missingForDraft(loggedIn))).toContain('loginInformation')
    const given = missingForDraft({ ...loggedIn, login: { method: 'password', username: '•', password: '•' } })
    expect(keys(given)).not.toContain('loginInformation')
  })

  it('counts a half-filled login as missing: a password without a username, an empty explanation', () => {
    const loggedIn = { ...base, categories: ['logged-in-platform'], entryCategory: 'logged-in-platform' }
    expect(keys(missingForDraft({ ...loggedIn, login: { method: 'password', password: '•' } }))).toContain('loginInformation')
    expect(keys(missingForDraft({ ...loggedIn, login: { method: 'other' } }))).toContain('loginInformation')
    expect(keys(missingForDraft({ ...loggedIn, login: { method: 'other', instructions: '•' } }))).not.toContain('loginInformation')
  })

  it('is empty when everything required is in place', () => {
    const m = missingForDraft({
      ...base,
      answers: {
        title: 'Sól',
        description: 'Lýsing',
        owners: [{ name: 'Anna', email: 'anna@example.is' }],
        links: ['https://example.is'],
        campaignPeriod: { start: '2026-01-01', end: '2026-02-01' },
        publicCredit: 'Acme',
      },
      termsAccepted: true,
    })
    expect(m).toEqual([])
  })
})
