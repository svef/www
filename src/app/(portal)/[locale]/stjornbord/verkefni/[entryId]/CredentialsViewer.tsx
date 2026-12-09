'use client'

import { useState, useTransition } from 'react'
import type { DecryptedLogin } from '@/lib/awards/staff/credentials'
import { GrowText } from '@/components/GrowText/GrowText'
import { revealCredentialsAction } from './actions'
import styles from '../../admin.module.scss'

type Props = {
  entryId: string
  locale: string
  copy: {
    show: string
    hide: string
    error: string
    none: string
    username: string
    password: string
    instructions: string
    notes: string
  }
}

/**
 * The decrypted login details live only in this component's state: the button asks the server
 * (which logs the view), the answer is shown, and "Hide" or leaving the page drops it. Nothing
 * is written to storage, the URL or the cache.
 */
export function CredentialsViewer({ entryId, locale, copy }: Props) {
  // undefined: not shown; null: shown, and there is nothing.
  const [login, setLogin] = useState<DecryptedLogin | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [pending, start] = useTransition()

  const reveal = () =>
    start(async () => {
      setFailed(false)
      const result = await revealCredentialsAction(entryId, locale).catch(
        () => ({ ok: false }) as const,
      )
      if (result.ok) setLogin(result.login)
      else setFailed(true)
    })

  return (
    <div>
      <p className={styles.actions}>
        {login === undefined ? (
          <button
            type="button"
            className={`btn-grow ${styles.secondary}`}
            onClick={reveal}
            disabled={pending}
            data-testid="reveal-credentials"
          >
            <GrowText>{copy.show}</GrowText>
          </button>
        ) : (
          <button type="button" className={`btn-grow ${styles.secondary}`} onClick={() => setLogin(undefined)}>
            <GrowText>{copy.hide}</GrowText>
          </button>
        )}
      </p>
      <div role="status" aria-live="polite">
        {failed && <p className={styles.error}>{copy.error}</p>}
        {login === null && <p>{copy.none}</p>}
        {login && (
          <dl className={styles.facts} data-testid="credentials">
            {login.method === 'password' ? (
              <>
                <dt>{copy.username}</dt>
                <dd className={styles.pre}>{login.username}</dd>
                <dt>{copy.password}</dt>
                <dd className={styles.pre}>{login.password}</dd>
                {login.notes && (
                  <>
                    <dt>{copy.notes}</dt>
                    <dd className={styles.pre}>{login.notes}</dd>
                  </>
                )}
              </>
            ) : (
              <>
                <dt>{copy.instructions}</dt>
                <dd className={styles.pre}>{login.instructions}</dd>
              </>
            )}
          </dl>
        )}
      </div>
    </div>
  )
}
