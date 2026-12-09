'use client'

import { useEffect, useId, useRef } from 'react'
import { GrowText } from '@/components/GrowText/GrowText'
import { getCategory } from '@/lib/awards/categories'
import type { ExclusiveSwitch } from '@/lib/awards/selection'
import type { Locale } from '@/lib/i18n'
import { getProjectFormCopy } from './copy'
import { trapTab } from './SubmitPanel'
import styles from './Submit.module.scss'

/**
 * Asks before a category choice that clashes with an exclusive category (Logged-In Platform):
 * switch (and deselect what the switch drops) or keep the current choice. Nothing is ever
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
  const list = (slugs: string[]) =>
    new Intl.ListFormat(locale === 'is' ? 'is' : 'en', { type: 'conjunction' }).format(slugs.map(q))
  const x = q(plan.exclusive)
  const c = q(plan.candidate)
  const to = plan.direction === 'to'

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
        <p id={bodyId}>{to ? copy.toBody(x, list(plan.drop)) : copy.fromBody(x, c)}</p>
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondary} onClick={onKeep} data-exclusive-keep>
            {to ? copy.toKeep : copy.fromKeep(x)}
          </button>
          <button
            type="button"
            className={`btn-grow ${styles.primary}`}
            onClick={onSwitch}
            data-exclusive-switch
          >
            <GrowText>{to ? copy.toConfirm(x) : copy.fromConfirm(c)}</GrowText>
          </button>
        </div>
      </div>
    </dialog>
  )
}
