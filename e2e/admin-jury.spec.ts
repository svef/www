import { existsSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { eq, inArray } from 'drizzle-orm'
import { expect, test, type Browser } from '@playwright/test'
import * as schema from '../src/lib/awards/db/schema'
import { createUser, openFixtureDb, seededEdition, uniqueKennitala } from '../src/lib/awards/staff/test-fixtures'
import { actAs } from './awards-session'
import { settle, urlFor } from './pages'

/**
 * Stjórnborð → Dómnefnd: the list of jury nominations (filtered by status), a nomination's
 * page, and changing its status and note, which is logged. Nominations are inserted straight
 * into the awards database and retired (soft-deleted) afterwards; their log rows stay, as
 * the log is append-only.
 */
if (existsSync('.env.local')) process.loadEnvFile('.env.local')

test.describe.configure({ mode: 'serial' })

const { db, close } = openFixtureDb()
const baseURL = () => test.info().project.use.baseURL as string
const RUN = `zjury${uniqueKennitala().slice(0, 6)}`
const ids: { self: string; other: string } = { self: '', other: '' }

test.beforeAll(async () => {
  const ed = await seededEdition(db)
  const [self] = await db
    .insert(schema.juryNomination)
    .values({
      editionId: ed.editionId,
      kind: 'self',
      nomineeName: `${RUN} Anna Sjálf`,
      nomineeEmail: 'anna@example.test',
      nomineeWorkplace: 'Hönnuður hjá stofu',
      nomineeLink: 'https://example.test/anna',
      expertise: ['accessibility', 'design'],
      reason: 'Tíu ár í aðgengismálum.\nOg fleira.',
      locale: 'is',
    })
    .returning({ id: schema.juryNomination.id })
  const [other] = await db
    .insert(schema.juryNomination)
    .values({
      editionId: ed.editionId,
      kind: 'other',
      nomineeName: `${RUN} Jón Annar`,
      expertise: [],
      reason: 'Frábær forritari.',
      nominatorName: `${RUN} Gunna`,
      nominatorEmail: 'gunna@example.test',
      nomineeInformed: true,
      locale: 'en',
    })
    .returning({ id: schema.juryNomination.id })
  ids.self = self.id
  ids.other = other.id
})

test.afterAll(async () => {
  await db
    .update(schema.juryNomination)
    .set({ deletedAt: new Date() })
    .where(inArray(schema.juryNomination.id, [ids.self, ids.other]))
  await close()
})

async function as(browser: Browser, role: 'admin' | null) {
  const context = await browser.newContext({ baseURL: baseURL() })
  const id = await createUser(db, `${RUN}-${role ?? 'member'}`)
  await db.update(schema.user).set({ name: `${RUN} Stjórnandi` }).where(eq(schema.user.id, id))
  if (role) await db.insert(schema.userRole).values({ userId: id, role })
  await actAs(context, baseURL(), id)
  return { context, page: await context.newPage() }
}

test('the list shows nominations newest first, and filters by status', async ({ browser }) => {
  const { context, page } = await as(browser, 'admin')
  await page.goto(urlFor('is', '/stjornbord/domnefnd'))
  await settle(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dómnefnd')
  const table = page.getByTestId('jury-table')
  const self = table.locator(`tr[data-nomination="${ids.self}"]`)
  const other = table.locator(`tr[data-nomination="${ids.other}"]`)
  await expect(self).toContainText('Sjálf/ur')
  await expect(self).toContainText('Aðgengi, Hönnun')
  await expect(other).toContainText(`${RUN} Gunna`)
  // Newest first: the second one inserted comes before the first.
  const order = await table.locator('tbody tr').evaluateAll((rows) => rows.map((r) => r.getAttribute('data-nomination')))
  expect(order.indexOf(ids.other)).toBeLessThan(order.indexOf(ids.self))
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

  await page.getByLabel('Staða').selectOption('contacted')
  await page.getByRole('button', { name: 'Sía' }).click()
  await expect(page).toHaveURL(/status=contacted/)
  await expect(page.locator(`tr[data-nomination="${ids.self}"]`)).toHaveCount(0)
  await context.close()
})

test('the admin opens a nomination, changes its status and note, and it is logged', async ({ browser }) => {
  const { context, page } = await as(browser, 'admin')
  await page.goto(urlFor('en', `/stjornbord/domnefnd/${ids.other}`))
  await settle(page)
  await expect(page).toHaveURL(new RegExp(`/en/admin/jury/${ids.other}$`))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${RUN} Jón Annar`)
  await expect(page.getByRole('link', { name: 'gunna@example.test' })).toHaveAttribute('href', 'mailto:gunna@example.test')
  await expect(page.getByText('Nominated themselves.')).toHaveCount(0)
  await expect(page.getByTestId('nomination-history')).toHaveCount(0)

  await page.getByLabel('Status').selectOption('contacted')
  await page.getByLabel('Notes').fill('Called on Monday.')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByTestId('nomination-result')).toHaveText('Saved.')
  await expect(page.getByLabel('Status')).toHaveValue('contacted')
  await expect(page.getByLabel('Notes')).toHaveValue('Called on Monday.')
  const history = page.getByTestId('nomination-history')
  await expect(history).toContainText('Status: New → Contacted')
  await expect(history).toContainText('Notes edited')
  await expect(history).toContainText(`${RUN} Stjórnandi`)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

  // Saving again with nothing changed says so, and logs nothing.
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByTestId('nomination-result')).toHaveText('Nothing was changed.')
  await expect(page.getByTestId('nomination-history').locator('tbody tr')).toHaveCount(2)

  // The filtered list now has it.
  await page.goto(`${urlFor('en', '/stjornbord/domnefnd')}?status=contacted`)
  await expect(page.locator(`tr[data-nomination="${ids.other}"]`)).toContainText('Contacted')
  await context.close()
})

test('a self-nomination says so, and keeps the reason’s line breaks', async ({ browser }) => {
  const { context, page } = await as(browser, 'admin')
  await page.goto(urlFor('is', `/stjornbord/domnefnd/${ids.self}`))
  await expect(page.getByText('Tilnefndi sig sjálf/ur.')).toBeVisible()
  await expect(page.getByTestId('nomination-reason')).toHaveText('Tíu ár í aðgengismálum.\nOg fleira.')
  await expect(page.getByRole('link', { name: 'https://example.test/anna' })).toHaveAttribute('rel', /noopener/)
  await context.close()
})

test('the overview counts nominations and links to the list', async ({ browser }) => {
  const { context, page } = await as(browser, 'admin')
  await page.goto(urlFor('is', '/stjornbord'))
  const stat = page.locator('a[data-stat="jury"]')
  await expect(stat).toContainText('Tilnefningar í dómnefnd')
  expect(Number((await stat.locator('span').nth(1).innerText()).replace(/\D/g, ''))).toBeGreaterThanOrEqual(2)
  await expect(stat).toHaveAttribute('href', /\/is\/stjornbord\/domnefnd/)
  await context.close()
})

test('someone who is not an admin gets a 404 on the list and a nomination', async ({ browser }) => {
  const { context, page } = await as(browser, null)
  expect((await page.goto(urlFor('is', '/stjornbord/domnefnd')))?.status()).toBe(404)
  expect((await page.goto(urlFor('is', `/stjornbord/domnefnd/${ids.self}`)))?.status()).toBe(404)
  await context.close()
})

test('an unknown nomination is a 404 for an admin too', async ({ browser }) => {
  const { context, page } = await as(browser, 'admin')
  expect((await page.goto(urlFor('is', '/stjornbord/domnefnd/not-an-id')))?.status()).toBe(404)
  expect((await page.goto(urlFor('is', '/stjornbord/domnefnd/01900000-0000-7000-8000-000000000000')))?.status()).toBe(404)
  await context.close()
})
