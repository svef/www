'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { updateJuryNomination } from '@/lib/awards/jury/nominations'
import { requireAdmin } from '@/lib/awards/auth/viewer'
import { getAwardsDb } from '@/lib/awards/db/client'
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from '@/lib/i18n'
import { ADMIN } from '@/lib/portal/paths'

const text = (form: FormData, key: string) => {
  const v = form.get(key)
  return typeof v === 'string' ? v : ''
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Saves a nomination's status and note from its page, then goes back to it with the outcome
 * in the query string. The admin check is made again here: an action can be posted to
 * without loading the page.
 */
export async function saveJuryNominationAction(form: FormData): Promise<void> {
  const localeValue = text(form, 'locale')
  const locale: Locale = isLocale(localeValue) ? localeValue : DEFAULT_LOCALE
  const id = text(form, 'nominationId')
  const list = localePath(ADMIN.jury, locale)
  const actor = await requireAdmin({ locale, next: list })
  if (!UUID.test(id)) redirect(list)

  const result = await updateJuryNomination(getAwardsDb(), {
    actorId: actor.id,
    id,
    status: text(form, 'status'),
    note: text(form, 'note'),
  })
  const page = localePath(ADMIN.juryNomination(id), locale)
  revalidatePath(page)
  revalidatePath(list)
  const back = new URLSearchParams({
    saved: result.ok ? (result.changed.length > 0 ? 'yes' : 'unchanged') : `error:${result.reason}`,
  })
  redirect(`${page}?${back}#handling`)
}
