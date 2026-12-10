import type { AwardsErrorCode } from '@/lib/awards/projects/errors'
import type { Locale } from '@/lib/i18n'

/** Interface copy for deleting a draft project from the dashboard. Presentation lives in `Dashboard.module.scss`. */

type DeleteErrorCode = Extract<
  AwardsErrorCode,
  'forbidden' | 'lock_required' | 'intake_closed' | 'not_deletable' | 'not_found'
> | 'unexpected'

export type DeleteCopy = {
  button: string
  buttonLabel: (project: string) => string
  title: string
  intro: (project: string) => string
  nothingSubmitted: string
  categoriesHeading: string
  confirm: string
  working: string
  cancel: string
  close: string
  done: (project: string) => string
  errors: Record<DeleteErrorCode, string>
}

const en: DeleteCopy = {
  button: 'Delete draft',
  buttonLabel: (p) => `Delete the draft “${p}”`,
  title: 'Delete this draft?',
  intro: (p) =>
    `“${p}” will be deleted with everything in it: its answers, files and chosen categories. You will not be able to open it again.`,
  nothingSubmitted:
    'Nothing in it has been submitted, so it is not entered in the awards and nothing will be invoiced.',
  categoriesHeading: 'Categories in the draft',
  confirm: 'Delete draft',
  working: 'Deleting…',
  cancel: 'Cancel',
  close: 'Close',
  done: (p) => `“${p}” was deleted.`,
  errors: {
    forbidden: 'Only the person who created the project can delete it.',
    lock_required: 'Someone else is editing the project, so it was not deleted.',
    intake_closed: 'Submissions have closed, so drafts can no longer be deleted.',
    not_deletable: 'An entry in this project has been submitted, so it cannot be deleted. Withdraw it instead.',
    not_found: 'The project could not be found. It may already have been deleted.',
    unexpected: 'Something went wrong and nothing was deleted. Try again.',
  },
}

const is: DeleteCopy = {
  button: 'Eyða drögum',
  buttonLabel: (p) => `Eyða drögunum „${p}“`,
  title: 'Eyða drögunum?',
  intro: (p) =>
    `„${p}“ verður eytt ásamt öllu sem í því er: svörum, skrám og völdum flokkum. Þú getur ekki opnað það aftur.`,
  nothingSubmitted:
    'Ekkert í því hefur verið sent inn, svo það tekur ekki þátt í verðlaununum og enginn reikningur verður sendur.',
  categoriesHeading: 'Flokkar í drögunum',
  confirm: 'Eyða drögum',
  working: 'Eyði…',
  cancel: 'Hætta við',
  close: 'Loka',
  done: (p) => `„${p}“ var eytt.`,
  errors: {
    forbidden: 'Aðeins sá sem stofnaði verkefnið getur eytt því.',
    lock_required: 'Einhver annar er að breyta verkefninu, svo því var ekki eytt.',
    intake_closed: 'Innsendingum er lokið, svo ekki er lengur hægt að eyða drögum.',
    not_deletable:
      'Innsending í þessu verkefni hefur verið send inn, svo ekki er hægt að eyða því. Dragðu hana til baka í staðinn.',
    not_found: 'Verkefnið fannst ekki. Því gæti þegar hafa verið eytt.',
    unexpected: 'Eitthvað fór úrskeiðis og engu var eytt. Reyndu aftur.',
  },
}

export const deleteCopy: Record<Locale, DeleteCopy> = { en, is }

export const deleteErrorMessage = (c: DeleteCopy, code: string) =>
  c.errors[code as DeleteErrorCode] ?? c.errors.unexpected
