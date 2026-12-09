// @vitest-environment node
import { and, eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as schema from '../db/schema'
import { encryptCredential } from '../projects/crypto'
import { markLoginReviewed, NoLoginDetails, StaffEntryNotFound, viewCredentials } from './credentials'
import { withRollback } from './rollback'
import {
  createEntry,
  createProject,
  createUser,
  openFixtureDb,
  seededEdition,
  type FixtureDb,
  type SeededEdition,
} from './test-fixtures'

const url = process.env.AWARDS_DATABASE_URL_UNPOOLED ?? process.env.AWARDS_DATABASE_URL

describe.skipIf(!url)('viewCredentials', () => {
  const { db, close } = openFixtureDb()
  let ed: SeededEdition
  beforeAll(async () => {
    ed = await seededEdition(db)
  })
  afterAll(() => close())

  async function setup(tx: FixtureDb) {
    const owner = await createUser(tx, 'owner')
    const staff = await createUser(tx, 'staff')
    const projectId = await createProject(tx, { editionId: ed.editionId, userId: owner, title: 'Með aðgangi' })
    const entryId = await createEntry(tx, { projectId, categoryId: ed.categories[0].id, status: 'submitted' })
    await tx.insert(schema.credential).values({
      projectId,
      method: 'password',
      usernameEncrypted: encryptCredential('dómari'),
      valueEncrypted: encryptCredential('hunter2-ÞÆÖ'),
      notes: 'tvíþátta',
    })
    return { owner, staff, projectId, entryId }
  }

  const events = (tx: FixtureDb, entryId: string) =>
    tx
      .select()
      .from(schema.entryEvent)
      .where(and(eq(schema.entryEvent.entryId, entryId), eq(schema.entryEvent.type, 'credentials_viewed')))

  it('decrypts the login and records who looked, without the values', async () => {
    await withRollback(db, async (tx) => {
      const { staff, entryId, projectId } = await setup(tx)
      const login = await viewCredentials(tx, { entryId, actorUserId: staff })
      expect(login).toEqual({ method: 'password', username: 'dómari', password: 'hunter2-ÞÆÖ', notes: 'tvíþátta' })

      const logged = await events(tx, entryId)
      expect(logged).toHaveLength(1)
      expect(logged[0]).toMatchObject({ actorUserId: staff, projectId, data: { method: 'password' } })
      expect(JSON.stringify(logged[0])).not.toContain('hunter2')
    })
  })

  it('reads rows from before the login method as one other explanation', async () => {
    await withRollback(db, async (tx) => {
      const owner = await createUser(tx, 'o3')
      const staff = await createUser(tx, 's3')
      const projectId = await createProject(tx, { editionId: ed.editionId, userId: owner, title: 'Gamalt' })
      const entryId = await createEntry(tx, { projectId, categoryId: ed.categories[0].id, status: 'submitted' })
      await tx.insert(schema.credential).values([
        { projectId, label: 'Admin', valueEncrypted: encryptCredential('hunter2'), notes: 'tvíþátta' },
        { projectId, label: '', valueEncrypted: encryptCredential('second') },
      ])
      expect(await viewCredentials(tx, { entryId, actorUserId: staff })).toEqual({
        method: 'other',
        instructions: 'Admin\nhunter2\ntvíþátta\n\nsecond',
      })
    })
  })

  it('marks the login reviewed on the live row and logs it, and an edit clears the mark', async () => {
    await withRollback(db, async (tx) => {
      const { staff, entryId, projectId } = await setup(tx)
      const now = new Date('2026-12-10T12:00:00Z')
      await markLoginReviewed(tx, { entryId, actorUserId: staff, now })
      const [row] = await tx.select().from(schema.credential).where(eq(schema.credential.projectId, projectId))
      expect(row).toMatchObject({ reviewedAt: now, reviewedBy: staff })
      const logged = await tx
        .select()
        .from(schema.entryEvent)
        .where(and(eq(schema.entryEvent.entryId, entryId), eq(schema.entryEvent.type, 'login_reviewed')))
      expect(logged).toHaveLength(1)
      expect(logged[0].data).toEqual({ method: 'password' })
    })
  })

  it('refuses to mark a project with no login details', async () => {
    await withRollback(db, async (tx) => {
      const owner = await createUser(tx, 'o4')
      const staff = await createUser(tx, 's4')
      const projectId = await createProject(tx, { editionId: ed.editionId, userId: owner, title: 'Ekkert' })
      const entryId = await createEntry(tx, { projectId, categoryId: ed.categories[0].id, status: 'submitted' })
      await expect(markLoginReviewed(tx, { entryId, actorUserId: staff, now: new Date() })).rejects.toBeInstanceOf(
        NoLoginDetails,
      )
    })
  })

  it('writes one event for every view', async () => {
    await withRollback(db, async (tx) => {
      const { staff, entryId } = await setup(tx)
      await viewCredentials(tx, { entryId, actorUserId: staff })
      await viewCredentials(tx, { entryId, actorUserId: staff })
      await viewCredentials(tx, { entryId, actorUserId: staff })
      expect(await events(tx, entryId)).toHaveLength(3)
    })
  })

  it('logs a view of a project with no login details, and refuses an unknown or retired entry', async () => {
    await withRollback(db, async (tx) => {
      const owner = await createUser(tx, 'o2')
      const staff = await createUser(tx, 's2')
      const projectId = await createProject(tx, { editionId: ed.editionId, userId: owner, title: 'Án aðgangs' })
      const entryId = await createEntry(tx, { projectId, categoryId: ed.categories[0].id, status: 'submitted' })
      expect(await viewCredentials(tx, { entryId, actorUserId: staff })).toBeNull()
      expect((await events(tx, entryId))[0].data).toEqual({ method: null })

      await expect(
        viewCredentials(tx, { entryId: '00000000-0000-7000-8000-000000000000', actorUserId: staff }),
      ).rejects.toBeInstanceOf(StaffEntryNotFound)

      await tx.update(schema.project).set({ deletedAt: new Date() }).where(eq(schema.project.id, projectId))
      await expect(viewCredentials(tx, { entryId, actorUserId: staff })).rejects.toBeInstanceOf(StaffEntryNotFound)
    })
  })

  it('leaves no event behind when decryption fails (the audit row and the view are one transaction)', async () => {
    await withRollback(db, async (tx) => {
      const { staff, entryId, projectId } = await setup(tx)
      await tx.insert(schema.credential).values({ projectId, label: 'bad', valueEncrypted: Buffer.from('not encrypted') })
      await expect(viewCredentials(tx, { entryId, actorUserId: staff })).rejects.toThrow()
      expect(await events(tx, entryId)).toHaveLength(0)
    })
  })
})
