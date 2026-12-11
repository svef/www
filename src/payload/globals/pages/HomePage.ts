import type { GlobalConfig } from 'payload'
import { validateLinkTarget } from '@/lib/link-target'
import { revalidateGlobal } from '@/payload/hooks/revalidate'

/**
 * The home page's copy and switches.
 *
 * Redesign (#129): the page is the export's `forsida` — hero, intro band, awards, events.
 * The copy here is the only source of the home page's text: a field left empty shows
 * nothing on the page, and nothing in the code stands in for it.
 *
 * The fields marked "unused" below are hidden from the admin: the one-sentence headline,
 * the news section (the export's home has no news), the About block (About SVEF is in the
 * main menu), and what belonged to the page before the redesign (a hero lede, the
 * "happening now" spotlight, the winners and photos strips). They stay in the schema so a database that other branches still build
 * against keeps its columns; drop them together once the redesign has landed.
 */
/** Shared by the hero's two link fields. Not localized: a site page is linked in the reader's language. */
const LINK_DESCRIPTION =
  'Where the button goes: a page on this site, starting with “/” (e.g. /vidburdir, /innsendingar), or a full address (https://…). Site pages open in the reader’s language. Empty: no button.'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  access: { read: () => true },
  // An editor's save shows up on the next request rather than within the
  // five-minute window (svef/www#67). Which pages it reaches: `hooks/paths.ts`.
  hooks: revalidateGlobal('home-page'),
  fields: [
    {
      name: 'heroLines',
      type: 'array',
      localized: true,
      labels: { singular: 'Line', plural: 'Hero lines' },
      admin: {
        description:
          'The headline, one row per line as it is broken on the page. Each word animates on its own, so keep a line short.',
      },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      name: 'heroPrimaryLabel',
      type: 'text',
      localized: true,
      admin: { description: 'Label of the hero’s first button. Shown only with a link below.' },
    },
    {
      name: 'heroPrimaryLink',
      type: 'text',
      validate: validateLinkTarget,
      admin: { description: LINK_DESCRIPTION },
    },
    {
      name: 'heroSecondaryLabel',
      type: 'text',
      localized: true,
      admin: { description: 'Label of the hero’s second button. Shown only with a link below.' },
    },
    {
      name: 'heroSecondaryLink',
      type: 'text',
      validate: validateLinkTarget,
      admin: { description: LINK_DESCRIPTION },
    },
    {
      name: 'introBand',
      type: 'group',
      fields: [
        {
          name: 'text',
          type: 'textarea',
          localized: true,
          admin: { description: 'The statement in the violet band under the hero.' },
        },
      ],
    },
    {
      name: 'awardsSection',
      type: 'group',
      admin: { description: 'The Web Awards band, under the intro.' },
      fields: [
        {
          name: 'lines',
          type: 'array',
          localized: true,
          labels: { singular: 'Line', plural: 'Heading lines' },
          admin: { description: 'The heading, one row per line as it is broken on the page.' },
          fields: [{ name: 'text', type: 'text', required: true }],
        },
        {
          name: 'meta',
          type: 'text',
          localized: true,
          admin: {
            description:
              'The date · venue line above the heading, used while no award edition has a ceremony date. Once one does, the site writes the line from the edition.',
          },
        },
        {
          name: 'teaser',
          type: 'text',
          localized: true,
          admin: { description: 'The line under the heading until submissions open.' },
        },
        {
          name: 'openLinkLabel',
          type: 'text',
          localized: true,
          admin: {
            description:
              'The link under the heading while submissions are open (to the submissions page).',
          },
        },
      ],
    },
    {
      name: 'eventsSection',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', localized: true },
        {
          name: 'lead',
          type: 'textarea',
          localized: true,
          admin: { description: 'The paragraph beside the heading.' },
        },
        { name: 'linkLabel', type: 'text', localized: true, admin: { description: 'Label of the link to all events.' } },
      ],
    },
    { name: 'showUpcomingEvents', type: 'checkbox', defaultValue: true },

    // ---- Unused since the redesign (see above) -----------------------------------------
    // The home page's About block, dropped 2026-12-11: About SVEF is in the main menu.
    {
      name: 'aboutSection',
      type: 'group',
      admin: { hidden: true },
      fields: [
        { name: 'heading', type: 'text', localized: true },
        { name: 'text', type: 'textarea', localized: true },
        { name: 'linkLabel', type: 'text', localized: true },
      ],
    },
    { name: 'heroSentence', type: 'text', localized: true, admin: { hidden: true } },
    {
      name: 'newsSection',
      type: 'group',
      admin: { hidden: true },
      fields: [
        { name: 'heading', type: 'text', localized: true },
        { name: 'linkLabel', type: 'text', localized: true },
      ],
    },
    { name: 'showLatestNews', type: 'checkbox', defaultValue: true, admin: { hidden: true } },
    { name: 'heroHook', type: 'text', localized: true, admin: { hidden: true } },
    {
      name: 'happeningNow',
      type: 'group',
      admin: { hidden: true },
      fields: [
        {
          name: 'mode',
          type: 'select',
          defaultValue: 'nextEvent',
          options: [
            { label: 'Next event', value: 'nextEvent' },
            { label: 'Winner spotlight', value: 'winner' },
            { label: 'Hidden', value: 'hidden' },
          ],
        },
        { name: 'winner', type: 'relationship', relationTo: 'award-winners' },
      ],
    },
    { name: 'showRecentWinners', type: 'checkbox', defaultValue: true, admin: { hidden: true } },
    { name: 'showPhotos', type: 'checkbox', defaultValue: true, admin: { hidden: true } },
  ],
}
