import { describe, expect, it } from 'vitest'
import { tierTitle } from './tier-title'

const name = { is: 'Fyrirtækjavefur: sprotar', en: 'Company Website: Startup' }

describe('tierTitle', () => {
  it('capitalises the tier label shown on its own', () => {
    expect(tierTitle({ tierLabel: { is: 'sprotar', en: 'Startup' }, name }, 'is')).toBe('Sprotar')
    expect(
      tierTitle({ tierLabel: { is: 'lítil fyrirtæki', en: 'Small' }, name }, 'is'),
    ).toBe('Lítil fyrirtæki')
    expect(tierTitle({ tierLabel: { is: 'sprotar', en: 'Startup' }, name }, 'en')).toBe('Startup')
  })

  it('falls back to the category name without a tier label', () => {
    expect(tierTitle({ tierLabel: null, name }, 'is')).toBe(name.is)
  })
})
