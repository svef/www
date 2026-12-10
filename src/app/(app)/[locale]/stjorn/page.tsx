import { notFound } from 'next/navigation'
import { getDictionary, isLocale } from '@/lib/i18n'
import { resolveContentLocale } from '@/lib/localized'
import { getAboutContent, listBoardMembers } from '@/lib/content/about'
import { TranslationNote } from '@/components/TranslationNote/TranslationNote'
import { PageHead } from '@/components/PageHead/PageHead'
import { PageSection } from '@/components/PageSection/PageSection'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { BoardCard, type Accent } from '@/components/BoardCard/BoardCard'
import { BoardGrid } from '@/components/BoardCard/BoardGrid'
import { cardMetadata } from '@/lib/og/metadata'
import { getPageText, headProps, localesOf } from '@/lib/content/page-text'

export const generateMetadata = cardMetadata('stjorn')

/**
 * Statically prerendered for both locales and refreshed by ISR.
 *
 * `/stjorn` adds no dynamic segment of its own — the only thing that varies is
 * `[locale]`, and the layout above already generates it — so this route needs
 * `revalidate` and nothing else. See the rendering section of `CLAUDE.md`.
 *
 * Split out of `/um-svef` by svef/www#103, so each of the three sections that
 * used to live there gets its own `TranslationNote` scoped to its own content
 * rather than one note covering all of them.
 */
export const revalidate = 300

/** Rotates across the grid, as in the design export. Positional, not per person. */
const ACCENTS: Accent[] = ['violet', 'pink', 'yellow', 'red']

export default async function BoardPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const t = getDictionary(locale)
  const [board, about, text] = await Promise.all([
    listBoardMembers(locale),
    getAboutContent(locale),
    getPageText(locale),
  ])

  const contentLocale = resolveContentLocale(
    [
      ...localesOf(text.board.title),
      ...board.map((member) => member.roleLocale),
      ...board.flatMap((member) => (member.bio ? [member.bioLocale] : [])),
      ...(about.boardIntro ? [about.boardIntroLocale] : []),
    ],
    locale,
  )

  const langOf = (of: typeof locale) => (of === locale ? undefined : of)

  /**
   * "hjá" / "at", joining a board role to the employer it belongs to.
   *
   * Taken from the role's own language rather than the page's: on `/en` a role
   * that fell back to Icelandic keeps an Icelandic connector, so the phrase reads
   * as one language instead of half-translated. It sits inside the same
   * `lang`-marked span as the role for the same reason.
   */
  const companyPrefix = (of: typeof locale) => getDictionary(of).about.boardCompanyPrefix

  // The note is the first thing inside `<main>`, so the skip link lands on it
  // rather than past it.
  return (
    <>
      <TranslationNote pageLocale={locale} contentLocale={contentLocale} />
      <PageHead
        title={text.board.title?.text ?? ''}
        titleLang={text.board.title?.lang}
        lede={about.boardIntro ?? undefined}
        ledeLang={about.boardIntro ? langOf(about.boardIntroLocale) : undefined}
        stickers="stjorn"
        locale={locale}
      />

      <PageSection last>
        {board.length === 0 ? (
          // A board with no members reads as a broken page, not a quiet one —
          // svef/www#76 — so this says so rather than leaving the page header
          // over an empty grid.
          <EmptyState title={t.about.boardEmpty.title} body={t.about.boardEmpty.body} />
        ) : (
          <BoardGrid>
            {board.map((member, i) => (
              <BoardCard
                key={member.name}
                name={member.name}
                role={member.role}
                company={member.company}
                companyPrefix={companyPrefix(member.roleLocale)}
                portrait={member.portrait}
                roleLang={langOf(member.roleLocale)}
                bio={member.bio}
                links={member.links.map((link) => ({
                  ...link,
                  label: `${t.about.boardLinks[link.network]}: ${member.name}`,
                }))}
                bioLang={member.bio ? langOf(member.bioLocale) : undefined}
                accent={ACCENTS[i % ACCENTS.length]}
                side={i % 2 === 0 ? 'right' : 'left'}
                index={i}
              />
            ))}
          </BoardGrid>
        )}
      </PageSection>
    </>
  )
}
