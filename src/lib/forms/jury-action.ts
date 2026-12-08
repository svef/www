'use server'

import { getPayload } from '@/lib/payload'
import { postToSlack, type SlackField } from './slack'
import { LIMITS } from './options'
import { isJuryExpertise, isJuryNominationKind } from './jury-options'
import { checkLength, EMAIL, localeOf, looksAutomated, normalizeLink, text } from './fields'
import type { FieldErrors, FormState } from './state'

/**
 * Submitting a jury nomination. Same order as the other forms (`actions.ts`): store, then
 * notify, and a Slack failure is logged rather than shown — the row is the record.
 */
export async function submitJuryNomination(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  if (looksAutomated(data)) return { status: 'success' }

  const kind = text(data, 'kind')
  const nomineeName = text(data, 'nomineeName')
  const nomineeEmail = text(data, 'nomineeEmail')
  const nomineeWorkplace = text(data, 'nomineeWorkplace')
  const linkRaw = text(data, 'nomineeLink')
  const nomineeLink = normalizeLink(linkRaw)
  const reason = text(data, 'reason')
  const nominatorName = text(data, 'nominatorName')
  const nominatorEmail = text(data, 'nominatorEmail')
  const nomineeInformed = data.get('nomineeInformed') === 'on'
  const expertise = data.getAll('expertise').filter(isJuryExpertise)

  const errors: FieldErrors = {}
  if (!isJuryNominationKind(kind)) errors.kind = 'required'
  if (!nomineeName) errors.nomineeName = 'required'
  // Nominating yourself means we need a way to reach you; nominating someone else, the
  // nominator may not have the nominee's address, and their own is required below instead.
  if (kind === 'self' && !nomineeEmail) errors.nomineeEmail = 'required'
  else if (nomineeEmail && !EMAIL.test(nomineeEmail)) errors.nomineeEmail = 'invalid'
  if (linkRaw && !nomineeLink) errors.nomineeLink = 'invalidLink'
  if (!reason) errors.reason = 'required'
  if (kind === 'other') {
    if (!nominatorName) errors.nominatorName = 'required'
    if (!nominatorEmail) errors.nominatorEmail = 'required'
    else if (!EMAIL.test(nominatorEmail)) errors.nominatorEmail = 'invalid'
  }
  checkLength(errors, 'nomineeName', nomineeName, LIMITS.name)
  checkLength(errors, 'nomineeEmail', nomineeEmail, LIMITS.email)
  checkLength(errors, 'nomineeWorkplace', nomineeWorkplace, LIMITS.shortText)
  checkLength(errors, 'nomineeLink', linkRaw, LIMITS.shortText)
  checkLength(errors, 'reason', reason, LIMITS.longText)
  checkLength(errors, 'nominatorName', nominatorName, LIMITS.name)
  checkLength(errors, 'nominatorEmail', nominatorEmail, LIMITS.email)

  if (Object.keys(errors).length > 0) return { status: 'error', errors }
  // Unreachable: the checks above already rejected these.
  if (!isJuryNominationKind(kind) || !nomineeName || !reason) {
    return { status: 'error', errors: { reason: 'required' } }
  }

  const self = kind === 'self'
  const locale = localeOf(data)
  const payload = await getPayload()
  await payload.create({
    collection: 'jury-nominations',
    data: {
      kind,
      nomineeName,
      nomineeEmail,
      nomineeWorkplace,
      nomineeLink,
      expertise,
      reason,
      // A self-nomination has no separate nominator; anything sent in those fields is dropped.
      nominatorName: self ? undefined : nominatorName,
      nominatorEmail: self ? undefined : nominatorEmail,
      nomineeInformed: self ? undefined : nomineeInformed,
      locale,
    },
  })

  const nominee = nomineeEmail ? `${nomineeName} <${nomineeEmail}>` : nomineeName
  const fields: SlackField[] = [
    { label: 'Tilnefnd/ur', value: nominee },
    { label: 'Starf', value: nomineeWorkplace },
    { label: 'Tengill', value: nomineeLink },
    { label: 'Sérsvið', value: expertise.length > 0 ? expertise.join(', ') : undefined },
    {
      label: 'Tilnefnt af',
      value: self ? 'Tilnefndi sig sjálf/ur' : `${nominatorName} <${nominatorEmail}>`,
    },
    { label: 'Veit af tilnefningunni', value: self ? undefined : nomineeInformed ? 'Já' : 'Nei' },
    { label: 'Tungumál', value: locale },
    { label: 'Rökstuðningur', value: reason },
  ]
  const slack = await postToSlack('jury', 'Ný tilnefning í dómnefnd á svef.is', fields)
  if (!slack.ok) {
    console.error(`[forms] jury nomination saved, Slack ${slack.reason}: ${slack.detail ?? ''}`)
  }

  return { status: 'success' }
}
