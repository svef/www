import { localePath, withoutHiddenLinks, isUnlinkedPath, type Dictionary, type Locale } from '@/lib/i18n'
import type { HeaderNavItem } from '@/components/Header/SiteNav'

/**
 * The primary navigation as data: what the header shows, in order, before the
 * hidden pages (`HIDDEN_PAGES`) are dropped.
 *
 * Lives here rather than inline in the layout so the e2e suite can derive its
 * expectations from the same source as the header, instead of retyping labels
 * and hrefs that change whenever the header is redesigned.
 */
export function buildNavItems(locale: Locale, t: Dictionary): HeaderNavItem[] {
  // Built through `localePath` rather than by hand: pages are named in the
  // reader's language, so an English nav has to link to /en/events, not
  // /en/vidburdir — which exists, but only as a redirect to it.
  return [
    // Events first: the programme is what a visitor is most often here for.
    { href: localePath('/vidburdir', locale), label: t.nav.events },
    // The Web Awards go to the submissions page while the awards page itself is on hold
    // (`HIDDEN_PAGES`). Point this back at `/vefverdlaunin` when that page returns.
    { href: localePath('/innsendingar', locale), label: t.nav.awards },
    { href: localePath('/frettir', locale), label: t.nav.news },
    {
      href: localePath('/um-svef', locale),
      label: t.nav.about,
      // The pages split out of About SVEF in #103. Web Awards gets a submenu
      // of its own next, which is why this is a property of an item rather
      // than a special case in the header.
      children: [
        { href: localePath('/stjorn', locale), label: t.about.boardTitle },
        { href: localePath('/log-svef', locale), label: t.about.bylawsTitle },
        { href: localePath('/spurt-og-svarad', locale), label: t.about.faqTitle },
      ],
    },
    { href: localePath('/skraning', locale), label: t.nav.membership },
  ]
}

/** `buildNavItems` minus the items and children that point at a hidden page. */
export function visibleNavItems(locale: Locale, t: Dictionary): HeaderNavItem[] {
  return buildNavItems(locale, t)
    .filter((item) => !isUnlinkedPath(item.href))
    .map((item) =>
      item.children ? { ...item, children: withoutHiddenLinks(item.children) } : item,
    )
}

export interface FooterColumn {
  heading: string
  /** `lang` of the heading, when it is not the page's (CMS copy that fell back). */
  headingLang?: string
  links: { href: string; label: string }[]
}

/** The column headings, from the `site-settings` global. Empty when not written. */
export type FooterColumnHeadings = Record<
  'programme' | 'about' | 'involved',
  { text: string; lang?: string } | null
>

/**
 * The footer's link columns, before the hidden pages are dropped. Same source
 * of truth as the header: link labels come from the dictionary (they are the pages'
 * names, as in the header) and every href goes through `localePath`. The column
 * headings are the `site-settings` global's. The export's fourth column, `Lagalegt`, is left out on
 * purpose — the privacy and cookie pages are skipped for now (#121).
 */
export function buildFooterColumns(
  locale: Locale,
  t: Dictionary,
  headings: FooterColumnHeadings,
): FooterColumn[] {
  const head = (h: FooterColumnHeadings[keyof FooterColumnHeadings]) => ({
    heading: h?.text ?? '',
    headingLang: h?.lang,
  })
  return [
    {
      ...head(headings.programme),
      links: [
        { href: localePath('/vidburdir', locale), label: t.nav.events },
        { href: localePath('/vefverdlaunin', locale), label: t.nav.awards },
        { href: localePath('/frettir', locale), label: t.nav.news },
        { href: localePath('/myndir', locale), label: t.photos.title },
      ],
    },
    {
      ...head(headings.about),
      links: [
        { href: localePath('/um-svef', locale), label: t.footer.aboutClub },
        { href: localePath('/stjorn', locale), label: t.about.boardTitle },
        { href: localePath('/log-svef', locale), label: t.about.bylawsTitle },
        { href: localePath('/spurt-og-svarad', locale), label: t.about.faqTitle },
      ],
    },
    {
      ...head(headings.involved),
      links: [
        { href: localePath('/skraning', locale), label: t.nav.membership },
        { href: localePath('/erindi', locale), label: t.forms.talk.title },
        { href: localePath('/domnefnd', locale), label: t.forms.jury.title },
        { href: localePath('/abendingar', locale), label: t.forms.feedback.title },
        { href: localePath('/hafa-samband', locale), label: t.nav.contact },
      ],
    },
  ]
}

/** `buildFooterColumns` minus links to hidden pages, and any column left empty. */
export function visibleFooterColumns(
  locale: Locale,
  t: Dictionary,
  headings: FooterColumnHeadings,
): FooterColumn[] {
  return buildFooterColumns(locale, t, headings)
    .map((column) => ({ ...column, links: withoutHiddenLinks(column.links) }))
    .filter((column) => column.links.length > 0)
}
