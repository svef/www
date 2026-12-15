import { describe, it, expect } from 'vitest'
import { fill, fillCopy, toCopy, toFeedbackSubjects, toLines, toSchedule, toSections } from './page-text-mapping'
import { toPageText } from './page-text'

describe('toCopy', () => {
  it('is null when neither language has it: nothing in the code stands in', () => {
    expect(toCopy(null, 'en')).toBeNull()
    expect(toCopy({ is: '  ', en: '' }, 'en')).toBeNull()
  })

  it('marks Icelandic on an English page', () => {
    expect(toCopy({ is: 'Viðburðir' }, 'en')).toEqual({ text: 'Viðburðir', locale: 'is', lang: 'is' })
    expect(toCopy({ is: 'Viðburðir', en: 'Events' }, 'en')).toEqual({
      text: 'Events',
      locale: 'en',
      lang: undefined,
    })
  })
})

describe('toLines', () => {
  it('takes the locale’s rows, else Icelandic’s, else none', () => {
    const rows = (...t: string[]) => t.map((text) => ({ text }))
    expect(toLines({ is: rows('a'), en: rows('b') }, 'text', 'en').lines).toEqual(['b'])
    expect(toLines({ is: rows('a', ' ') }, 'text', 'en')).toEqual({ lines: ['a'], locale: 'is', lang: 'is' })
    expect(toLines(null, 'text', 'en')).toEqual({ lines: [], locale: 'en', lang: undefined })
  })
})

describe('toSchedule', () => {
  it('takes the locale’s complete rows, else Icelandic’s, else none', () => {
    const is = [{ when: '1. feb', what: 'Frestur' }]
    const en = [{ when: '1 Feb', what: 'Deadline' }, { when: '2 Feb', what: ' ' }]
    expect(toSchedule({ is, en }, 'en')).toEqual({
      steps: [{ when: '1 Feb', what: 'Deadline' }],
      locale: 'en',
      lang: undefined,
    })
    expect(toSchedule({ is, en: [] }, 'en')).toEqual({ steps: is, locale: 'is', lang: 'is' })
    expect(toSchedule(null, 'is')).toEqual({ steps: [], locale: 'is', lang: undefined })
  })
})

describe('toSections', () => {
  const state = (text: string) =>
    ({ root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] } }) as never

  it('takes the locale’s complete sections, else Icelandic’s, else none', () => {
    const is = [{ title: 'Trúnaður', text: state('Allt er trúnaðarmál.') }]
    const en = [
      { title: 'Confidentiality', text: state('Everything is confidential.') },
      { title: ' ', text: state('No title') },
      { title: 'Empty', text: state('  ') },
    ]
    expect(toSections({ is, en }, 'en')).toEqual({
      sections: [{ title: 'Confidentiality', text: en[0].text }],
      lang: undefined,
    })
    expect(toSections({ is, en: [] }, 'en')).toEqual({ sections: is, lang: 'is' })
    expect(toSections({ is }, 'is')).toEqual({ sections: is, lang: undefined })
    expect(toSections(null, 'en')).toEqual({ sections: [], lang: undefined })
  })
})

describe('fill', () => {
  it('fills the placeholders it is given and leaves the rest as written', () => {
    expect(fill('Opnað {date}. {year} {nope}', { date: '8. desember', year: 2026 })).toBe(
      'Opnað 8. desember. 2026 {nope}',
    )
    expect(fillCopy(null, { date: 'x' })).toBeNull()
  })
})

describe('toFeedbackSubjects', () => {
  it('keeps the editor’s order and drops unknown, repeated and unlabelled rows', () => {
    const out = toFeedbackSubjects(
      [
        { subject: 'other', label: { is: 'Annað' } },
        { subject: 'nonsense', label: { is: 'X' } },
        { subject: 'general', label: { is: 'Almennt', en: 'General' } },
        { subject: 'other', label: { is: 'Annað aftur' } },
        { subject: 'awards', label: { is: ' ' } },
      ],
      'en',
    )
    expect(out.map((s) => [s.value, s.label.text])).toEqual([
      ['other', 'Annað'],
      ['general', 'General'],
    ])
  })
})

describe('toPageText', () => {
  it('reads an empty global as all empty', () => {
    const t = toPageText(null, 'is')
    expect(t.events).toEqual({ title: null, lead: null })
    expect(t.submissions.need.lines).toEqual([])
    expect(t.feedback.subjects).toEqual([])
  })

  it('reads a group per page', () => {
    const t = toPageText(
      {
        events: { title: { is: 'Viðburðir', en: 'Events' }, lead: { is: 'Fyrirlestrar.' } },
        submissions: { need: { is: [{ item: 'Tengla.' }] }, ctaBefore: { is: 'Opnað {date}.' } },
      },
      'en',
    )
    expect(t.events.title?.text).toBe('Events')
    expect(t.events.lead?.lang).toBe('is')
    expect(t.submissions.need.lines).toEqual(['Tengla.'])
    expect(fillCopy(t.submissions.ctaBefore, { date: '8 December' })?.text).toBe('Opnað 8 December.')
  })
})
