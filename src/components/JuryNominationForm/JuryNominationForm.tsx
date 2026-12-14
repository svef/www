'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { submitJuryNomination } from '@/lib/forms/jury-action'
import { EMPTY_STATE } from '@/lib/forms/state'
import { JURY_EXPERTISE, JURY_NOMINATION_KINDS, type JuryNominationKind } from '@/lib/forms/jury-options'
import type { Locale } from '@/lib/i18n'
import type { Copy } from '@/lib/content/page-text-mapping'
import { useAutoGrow } from '@/lib/use-auto-grow'
import {
  Chip,
  Chips,
  ErrorSummary,
  Field,
  FieldError,
  Fields,
  FormHead,
  FormRoot,
  Honeypot,
  Pending,
  Reveal,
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

/**
 * Nominating someone, or yourself, for the awards jury.
 *
 * The first choice shapes the rest: nominating yourself, the "about them" step is about you
 * and needs your email; nominating someone else, their email is optional and a last step
 * asks who you are. Nothing is shown until the choice is made, so nobody fills in a step
 * that then changes meaning under them.
 */
export function JuryNominationForm({
  locale,
  copy,
  heading,
  intro,
}: {
  locale: Locale
  copy: FormsCopy
  /** The heading and paragraph beside the form, from the `page-text` global. */
  heading: Copy | null
  intro: Copy | null
}) {
  const t = copy.jury
  const [state, formAction, pending] = useActionState(submitJuryNomination, EMPTY_STATE)

  // Controlled so a failed submit keeps what was typed (React resets forms after an action).
  const [kind, setKind] = useState<JuryNominationKind | null>(null)
  const [nomineeName, setNomineeName] = useState('')
  const [nomineeEmail, setNomineeEmail] = useState('')
  const [workplace, setWorkplace] = useState('')
  const [link, setLink] = useState('')
  const [expertise, setExpertise] = useState<string[]>([])
  const [expertiseOther, setExpertiseOther] = useState('')
  const [reason, setReason] = useState('')
  const [ties, setTies] = useState('')
  const [canAttend, setCanAttend] = useState(false)
  const [nominatorName, setNominatorName] = useState('')
  const [nominatorEmail, setNominatorEmail] = useState('')
  const [informed, setInformed] = useState(false)

  const reasonRef = useAutoGrow(reason)
  const tiesRef = useAutoGrow(ties)
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.status === 'error') summaryRef.current?.focus()
    if (state.status === 'success') successRef.current?.focus()
  }, [state])

  if (state.status === 'success') {
    return <Success title={t.successTitle} body={t.successBody} successRef={successRef} />
  }

  const errors = state.status === 'error' ? (state.errors ?? {}) : {}
  const err = (field: string) => errorMessage(copy, errors[field])
  const self = kind === 'self'
  const other = kind === 'other'
  const who = kind ?? 'other'
  const otherExpertise = expertise.includes('other')

  return (
    <>
      <FormHead
        id="jn-heading"
        title={heading?.text ?? ''}
        titleLang={heading?.lang}
        intro={intro?.text}
        introLang={intro?.lang}
      />
      <FormRoot labelledBy="jn-heading" action={formAction} noValidate>
        <input type="hidden" name="locale" value={locale} />
        <Honeypot />

        {Object.keys(errors).length > 0 && (
          <ErrorSummary
            copy={copy}
            errors={errors}
            summaryRef={summaryRef}
            labels={[
              ['kind', `jn-kind-${JURY_NOMINATION_KINDS[0]}`, t.kindLegend],
              ['nomineeName', 'jn-nominee-name', t.nomineeName],
              ['nomineeEmail', 'jn-nominee-email', t.nomineeEmail],
              ['nomineeWorkplace', 'jn-workplace', t.workplace],
              ['nomineeLink', 'jn-link', t.link],
              ['expertiseOther', 'jn-expertise-other-text', t.expertiseOther],
              ['reason', 'jn-reason', t.reason[who]],
              ['knownTies', 'jn-ties', t.ties],
              ['canAttend', 'jn-can-attend', t.canAttend],
              ['nominatorName', 'jn-nominator-name', t.nominatorName],
              ['nominatorEmail', 'jn-nominator-email', t.nominatorEmail],
            ]}
          />
        )}

        <Step num="01" title={t.kindLegend} titleId="jn-kind-h">
          <Chips
            role="radiogroup"
            labelledBy="jn-kind-h"
            describedBy={err('kind') ? 'jn-kind-error' : undefined}
            invalid={Boolean(err('kind'))}
          >
            {JURY_NOMINATION_KINDS.map((value) => (
              <Chip
                key={value}
                id={`jn-kind-${value}`}
                type="radio"
                name="kind"
                value={value}
                label={t.kinds[value]}
                checked={kind === value}
                invalid={Boolean(err('kind'))}
                onChange={(on) => on && setKind(value)}
              />
            ))}
          </Chips>
          {err('kind') && <FieldError id="jn-kind-error" message={err('kind')!} />}
        </Step>

        {kind && (
          <>
            <Step num="02" title={t.nomineeStep[kind]}>
              <Fields>
                <Field id="jn-nominee-name" label={t.nomineeName} error={err('nomineeName')}>
                  <input
                    id="jn-nominee-name"
                    name="nomineeName"
                    type="text"
                    required
                    autoComplete={self ? 'name' : 'off'}
                    className={inputClass}
                    value={nomineeName}
                    onChange={(e) => setNomineeName(e.target.value)}
                    {...describe('jn-nominee-name', err('nomineeName'))}
                  />
                </Field>
                <Field
                  id="jn-nominee-email"
                  label={t.nomineeEmail}
                  optionalText={other ? copy.optional : undefined}
                  hint={other ? t.nomineeEmailHint : undefined}
                  hintId="jn-nominee-email-hint"
                  error={err('nomineeEmail')}
                >
                  <input
                    id="jn-nominee-email"
                    name="nomineeEmail"
                    type="email"
                    required={self}
                    autoComplete={self ? 'email' : 'off'}
                    className={inputClass}
                    value={nomineeEmail}
                    onChange={(e) => setNomineeEmail(e.target.value)}
                    {...describe(
                      'jn-nominee-email',
                      err('nomineeEmail'),
                      other ? 'jn-nominee-email-hint' : undefined,
                    )}
                  />
                </Field>
                <Field
                  id="jn-workplace"
                  label={t.workplace}
                  optionalText={copy.optional}
                  error={err('nomineeWorkplace')}
                >
                  <input
                    id="jn-workplace"
                    name="nomineeWorkplace"
                    type="text"
                    autoComplete={self ? 'organization-title' : 'off'}
                    className={inputClass}
                    value={workplace}
                    onChange={(e) => setWorkplace(e.target.value)}
                    {...describe('jn-workplace', err('nomineeWorkplace'))}
                  />
                </Field>
                <Field
                  id="jn-link"
                  label={t.link}
                  optionalText={copy.optional}
                  hint={t.linkHint}
                  hintId="jn-link-hint"
                  error={err('nomineeLink')}
                >
                  <input
                    id="jn-link"
                    name="nomineeLink"
                    type="text"
                    inputMode="url"
                    autoComplete={self ? 'url' : 'off'}
                    className={inputClass}
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    {...describe('jn-link', err('nomineeLink'), 'jn-link-hint')}
                  />
                </Field>
              </Fields>
            </Step>

            <Step
              num="03"
              title={t.expertiseLegend}
              titleId="jn-expertise-h"
              optionalText={copy.optional}
              hint={t.expertiseHint}
              hintId="jn-expertise-hint"
            >
              <Chips role="group" labelledBy="jn-expertise-h" describedBy="jn-expertise-hint">
                {JURY_EXPERTISE.map((value) => (
                  <Chip
                    key={value}
                    id={`jn-expertise-${value}`}
                    type="checkbox"
                    name="expertise"
                    value={value}
                    label={copy.talk.topics[value]}
                    checked={expertise.includes(value)}
                    onChange={(on) =>
                      setExpertise((prev) =>
                        on ? [...prev, value] : prev.filter((v) => v !== value),
                      )
                    }
                  />
                ))}
              </Chips>
              {otherExpertise && (
                <Reveal>
                  <Field id="jn-expertise-other-text" label={t.expertiseOther} error={err('expertiseOther')}>
                    <input
                      id="jn-expertise-other-text"
                      name="expertiseOther"
                      type="text"
                      required
                      autoComplete="off"
                      className={inputClass}
                      value={expertiseOther}
                      onChange={(e) => setExpertiseOther(e.target.value)}
                      {...describe('jn-expertise-other-text', err('expertiseOther'))}
                    />
                  </Field>
                </Reveal>
              )}
            </Step>

            <Step
              num="04"
              title={t.reason[kind]}
              labelFor="jn-reason"
              hint={t.reasonHint}
              hintId="jn-reason-hint"
            >
              <Field id="jn-reason" error={err('reason')}>
                <textarea
                  id="jn-reason"
                  name="reason"
                  required
                  rows={6}
                  ref={reasonRef}
                  className={textareaClass}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  {...describe('jn-reason', err('reason'), 'jn-reason-hint')}
                />
              </Field>
            </Step>

            <Step
              num="05"
              title={t.ties}
              labelFor="jn-ties"
              optionalText={copy.optional}
              hint={t.tiesHint[kind]}
              hintId="jn-ties-hint"
            >
              <Field id="jn-ties" error={err('knownTies')}>
                <textarea
                  id="jn-ties"
                  name="knownTies"
                  rows={3}
                  ref={tiesRef}
                  className={textareaClass}
                  value={ties}
                  onChange={(e) => setTies(e.target.value)}
                  {...describe('jn-ties', err('knownTies'), 'jn-ties-hint')}
                />
              </Field>
            </Step>

            {other && (
              <Step
                num="06"
                title={t.nominatorStep}
                hint={t.nominatorHint}
                hintId="jn-nominator-hint"
              >
                <Fields>
                  <Field id="jn-nominator-name" label={t.nominatorName} error={err('nominatorName')}>
                    <input
                      id="jn-nominator-name"
                      name="nominatorName"
                      type="text"
                      required
                      autoComplete="name"
                      className={inputClass}
                      value={nominatorName}
                      onChange={(e) => setNominatorName(e.target.value)}
                      {...describe('jn-nominator-name', err('nominatorName'))}
                    />
                  </Field>
                  <Field
                    id="jn-nominator-email"
                    label={t.nominatorEmail}
                    error={err('nominatorEmail')}
                  >
                    <input
                      id="jn-nominator-email"
                      name="nominatorEmail"
                      type="email"
                      required
                      autoComplete="email"
                      className={inputClass}
                      value={nominatorEmail}
                      onChange={(e) => setNominatorEmail(e.target.value)}
                      {...describe('jn-nominator-email', err('nominatorEmail'))}
                    />
                  </Field>
                </Fields>
                <Chips role="group" labelledBy="jn-nominator-hint">
                  <Chip
                    id="jn-informed"
                    type="checkbox"
                    name="nomineeInformed"
                    value="on"
                    label={t.informed}
                    checked={informed}
                    onChange={setInformed}
                  />
                </Chips>
              </Step>
            )}

            <Step
              num={other ? '07' : '06'}
              title={copy.steps.send}
              hint={self ? t.canAttendHint : undefined}
              hintId="jn-can-attend-hint"
            >
              {self && (
                <>
                  <Chips
                    role="group"
                    labelledBy="jn-can-attend-hint"
                    describedBy={err('canAttend') ? 'jn-can-attend-error' : undefined}
                    invalid={Boolean(err('canAttend'))}
                  >
                    <Chip
                      id="jn-can-attend"
                      type="checkbox"
                      name="canAttend"
                      value="on"
                      label={t.canAttend}
                      checked={canAttend}
                      invalid={Boolean(err('canAttend'))}
                      onChange={setCanAttend}
                    />
                  </Chips>
                  {err('canAttend') && <FieldError id="jn-can-attend-error" message={err('canAttend')!} />}
                </>
              )}
              <Send>
                <SubmitButton label={t.submit} pending={pending} />
                <Pending text={pending ? copy.sending : null} />
              </Send>
            </Step>
          </>
        )}
      </FormRoot>
    </>
  )
}
