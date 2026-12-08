import { cardMetadata } from '@/lib/og/metadata'
import { notFound } from 'next/navigation'
import { getDictionary, isLocale } from '@/lib/i18n'
import { PageHead } from '@/components/PageHead/PageHead'
import { PageSection } from '@/components/PageSection/PageSection'
import styles from '../form-page.module.scss'
import { JuryNominationForm } from '@/components/JuryNominationForm/JuryNominationForm'
import { getPageText, headProps } from '@/lib/content/page-text'

export const generateMetadata = cardMetadata('domnefnd')

/** Reads the `page-text` global; see "Rendering" in CLAUDE.md. */
export const revalidate = 300

/**
 * Nominating someone, or yourself, for the Web Awards jury. Public: no account needed, and
 * linked from the footer and the submissions page.
 */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const forms = getDictionary(locale).forms
  const text = await getPageText(locale)

  return (
    <>
      <PageHead {...headProps(text.jury)} locale={locale} />
      <PageSection last>
        <div className={styles.page}>
          <JuryNominationForm
            locale={locale}
            copy={forms}
            heading={text.jury.heading}
            intro={text.jury.intro}
          />
        </div>
      </PageSection>
    </>
  )
}
