'use client'

import { useEffect, useId, useRef } from 'react'
import { getCategory } from '@/lib/awards/categories'
import type { ExclusiveSwitch } from '@/lib/awards/selection'
import type { Locale } from '@/lib/i18n'
import { getProjectFormCopy } from './copy'
import { trapTab } from './SubmitPanel'
import styles from './Submit.module.scss'

/**
 * Asks before a category choice that clashes with an exclusive category (Logged-In Platform):
 * switch (and deselect what the switch drops) or keep the current choice. The exclusive
 * category's note (why it can't be combined) leads the body; it is shown nowhere else. Nothing is ever
 * deselected without this answer. Escape and the backdrop count as "keep".
 */
export function ExclusiveDialog({
  locale,
  plan,
  onKeep,
  onSwitch,
}: {
  locale: Locale
  plan: ExclusiveSwitch
  onKeep: () => void
  onSwitch: () => void
}) {
  const copy = getProjectFormCopy(locale).exclusive
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const bodyId = useId()
  const q = (slug: string) => {
    const n = getCategory(slug)?.name[locale] ?? slug
    return locale === 'is' ? `„${n}“` : `“${n}”`
  }
  // Joined by hand: not every browser ships Icelandic list formatting.
  const list = (slugs: string[]) => {
    const names = slugs.map(q)
    const and = locale === 'is' ? ' og ' : ' and '
    return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')}${and}${names.at(-1)}`
  }
  const x = q(plan.exclusive)
  const c = q(plan.candidate)
  const to = plan.direction === 'to'
  const note = getCategory(plan.exclusive)?.note?.[locale]

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    return () => d?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onClose={onKeep}
      onKeyDown={trapTab}
      data-exclusive-dialog={plan.direction}
    >
      <div className={styles.dialogBody}>
        <h2 id={titleId} className={styles.dialogTitle}>
          {to ? copy.toTitle(x) : copy.fromTitle(c)}
        </h2>
        <div id={bodyId} className={styles.dialogText}>
          {note && <p data-exclusive-note>{note}</p>}
          <p>{to ? copy.toBody(x, list(plan.drop)) : copy.fromBody(x, c)}</p>
        </div>
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondary} onClick={onKeep} data-exclusive-keep>
            {to ? copy.toKeep : copy.fromKeep(x)}
          </button>
          <button
            type="button"
            // Plain text, not the widening hover text: these labels name a category and must
            // be able to wrap on a phone.
            className={`${styles.primary} ${styles.wraps}`}
            onClick={onSwitch}
            data-exclusive-switch
          >
            {to ? copy.toConfirm(x) : copy.fromConfirm(c)}
          </button>
        </div>
      </div>
    </dialog>
  )
}
