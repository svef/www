import type { Field, GlobalConfig, TextField, TextareaField } from 'payload'
import { revalidateGlobal } from '@/payload/hooks/revalidate'
import { FEEDBACK_SUBJECTS } from '@/payload/collections/Submissions'

/**
 * The heading and intro of the pages that have no global of their own, and the rest of
 * the running text on them: one place for an editor to find "the text at the top of the
 * events page".
 *
 * Everything here is the only source of what it holds. A field left empty shows nothing
 * on the page; nothing in the code stands in for it.
 *
 * What stays in code is the interface: button labels, form fields and their errors,
 * screen-reader labels, the "nothing here yet" messages, and the page *names* in the
 * menu, the footer, the browser tab and the link-preview cards.
 */

const title = (where: string): TextField => ({
  name: 'title',
  type: 'text',
  localized: true,
  admin: { description: `The big heading at the top of ${where}.` },
})

const lead = (where: string): TextareaField => ({
  name: 'lead',
  type: 'textarea',
  localized: true,
  admin: { description: `The paragraph under the heading at the top of ${where}.` },
})

/** One collapsible group per page, so the admin reads as a list of pages. */
const pageGroup = (name: string, label: string, fields: Field[]): Field => ({
  name,
  type: 'group',
  label,
  fields,
})

export const PageText: GlobalConfig = {
  slug: 'page-text',
  label: 'Page text',
  admin: {
    description:
      'The heading and intro of each page, and the other running text on them. The home, about, membership and Web Awards pages have pages of their own.',
  },
  access: { read: () => true },
  // An editor's save shows up on the next request (svef/www#67). Which pages it reaches:
  // `hooks/paths.ts`.
  hooks: revalidateGlobal('page-text'),
  fields: [
    pageGroup('events', 'Events (/vidburdir)', [title('the events page'), lead('the events page')]),
    pageGroup('news', 'News (/frettir)', [title('the news page'), lead('the news page')]),
    pageGroup('photos', 'Photos (/myndir)', [title('the photos page'), lead('the photos page')]),
    pageGroup('about', 'About SVEF (/um-svef)', [title('the About SVEF page')]),
    pageGroup('board', 'Board (/stjorn)', [
      {
        ...title('the board page'),
        admin: {
          description:
            'The big heading at the top of the board page. The paragraph under it is "Board intro" on the About page.',
        },
      },
    ]),
    pageGroup('bylaws', 'Bylaws (/log-svef)', [
      title('the bylaws page'),
      {
        name: 'process',
        type: 'group',
        label: 'Proposing a change',
        admin: {
          description:
            'The box under the bylaws on how to propose a change. The repository link and the contact email are added by the site.',
        },
        fields: [
          { name: 'heading', type: 'text', localized: true },
          {
            name: 'repoLead',
            type: 'text',
            localized: true,
            admin: { description: 'Followed by the link to the bylaws repository.' },
          },
          {
            name: 'howTo',
            type: 'textarea',
            localized: true,
            admin: { description: 'Followed by the contact email address.' },
          },
          {
            name: 'howToEnd',
            type: 'text',
            localized: true,
            admin: { description: 'Follows the contact email address, in the same paragraph.' },
          },
          { name: 'meeting', type: 'textarea', localized: true },
          { name: 'article8', type: 'textarea', localized: true },
        ],
      },
    ]),
    pageGroup('contact', 'Contact (/hafa-samband)', [
      title('the contact page'),
      lead('the contact page'),
      {
        name: 'directHeading',
        type: 'text',
        localized: true,
        admin: { description: 'The heading above the email address and social links.' },
      },
    ]),
    pageGroup('submissions', 'Submissions (/innsendingar)', [
      title('the submissions page'),
      {
        ...lead('the submissions page'),
        admin: {
          description:
            'The paragraph under the heading at the top of the submissions page. {year} is replaced with the year of the awards.',
        },
      },
      {
        name: 'categoriesLead',
        type: 'textarea',
        localized: true,
        admin: {
          description:
            'The paragraph above the categories and prices. {percent} is replaced with the early-bird discount.',
        },
      },
      {
        name: 'needTitle',
        type: 'text',
        localized: true,
        admin: { description: 'The heading of the list of what to have at hand.' },
      },
      {
        name: 'need',
        type: 'array',
        localized: true,
        labels: { singular: 'Item', plural: 'What to have at hand' },
        fields: [{ name: 'item', type: 'text', required: true }],
      },
      {
        name: 'ctaTitle',
        type: 'text',
        localized: true,
        admin: { description: 'The heading of the box with the start button, at the bottom.' },
      },
      {
        name: 'ctaOpen',
        type: 'textarea',
        localized: true,
        admin: { description: 'The text in that box while submissions are open.' },
      },
      {
        name: 'ctaBefore',
        type: 'text',
        localized: true,
        admin: {
          description:
            'The text in that box before submissions open. {date} is replaced with the opening date.',
        },
      },
      {
        name: 'ctaClosed',
        type: 'text',
        localized: true,
        admin: {
          description:
            'The text in that box after submissions close. {date} is replaced with the last day.',
        },
      },
      {
        name: 'juryTitle',
        type: 'text',
        localized: true,
        admin: {
          description:
            'The heading of the box that points to the jury nomination form. Leave it empty to hide the box.',
        },
      },
      {
        name: 'juryText',
        type: 'textarea',
        localized: true,
        admin: { description: 'The paragraph in that box, above the link to the form.' },
      },
    ]),
    pageGroup('feedback', 'Feedback form (/abendingar)', [
      title('the feedback page'),
      lead('the feedback page'),
      {
        name: 'heading',
        type: 'text',
        localized: true,
        admin: { description: 'The heading beside the form.' },
      },
      {
        name: 'subjects',
        type: 'array',
        labels: { singular: 'Subject', plural: 'Subjects' },
        admin: {
          description:
            'The topics a reader can pick, in this order; the first is picked to begin with. Each is one of a fixed set the feedback inbox knows; "Other" asks the reader to say what it is about.',
        },
        fields: [
          {
            name: 'subject',
            type: 'select',
            required: true,
            options: FEEDBACK_SUBJECTS.map((value) => ({ label: value, value })),
          },
          { name: 'label', type: 'text', required: true, localized: true },
        ],
      },
    ]),
    pageGroup('talk', 'Talk proposals (/erindi)', [
      title('the talk proposal page'),
      lead('the talk proposal page'),
      {
        name: 'heading',
        type: 'text',
        localized: true,
        admin: { description: 'The heading beside the form.' },
      },
      {
        name: 'intro',
        type: 'textarea',
        localized: true,
        admin: { description: 'The paragraph under that heading.' },
      },
    ]),
    pageGroup('jury', 'Jury nominations (/domnefnd)', [
      title('the jury nomination page'),
      lead('the jury nomination page'),
      {
        name: 'sections',
        type: 'array',
        localized: true,
        labels: { singular: 'Section', plural: 'What the jury involves' },
        admin: {
          description:
            'What being on the jury involves, shown above the schedule as rows: a title on the left, its text on the right. Keep the judging criteria and scoring out of it.',
        },
        fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'text', type: 'richText', required: true },
        ],
      },
      // Superseded by `sections`, which a migration filled from it. Hidden here and no
      // longer read; it stays only while the code on `main` still reads it, then goes.
      {
        name: 'body',
        type: 'richText',
        localized: true,
        admin: { hidden: true },
      },
      {
        name: 'timelineTitle',
        type: 'text',
        localized: true,
        admin: { description: 'The heading above the schedule. Leave it empty to hide the schedule.' },
      },
      {
        name: 'timeline',
        type: 'array',
        localized: true,
        labels: { singular: 'Step', plural: 'Schedule' },
        admin: { description: 'The jury schedule, in order: when, and what happens.' },
        fields: [
          { name: 'when', type: 'text', required: true },
          { name: 'what', type: 'textarea', required: true },
        ],
      },
      {
        name: 'heading',
        type: 'text',
        localized: true,
        admin: { description: 'The heading beside the form.' },
      },
      {
        name: 'intro',
        type: 'textarea',
        localized: true,
        admin: { description: 'The paragraph under that heading.' },
      },
    ]),
  ],
}
