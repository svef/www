'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { submitContact } from '@/lib/forms/actions'
import { EMPTY_STATE } from '@/lib/forms/state'
import type { Locale } from '@/lib/i18n'
import { useAutoGrow } from '@/lib/use-auto-grow'
import {
  ErrorSummary,
  Field,
  Fields,
  FormRoot,
  Honeypot,
  Pending,
  Send,
  Step,
  SubmitButton,
  Success,
  describe,
  errorMessage,
  inputClass,
  textareaClass,
  type FormsCopy,
} from '@/components/FormParts/FormParts'
import styles from './ContactForm.module.scss'

export interface ContactFormLabels {
  name: string
  email: string
  message: string
  submit: string
  success: string
  /** Titles of the numbered steps. */
  steps: { about: string; send: string }
  /** Accessible name of the form. */
  formLabel: string
}

/**
 * The contact form. Sent by `submitContact` as an email to the association, with the
 * visitor as reply-to. Field errors come back as keys and are shown in the summary and
 * under each field; a message that could not be sent comes back as `form: 'sendFailed'`
 * and is said plainly above the form, with what was written kept in place.
 */
export function ContactForm({
  locale,
  copy,
  labels,
}: {
  locale: Locale
  /** The shared form copy from the dictionary: error messages and "sending…". */
  copy: FormsCopy
  labels: ContactFormLabels
}) {
  const [state, formAction, pending] = useActionState(submitContact, EMPTY_STATE)

  // Controlled, because React resets a form after its action finishes and a failed
  // submit must not wipe what somebody just wrote.
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const messageRef = useAutoGrow(message)
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  // Each submit returns a fresh state object, so this runs on every failed attempt.
  useEffect(() => {
    if (state.status === 'error') summaryRef.current?.focus()
    if (state.status === 'success') successRef.current?.focus()
  }, [state])

  if (state.status === 'success') {
    return <Success title={labels.success} successRef={successRef} />
  }

  const { form: formError, ...errors } = state.status === 'error' ? (state.errors ?? {}) : {}
  const err = (field: string) => errorMessage(copy, errors[field])

  return (
    <FormRoot label={labels.formLabel} action={formAction} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <Honeypot />

      {formError && (
        <div ref={summaryRef} className={styles.failed} role="alert" tabIndex={-1}>
          {copy.errors.sendFailed}
        </div>
      )}
      {!formError && Object.keys(errors).length > 0 && (
        <ErrorSummary
          copy={copy}
          errors={errors}
          summaryRef={summaryRef}
          labels={[
            ['name', 'c-name', labels.name],
            ['email', 'c-email', labels.email],
            ['message', 'c-msg', labels.message],
          ]}
        />
      )}

      <Step num="01" title={labels.steps.about}>
        <Fields>
          <Field id="c-name" label={labels.name} error={err('name')}>
            <input
              id="c-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              {...describe('c-name', err('name'))}
            />
          </Field>
          <Field id="c-email" label={labels.email} error={err('email')}>
            <input
              id="c-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...describe('c-email', err('email'))}
            />
          </Field>
        </Fields>
      </Step>

      <Step num="02" title={labels.message} labelFor="c-msg">
        <Field id="c-msg" error={err('message')}>
          <textarea
            id="c-msg"
            name="message"
            required
            rows={6}
            ref={messageRef}
            className={textareaClass}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            {...describe('c-msg', err('message'))}
          />
        </Field>
      </Step>

      <Step num="03" title={labels.steps.send}>
        <Send>
          <SubmitButton label={labels.submit} pending={pending} />
          <Pending text={pending ? copy.sending : null} />
        </Send>
      </Step>
    </FormRoot>
  )
}
