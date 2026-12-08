import { describe, it, expect } from 'vitest'
import { toAwardsMeta, toHomeSettings, type HomePageAllLocales } from './home-mapping'

function global(overrides: Partial<HomePageAllLocales> = {}): HomePageAllLocales {
  return {
    id: 1,
    updatedAt: '',
    createdAt: '',
    ...overrides,
  } as HomePageAllLocales
}

const rows = (...lines: string[]) => lines.map((text) => ({ text }))

describe('toHomeSettings: the hero', () => {
  it('uses the locale’s own lines', () => {
    const s = toHomeSettings(
      global({
        heroLines: { is: rows('Félag fólksins', 'sem býr til'), en: rows('The people who', 'build the web') },
      }),
      'en',
    )
    expect(s.hero.lines).toEqual(['The people who', 'build the web'])
    expect(s.hero.locale).toBe('en')
    expect(s.hero.lang).toBeUndefined()
  })

  it('falls back to the Icelandic lines, and says so', () => {
    const s = toHomeSettings(global({ heroLines: { is: rows('Félag fólksins') } }), 'en')
    expect(s.hero.lines).toEqual(['Félag fólksins'])
    expect(s.hero.locale).toBe('is')
    expect(s.hero.lang).toBe('is')
  })

  it('drops blank lines', () => {
    const s = toHomeSettings(global({ heroLines: { is: rows('Eitt', '  ', 'Tvö') } }), 'is')
    expect(s.hero.lines).toEqual(['Eitt', 'Tvö'])
  })

  it('ignores the old one-sentence field: one long line is what ran off the screen', () => {
    const s = toHomeSettings(
      global({ heroSentence: { is: 'Félag fólksins sem býr til vefinn á Íslandi.' } } as unknown as Partial<HomePageAllLocales>),
      'is',
    )
    expect(s.hero.lines).toEqual([])
  })

  it('is empty, in the page’s language, with nothing written: no headline stands in', () => {
    const s = toHomeSettings(global(), 'en')
    expect(s.hero).toEqual({ lines: [], locale: 'en', lang: undefined })
  })
})

describe('toHomeSettings: copy', () => {
  it('is null for anything nobody has written: the code supplies no copy', () => {
    const s = toHomeSettings(global(), 'is')
    expect(s.primaryLabel).toBeNull()
    expect(s.introText).toBeNull()
    expect(s.eventsLead).toBeNull()
    expect(s.aboutText).toBeNull()
    expect(s.awardsTeaser).toBeNull()
    expect(s.awardsLines.lines).toEqual([])
  })

  it('treats a blank field as unwritten', () => {
    const s = toHomeSettings(
      global({ introBand: { text: { is: '   ', en: '' } }, aboutSection: { text: { is: '' } } }),
      'en',
    )
    expect(s.introText).toBeNull()
    expect(s.aboutText).toBeNull()
  })

  it('marks copy that fell back to Icelandic with its language', () => {
    const s = toHomeSettings(
      global({ eventsSection: { lead: { is: 'Fyrirlestrar.' } }, awardsSection: { teaser: { is: 'Opnað 8. desember' } } }),
      'en',
    )
    expect(s.eventsLead).toEqual({ text: 'Fyrirlestrar.', locale: 'is', lang: 'is' })
    expect(s.awardsTeaser?.lang).toBe('is')
    expect(s.locales).toContain('is')
  })

  it('reads the awards section', () => {
    const s = toHomeSettings(
      global({
        awardsSection: {
          lines: { is: rows('Íslensku', 'vefverðlaunin') },
          meta: { is: '19. mars 2026 · Harpa' },
          openLinkLabel: { is: 'Senda inn verkefni', en: 'Send in a submission' },
        },
      }),
      'en',
    )
    expect(s.awardsLines).toEqual({ lines: ['Íslensku', 'vefverðlaunin'], locale: 'is', lang: 'is' })
    expect(s.awardsMeta?.text).toBe('19. mars 2026 · Harpa')
    expect(s.awardsOpenLabel).toEqual({ text: 'Send in a submission', locale: 'en', lang: undefined })
  })

  it('reports only the page’s language when everything is in it', () => {
    const s = toHomeSettings(
      global({
        heroLines: { en: rows('Hello') },
        heroPrimaryLabel: { en: 'Join' },
        introBand: { text: { en: 'Intro' } },
      }),
      'en',
    )
    expect(new Set(s.locales)).toEqual(new Set(['en']))
  })
})

describe('toHomeSettings: which sections show', () => {
  it('shows the events by default: a fresh global has no flags saved', () => {
    const s = toHomeSettings(global(), 'is')
    expect(s.showUpcomingEvents).toBe(true)
  })

  it('honours the switch when it has been turned off', () => {
    const s = toHomeSettings(global({ showUpcomingEvents: false }), 'is')
    expect(s.showUpcomingEvents).toBe(false)
  })
})

describe('toAwardsMeta', () => {
  const written = { text: '19. mars 2026 · Harpa', locale: 'is' as const, lang: undefined }

  it('is the editor’s line with no ceremony', () => {
    expect(toAwardsMeta(null, 'is', written)).toBe(written)
  })

  it('is nothing with no ceremony and no line written', () => {
    expect(toAwardsMeta(null, 'is', null)).toBeNull()
  })

  it('is the ceremony’s date and venue', () => {
    expect(
      toAwardsMeta({ ceremonyDate: '2026-11-14T18:00:00.000Z', venue: 'Harpa' }, 'is', written)?.text,
    ).toBe('14. nóvember 2026 · Harpa')
    expect(
      toAwardsMeta({ ceremonyDate: '2026-11-14T18:00:00.000Z', venue: 'Harpa' }, 'en', written)?.text,
    ).toBe('14 November 2026 · Harpa')
  })

  it('is the date alone when no venue is set', () => {
    expect(
      toAwardsMeta({ ceremonyDate: '2026-11-14T18:00:00.000Z', venue: ' ' }, 'is', written)?.text,
    ).toBe('14. nóvember 2026')
  })

  it('is the editor’s line when the date cannot be read', () => {
    expect(toAwardsMeta({ ceremonyDate: 'nope', venue: 'Harpa' }, 'is', written)).toBe(written)
  })
})
