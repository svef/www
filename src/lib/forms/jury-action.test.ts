import { beforeEach, describe, expect, it, vi } from 'vitest'

const create = vi.fn()
const postToSlack = vi.fn()

vi.mock('@/lib/awards/db/client', () => ({ getAwardsDb: () => 'db' }))
vi.mock('@/lib/awards/jury/nominations', () => ({
  createJuryNomination: (...args: unknown[]) => create(...args),
}))
vi.mock('./slack', () => ({ postToSlack: (...args: unknown[]) => postToSlack(...args) }))

import { submitJuryNomination } from './jury-action'
import { EMPTY_STATE } from './state'
import { LIMITS } from './options'

function form(fields: Record<string, string | string[]>): FormData {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    for (const v of Array.isArray(value) ? value : [value]) data.append(key, v)
  }
  return data
}

beforeEach(() => {
  create.mockReset().mockResolvedValue({})
  postToSlack.mockReset().mockResolvedValue({ ok: true })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

const self = {
  kind: 'self',
  nomineeName: 'Anna',
  nomineeEmail: 'anna@example.is',
  reason: 'Tíu ár í aðgengismálum',
  canAttend: 'on',
  locale: 'is',
}
const other = {
  kind: 'other',
  nomineeName: 'Jón',
  reason: 'Frábær hönnuður',
  nominatorName: 'Gunna',
  nominatorEmail: 'gunna@example.is',
  locale: 'en',
}

describe('submitJuryNomination', () => {
  it('rejects an empty submission, storing nothing', async () => {
    const result = await submitJuryNomination(EMPTY_STATE, form({}))
    expect(result).toEqual({
      status: 'error',
      errors: { kind: 'required', nomineeName: 'required', reason: 'required' },
    })
    expect(create).not.toHaveBeenCalled()
    expect(postToSlack).not.toHaveBeenCalled()
  })

  it('needs your email when you nominate yourself', async () => {
    const result = await submitJuryNomination(EMPTY_STATE, form({ ...self, nomineeEmail: '' }))
    expect(result.errors).toEqual({ nomineeEmail: 'required' })
  })

  it('needs the nominator, but not the nominee’s email, when nominating someone else', async () => {
    const result = await submitJuryNomination(
      EMPTY_STATE,
      form({ ...other, nominatorName: '', nominatorEmail: 'nope' }),
    )
    expect(result.errors).toEqual({ nominatorName: 'required', nominatorEmail: 'invalid' })
  })

  it('needs a self-nominee to confirm they can attend the meetings in person', async () => {
    const { canAttend: _, ...rest } = self
    const result = await submitJuryNomination(EMPTY_STATE, form(rest))
    expect(result.errors).toEqual({ canAttend: 'mustConfirm' })
    expect(create).not.toHaveBeenCalled()
  })

  it('needs to know what "other" means when it is picked as an area', async () => {
    const result = await submitJuryNomination(EMPTY_STATE, form({ ...self, expertise: ['other'] }))
    expect(result.errors).toEqual({ expertiseOther: 'required' })
  })

  it('stores what "other" means and any known ties', async () => {
    const result = await submitJuryNomination(
      EMPTY_STATE,
      form({ ...self, expertise: ['design', 'other'], expertiseOther: 'Leikjahönnun', knownTies: 'Vinn hjá Stofunni' }),
    )
    expect(result).toEqual({ status: 'success' })
    expect(create.mock.calls[0][1]).toMatchObject({
      expertise: ['design', 'other'],
      expertiseOther: 'Leikjahönnun',
      knownTies: 'Vinn hjá Stofunni',
      canAttend: true,
    })
  })

  it('drops the "other" text when "other" is not picked', async () => {
    await submitJuryNomination(EMPTY_STATE, form({ ...self, expertise: ['design'], expertiseOther: 'stray' }))
    expect(create.mock.calls[0][1]).toMatchObject({ expertiseOther: undefined })
  })

  it('rejects a link that is not a web address, and bounds lengths', async () => {
    const result = await submitJuryNomination(
      EMPTY_STATE,
      form({ ...self, nomineeLink: 'javascript:alert(1)', reason: 'x'.repeat(LIMITS.longText + 1) }),
    )
    expect(result.errors).toEqual({ nomineeLink: 'invalidLink', reason: 'tooLong' })
  })

  it('stores a self-nomination in the awards database, then notifies', async () => {
    const result = await submitJuryNomination(
      EMPTY_STATE,
      form({
        ...self,
        nomineeLink: 'linkedin.com/in/anna',
        expertise: ['accessibility', 'bogus'],
        nominatorName: 'ignored',
        nomineeInformed: 'on',
      }),
    )
    expect(result).toEqual({ status: 'success' })
    expect(create).toHaveBeenCalledWith(
      'db',
      expect.objectContaining({
        kind: 'self',
        nomineeLink: 'https://linkedin.com/in/anna',
        expertise: ['accessibility'],
        locale: 'is',
      }),
    )
    expect(postToSlack).toHaveBeenCalledWith('jury', expect.any(String), expect.any(Array))
  })

  it('does not ask someone nominating another person to confirm attendance', async () => {
    expect(await submitJuryNomination(EMPTY_STATE, form(other))).toEqual({ status: 'success' })
  })

  it('stores a nomination for someone else with who sent it', async () => {
    const result = await submitJuryNomination(EMPTY_STATE, form({ ...other, nomineeInformed: 'on' }))
    expect(result).toEqual({ status: 'success' })
    expect(create.mock.calls[0][1]).toMatchObject({
      kind: 'other',
      nomineeEmail: undefined,
      nominatorName: 'Gunna',
      nominatorEmail: 'gunna@example.is',
      nomineeInformed: true,
    })
  })

  it('still succeeds when Slack fails: the row is the record', async () => {
    postToSlack.mockResolvedValue({ ok: false, reason: 'unreachable' })
    expect(await submitJuryNomination(EMPTY_STATE, form(self))).toEqual({ status: 'success' })
    expect(create).toHaveBeenCalledOnce()
  })

  it('pretends to succeed for a bot that fills the honeypot, storing nothing', async () => {
    expect(await submitJuryNomination(EMPTY_STATE, form({ ...self, website: 'x' }))).toEqual({
      status: 'success',
    })
    expect(create).not.toHaveBeenCalled()
  })
})
