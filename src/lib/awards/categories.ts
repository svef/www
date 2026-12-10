import categoriesJson from './data/categories-2026.json'
import type { Edition, Localized } from './types'

export type CategoryGroup = {
  slug: string
  sortOrder: number
  selectOne: boolean
  name: Localized
  description: Localized | null
}

export type Category = {
  slug: string
  group: string | null
  sortOrder: number
  name: Localized
  blurb: Localized | null
  description: Localized | null
  /** Regular price, whole ISK. */
  price: number
  tierLabel?: Localized
  /**
   * Can't be combined with any other category: a project that needs a login is only eligible
   * for the Logged-In Platform category. Expanded into `CATEGORY_EXCLUSIONS` below.
   */
  exclusive?: boolean
  /** Why the category can't be combined, shown in the dialog that asks before switching (`ExclusiveDialog`). */
  note?: Localized
}

type Data = {
  edition: Edition
  groups: CategoryGroup[]
  categories: Category[]
  exclusions: [string, string][]
}

const data = categoriesJson as unknown as Data

export const EDITION_2026: Edition = data.edition
export const CATEGORY_GROUPS: readonly CategoryGroup[] = data.groups
export const CATEGORIES: readonly Category[] = data.categories
/** Categories that can't be combined with any other. */
export const EXCLUSIVE_CATEGORIES: readonly string[] = data.categories
  .filter((c) => c.exclusive)
  .map((c) => c.slug)

/**
 * Symmetric pairs: a project can't be in both. The listed pairs, plus every pairing of an
 * exclusive category with any other category.
 */
export const CATEGORY_EXCLUSIONS: readonly (readonly [string, string])[] = [
  ...data.exclusions,
  ...EXCLUSIVE_CATEGORIES.flatMap((x) =>
    data.categories
      .filter((c) => c.slug !== x)
      .map((c) => [x, c.slug] as [string, string])
      .filter(([a, b]) => !data.exclusions.some(([p, q]) => (p === a && q === b) || (p === b && q === a))),
  ),
]

export function isExclusiveCategory(slug: string): boolean {
  return EXCLUSIVE_CATEGORIES.includes(slug)
}

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug)
}
