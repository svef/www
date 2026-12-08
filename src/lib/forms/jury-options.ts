import { JURY_EXPERTISE, JURY_NOMINATION_KINDS } from '@/payload/collections/JuryNominations'

/**
 * The jury form's option values, re-exported from the collection so a value the form can
 * submit is by construction one the column accepts. Labels live in the dictionaries.
 */
export { JURY_EXPERTISE, JURY_NOMINATION_KINDS }

export type JuryNominationKind = (typeof JURY_NOMINATION_KINDS)[number]
export type JuryExpertise = (typeof JURY_EXPERTISE)[number]

export function isJuryNominationKind(value: unknown): value is JuryNominationKind {
  return (
    typeof value === 'string' && (JURY_NOMINATION_KINDS as readonly string[]).includes(value)
  )
}

export function isJuryExpertise(value: unknown): value is JuryExpertise {
  return typeof value === 'string' && (JURY_EXPERTISE as readonly string[]).includes(value)
}
