import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getJuryNomination, JURY_NOTE_MAX } from '@/lib/awards/jury/nominations'
import { requireAdmin } from '@/lib/awards/auth/viewer'
import { getAwardsDb } from '@/lib/awards/db/client'
import { JURY_NOMINATION_STATUSES, isJuryNominationStatus } from '@/lib/forms/jury-options'
import { formatDate } from '@/lib/locale-format'
import { getDictionary, isLocale, localePath } from '@/lib/i18n'
import { ADMIN } from '@/lib/portal/paths'
import { AppHead } from '@/components/AppHead/AppHead'
import { inputClass, textareaClass } from '@/components/FormParts/FormParts'
import { GrowText } from '@/components/GrowText/GrowText'
import { adminCopy } from '../../copy'
import { juryCopy } from '../copy'
import { saveJuryNominationAction } from '../actions'
import styles from '../../admin.module.scss'
import { ownValue } from '@/lib/own-key'

/**
 * A jury nomination in the admin: who is nominated and why, who sent it, the status and
 * internal note the admins keep (with the form to change them), and the history of those
 * changes (`jury_nomination_event`).
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? { title: juryCopy[locale].title } : {}
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function AdminJuryNominationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; nominationId: string }>
  searchParams: Promise<{ saved?: string }>
}) {
  const { locale, nominationId } = await params
  if (!isLocale(locale)) notFound()
  const here = localePath(ADMIN.juryNomination(nominationId), locale)
  await requireAdmin({ locale, next: here })
  if (!UUID.test(nominationId)) notFound()
  const n = await getJuryNomination(getAwardsDb(), nominationId)
  if (!n) notFound()
  const c = juryCopy[locale]
  const topics = getDictionary(locale).forms.talk.topics
  const saved = one((await searchParams).saved)
  const outcome =
    saved === 'yes'
      ? c.saved
      : saved === 'unchanged'
        ? c.unchanged
        : saved?.startsWith('error:')
          ? (ownValue(c.errors, saved.slice(6)) ?? null)
          : null
  const statusLabel = (s: unknown) => (isJuryNominationStatus(s) ? c.statuses[s] : String(s))
  const eventText = (type: string, data: unknown) => {
    if (type === 'status_changed' && data && typeof data === 'object') {
      const d = data as { from?: unknown; to?: unknown }
      return c.statusChanged(statusLabel(d.from), statusLabel(d.to))
    }
    return type === 'note_changed' ? c.noteChanged : type
  }

  return (
    <>
      <AppHead
        title={n.nomineeName}
        eyebrow={adminCopy[locale].eyebrow}
        crumb={{ href: localePath(ADMIN.jury, locale), label: c.back }}
      />
      <div className={styles.page}>
        <section aria-labelledby="nomination-nominee" className={styles.part}>
          <h2 id="nomination-nominee" className={styles.heading}>
            {c.nomineeTitle}
          </h2>
          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt>{c.email}</dt>
              <dd>{n.nomineeEmail ? <a href={`mailto:${n.nomineeEmail}`}>{n.nomineeEmail}</a> : c.none}</dd>
            </div>
            <div className={styles.fact}>
              <dt>{c.workplace}</dt>
              <dd>{n.nomineeWorkplace || c.none}</dd>
            </div>
            <div className={styles.fact}>
              <dt>{c.link}</dt>
              <dd className={styles.wrap}>
                {n.nomineeLink ? (
                  <a href={n.nomineeLink} rel="noopener noreferrer nofollow" target="_blank">
                    {n.nomineeLink}
                  </a>
                ) : (
                  c.none
                )}
              </dd>
            </div>
            <div className={styles.fact}>
              <dt>{c.expertise}</dt>
              <dd>
                {n.expertise.length > 0
                  ? n.expertise
                      .map((e) => (e === 'other' && n.expertiseOther ? `${topics[e]}: ${n.expertiseOther}` : topics[e]))
                      .join(', ')
                  : c.none}
              </dd>
            </div>
            <div className={styles.fact}>
              <dt>{c.language}</dt>
              <dd>{isLocale(n.locale) ? c.languages[n.locale] : n.locale}</dd>
            </div>
            <div className={styles.fact}>
              <dt>{c.received}</dt>
              <dd>
                <time dateTime={n.createdAt.toISOString()}>
                  {formatDate(n.createdAt.toISOString(), locale, { time: true })}
                </time>
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="nomination-reason" className={styles.part}>
          <h2 id="nomination-reason" className={styles.heading}>
            {c.reasonTitle}
          </h2>
          <p className={`${styles.text} ${styles.pre}`} lang={n.locale} data-testid="nomination-reason">
            {n.reason}
          </p>
        </section>

        <section aria-labelledby="nomination-ties" className={styles.part}>
          <h2 id="nomination-ties" className={styles.heading}>
            {c.tiesTitle}
          </h2>
          <p className={`${styles.text} ${styles.pre}`} lang={n.knownTies ? n.locale : undefined}>
            {n.knownTies || c.noTies}
          </p>
        </section>

        <section aria-labelledby="nomination-by" className={styles.part}>
          <h2 id="nomination-by" className={styles.heading}>
            {c.nominatorTitle}
          </h2>
          {n.kind === 'self' ? (
            <>
              <p className={styles.text}>{c.selfNominated}</p>
              <dl className={styles.facts}>
                <div className={styles.fact}>
                  <dt>{c.canAttend}</dt>
                  <dd>{n.canAttend ? c.yes : c.no}</dd>
                </div>
              </dl>
            </>
          ) : (
            <dl className={styles.facts}>
              <div className={styles.fact}>
                <dt>{c.name}</dt>
                <dd>{n.nominatorName}</dd>
              </div>
              <div className={styles.fact}>
                <dt>{c.email}</dt>
                <dd>{n.nominatorEmail && <a href={`mailto:${n.nominatorEmail}`}>{n.nominatorEmail}</a>}</dd>
              </div>
              <div className={styles.fact}>
                <dt>{c.informed}</dt>
                <dd>{n.nomineeInformed ? c.yes : c.no}</dd>
              </div>
            </dl>
          )}
        </section>

        <section id="handling" aria-labelledby="nomination-handling" className={styles.part}>
          <h2 id="nomination-handling" className={styles.heading}>
            {c.handlingTitle}
          </h2>
          {outcome && (
            <p role="status" className={styles.result} data-testid="nomination-result">
              {outcome}
            </p>
          )}
          <form action={saveJuryNominationAction} className={styles.requestForm} data-testid="nomination-form">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="nominationId" value={n.id} />
            <label className={styles.block} htmlFor="nomination-status">
              {c.status}
            </label>
            <select id="nomination-status" name="status" defaultValue={n.status} className={inputClass}>
              {JURY_NOMINATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {c.statuses[s]}
                </option>
              ))}
            </select>
            <label className={styles.block} htmlFor="nomination-note">
              {c.note}
            </label>
            <p id="nomination-note-hint" className={styles.note}>
              {c.noteHint}
            </p>
            <textarea
              id="nomination-note"
              name="note"
              defaultValue={n.note ?? ''}
              maxLength={JURY_NOTE_MAX}
              rows={4}
              aria-describedby="nomination-note-hint"
              className={`${textareaClass} ${styles.shortTextarea}`}
            />
            <div className={styles.actions}>
              <button type="submit" className={`btn-grow ${styles.primary}`}>
                <GrowText>{c.save}</GrowText>
              </button>
            </div>
          </form>
        </section>

        <section aria-labelledby="nomination-history" className={styles.part}>
          <h2 id="nomination-history" className={styles.heading}>
            {c.historyTitle}
          </h2>
          {n.events.length === 0 ? (
            <p className={styles.text}>{c.historyNone}</p>
          ) : (
            <div className={styles.tableWrap} role="region" tabIndex={0} aria-label={c.historyRegion}>
              <table className={styles.table} data-testid="nomination-history">
                <caption className={styles.srOnly}>{c.historyTitle}</caption>
                <thead>
                  <tr>
                    <th scope="col">{c.colWhen}</th>
                    <th scope="col">{c.colWho}</th>
                    <th scope="col">{c.colEvent}</th>
                  </tr>
                </thead>
                <tbody>
                  {n.events.map((e) => (
                    <tr key={e.id}>
                      <td className={styles.nowrap}>
                        <time dateTime={e.createdAt.toISOString()}>
                          {formatDate(e.createdAt.toISOString(), locale, { time: true })}
                        </time>
                      </td>
                      <td>{e.actorName ?? c.system}</td>
                      <th scope="row">{eventText(e.type, e.data)}</th>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
