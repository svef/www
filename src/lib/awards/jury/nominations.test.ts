// @vitest-environment node
import { eq, sql } from 'drizzle-orm'
import { afterAll, describe, expect, it } from 'vitest'
import * as schema from '../db/schema'
import { withRollback } from '../staff/rollback'
import { createUser, openFixtureDb } from '../staff/test-fixtures'
import {
  countJuryNominations,
  createJuryNomination,
  currentJuryEdition,
  getJuryNomination,
  listJuryNominations,
  parseJuryListSearch,
  updateJuryNomination,
} from './nominations'

describe('parseJuryListSearch', () => {
  it('reads a known status and page, and falls back on anything else', () => {
    expect(parseJuryListSearch({ status: 'contacted', page: '2' })).toEqual({ status: 'contacted', page: 2 })
    expect(parseJuryListSearch({ status: 'bogus', page: '-1' })).toEqual({ status: 'all', page: 1 })
    expect(parseJuryListSearch({})).toEqual({ status: 'all', page: 1 })
  })
})

const url = process.env.AWARDS_DATABASE_URL_UNPOOLED ?? process.env.AWARDS_DATABASE_URL

const self = {
  kind: 'self' as const,
  nomineeName: 'Anna Prófun',
  nomineeEmail: 'anna@example.test',
  expertise: ['accessibility' as const, 'accessibility' as const],
  reason: 'Tíu ár í aðgengismálum.',
  // Sent along by mistake: a self-nomination keeps none of these.
  nominatorName: 'Someone',
  nominatorEmail: 'someone@example.test',
  nomineeInformed: true,
  locale: 'is' as const,
}
const other = {
  kind: 'other' as const,
  nomineeName: 'Jón Prófun',
  expertise: [],
  reason: 'Frábær hönnuður.',
  nominatorName: 'Gunna',
  nominatorEmail: 'gunna@example.test',
  nomineeInformed: false,
  locale: 'en' as const,
}

describe.skipIf(!url)('jury nominations', () => {
  const { db, close } = openFixtureDb()
  afterAll(() => close())

  it('stores a nomination in the current edition, dropping nominator fields for a self-nomination', async () => {
    await withRollback(db, async (tx) => {
      const ed = await currentJuryEdition(tx)
      const { id } = await createJuryNomination(tx, self)
      const row = await getJuryNomination(tx, id)
      expect(row).toMatchObject({
        editionId: ed!.id,
        kind: 'self',
        nomineeEmail: 'anna@example.test',
        expertise: ['accessibility'],
        nominatorName: null,
        nominatorEmail: null,
        nomineeInformed: null,
        canAttend: false,
        expertiseOther: null,
        knownTies: null,
        status: 'new',
        note: null,
        events: [],
      })
      const { id: otherId } = await createJuryNomination(tx, other)
      expect(await getJuryNomination(tx, otherId)).toMatchObject({
        nomineeEmail: null,
        nominatorName: 'Gunna',
        nomineeInformed: false,
        // Only a self-nomination answers for attendance; the board asks anyone else.
        canAttend: null,
        locale: 'en',
      })
      const { id: detailedId } = await createJuryNomination(tx, {
        ...self,
        expertise: ['design' as const, 'other' as const],
        expertiseOther: 'Leikjahönnun',
        knownTies: 'Stofan',
        canAttend: true,
      })
      expect(await getJuryNomination(tx, detailedId)).toMatchObject({
        expertise: ['design', 'other'],
        expertiseOther: 'Leikjahönnun',
        knownTies: 'Stofan',
        canAttend: true,
      })
      // "Other" text without "other" picked is dropped.
      const { id: strayId } = await createJuryNomination(tx, { ...self, expertiseOther: 'stray' })
      expect(await getJuryNomination(tx, strayId)).toMatchObject({ expertiseOther: null })
    })
  })

  it('refuses rows the form could never send', async () => {
    await withRollback(db, async (tx) => {
      const ed = await currentJuryEdition(tx)
      const base = { editionId: ed!.id, nomineeName: 'X', reason: 'Y', locale: 'is' }
      const insert = (values: Partial<typeof schema.juryNomination.$inferInsert>) =>
        tx.transaction(async (sp) => {
          await sp.insert(schema.juryNomination).values({ ...base, kind: 'self', nomineeEmail: 'x@example.test', ...values })
        })
      // Someone else's nomination without who sent it, a self-nomination without an email,
      // an unknown expertise and an unknown status.
      await expect(insert({ kind: 'other', nomineeEmail: null })).rejects.toThrow()
      await expect(insert({ nomineeEmail: null })).rejects.toThrow()
      await expect(insert({ expertise: ['cooking'] })).rejects.toThrow()
      await expect(insert({ status: 'maybe' })).rejects.toThrow()
    })
  })

  it('lists newest first, filters by status, and counts by status', async () => {
    await withRollback(db, async (tx) => {
      const ed = (await currentJuryEdition(tx))!
      const before = await countJuryNominations(tx, ed.id)
      const a = await createJuryNomination(tx, self)
      // Created a moment later, so it sorts first.
      await tx.execute(sql`select pg_sleep(0.01)`)
      const b = await createJuryNomination(tx, other)
      const actor = await createUser(tx, 'jury-admin')
      await updateJuryNomination(tx, { actorId: actor, id: a.id, status: 'contacted', note: '' })

      const all = await listJuryNominations(tx, { status: 'all', page: 1 })
      expect(all.counts.all).toBe(before.all + 2)
      expect(all.counts.new).toBe(before.new + 1)
      expect(all.counts.contacted).toBe(before.contacted + 1)
      const ids = all.rows.map((r) => r.id)
      expect(ids.indexOf(b.id)).toBeLessThan(ids.indexOf(a.id))

      const contacted = await listJuryNominations(tx, { status: 'contacted', page: 1 })
      expect(contacted.rows.map((r) => r.id)).toContain(a.id)
      expect(contacted.rows.map((r) => r.id)).not.toContain(b.id)
      expect(contacted.rows.every((r) => r.status === 'contacted')).toBe(true)
    })
  })

  it('updates status and note, logging only what changed, with who did it', async () => {
    await withRollback(db, async (tx) => {
      const actor = await createUser(tx, 'jury-actor')
      const { id } = await createJuryNomination(tx, other)

      expect(await updateJuryNomination(tx, { actorId: actor, id, status: 'contacted', note: '  Hringdi.  ' })).toEqual({
        ok: true,
        changed: ['status', 'note'],
      })
      expect(await updateJuryNomination(tx, { actorId: actor, id, status: 'contacted', note: 'Hringdi.' })).toEqual({
        ok: true,
        changed: [],
      })
      expect(await updateJuryNomination(tx, { actorId: actor, id, status: 'accepted', note: 'Hringdi.' })).toEqual({
        ok: true,
        changed: ['status'],
      })

      const row = await getJuryNomination(tx, id)
      expect(row).toMatchObject({ status: 'accepted', note: 'Hringdi.' })
      expect(row!.events.map((e) => [e.type, e.data, e.actorName])).toEqual([
        ['status_changed', { from: 'new', to: 'contacted' }, 'jury-actor'],
        ['note_changed', null, 'jury-actor'],
        ['status_changed', { from: 'contacted', to: 'accepted' }, 'jury-actor'],
      ])

      // Clearing the note is a change too.
      expect(await updateJuryNomination(tx, { actorId: actor, id, status: 'accepted', note: '' })).toEqual({
        ok: true,
        changed: ['note'],
      })
      expect((await getJuryNomination(tx, id))!.note).toBeNull()
    })
  })

  it('refuses an unknown status or nomination, and the log cannot be rewritten', async () => {
    await withRollback(db, async (tx) => {
      const actor = await createUser(tx, 'jury-refused')
      const { id } = await createJuryNomination(tx, self)
      expect(await updateJuryNomination(tx, { actorId: actor, id, status: 'maybe', note: '' })).toEqual({
        ok: false,
        reason: 'invalid_status',
      })
      expect(
        await updateJuryNomination(tx, {
          actorId: actor,
          id: '01900000-0000-7000-8000-000000000000',
          status: 'new',
          note: '',
        }),
      ).toEqual({ ok: false, reason: 'not_found' })

      await updateJuryNomination(tx, { actorId: actor, id, status: 'declined', note: '' })
      await expect(
        tx.transaction(async (sp) => {
          await sp.delete(schema.juryNominationEvent).where(eq(schema.juryNominationEvent.nominationId, id))
        }),
      ).rejects.toThrow()
    })
  })
})
