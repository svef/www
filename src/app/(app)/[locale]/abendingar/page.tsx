import { cardMetadata } from '@/lib/og/metadata'
import { notFound } from 'next/navigation'
import { getDictionary, isLocale } from '@/lib/i18n'
import { PageHead } from '@/components/PageHead/PageHead'
import { PageSection } from '@/components/PageSection/PageSection'
import styles from '../form-page.module.scss'
import { FeedbackForm } from '@/components/FeedbackForm/FeedbackForm'
import { getPageText, headProps } from '@/lib/content/page-text'

export const generateMetadata = cardMetadata('abendingar')

/** Reads the `page-text` global; see "Rendering" in CLAUDE.md. */
export const revalidate = 300

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const forms = getDictionary(locale).forms
  const text = await getPageText(locale)

  return (
    <>
      <PageHead {...headProps(text.feedback)} locale={locale} />
      <PageSection last>
        <div className={styles.page}>
          <FeedbackForm
            locale={locale}
            copy={forms}
            heading={text.feedback.heading}
            subjects={text.feedback.subjects}
          />
        </div>
      </PageSection>
    </>
  )
}
