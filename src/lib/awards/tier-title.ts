import type { Localized } from './types'

/**
 * A size tier's label shown on its own, e.g. "Sprotar". Stored lowercase because it is also
 * written after its group with a colon ("Fyrirtækjavefur: sprotar"); standing alone it starts
 * with a capital, like any heading. A category without a tier label is shown by its name.
 */
export function tierTitle(
  c: { tierLabel?: Localized | null; name: Localized },
  locale: keyof Localized,
): string {
  const label = c.tierLabel?.[locale]
  if (!label) return c.name[locale]
  return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1)
}
