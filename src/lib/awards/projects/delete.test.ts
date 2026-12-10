// @vitest-environment node
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import {
  EARLY,
  entriesOf,
  eventsOf,
  makeProject,
  makeUser,
  refusal,
  releaseHeldLock,
  type Db,
} from '../bulk/test-helpers'
import { countEdition } from '../admin/overview'
import { loadDashboard } from '../dashboard/queries'
import { createTestDatabase, type TestDatabase } from '../db/test-database'
import * as schema from '../db/schema'
import { deleteDraftProject } from './delete'
import { acquireEditLock, loadProject } from './service'
import { submitEntries } from './submit'
import { withdrawEntry } from './withdraw'

/**
 * Deleting a draft project: the creator's, every entry still a draft, intake open, under the
 * edit lock. A soft delete: the rows stay, readers stop seeing them, and the log says so.
 */
const url = process.env.AWARDS_DATABASE_URL_UNPOOLED ?? process.env.AWARDS_DATABASE_URL
const CLOSED = new Date('2027-03-01T12:00:00Z')

describe.skipIf(!url)('deleting a draft project', () => {
  let pool: Pool
  let scratch: TestDatabase
  let db: Db

  beforeAll(async () => {
    scratch = await createTestDatabase(url!)
    pool = new Pool({ connectionString: scratch.url, max: 8 })
    db = drizzle(pool, { schema })
  }, 60_000)
  afterAll(async () => {
    await pool?.end()
    await scratch?.drop()
  })

  const projectRow = async (id: string) =>
    (await db.select().from(schema.project).where(eq(schema.project.id, id)))[0]

  async function draft(categories = ['app'], opts: { release?: boolean } = {}) {
    const owner = await makeUser(db, 'Anna')
    const p = await makeProject(db, owner, categories)
    if (opts.release ?? true) await releaseHeldLock(db, owner.id, p.id, EARLY)
    return { owner, ...p }
  }

  it('soft-deletes the project and its entries, frees the lock and logs what went', async () => {
    const { owner, id, ed } = await draft(['app', 'marketing-website'])
    const before = await countEdition(db, ed.id)
    const r = await deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY })
    expect(r.categories.sort()).toEqual(['app', 'marketing-website'])

    expect((await projectRow(id)).deletedAt).toEqual(EARLY)
    const rows = await entriesOf(db, id)
    expect(rows).toHaveLength(2)
    expect(rows.every((e) => e.deletedAt?.getTime() === EARLY.getTime() && e.status === 'draft')).toBe(true)
    expect(await db.select().from(schema.projectEditLock).where(eq(schema.projectEditLock.projectId, id))).toEqual([])

    const [event] = await eventsOf(db, id, 'project_deleted')
    expect(event).toMatchObject({ actorUserId: owner.id, entryId: null })
    expect((event.data as { entryIds: string[] }).entryIds).toHaveLength(2)

    // Gone for every reader: the form, the dashboard and the admin counts.
    expect((await refusal(loadProject(db, { userId: owner.id, projectId: id, now: EARLY }))).code).toBe('not_found')
    const dash = await loadDashboard(db, { userId: owner.id, now: EARLY })
    expect(dash?.projects.map((p) => p.id)).not.toContain(id)
    const after = await countEdition(db, ed.id)
    expect(after.projects).toBe(before.projects - 1)
    expect(after.entries).toBe(before.entries - 2)
  })

  it('works while the creator holds the lock in an open form, and while nobody does', async () => {
    const held = await draft(['app'], { release: false })
    await deleteDraftProject(db, { userId: held.owner.id, projectId: held.id, now: EARLY })
    expect((await projectRow(held.id)).deletedAt).not.toBeNull()

    const free = await draft()
    await deleteDraftProject(db, { userId: free.owner.id, projectId: free.id, now: EARLY })
    expect((await projectRow(free.id)).deletedAt).not.toBeNull()
  })

  it('deletes a project with no categories chosen', async () => {
    const owner = await makeUser(db, 'Anna')
    const { id } = await makeProject(db, owner, [], { fill: false, billing: false })
    await deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY })
    expect((await projectRow(id)).deletedAt).not.toBeNull()
  })

  it('refuses once an entry has been submitted, and still after it is withdrawn', async () => {
    const { owner, id } = await draft(['app', 'marketing-website'], { release: false })
    await submitEntries(
      db,
      { userId: owner.id, projectId: id, acceptTerms: true, now: EARLY },
      { send: vi.fn(async () => undefined) },
    )
    const submitted = await refusal(deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY }))
    expect(submitted.code).toBe('not_deletable')

    const [app] = (await entriesOf(db, id)).filter((e) => e.status === 'submitted')
    await withdrawEntry(db, { userId: owner.id, projectId: id, entryId: app.id, now: EARLY })
    const withdrawn = await refusal(deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY }))
    expect(withdrawn.code).toBe('not_deletable')
    expect((await projectRow(id)).deletedAt).toBeNull()
    // The creator's own lock, held through the form, is left in place.
    expect(await db.select().from(schema.projectEditLock).where(eq(schema.projectEditLock.projectId, id))).toHaveLength(1)
  })

  it('is the creator’s alone: an accepted editor is refused', async () => {
    const { owner, id } = await draft()
    const editor = await makeUser(db, 'Bjarni')
    await db.insert(schema.projectPerson).values({
      projectId: id, kind: 'collaborator', name: 'B', canEdit: true, userId: editor.id, acceptedAt: EARLY,
    })
    expect((await refusal(deleteDraftProject(db, { userId: editor.id, projectId: id, now: EARLY }))).code).toBe(
      'forbidden',
    )
    const stranger = await makeUser(db, 'Eva')
    expect((await refusal(deleteDraftProject(db, { userId: stranger.id, projectId: id, now: EARLY }))).code).toBe(
      'forbidden',
    )
    expect((await projectRow(id)).deletedAt).toBeNull()
    void owner
  })

  it('never forces the lock of someone who is editing', async () => {
    const { owner, id } = await draft()
    const editor = await makeUser(db, 'Bjarni')
    await db.insert(schema.projectPerson).values({
      projectId: id, kind: 'collaborator', name: 'B', canEdit: true, userId: editor.id, acceptedAt: EARLY,
    })
    await acquireEditLock(db, { userId: editor.id, projectId: id, now: EARLY })
    const e = await refusal(deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY }))
    expect(e.code).toBe('lock_required')
    expect(e.details.lock?.holderUserId).toBe(editor.id)
    expect((await projectRow(id)).deletedAt).toBeNull()
  })

  it('refuses after intake closes and gives back the lock it took', async () => {
    const { owner, id } = await draft()
    expect((await refusal(deleteDraftProject(db, { userId: owner.id, projectId: id, now: CLOSED }))).code).toBe(
      'intake_closed',
    )
    expect((await projectRow(id)).deletedAt).toBeNull()
    expect(await db.select().from(schema.projectEditLock).where(eq(schema.projectEditLock.projectId, id))).toEqual([])
  })

  it('revokes open invitations, so a link already sent stops working', async () => {
    const { owner, id } = await draft()
    const [person] = await db
      .insert(schema.projectPerson)
      .values({ projectId: id, kind: 'collaborator', name: 'C', email: 'c@example.com', canEdit: true })
      .returning({ id: schema.projectPerson.id })
    await db.insert(schema.projectInvitation).values({
      projectId: id,
      personId: person.id,
      email: 'c@example.com',
      tokenHash: `hash-${id}`,
      invitedBy: owner.id,
      locale: 'en',
      expiresAt: new Date(EARLY.getTime() + 7 * 86_400_000),
    })
    await deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY })
    const [inv] = await db.select().from(schema.projectInvitation).where(eq(schema.projectInvitation.projectId, id))
    expect(inv.revokedAt).toEqual(EARLY)
  })

  it('a deleted project cannot be deleted again', async () => {
    const { owner, id } = await draft()
    await deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY })
    expect((await refusal(deleteDraftProject(db, { userId: owner.id, projectId: id, now: EARLY }))).code).toBe(
      'not_found',
    )
  })
})
