import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Fragment } from 'react'
import Link from 'next/link'
import { getDictionary, isLocale, localePath } from '@/lib/i18n'
import { resolveContentLocale } from '@/lib/localized'
import { HOME_EVENT_COUNT, getAwardsMeta, getHomeSettings } from '@/lib/content/home'
import { listEvents } from '@/lib/content/events'
import { getIntakePhase } from '@/lib/awards/public-catalog.server'
import { TranslationNote } from '@/components/TranslationNote/TranslationNote'
import { HomeOpening } from '@/components/HomeOpening/HomeOpening'
import { HomeAwardsPhotos } from '@/components/HomeAwards/HomeAwards'
import { PageSection } from '@/components/PageSection/PageSection'
import { PageStickers } from '@/components/Sticker/PageStickers'
import { ButtonLink } from '@/components/ButtonLink/ButtonLink'
import { SoonButton } from '@/components/SoonButton/SoonButton'
import { resolveLinkTarget } from '@/lib/link-target'
import { EventPoster } from '@/components/EventPoster/EventPoster'
import { EventZigzag } from '@/components/EventPoster/EventZigzag'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { socialMetadata } from '@/lib/og/metadata'
import styles from './home.module.scss'

/**
 * Statically prerendered for both locales and refreshed by ISR — five minutes, the same
 * number and the same reasoning as every other public page, and the rule set out in
 * `CLAUDE.md`. `generateStaticParams` lives in the `[locale]` layout: this route adds no
 * dynamic segment of its own.
 *
 * Which events are still upcoming is evaluated when the page is *rendered*, so an event
 * that ends during a revalidation window keeps its place in the grid for the rest of it,
 * plus the one request that finds the page stale and is served it anyway.
 */
export const revalidate = 300

/** The layout's title and description stand; this adds the page's own URL to its card. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return await socialMetadata({ locale, card: 'forsida', path: `/${locale}` })
}

/**
 * The export's `forsida`: the hero and the intro band, the Web Awards section, the events
 * zig-zag, and the about block. The Web Awards section has no button: the export's goes to the
 * awards page, which is on hold (#128), so there is nothing to link to.
 *
 * Every piece of copy comes from the `home-page` global, and only from there: a field left
 * empty is left out of the page.
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const t = getDictionary(locale)
  const [settings, awardsMeta, intake] = await Promise.all([
    getHomeSettings(locale),
    getAwardsMeta(locale),
    getIntakePhase(),
  ])

  // A section the global turns off costs no query. With nothing coming up, the grid shows
  // the latest events that have been, under a heading that says so, rather than a hole.
  const lists = settings.showUpcomingEvents ? await listEvents(locale) : null
  const upcoming = lists?.upcoming.slice(0, HOME_EVENT_COUNT) ?? []
  const showingPast = upcoming.length === 0
  const events = showingPast ? (lists?.past.slice(0, HOME_EVENT_COUNT) ?? []) : upcoming
  const eventsHeading = showingPast
    ? { text: t.home.pastEventsTitle, lang: undefined }
    : settings.eventsHeading
  // Awards band: the open link and the teaser are each the editor's; either may be empty.
  const awardsCta = intake === 'open' ? settings.awardsOpenLabel : settings.awardsTeaser

  const langOf = (of: string) => (of === locale ? undefined : of)

  // One untranslated piece of copy is enough for the strip to say so. The home copy and
  // the events' titles and venues all count.
  const contentLocale = resolveContentLocale(
    [
      ...settings.locales,
      ...events.flatMap((event) => [event.contentLocale, event.locationLocale]),
    ],
    locale,
  )

  // The hero's buttons: label and target both from the `home-page` global, shown exactly as
  // the editor set them. A button needs both; where it points is the editor's call, so a
  // link to a page that is switched off is fixed in the CMS, not dropped here.
  const actions = [
    { label: settings.primaryLabel, href: resolveLinkTarget(settings.primaryLink, locale) },
    { label: settings.secondaryLabel, href: resolveLinkTarget(settings.secondaryLink, locale) },
  ].flatMap(({ label, href }) =>
    label && href ? [{ label: label.text, lang: label.lang, href }] : [],
  )

  // The note is the first thing inside `<main>`, so the skip link lands on it rather
  // than past it. It renders nothing when the content is already in the locale asked for.
  return (
    <>
      <TranslationNote pageLocale={locale} contentLocale={contentLocale} />

      <HomeOpening
        locale={locale}
        lines={settings.hero.lines}
        titleLang={settings.hero.lang}
        actions={actions}
        intro={settings.introText}
      />

      <PageSection aria-labelledby="home-awards" className={styles.awards}>
        <HomeAwardsPhotos />
        <div className={styles.awardsText}>
          {awardsMeta && (
            <p className={styles.awardsMeta} lang={awardsMeta.lang}>
              {awardsMeta.text}
            </p>
          )}
          <h2
            id="home-awards"
            className={`h2 ${styles.awardsTitle}`}
            lang={settings.awardsLines.lang}
          >
            {settings.awardsLines.lines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className={styles.awardsLine}>{line}</span>
              </Fragment>
            ))}
          </h2>
          {/* Until intake opens the teaser is plain text with the date; from the edition's
              opening moment (the awards database, not a constant here) it is a link to
              the submissions page. Home revalidates every five minutes, so the link
              appears within that window of the moment. */}
          {awardsCta &&
            (intake === 'open' ? (
              <Link
                href={localePath('/innsendingar', locale)}
                className={styles.awardsLink}
                lang={awardsCta.lang}
              >
                {awardsCta.text}
              </Link>
            ) : (
              <p className={styles.awardsTeaser} lang={awardsCta.lang}>
                {awardsCta.text}
              </p>
            ))}
          {/* Jury nominations: shown, but not open yet. The form itself is unlinked for now
              (`UNLINKED_PAGES`); when it opens this becomes a link to `/domnefnd`. */}
          <SoonButton
            className={styles.awardsSoon}
            label={t.home.juryNominate}
            hint={t.home.juryOpensSoon}
          />
        </div>
      </PageSection>

      {settings.showUpcomingEvents && (
        <PageSection aria-labelledby="home-events" className={styles.events}>
          <PageStickers page="forsida" band="events" locale={locale} />
          <div className={styles.eventsHead}>
            {/* Each word on its own line, as the export sets it. The spaces stay in the
                text so the heading reads as one phrase. */}
            <h2 id="home-events" className={`h2 ${styles.eventsTitle}`} lang={eventsHeading?.lang}>
              {(eventsHeading?.text ?? '').split(/\s+/).filter(Boolean).map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && ' '}
                  <span className={styles.eventsWord}>{word}</span>
                </Fragment>
              ))}
            </h2>
            <div className={styles.eventsAside}>
              {settings.eventsLead && (
                <p className={styles.lead} lang={settings.eventsLead.lang}>
                  {settings.eventsLead.text}
                </p>
              )}
              {settings.eventsLinkLabel && (
                <ButtonLink
                  href={localePath('/vidburdir', locale)}
                  lang={settings.eventsLinkLabel.lang}
                >
                  {settings.eventsLinkLabel.text}
                </ButtonLink>
              )}
            </div>
          </div>

          {events.length === 0 ? (
            <EmptyState title={t.events.empty.title} body={t.events.empty.body} headingLevel={3} />
          ) : (
            <EventZigzag>
              {events.map((event, i) => (
                <EventPoster
                  key={event.slug}
                  index={i}
                  href={event.href}
                  title={event.title}
                  date={event.shortDate}
                  dateTime={event.startDate}
                  meta={event.posterMeta}
                  titleLang={langOf(event.contentLocale)}
                  metaLang={langOf(event.locationLocale)}
                />
              ))}
            </EventZigzag>
          )}
        </PageSection>
      )}

      <PageSection aria-labelledby="home-about" className={styles.about}>
        <div className={styles.aboutText}>
          <h2 id="home-about" className={`h2 ${styles.aboutTitle}`} lang={settings.aboutHeading?.lang}>
            {settings.aboutHeading?.text}
          </h2>
          {settings.aboutText && (
            <p className={styles.aboutBody} lang={settings.aboutText.lang}>
              {settings.aboutText.text}
            </p>
          )}
          {settings.aboutLinkLabel && (
            <ButtonLink
              href={localePath('/um-svef', locale)}
              lang={settings.aboutLinkLabel.lang}
              className={styles.aboutButton}
            >
              {settings.aboutLinkLabel.text}
            </ButtonLink>
          )}
        </div>
      </PageSection>
    </>
  )
}
