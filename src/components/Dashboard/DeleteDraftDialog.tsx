'use client'

import { useEffect, useId, useRef, useState } from 'react'
import clsx from 'clsx'
import { GrowText } from '@/components/GrowText/GrowText'
import { deleteDraftProjectAction } from '@/app/(portal)/[locale]/minar-sidur/verkefni/actions'
import type { Locale } from '@/lib/i18n'
import { trapTab } from './BulkDialog'
import { deleteCopy, deleteErrorMessage } from './delete-copy'
import styles from './Dashboard.module.scss'

/**
 * The confirmation for deleting a draft project: says what goes (the project, its answers,
 * files and categories, for good as far as the person is concerned) and that nothing has been
 * submitted or will be invoiced, then deletes on confirmation. The server decides whether it
 * is allowed; a refusal is shown here and nothing changes.
 */
export function DeleteDraftDialog({
  locale,
  projectId,
  title,
  categories,
  onClose,
  onDeleted,
}: {
  locale: Locale
  projectId: string
  /** The project's title, or the "untitled" label. */
  title: string
  /** Names of the draft's categories, in the reader's language. */
  categories: string[]
  onClose: () => void
  onDeleted: () => void
}) {
  const c = deleteCopy[locale]
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    return () => d?.close()
  }, [])

  async function confirm() {
    if (busy) return
    setBusy(true)
    const r = await deleteDraftProjectAction(projectId).catch(() => null)
    setBusy(false)
    if (r?.ok) {
      onDeleted()
      ref.current?.close()
    } else {
      setError(deleteErrorMessage(c, r && !r.ok ? r.error.code : 'unexpected'))
    }
  }

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={onClose}
      onCancel={(e) => {
        if (busy) e.preventDefault()
      }}
      onKeyDown={trapTab}
      data-delete-dialog={projectId}
    >
      <div className={styles.dialogBody}>
        <h2 id={titleId} className={styles.dialogTitle}>
          {c.title}
        </h2>
        <div id={descId} className={styles.dialogBody}>
          <p>{c.intro(title)}</p>
          <p data-delete-nothing-submitted>{c.nothingSubmitted}</p>
        </div>
        {categories.length > 0 && (
          <>
            <h3 className={styles.dialogHeading}>{c.categoriesHeading}</h3>
            <ul className={styles.planList}>
              {categories.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </>
        )}
        {error && (
          <p role="alert" className={styles.dialogError} data-delete-error>
            {error}
          </p>
        )}
        <div className={styles.dialogActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => ref.current?.close()}
            disabled={busy}
            autoFocus
          >
            {error ? c.close : c.cancel}
          </button>
          {!error && (
            <button
              type="button"
              className={clsx('btn-grow', styles.destructiveButton)}
              onClick={() => void confirm()}
              aria-disabled={busy}
              data-confirm-delete
            >
              <GrowText>{busy ? c.working : c.confirm}</GrowText>
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
