import { beforeEach, describe, expect, it, vi } from 'vitest'

const sendEmail = vi.fn()

vi.mock('@/lib/payload', () => ({ getPayload: async () => ({}) }))
vi.mock('@/lib/awards/email/send', () => ({ sendEmail: (...args: unknown[]) => sendEmail(...args) }))
vi.mock('@/lib/content/site-settings', () => ({
  getSiteChrome: async () => ({ contactEmail: 'svef@svef.is' }),
}))

import { submitContact } from './actions'
import { EMPTY_STATE } from './state'
import { LIMITS } from './options'

function form(fields: Record<string, string>): FormData {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.append(key, value)
  return data
}

const valid = { name: 'Jón Jónsson', email: 'jon@example.is', message: 'Halló SVEF', locale: 'is' }

beforeEach(() => {
  sendEmail.mockReset().mockResolvedValue(undefined)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('submitContact', () => {
  it('rejects an empty submission with a key per missing field, sending nothing', async () => {
    const result = await submitContact(EMPTY_STATE, form({}))
    expect(result).toEqual({
      status: 'error',
      errors: { name: 'required', email: 'required', message: 'required' },
    })
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('rejects a malformed email and over-long fields', async () => {
    const result = await submitContact(
      EMPTY_STATE,
      form({ ...valid, email: 'not-an-email', message: 'x'.repeat(LIMITS.longText + 1) }),
    )
    expect(result.errors).toEqual({ email: 'invalid', message: 'tooLong' })
  })

  it('emails the association, with the visitor as reply-to', async () => {
    const result = await submitContact(EMPTY_STATE, form({ ...valid, message: '  Halló SVEF  ' }))
    expect(result).toEqual({ status: 'success' })
    expect(sendEmail).toHaveBeenCalledOnce()
    const sent = sendEmail.mock.calls[0][0]
    expect(sent.to).toBe('svef@svef.is')
    expect(sent.replyTo).toBe('jon@example.is')
    expect(sent.subject).toContain('Jón Jónsson')
    expect(sent.text).toContain('Halló SVEF')
  })

  it('escapes what the visitor wrote in the HTML part', async () => {
    await submitContact(EMPTY_STATE, form({ ...valid, message: '<script>alert(1)</script>' }))
    const sent = sendEmail.mock.calls[0][0]
    expect(sent.html).not.toContain('<script>')
    expect(sent.html).toContain('&lt;script&gt;')
  })

  it('says so when the email cannot be sent, rather than thanking them', async () => {
    sendEmail.mockRejectedValueOnce(new Error('Resend rejected the message'))
    const result = await submitContact(EMPTY_STATE, form(valid))
    expect(result).toEqual({ status: 'error', errors: { form: 'sendFailed' } })
  })

  it('quietly accepts a filled honeypot without sending', async () => {
    const result = await submitContact(EMPTY_STATE, form({ ...valid, website: 'spam.example' }))
    expect(result).toEqual({ status: 'success' })
    expect(sendEmail).not.toHaveBeenCalled()
  })
})
