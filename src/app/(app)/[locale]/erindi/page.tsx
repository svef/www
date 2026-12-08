import { cardMetadata } from '@/lib/og/metadata'
import { notFound } from 'next/navigation'
import { getDictionary, isLocale } from '@/lib/i18n'
import { PageHead } from '@/components/PageHead/PageHead'
import { PageSection } from '@/components/PageSection/PageSection'
import styles from '../form-page.module.scss'
import { TalkProposalForm } from '@/components/TalkProposalForm/TalkProposalForm'
import { getPageText, headProps, localesOf } from '@/lib/content/page-text'

export const generateMetadata = cardMetadata('erindi')

/** Reads the `page-text` global; see "Rendering" in CLAUDE.md. */
export const revalidate = 300

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const forms = getDictionary(locale).forms
  const text = await getPageText(locale)

  return (
    <>
      <PageHead {...headProps(text.talk)} stickers="erindi" locale={locale} />
      <PageSection last>
        <div className={styles.page}>
          <TalkProposalForm
            locale={locale}
            copy={forms}
            heading={text.talk.heading}
            intro={text.talk.intro}
          />
        </div>
      </PageSection>
    </>
  )
}
