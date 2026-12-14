'use client'

import { useEffect, useRef } from 'react'
import styles from './FormParts.module.scss'

export function Chip({
  id,
  type,
  name,
  value,
  label,
  lang,
  checked,
  invalid,
  onChange,
}: {
  id: string
  type: 'radio' | 'checkbox'
  name: string
  value: string
  label: string
  /** `lang` of the label, when it is not the page's. */
  lang?: string
  checked: boolean
  invalid?: boolean
  onChange: (checked: boolean) => void
}) {
  const ref = useRef<HTMLInputElement>(null)
  const checkedRef = useRef(checked)
  useEffect(() => {
    checkedRef.current = checked
  }, [checked])

  // React resets a form after its action runs, and a reset puts every checkbox and radio
  // back to unchecked in the DOM. A controlled text input gets its value back on the next
  // render; a chip whose `checked` did not change does not, so after a failed submit the
  // choices looked cleared and a second submit left them out. Put the box back once the
  // reset has happened (the event fires before it does).
  useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    const restore = () => {
      setTimeout(() => {
        if (ref.current) ref.current.checked = checkedRef.current
      })
    }
    form.addEventListener('reset', restore)
    return () => form.removeEventListener('reset', restore)
  }, [])

  return (
    <div className={styles.chip}>
      <input
        ref={ref}
        id={id}
        type={type}
        name={name}
        value={value}
        className={styles.chipInput}
        checked={checked}
        aria-invalid={invalid ? true : undefined}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label htmlFor={id} className={styles.chipLabel} lang={lang}>
        <span className={styles.chipText} data-text={label}>
          {label}
        </span>
      </label>
    </div>
  )
}
