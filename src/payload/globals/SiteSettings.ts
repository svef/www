import type { GlobalConfig } from 'payload'
import { revalidateGlobal } from '@/payload/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: () => true },
  // An editor's save shows up on the next request rather than within the
  // five-minute window (svef/www#67). It can appear on any page, so this flushes
  // the whole site; see `hooks/paths.ts`.
  hooks: revalidateGlobal('site-settings'),
  fields: [
    {
      name: 'meta',
      type: 'group',
      label: 'Search and link previews',
      fields: [
        {
          name: 'title',
          type: 'text',
          localized: true,
          admin: {
            description:
              'The site name in search results, browser tabs and link previews. A page adds its own name in front: "Viðburðir | SVEF".',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          admin: {
            description: 'The line under the site name in search results and link previews.',
          },
        },
      ],
    },
    {
      name: 'footerBlurb',
      type: 'textarea',
      localized: true,
      admin: { description: 'The paragraph in the footer, beside the logo.' },
    },
    {
      name: 'footer',
      type: 'group',
      label: 'Footer headings',
      fields: [
        {
          name: 'contactHeading',
          type: 'text',
          localized: true,
          admin: { description: 'Above the email address.' },
        },
        {
          name: 'programmeHeading',
          type: 'text',
          localized: true,
          admin: { description: 'Above the events, news and photos links.' },
        },
        {
          name: 'aboutHeading',
          type: 'text',
          localized: true,
          admin: { description: 'Above the About, board and bylaws links.' },
        },
        {
          name: 'involvedHeading',
          type: 'text',
          localized: true,
          admin: { description: 'Above the talk proposal, feedback and contact links.' },
        },
      ],
    },
    // Read by nothing since the redesign. Hidden rather than dropped: `main` still declares
    // it and shares this database, so the column goes at the cutover (#35).
    { name: 'tagline', type: 'text', localized: true, admin: { hidden: true } },
    { name: 'contactEmail', type: 'text', defaultValue: 'svef@svef.is' },
    {
      name: 'social',
      type: 'group',
      fields: [
        { name: 'facebook', type: 'text' },
        { name: 'instagram', type: 'text' },
        { name: 'linkedin', type: 'text' },
        // m.me/<page username> opens a Messenger thread with the page.
        { name: 'messenger', type: 'text' },
      ],
    },
  ],
}
