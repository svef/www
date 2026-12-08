/**
 * The jury nomination form's option values, and the single place that decides them.
 *
 * No imports on purpose: the form (a client component) and the awards database schema
 * (`src/lib/awards/db/tables.ts`, read by drizzle-kit) both import this file, and its CHECK
 * constraints are built from these lists, so a value the form can submit is by construction
 * one the column accepts. What is stored is the identifier; labels live in the dictionaries
 * (the expertise areas share the talk form's topic labels, `forms.talk.topics`).
 */

/** Who the nomination is for: the person filling in the form, or someone else. */
export const JURY_NOMINATION_KINDS = ['self', 'other'] as const

/** Areas of expertise. The same values as the talk form's topics, whose labels they use. */
export const JURY_EXPERTISE = [
  'development',
  'design',
  'ux',
  'accessibility',
  'ai',
  'project-management',
  'content',
  'marketing',
  'security',
  'infrastructure',
  'data',
  'other',
] as const

/**
 * Where a nomination is in the admin's hands (Stjórnborð → Dómnefnd): just arrived, the
 * nominee has been approached, they are on the jury, or not.
 */
export const JURY_NOMINATION_STATUSES = ['new', 'contacted', 'accepted', 'declined'] as const

export type JuryNominationKind = (typeof JURY_NOMINATION_KINDS)[number]
export type JuryExpertise = (typeof JURY_EXPERTISE)[number]
export type JuryNominationStatus = (typeof JURY_NOMINATION_STATUSES)[number]

const has = (list: readonly string[], value: unknown) =>
  typeof value === 'string' && list.includes(value)

export function isJuryNominationKind(value: unknown): value is JuryNominationKind {
  return has(JURY_NOMINATION_KINDS, value)
}

export function isJuryExpertise(value: unknown): value is JuryExpertise {
  return has(JURY_EXPERTISE, value)
}

export function isJuryNominationStatus(value: unknown): value is JuryNominationStatus {
  return has(JURY_NOMINATION_STATUSES, value)
}
