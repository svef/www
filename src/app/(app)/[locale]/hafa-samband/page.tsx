import { notFound } from 'next/navigation'
import { getDictionary, isLocale, type Locale } from '@/lib/i18n'
import { PageHead } from '@/components/PageHead/PageHead'
import { PageSection } from '@/components/PageSection/PageSection'
import { FormHead } from '@/components/FormParts/FormParts'
import { ContactForm, type ContactFormLabels } from '@/components/ContactForm/ContactForm'
import { SocialIcon } from '@/components/SocialIcon/SocialIcon'
import { getSiteChrome } from '@/lib/content/site-settings'
import { getPageText, headProps } from '@/lib/content/page-text'
import styles from './contact.module.scss'
import page from '../form-page.module.scss'
import { cardMetadata } from '@/lib/og/metadata'

export const generateMetadata = cardMetadata('hafa-samband')

/**
 * The form's labels. The page's heading, intro and the heading over the address are the
 * `page-text` global's.
 */
const content: Record<Locale, { labels: ContactFormLabels }> = {
  is: {
    labels: {
      name: 'Nafn',
      email: 'Netfang',
      message: 'Skilaboð',
      submit: 'Senda',
      success: 'Takk! Við höfum samband við þig fljótlega.',
      steps: { about: 'Um þig', send: 'Senda' },
      formLabel: 'Senda skilaboð',
    },
  },
  en: {
    labels: {
      name: 'Name',
      email: 'Email',
      message: 'Message',
      submit: 'Send',
      success: 'Thanks! We’ll get back to you soon.',
      steps: { about: 'About you', send: 'Send' },
      formLabel: 'Send a message',
    },
  },
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const c = content[locale]
  const [chrome, text] = await Promise.all([getSiteChrome(locale), getPageText(locale)])
  const direct = text.contact.directHeading

  return (
    <>
      <PageHead {...headProps(text.contact)} stickers="hafa-samband" locale={locale} />
      <PageSection last>
        <div className={page.page}>
          <FormHead id="c-heading" title={direct?.text ?? ''}>
            <div className={styles.direct}>
              <h2 id="c-heading" className={styles.title} lang={direct?.lang}>
                {direct?.text}
              </h2>
              <a href={`mailto:${chrome.contactEmail}`} className={styles.email}>
                {chrome.contactEmail}
              </a>
            </div>
            {chrome.socials.length > 0 && (
              <ul className={styles.socials}>
                {chrome.socials.map((social) => (
                  <li key={social.name}>
                    <a href={social.href} aria-label={social.name}>
                      <SocialIcon name={social.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </FormHead>
          <ContactForm locale={locale} copy={getDictionary(locale).forms} labels={c.labels} />
        </div>
      </PageSection>
    </>
  )
}
