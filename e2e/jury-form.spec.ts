import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { LOCALES, urlFor } from './pages'

/**
 * The jury nomination form: the first choice decides the steps, an empty submission is
 * listed back with links to each field, and both kinds of nomination go through. The valid
 * submissions write rows to the local database, which is what the other form specs avoid;
 * here the round trip through the server action is the point.
 */
for (const locale of LOCALES) {
  const is = locale === 'is'
  test.describe(`jury nomination (${locale})`, () => {
    test('shows only the first question until it is answered', async ({ page }) => {
      await page.goto(urlFor(locale, '/domnefnd'))
      await expect(page.getByRole('radiogroup')).toBeVisible()
      await expect(page.locator('#jn-nominee-name')).toHaveCount(0)
      await expect(page.getByRole('button', { name: is ? 'Senda tilnefningu' : 'Send nomination' })).toHaveCount(0)
    })

    test('nominating someone else asks who you are; yourself does not', async ({ page }) => {
      await page.goto(urlFor(locale, '/domnefnd'))
      await page.locator('#jn-kind-other').check()
      await expect(page.locator('#jn-nominator-email')).toBeVisible()
      await expect(page.locator('#jn-nominee-email')).not.toHaveAttribute('required', '')
      await page.locator('#jn-kind-self').check()
      await expect(page.locator('#jn-nominator-email')).toHaveCount(0)
      await expect(page.locator('#jn-nominee-email')).toHaveAttribute('required', '')
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    })

    test('an empty submission lists what is missing, linking to each field', async ({ page }) => {
      await page.goto(urlFor(locale, '/domnefnd'))
      await page.locator('#jn-kind-other').check()
      await page.getByRole('button', { name: is ? 'Senda tilnefningu' : 'Send nomination' }).click()
      const summary = page.getByRole('alert').filter({ has: page.locator('a[href="#jn-nominee-name"]') })
      await expect(summary).toBeVisible()
      for (const id of ['jn-nominee-name', 'jn-reason', 'jn-nominator-name', 'jn-nominator-email']) {
        await expect(summary.locator(`a[href="#${id}"]`)).toBeVisible()
      }
      // Optional for someone else, so never reported when empty.
      await expect(summary.locator('a[href="#jn-nominee-email"]')).toHaveCount(0)
    })

    test('a self-nomination goes through', async ({ page }) => {
      await page.goto(urlFor(locale, '/domnefnd'))
      await page.locator('#jn-kind-self').check()
      await page.locator('#jn-nominee-name').fill('Anna Prófun')
      await page.locator('#jn-nominee-email').fill('anna@example.is')
      await page.locator('#jn-link').fill('linkedin.com/in/anna')
      await page.locator('#jn-expertise-accessibility').check()
      await page.locator('#jn-reason').fill('Tíu ár í aðgengismálum.')
      await page.getByRole('button', { name: is ? 'Senda tilnefningu' : 'Send nomination' }).click()
      await expect(
        page.getByText(is ? 'Takk fyrir tilnefninguna!' : 'Thanks for the nomination!'),
      ).toBeVisible()
    })

    test('a nomination for someone else goes through', async ({ page }) => {
      await page.goto(urlFor(locale, '/domnefnd'))
      await page.locator('#jn-kind-other').check()
      await page.locator('#jn-nominee-name').fill('Jón Prófun')
      await page.locator('#jn-reason').fill('Frábær hönnuður.')
      await page.locator('#jn-nominator-name').fill('Gunna')
      await page.locator('#jn-nominator-email').fill('gunna@example.is')
      await page.locator('#jn-informed').check()
      await page.getByRole('button', { name: is ? 'Senda tilnefningu' : 'Send nomination' }).click()
      await expect(
        page.getByText(is ? 'Takk fyrir tilnefninguna!' : 'Thanks for the nomination!'),
      ).toBeVisible()
    })
  })
}
