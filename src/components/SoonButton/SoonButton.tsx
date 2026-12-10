'use client'

import { useId, useState, type KeyboardEvent } from 'react'
import clsx from 'clsx'
import styles from './SoonButton.module.scss'

export interface SoonButtonProps {
  /** What the button will do once it opens ("Nominate for the jury"). */
  label: string
  /** The tooltip saying it is not open yet ("Opens soon"). */
  hint: string
  className?: string
}

/**
 * A button for something that is not open yet: visibly disabled, with a tooltip saying so.
 *
 * `aria-disabled` rather than `disabled`, so it stays in the tab order: a keyboard or
 * screen-reader user finds it and hears why it does nothing (the hint is its description),
 * and a `disabled` button would fire no hover or focus events for the tooltip at all.
 *
 * The tooltip shows on hover and on focus, stays while the pointer is over it, and Escape
 * closes it (WCAG 1.4.13, content on hover or focus).
 */
export function SoonButton({ label, hint, className }: SoonButtonProps) {
  const id = useId()
  const [open, setOpen] = useState(false)

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
  }

  return (
    <span
      className={clsx(styles.wrap, className)}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={styles.button}
        aria-disabled="true"
        aria-describedby={id}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        data-soon-button
      >
        {label}
      </button>
      <span id={id} role="tooltip" className={styles.tooltip} data-open={open || undefined}>
        {hint}
      </span>
    </span>
  )
}
