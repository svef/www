import { and, count, desc, eq, isNull } from 'drizzle-orm'
import type { AwardsDb } from '../db/client'
import { appendJuryNominationEvent } from '../db/entry-event'
import { edition, juryNomination, juryNominationEvent, user } from '../db/schema'
import {
  JURY_NOMINATION_STATUSES,
  type JuryExpertise,
  type JuryNominationKind,
  type JuryNominationStatus,
} from '@/lib/forms/jury-options'

/**
 * Jury nominations: written by the public form (`src/lib/forms/jury-action.ts`), worked
 * through by the admins in Stjórnborð → Dómnefnd. Always the current edition's: the list
 * shows the newest edition, and a nomination goes into it when it arrives.
 */

export const JURY_PAGE_SIZE = 25
export const JURY_STATUS_FILTERS = ['all', ...JURY_NOMINATION_STATUSES] as const
export type JuryStatusFilter = (typeof JURY_STATUS_FILTERS)[number]

export type NewJuryNomination = {
  kind: JuryNominationKind
  nomineeName: string
  nomineeEmail?: string
  nomineeWorkplace?: string
  nomineeLink?: string
  expertise: JuryExpertise[]
  /** What "other" means; kept only when `expertise` includes it. */
  expertiseOther?: string
  reason: string
  knownTies?: string
  /** Self-nominations only: they can attend the meetings in person. */
  canAttend?: boolean
  nominatorName?: string
  nominatorEmail?: string
  nomineeInformed?: boolean
  locale: 'is' | 'en'
}

type Db = Pick<AwardsDb, 'select' | 'insert' | 'update' | 'transaction'>

/** The edition nominations belong to: the most recent one, or null before there is any. */
export async function currentJuryEdition(
  db: Pick<AwardsDb, 'select'>,
): Promise<{ id: string; year: number } | null> {
  const [e] = await db
    .select({ id: edition.id, year: edition.year })
    .from(edition)
    .where(isNull(edition.deletedAt))
    .orderBy(desc(edition.year))
    .limit(1)
  return e ?? null
}

/**
 * Stores a nomination in the current edition. A self-nomination keeps no nominator fields
 * and no "the nominee knows" flag, whatever was sent: the person is the nominee. Only a
 * self-nomination records whether they can attend; for anyone else the board asks them.
 */
export async function createJuryNomination(db: Db, input: NewJuryNomination): Promise<{ id: string }> {
  const ed = await currentJuryEdition(db)
  if (!ed) throw new Error('There is no awards edition to nominate a juror for.')
  const self = input.kind === 'self'
  const [row] = await db
    .insert(juryNomination)
    .values({
      editionId: ed.id,
      kind: input.kind,
      nomineeName: input.nomineeName,
      nomineeEmail: input.nomineeEmail ?? null,
      nomineeWorkplace: input.nomineeWorkplace ?? null,
      nomineeLink: input.nomineeLink ?? null,
      expertise: [...new Set(input.expertise)],
      expertiseOther: input.expertise.includes('other') ? (input.expertiseOther ?? null) : null,
      reason: input.reason,
      knownTies: input.knownTies ?? null,
      canAttend: self ? Boolean(input.canAttend) : null,
      nominatorName: self ? null : (input.nominatorName ?? null),
      nominatorEmail: self ? null : (input.nominatorEmail ?? null),
      nomineeInformed: self ? null : Boolean(input.nomineeInformed),
      locale: input.locale,
    })
    .returning({ id: juryNomination.id })
  return row
}

export type JuryListParams = { status: JuryStatusFilter; page: number }

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/** Reads the list's query string; anything unrecognised falls back to every status, page 1. */
export function parseJuryListSearch(search: Record<string, string | string[] | undefined>): JuryListParams {
  const status = first(search.status) ?? ''
  const page = Number(first(search.page))
  return {
    status: (JURY_STATUS_FILTERS as readonly string[]).includes(status) ? (status as JuryStatusFilter) : 'all',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export type JuryListRow = {
  id: string
  kind: JuryNominationKind
  nomineeName: string
  nomineeWorkplace: string | null
  nominatorName: string | null
  expertise: JuryExpertise[]
  status: JuryNominationStatus
  createdAt: Date
}

export type JuryList = {
  edition: { id: string; year: number } | null
  rows: JuryListRow[]
  total: number
  page: number
  pageSize: number
  pageCount: number
  /** Every status's count in the edition, for the filter and the overview. */
  counts: Record<JuryNominationStatus, number> & { all: number }
}

const emptyCounts = (): JuryList['counts'] => ({
  all: 0,
  ...(Object.fromEntries(JURY_NOMINATION_STATUSES.map((s) => [s, 0])) as Record<JuryNominationStatus, number>),
})

/** How many nominations the edition has, by status. */
export async function countJuryNominations(
  db: Pick<AwardsDb, 'select'>,
  editionId: string,
): Promise<JuryList['counts']> {
  const rows = await db
    .select({ status: juryNomination.status, n: count() })
    .from(juryNomination)
    .where(and(eq(juryNomination.editionId, editionId), isNull(juryNomination.deletedAt)))
    .groupBy(juryNomination.status)
  const counts = emptyCounts()
  for (const r of rows) {
    if ((JURY_NOMINATION_STATUSES as readonly string[]).includes(r.status)) {
      counts[r.status as JuryNominationStatus] = r.n
      counts.all += r.n
    }
  }
  return counts
}

/** The current edition's nominations, newest first, filtered by status and paged. */
export async function listJuryNominations(
  db: Pick<AwardsDb, 'select'>,
  params: JuryListParams,
): Promise<JuryList> {
  const ed = await currentJuryEdition(db)
  if (!ed) {
    return { edition: null, rows: [], total: 0, page: 1, pageSize: JURY_PAGE_SIZE, pageCount: 1, counts: emptyCounts() }
  }
  const counts = await countJuryNominations(db, ed.id)
  const total = params.status === 'all' ? counts.all : counts[params.status]
  const pageCount = Math.max(1, Math.ceil(total / JURY_PAGE_SIZE))
  const page = Math.min(params.page, pageCount)
  const where = and(
    eq(juryNomination.editionId, ed.id),
    isNull(juryNomination.deletedAt),
    params.status === 'all' ? undefined : eq(juryNomination.status, params.status),
  )
  const rows = await db
    .select({
      id: juryNomination.id,
      kind: juryNomination.kind,
      nomineeName: juryNomination.nomineeName,
      nomineeWorkplace: juryNomination.nomineeWorkplace,
      nominatorName: juryNomination.nominatorName,
      expertise: juryNomination.expertise,
      status: juryNomination.status,
      createdAt: juryNomination.createdAt,
    })
    .from(juryNomination)
    .where(where)
    .orderBy(desc(juryNomination.createdAt), desc(juryNomination.id))
    .limit(JURY_PAGE_SIZE)
    .offset((page - 1) * JURY_PAGE_SIZE)
  return {
    edition: ed,
    rows: rows as JuryListRow[],
    total,
    page,
    pageSize: JURY_PAGE_SIZE,
    pageCount,
    counts,
  }
}

export type JuryNominationEventView = {
  id: string
  type: string
  data: unknown
  actorName: string | null
  createdAt: Date
}

export type JuryNominationDetail = Omit<typeof juryNomination.$inferSelect, 'kind' | 'status' | 'expertise'> & {
  kind: JuryNominationKind
  status: JuryNominationStatus
  expertise: JuryExpertise[]
  events: JuryNominationEventView[]
}

/** One nomination with its history, oldest change first. Null if there is no such live row. */
export async function getJuryNomination(
  db: Pick<AwardsDb, 'select'>,
  id: string,
): Promise<JuryNominationDetail | null> {
  const [row] = await db
    .select()
    .from(juryNomination)
    .where(and(eq(juryNomination.id, id), isNull(juryNomination.deletedAt)))
  if (!row) return null
  const events = await db
    .select({
      id: juryNominationEvent.id,
      type: juryNominationEvent.type,
      data: juryNominationEvent.data,
      actorName: user.name,
      createdAt: juryNominationEvent.createdAt,
    })
    .from(juryNominationEvent)
    .leftJoin(user, eq(user.id, juryNominationEvent.actorUserId))
    .where(eq(juryNominationEvent.nominationId, id))
    .orderBy(juryNominationEvent.createdAt, juryNominationEvent.id)
  return { ...(row as JuryNominationDetail), events }
}

export type JuryUpdateResult =
  | { ok: true; changed: ('status' | 'note')[] }
  | { ok: false; reason: 'not_found' | 'invalid_status' }

/** Longest internal note; a bound, not a style rule. */
export const JURY_NOTE_MAX = 5000

/**
 * Sets a nomination's status and note from the admin's detail page. Only what actually
 * changed is written and logged, in one transaction with the row locked, so two admins
 * saving at once each log their own change against what the other committed.
 */
export async function updateJuryNomination(
  db: Db,
  input: { actorId: string; id: string; status: string; note: string },
): Promise<JuryUpdateResult> {
  if (!(JURY_NOMINATION_STATUSES as readonly string[]).includes(input.status)) {
    return { ok: false, reason: 'invalid_status' }
  }
  const status = input.status as JuryNominationStatus
  const note = input.note.trim().slice(0, JURY_NOTE_MAX) || null
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({ status: juryNomination.status, note: juryNomination.note })
      .from(juryNomination)
      .where(and(eq(juryNomination.id, input.id), isNull(juryNomination.deletedAt)))
      .for('update')
    if (!row) return { ok: false, reason: 'not_found' } as const
    const changed: ('status' | 'note')[] = []
    if (row.status !== status) changed.push('status')
    if ((row.note ?? null) !== note) changed.push('note')
    if (changed.length === 0) return { ok: true, changed } as const

    await tx.update(juryNomination).set({ status, note }).where(eq(juryNomination.id, input.id))
    if (changed.includes('status')) {
      await appendJuryNominationEvent(tx, {
        nominationId: input.id,
        actorUserId: input.actorId,
        type: 'status_changed',
        data: { from: row.status, to: status },
      })
    }
    if (changed.includes('note')) {
      await appendJuryNominationEvent(tx, {
        nominationId: input.id,
        actorUserId: input.actorId,
        type: 'note_changed',
        data: null,
      })
    }
    return { ok: true, changed } as const
  })
}

