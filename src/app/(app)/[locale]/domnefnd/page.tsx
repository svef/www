import { cardMetadata } from '@/lib/og/metadata'
import { notFound } from 'next/navigation'
import { getDictionary, isLocale } from '@/lib/i18n'
import { PageHead } from '@/components/PageHead/PageHead'
import { PageSection } from '@/components/PageSection/PageSection'
import styles from '../form-page.module.scss'
import juryStyles from './jury.module.scss'
import { RichText } from '@/components/RichText/RichText'
import { Stair, StairText } from '@/components/Stair/Stair'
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
 *
 * The sections are ruled rows, a title beside its text (the About page's brand kit, the
 * export's `.bk-block`). The schedule sits under a stair head and is laid out as the
 * submissions page's category cells (the export's `.cat2`): number, date, what happens.
 */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const forms = getDictionary(locale).forms
  const text = await getPageText(locale)
  const { sections, timelineTitle, timeline } = text.jury

  return (
    <>
      <PageHead {...headProps(text.jury)} locale={locale} />
      {sections.sections.length > 0 && (
        <PageSection>
          <div className={juryStyles.rows} lang={sections.lang}>
            {sections.sections.map((section, i) => (
              <section key={i} className={juryStyles.row} aria-labelledby={`jury-section-${i}`}>
                <h2 id={`jury-section-${i}`} className={juryStyles.rowTitle}>
                  {section.title}
                </h2>
                <RichText data={section.text} className={juryStyles.rowText} />
              </section>
            ))}
          </div>
        </PageSection>
      )}
      {timelineTitle && timeline.steps.length > 0 && (
        <section aria-labelledby="jury-schedule" className={juryStyles.schedule}>
          <Stair preset="pink" className={juryStyles.stair}>
            <StairText>
              <h2 id="jury-schedule" className={juryStyles.scheduleTitle} lang={timelineTitle.lang}>
                {timelineTitle.text}
              </h2>
            </StairText>
          </Stair>
          <div className={juryStyles.cellsWrap}>
            <ol className={juryStyles.cells} lang={timeline.lang}>
              {timeline.steps.map((step, i) => (
                <li key={i} className={juryStyles.cell}>
                  <span className={juryStyles.num} aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={juryStyles.when}>{step.when}</span>
                  <span className={juryStyles.what}>{step.what}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
      <PageSection last>
        <div className={`${styles.page} ${juryStyles.form}`}>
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
