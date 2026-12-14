import { cardMetadata } from '@/lib/og/metadata'
import { notFound } from 'next/navigation'
import { getDictionary, isLocale } from '@/lib/i18n'
import { PageHead } from '@/components/PageHead/PageHead'
import { PageSection } from '@/components/PageSection/PageSection'
import styles from '../form-page.module.scss'
import juryStyles from './jury.module.scss'
import { RichText } from '@/components/RichText/RichText'
import { SectionHead } from '@/components/SectionHead/SectionHead'
import { JuryNominationForm } from '@/components/JuryNominationForm/JuryNominationForm'
import { getPageText, headProps } from '@/lib/content/page-text'

export const generateMetadata = cardMetadata('domnefnd')

/** Reads the `page-text` global; see "Rendering" in CLAUDE.md. */
export const revalidate = 300

/**
 * Nominating someone, or yourself, for the Web Awards jury. Public: no account needed, and
 * linked from the footer and the submissions page (while it is in `UNLINKED_PAGES`, from
 * nowhere). Above the form, what being on the jury involves and its schedule, both from the
 * `page-text` global; either one left empty is simply not shown.
 */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const forms = getDictionary(locale).forms
  const text = await getPageText(locale)
  const { body, timelineTitle, timeline } = text.jury

  return (
    <>
      <PageHead {...headProps(text.jury)} locale={locale} />
      {body && (
        <PageSection>
          <RichText data={body.data} lang={body.lang} className={juryStyles.body} />
        </PageSection>
      )}
      {timelineTitle && timeline.steps.length > 0 && (
        <PageSection aria-labelledby="jury-schedule">
          <SectionHead id="jury-schedule" title={timelineTitle.text} titleLang={timelineTitle.lang} />
          <ol className={juryStyles.schedule} lang={timeline.lang}>
            {timeline.steps.map((step, i) => (
              <li key={i} className={juryStyles.step}>
                <span className={juryStyles.when}>{step.when}</span>
                <span className={juryStyles.what}>{step.what}</span>
              </li>
            ))}
          </ol>
        </PageSection>
      )}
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
