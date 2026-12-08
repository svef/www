import type { CollectionConfig } from 'payload'
import { TALK_TOPICS } from './Submissions'

/**
 * Nominations for the Icelandic Web Awards jury, sent from `/domnefnd`.
 *
 * Same rules as the other form collections (`Submissions.ts`): rows arrive through a server
 * action using the Local API, public access is closed, nothing is localized, and `locale`
 * records which page a nomination came from so a reply can be written in that language.
 *
 * A person can nominate themselves or someone else. For someone else the nominator's own
 * name and email are required — a nomination nobody can be asked about is not one SVEF can
 * act on — and the nominee's email is optional, since the nominator may not have it.
 */

/** Who the nomination is for. */
export const JURY_NOMINATION_KINDS = ['self', 'other'] as const

/** Areas of expertise: the same set the talk form tags topics with, so the labels are shared. */
export const JURY_EXPERTISE = TALK_TOPICS

export const JuryNominations: CollectionConfig = {
  slug: 'jury-nominations',
  labels: { singular: 'Jury nomination', plural: 'Jury nominations' },
  access: {
    create: () => false,
    // Signed-in CMS users only (the `users` collection): the admin lists these rows, and
    // `() => false` would hide them from it too. The public API stays closed.
    read: ({ req }) => Boolean(req.user),
    update: () => false,
    delete: () => false,
  },
  admin: {
    useAsTitle: 'nomineeName',
    defaultColumns: ['nomineeName', 'kind', 'nominatorName', 'createdAt'],
    description: 'Jury nominations sent from the site. Read-only: nothing writes back here.',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: [
        { label: 'Nominated themselves', value: 'self' },
        { label: 'Nominated by someone else', value: 'other' },
      ],
    },
    { name: 'nomineeName', type: 'text', required: true },
    { name: 'nomineeEmail', type: 'email' },
    { name: 'nomineeWorkplace', type: 'text', admin: { description: 'Workplace and role.' } },
    { name: 'nomineeLink', type: 'text', admin: { description: 'Website, portfolio or LinkedIn.' } },
    {
      name: 'expertise',
      type: 'select',
      hasMany: true,
      options: JURY_EXPERTISE.map((value) => ({ label: value, value })),
    },
    { name: 'reason', type: 'textarea', required: true, admin: { description: 'Why they belong on the jury.' } },
    { name: 'nominatorName', type: 'text', admin: { description: 'Empty when they nominated themselves.' } },
    { name: 'nominatorEmail', type: 'email' },
    {
      name: 'nomineeInformed',
      type: 'checkbox',
      admin: { description: 'The nominator says the nominee knows about the nomination.' },
    },
    {
      name: 'locale',
      type: 'text',
      admin: { description: 'Which language the form was filled in.', readOnly: true },
    },
  ],
}
