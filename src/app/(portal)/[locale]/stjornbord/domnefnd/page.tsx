import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { JURY_STATUS_FILTERS, listJuryNominations, parseJuryListSearch } from '@/lib/awards/jury/nominations'
import { requireAdmin } from '@/lib/awards/auth/viewer'
import { getAwardsDb } from '@/lib/awards/db/client'
import { formatDate } from '@/lib/locale-format'
import { getDictionary, isLocale, localePath } from '@/lib/i18n'
import { ADMIN } from '@/lib/portal/paths'
import { AppHead } from '@/components/AppHead/AppHead'
import { inputClass } from '@/components/FormParts/FormParts'
import { GrowText } from '@/components/GrowText/GrowText'
import { adminCopy } from '../copy'
import { Pager } from '../Pager'
import { juryCopy } from './copy'
import styles from '../admin.module.scss'

/**
 * Stjórnborð → Dómnefnd: the current edition's jury nominations, newest first, filtered by
 * status and paged; the view is in the query string. A row opens the nomination.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: juryCopy[locale].title }
}

export default async function AdminJuryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const here = localePath(ADMIN.jury, locale)
  await requireAdmin({ locale, next: here })
  const c = juryCopy[locale]
  const topics = getDictionary(locale).forms.talk.topics
  const list = parseJuryListSearch(await searchParams)
  const result = await listJuryNominations(getAwardsDb(), list)

  const listHref = (page: number) => {
    const qs = new URLSearchParams()
    if (list.status !== 'all') qs.set('status', list.status)
    qs.set('page', String(page))
    return `${here}?${qs}`
  }
  const from = (result.page - 1) * result.pageSize + 1

  return (
    <>
      <AppHead
        title={c.title}
        eyebrow={adminCopy[locale].eyebrow}
        lede={result.edition ? c.lede(result.edition.year) : c.noEdition}
      />
      <div className={styles.page}>
        <section aria-label={c.caption} className={styles.listSection}>
          <form method="get" action={here} className={styles.filter} aria-label={c.filtersLabel}>
            <label className={styles.field}>
              <span>{c.status}</span>
              <select name="status" defaultValue={list.status} className={inputClass}>
                {JURY_STATUS_FILTERS.map((s) => (
                  <option key={s} value={s}>
                    {c.statuses[s]} ({result.counts[s]})
                  </option>
                ))}
              </select>
            </label>
            <div className={styles.filterActions}>
              <button type="submit" className={`btn-grow ${styles.secondary}`}>
                <GrowText>{c.filter}</GrowText>
              </button>
              {list.status !== 'all' && (
                <a className={styles.quiet} href={here}>
                  {c.reset}
                </a>
              )}
            </div>
          </form>

          <p className={styles.summary} role="status" data-testid="jury-summary">
            {c.summary(from, from + result.rows.length - 1, result.total)}
          </p>

          {result.rows.length === 0 ? (
            <p className={styles.text}>{list.status === 'all' ? c.empty : c.emptyFiltered}</p>
          ) : (
            <div className={styles.tableWrap} role="region" tabIndex={0} aria-label={c.tableRegion}>
              <table className={styles.table} data-testid="jury-table">
                <caption className={styles.srOnly}>{c.caption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{c.colNominee}</th>
                    <th scope="col">{c.colKind}</th>
                    <th scope="col">{c.colExpertise}</th>
                    <th scope="col">{c.colStatus}</th>
                    <th scope="col">{c.colDate}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((n) => (
                    <tr key={n.id} data-nomination={n.id}>
                      <th scope="row">
                        <a href={localePath(ADMIN.juryNomination(n.id), locale)}>{n.nomineeName}</a>
                        {n.nomineeWorkplace && <span className={styles.cellNote}>{n.nomineeWorkplace}</span>}
                      </th>
                      <td>{n.kind === 'self' ? c.kinds.self : (n.nominatorName ?? c.kinds.other)}</td>
                      <td className={styles.wrap}>
                        {n.expertise.length > 0 ? n.expertise.map((e) => topics[e]).join(', ') : c.none}
                      </td>
                      <td>
                        <span className={styles.tag} data-status={n.status}>
                          {c.statuses[n.status]}
                        </span>
                      </td>
                      <td className={styles.nowrap}>
                        <time dateTime={n.createdAt.toISOString()}>{formatDate(n.createdAt.toISOString(), locale)}</time>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pager locale={locale} page={result.page} pageCount={result.pageCount} href={listHref} />
        </section>
      </div>
    </>
  )
}
