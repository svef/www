import type { Locale } from '@/lib/i18n'
import type { BlockId } from './sections'

/**
 * Interface copy for the project form. Field labels, hints and error messages come
 * from the field definitions (`fields-2026.json`); this is the chrome around them.
 * Icelandic drafts, for the maintainer's review like the rest of the awards copy.
 */
type Strings = {
  pageTitle: string
  newTitle: string
  newLead: string
  newButton: string
  /** "New submission": the heading over the list of the form's steps. */
  newSteps: string
  signedOutTitle: string
  signedOutBody: string
  outline: string
  /** Small label above a step's heading, and the phone stepper's count. */
  stepOf: (n: number, total: number) => string
  /** Announced when the step changes. */
  stepAnnounce: (n: number, total: number, title: string) => string
  prevStep: string
  nextStep: string
  /** The image step: optional, so neither complete nor missing until there is one. */
  optionalStep: string
  /** The lock, in short, for the stepper bar (the full notice is under it). */
  lockBadgeOther: (name: string) => string
  lockBadgeReadOnly: string
  /** The page head's eyebrow. */
  eyebrow: (year: number) => string
  sections: Record<SectionId, { title: string; intro?: string }>
  /** The numbered blocks inside a step (the sign-up form's layout). */
  blocks: Record<BlockId | 'otherCategories' | 'payer' | 'missing' | 'price' | 'answers' | 'terms' | 'send', string>
  complete: string
  incomplete: string
  saving: string
  saved: string
  notSaved: string
  retry: string
  notSavedLock: string
  notSavedCheck: string
  lockHeld: (name: string, since: string) => string
  lockAcquiring: string
  lockError: string
  lockTryAgain: string
  lockLost: string
  lockRecovered: string
  whyLocked: string
  whyLockedSubmitted: string
  whyLockedClosed: string
  whyLockedLock: string
  add: string
  remove: string
  addPerson: string
  addLink: string
  canEdit: string
  forcedOn: string
  noQuestions: string
  chooseCategories: string
  blockedBecause: string
  pitchTitle: (category: string) => string
  pitchAdd: (category: string) => string
  laterNote: string
  characters: (n: number, max: number) => string
  startDate: string
  endDate: string
  loginMethodLegend: string
  loginMethod: Record<'password' | 'other', string>
  loginUsername: string
  loginPassword: string
  loginShow: string
  loginHide: string
  loginShowLabel: string
  loginHideLabel: string
  loginNotes: string
  loginInstructions: string
  loginInstructionsHint: string
  categoryError: string
  submittedLocked: string
  status: Record<string, string>
  moreInfo: string
  // categories
  chooseSize: string
  /** Screen-reader hint on a size choice: choosing the chosen size again clears it. */
  deselectTier: string
  /** Above the categories: projects behind a login go in the exclusive category, named here. */
  exclusiveHint: (category: string) => string
  earlyBird: string
  regular: string
  currency: string
  totalTitle: string
  totalEmpty: string
  totalChosen: string
  /** The date is the first day without the early-bird price (the deadline is exclusive). */
  totalEarlyOpen: (before: string) => string
  totalEarlyClosed: string
  priceLocked: string
  pinned: string
  exclusive: {
    toTitle: (x: string) => string
    toBody: (x: string, others: string) => string
    toConfirm: (x: string) => string
    toKeep: string
    fromTitle: (c: string) => string
    fromBody: (x: string, c: string) => string
    fromConfirm: (c: string) => string
    fromKeep: (x: string) => string
    pinned: string
  }
  // project
  loginEncrypted: string
  // people
  rowLabel: Record<'owners' | 'collaborators', (n: number) => string>
  addRow: Record<'owners' | 'collaborators', string>
  removeRow: (label: string) => string
  moveUp: (label: string) => string
  moveDown: (label: string) => string
  moved: (label: string, pos: number, total: number) => string
  emailForEdit: string
  /** Under the collaborators: what "Can edit" does. */
  canEditHint: string
  inviteWillSend: string
  inviteInvited: (date: string) => string
  inviteExpired: (date: string) => string
  inviteAccepted: (date: string) => string
  inviteResend: string
  inviteResendFor: (who: string) => string
  inviteSentNotice: (who: string) => string
  inviteFailedNotice: string
  inviteTooSoon: string
  // image
  imageDrop: string
  imageChoose: string
  imageReplace: string
  imageRemove: string
  imageNone: string
  imageChecking: string
  imageUploading: (percent: number) => string
  imageProcessing: string
  imageAdded: string
  imageRemoved: string
  imageFailed: string
  imageAlt: string
  imageFile: (name: string, size: string) => string
  // billing
  billingProfiles: string
  billingNone: string
  billingAdd: string
  billingEdit: string
  billingDelete: string
  billingSave: string
  billingCancel: string
  billingNote: string
  billingKennitala: string
  billingInUse: string
  billingOther: string
  billingNoneChosen: string
  billingFields: Record<
    'companyName' | 'kennitala' | 'invoiceEmail' | 'address' | 'reference',
    string
  >
  billingFailed: string
  billingDeleteConfirm: (name: string) => string
  billingDeleteYes: string
  billingChosenError: string
  // review
  yes: string
  no: string
  reviewLoginSaved: Record<'password' | 'other', string>
  reviewChange: string
  reviewCategory: string
  reviewNotAnswered: string
  reviewNothingMissing: string
  reviewTotal: string
  reviewEarlyHint: (lastDay: string, early: string, regular: string) => string
  reviewGoTo: string
  reviewBillingTo: (company: string, kennitala: string) => string
  // submit
  termsBody: string[]
  termsAccept: string
  termsAcceptedAlready: string
  submitButton: string
  submitWorking: string
  submitEarlyExplain: (lastDay: string, early: string, regular: string) => string
  submitEarlyOver: string
  submitBlockers: string
  submitBlockTerms: string
  submitBlockLock: string
  submitBlockNotOpen: (opens: string) => string
  submitBlockClosed: string
  submitBlockNothing: string
  verifyTitle: string
  verifyBody: (email: string) => string
  verifyResend: string
  verifySending: string
  verifySent: string
  verifyFailed: string
  dialogTitle: string
  dialogIntro: (n: number) => string
  dialogPrices: string
  dialogTotal: string
  dialogEditable: string
  dialogLocked: string
  dialogWithdrawEarly: (lastDay: string) => string
  dialogWithdrawRegular: string
  dialogCancel: string
  dialogConfirm: string
  entriesTitle: string
  entryLockedPrice: (amount: string, tier: string) => string
  tierEarly: string
  tierRegular: string
  submitThis: (category: string) => string
  doneTitle: (n: number) => string
  doneLocked: string
  doneReceipt: (email: string) => string
  doneReceiptFailed: string
  doneAlready: string
  doneSkipped: string
  skipReason: Record<'project_incomplete' | 'entry_incomplete' | 'category_conflict', string>
  submitErrors: Record<string, string>
  submittedNote: string
  // withdrawing and submitting again (svef/www#166)
  withdrawButton: (category: string) => string
  withdrawTitle: string
  withdrawIntro: (category: string) => string
  withdrawEarlyBeforeEnd: (lastDay: string, amount: string) => string
  withdrawEarlyAfterEnd: (amount: string) => string
  withdrawRegular: (amount: string) => string
  withdrawConfirm: string
  withdrawWorking: string
  withdrawDone: (category: string) => string
  withdrawErrors: Record<string, string>
  withdrawnTitle: string
  withdrawnNow: (price: string, tier: string) => string
  resubmit: (category: string) => string
  resubmitNote: string
}

export type SectionId =
  'categories' | 'project' | 'questions' | 'people' | 'image' | 'billing' | 'review'

const en: Strings = {
  pageTitle: 'Your submission',
  newTitle: 'New submission',
  newLead:
    'Start a project. You can enter it in one or more categories, and your answers save as you type.',
  newButton: 'Create project',
  newSteps: 'The steps',
  signedOutTitle: 'Sign in to continue',
  signedOutBody: 'You need an account to work on a submission.',
  outline: 'Sections',
  stepOf: (n, total) => `Step ${n} of ${total}`,
  stepAnnounce: (n, total, title) => `Step ${n} of ${total}: ${title}`,
  prevStep: 'Previous',
  nextStep: 'Next',
  optionalStep: 'optional',
  lockBadgeOther: (name) => `${name} is editing`,
  lockBadgeReadOnly: 'Read-only',
  eyebrow: (year) => `Web Awards ${year}`,
  sections: {
    categories: { title: 'Categories', intro: 'Choose where to enter the project.' },
    project: { title: 'The project' },
    questions: {
      title: 'Additional information',
      intro:
        'Here you can answer additional questions for the categories you selected and add a note for the jury. This step comes in addition to the general project description and is optional in most cases. However, it can be useful for making your case if you are submitting the same project in more than one category.',
    },
    people: { title: 'People and credit' },
    image: {
      title: 'Image',
      intro:
        'The image is used on the finalists page and on screen at the awards ceremony. It should show the project itself, for example a screenshot or the project on a device, not just a logo. Don’t put any text in the image. The jury doesn’t see it, and it has no effect on judging. It is optional for now, but we will ask for one if the project becomes one of the five nominees in its category.',
    },
    billing: { title: 'Billing', intro: 'Choose who SVEF invoices for this project.' },
    review: {
      title: 'Review and submit',
      intro: 'Check your answers and what is still missing.',
    },
  },
  blocks: {
    basics: 'Title and description',
    links: 'Links',
    login: 'Signing in',
    owners: 'Owners',
    collaborators: 'Collaborators',
    credit: 'Credits',
    image: 'Presentation image',
    otherCategories: 'Other categories',
    payer: 'Payer',
    missing: 'Still to do',
    price: 'Price',
    answers: 'Your answers',
    terms: 'Terms',
    send: 'Send',
  },
  complete: 'complete',
  incomplete: 'not complete',
  saving: 'Saving…',
  saved: 'Saved',
  notSaved: 'Not saved',
  retry: 'Retry',
  notSavedLock: 'Not saved — someone else is editing',
  notSavedCheck: 'Not saved — check the fields marked below',
  lockHeld: (name, since) =>
    `${name} is editing this project (since ${since}). You can read it, but not change it.`,
  lockAcquiring: 'Opening the project for editing…',
  lockError: 'Could not reach the server, so the project is read-only for now.',
  lockTryAgain: 'Check again',
  lockLost:
    'Someone else started editing while you were away. What you typed is kept here and will be saved if you get the project back.',
  lockRecovered: 'You are editing again. Your latest changes have been saved.',
  whyLocked: 'Why can’t I edit this?',
  whyLockedSubmitted:
    'This was locked when you submitted the project, so the jury judges what you submitted. To change it you would withdraw the entry, which gives up the early-bird price.',
  whyLockedClosed:
    'Submissions have closed, so nothing can be changed unless SVEF asks you to fix something.',
  whyLockedLock: 'Someone else is editing the project right now.',
  add: 'Add',
  remove: 'Remove',
  addPerson: 'Add a person',
  addLink: 'Add a link',
  canEdit: 'Can edit (invited by email)',
  forcedOn: 'Set by the chosen categories and can’t be changed.',
  noQuestions: 'The chosen categories have no extra questions.',
  chooseCategories: 'Choose at least one category first.',
  blockedBecause: 'Not available together with your current choice.',
  pitchTitle: (c) => `Why this category? (${c})`,
  pitchAdd: (c) => `Add a note for the ${c} jury`,
  laterNote: 'This part is built in a later step.',
  characters: (n, max) => `${n} of ${max} characters`,
  startDate: 'From',
  endDate: 'To',
  loginMethodLegend: 'How does the jury log in?',
  loginMethod: {
    password: 'With a username and password',
    other: 'Another way (e.g. electronic ID)',
  },
  loginUsername: 'Username',
  loginPassword: 'Password',
  loginShow: 'Show',
  loginHide: 'Hide',
  loginShowLabel: 'Show the password',
  loginHideLabel: 'Hide the password',
  loginNotes: 'Notes (optional)',
  loginInstructions: 'How does the jury get in?',
  loginInstructionsHint:
    'Describe exactly what the jury needs to do, e.g. who sends them an invitation or which test account they get. The board checks this before judging starts.',
  categoryError: 'The categories could not be changed.',
  submittedLocked: 'Submitted',
  moreInfo: 'More information',
  chooseSize: 'Choose a size',
  deselectTier: 'Choose the selected size again to clear it.',
  exclusiveHint: (n) => `Note: projects that require a login belong in the “${n}” category.`,
  earlyBird: 'Early bird',
  regular: 'Regular',
  currency: 'kr.',
  totalTitle: 'Your total',
  totalEmpty: 'Choose a category to see the price.',
  totalChosen: 'Chosen',
  totalEarlyOpen: (d) => `If you finish your submission before ${d}`,
  totalEarlyClosed: 'The early-bird period has ended, so regular prices apply.',
  priceLocked: 'price locked',
  pinned: 'Already submitted. To remove it, withdraw the entry.',
  exclusive: {
    toTitle: (x) => `Switch to ${x} only?`,
    toBody: (x, others) =>
      `If you switch to ${x}, these categories will be deselected: ${others}.`,
    toConfirm: (x) => `Switch to ${x} only`,
    toKeep: 'Keep my current categories',
    fromTitle: (c) => `Switch to ${c}?`,
    fromBody: (x, c) =>
      `If you choose ${c}, ${x} will be deselected and its login details no longer apply.`,
    fromConfirm: (c) => `Switch to ${c}`,
    fromKeep: (x) => `Keep ${x}`,
    pinned: 'A submitted entry stands in the way. Withdraw it to switch.',
  },
  loginEncrypted: 'Login details are stored encrypted and only used for judging.',
  rowLabel: { owners: (n) => `Owner ${n}`, collaborators: (n) => `Collaborator ${n}` },
  addRow: { owners: 'Add an owner', collaborators: 'Add a collaborator' },
  removeRow: (l) => `Remove ${l}`,
  moveUp: (l) => `Move ${l} up`,
  moveDown: (l) => `Move ${l} down`,
  moved: (l, pos, total) => `${l} moved to position ${pos} of ${total}.`,
  emailForEdit: 'An email is needed to send the invitation.',
  canEditHint:
    '“Can edit” needs an email address and sends that person an invitation. Once they accept (with a new or existing SVEF account) they can open and edit this submission and send it in. Only you, who created it, can withdraw it. Unticking “Can edit” or removing the person cancels the invitation, and takes the access away if it was accepted.',
  inviteWillSend: 'The invitation is sent when this is saved.',
  inviteInvited: (d) => `Invited on ${d}. Waiting for them to accept.`,
  inviteExpired: (d) => `Invited on ${d}. The invitation has expired.`,
  inviteAccepted: (d) => `Accepted on ${d}. Can edit this submission.`,
  inviteResend: 'Resend invitation',
  inviteResendFor: (w) => `Resend the invitation to ${w}`,
  inviteSentNotice: (w) => `A new invitation was sent to ${w}.`,
  inviteFailedNotice:
    'The invitation could not be emailed. Use “Resend invitation” to try again.',
  inviteTooSoon: 'An invitation was just sent. Try again in a minute.',
  imageDrop: 'Drop an image here, or',
  imageChoose: 'Choose an image',
  imageReplace: 'Replace image',
  imageRemove: 'Remove image',
  imageNone: 'No image yet. It is optional.',
  imageChecking: 'Checking the image…',
  imageUploading: (p) => `Uploading… ${p}%`,
  imageProcessing: 'Checking the upload…',
  imageAdded: 'The image was added.',
  imageRemoved: 'The image was removed.',
  imageFailed: 'The image could not be uploaded. Try again.',
  imageAlt: 'The presentation image for this project',
  imageFile: (name, size) => `${name} (${size})`,
  billingProfiles: 'Who should be invoiced?',
  billingNone: 'You haven’t registered a payer yet. Add a payer to continue.',
  billingAdd: 'Add a billing profile',
  billingEdit: 'Edit',
  billingDelete: 'Delete',
  billingSave: 'Save profile',
  billingCancel: 'Cancel',
  billingNote:
    'An invoice will be sent to the payer’s email address once submissions have closed. You can use the same payer for multiple projects.',
  billingKennitala: 'Company or personal kennitala, 10 digits.',
  billingInUse:
    'This profile is chosen on a project, so it can’t be deleted. Choose another one there first.',
  billingOther: 'Chosen by someone else on this project',
  billingNoneChosen: 'No billing profile chosen.',
  billingFields: {
    companyName: 'Company name',
    kennitala: 'Kennitala',
    invoiceEmail: 'Invoice email',
    address: 'Address',
    reference: 'Reference or PO number (optional)',
  },
  billingFailed: 'The billing profile could not be saved.',
  billingDeleteConfirm: (n) => `Delete ${n}?`,
  billingDeleteYes: 'Yes, delete',
  billingChosenError: 'The billing profile could not be chosen.',
  yes: 'Yes',
  no: 'No',
  reviewLoginSaved: {
    password: 'Username and password saved, not shown here',
    other: 'Login instructions saved, not shown here',
  },
  reviewChange: 'Change',
  reviewCategory: 'Category',
  reviewNotAnswered: 'Not answered',
  reviewNothingMissing: 'Nothing is missing.',
  reviewTotal: 'Total',
  reviewEarlyHint: (d, e, r) =>
    `Submit by the end of ${d} to get the early-bird price, ${e} instead of ${r}`,
  reviewGoTo: 'Go to',
  reviewBillingTo: (c, k) => `An invoice will be sent to ${c}, kt. ${k}, after submissions close.`,
  termsBody: [
    'By submitting you confirm that you are entitled to enter the project, that the answers are true, and that the people credited have agreed to be named.',
    'Entry fees are invoiced after submissions close, for every entry that has not been withdrawn. Fees are not refunded, including when an entry is found ineligible.',
    'The jury judges the project as submitted. After submitting, some answers are locked; changing them means withdrawing the entry, which gives up the early-bird price.',
    'SVEF may publish the project\'s name, its presentation image and the names of the people credited in connection with the awards.',
  ],
  termsAccept: 'I accept the competition terms',
  termsAcceptedAlready: 'You have accepted the competition terms for this project.',
  submitButton: 'Submit',
  submitWorking: 'Submitting…',
  submitEarlyExplain: (d, e, r) =>
    `Submit by the end of ${d} to secure the early-bird price, ${e} instead of ${r}`,
  submitEarlyOver: 'The early-bird period has ended, so the regular price is locked when you submit.',
  submitBlockers: 'Before you can submit',
  submitBlockTerms: 'Accept the competition terms',
  submitBlockLock: 'Someone else is editing the project, so you can’t submit right now.',
  submitBlockNotOpen: (d) => `Submissions open on ${d}.`,
  submitBlockClosed: 'Submissions have closed.',
  submitBlockNothing: 'There is nothing left to submit.',
  verifyTitle: 'Verify your email to submit',
  verifyBody: (e) =>
    `You can fill in the project without verifying, but to submit it we need to know ${e} is yours. Open the link in the email we sent you.`,
  verifyResend: 'Send the confirmation email again',
  verifySending: 'Sending…',
  verifySent: 'Sent. Check your inbox.',
  verifyFailed: 'Could not send the email. Try again in a moment.',
  dialogTitle: 'Submit your entries?',
  dialogIntro: (n) =>
    n === 1
      ? 'You are about to submit 1 entry. Its price is locked as soon as you submit.'
      : `You are about to submit ${n} entries. Their prices are locked as soon as you submit.`,
  dialogPrices: 'Price you lock in',
  dialogTotal: 'Total',
  dialogEditable: 'Still editable after submitting',
  dialogLocked: 'Locked once submitted',
  dialogWithdrawEarly: (d) =>
    `Changing a locked answer means withdrawing the entry, and that gives up the early-bird price: if you submit again after ${d} it costs the regular price.`,
  dialogWithdrawRegular:
    'Changing a locked answer means withdrawing the entry. Submitting it again is priced by the date you do it.',
  dialogCancel: 'Cancel',
  dialogConfirm: 'Submit',
  entriesTitle: 'Your entries',
  entryLockedPrice: (a, t) => `${a} (${t}, locked)`,
  tierEarly: 'early-bird price',
  tierRegular: 'regular price',
  submitThis: (c) => `Submit ${c}`,
  doneTitle: (n) => (n === 1 ? '1 entry submitted' : `${n} entries submitted`),
  doneLocked: 'The prices are locked and will not change.',
  doneReceipt: (e) => `A receipt has been sent to ${e}.`,
  doneReceiptFailed: 'The entries are submitted, but the receipt email could not be sent.',
  doneAlready: 'These entries were already submitted.',
  doneSkipped: 'Not submitted',
  skipReason: {
    project_incomplete: 'the project still has something missing',
    entry_incomplete: 'this entry still has something missing',
    category_conflict: 'another category in the project cannot be combined with this one',
  },
  submitErrors: {
    email_unverified: 'Verify your email address to submit.',
    intake_closed: 'Submissions have closed.',
    intake_not_open: 'Submissions have not opened yet.',
    billing_required: 'Choose who is invoiced before submitting.',
    terms_required: 'Accept the competition terms to submit.',
    nothing_to_submit: 'There is nothing left to submit.',
    lock_required: 'Someone else is editing the project, so it could not be submitted.',
    forbidden: 'You can’t submit this project.',
    not_found: 'The project could not be found.',
    unexpected: 'Something went wrong and nothing was submitted. Try again.',
  },
  submittedNote:
    'Some answers are now locked, and the rest keep saving as you type. Changes to those are logged.',
  withdrawButton: (c) => `Withdraw ${c}`,
  withdrawTitle: 'Withdraw this entry?',
  withdrawIntro: (c) =>
    `${c} goes back to withdrawn. Its price is no longer locked, and it is not invoiced unless you submit it again.`,
  withdrawEarlyBeforeEnd: (d, a) =>
    `This entry has the early-bird price. If you submit it again after ${d} it will cost ${a}${a.endsWith('.') ? '' : '.'}`,
  withdrawEarlyAfterEnd: (a) =>
    `This entry has the early-bird price, which is no longer available. If you submit it again it will cost ${a}${a.endsWith('.') ? '' : '.'}`,
  withdrawRegular: (a) => `This entry has the regular price. If you submit it again it will cost ${a}${a.endsWith('.') ? '' : '.'}`,
  withdrawConfirm: 'Withdraw entry',
  withdrawWorking: 'Withdrawing…',
  withdrawDone: (c) => `${c} was withdrawn. Its price is no longer locked.`,
  withdrawErrors: {
    forbidden: 'Only the person who created the project can withdraw an entry.',
    lock_required: 'Someone else is editing the project, so the entry could not be withdrawn.',
    intake_closed: 'Submissions have closed, so entries can no longer be withdrawn.',
    not_withdrawable: 'This entry cannot be withdrawn.',
    not_found: 'The entry could not be found.',
    unexpected: 'Something went wrong and nothing was withdrawn. Try again.',
  },
  withdrawnTitle: 'Withdrawn entries',
  withdrawnNow: (p, t) => `${p} if submitted now (${t})`,
  resubmit: (c) => `Submit ${c} again`,
  resubmitNote: 'Submitting again prices the entry by the day you do it.',
  status: {
    draft: 'Draft',
    submitted: 'Submitted',
    eligibility_pending: 'In eligibility review',
    eligible: 'Eligible',
    ineligible: 'Ineligible',
    needs_clarification: 'Needs clarification',
    withdrawn: 'Withdrawn',
  },
}

const is: Strings = {
  pageTitle: 'Innsendingin þín',
  newTitle: 'Ný innsending',
  newLead:
    'Byrjaðu á verkefni. Þú getur skráð það í einn eða fleiri flokka og svörin vistast um leið og þú skrifar.',
  newButton: 'Stofna verkefni',
  newSteps: 'Skrefin',
  signedOutTitle: 'Skráðu þig inn til að halda áfram',
  signedOutBody: 'Þú þarft aðgang til að vinna að innsendingu.',
  outline: 'Hlutar',
  stepOf: (n, total) => `Skref ${n} af ${total}`,
  stepAnnounce: (n, total, title) => `Skref ${n} af ${total}: ${title}`,
  prevStep: 'Fyrri',
  nextStep: 'Næsta',
  optionalStep: 'valfrjálst',
  lockBadgeOther: (name) => `${name} er að breyta`,
  lockBadgeReadOnly: 'Aðeins til lestrar',
  eyebrow: (year) => `Vefverðlaunin ${year}`,
  sections: {
    categories: { title: 'Flokkar', intro: 'Veldu í hvaða flokka verkefnið er sent.' },
    project: { title: 'Verkefnið' },
    questions: {
      title: 'Aukaupplýsingar',
      intro:
        'Hér svarar þú aukaspurningum fyrir flokkana sem þú valdir og getur bætt við athugasemd til dómnefndar. Þetta skref kemur til viðbótar við almennu lýsinguna á verkefninu og er í flestum tilfellum valfrjálst. Það getur þó nýst vel til rökstuðnings ef þú sendir sama verkefnið inn í fleiri en einn flokk.',
    },
    people: { title: 'Fólk og þakkir' },
    image: {
      title: 'Mynd',
      intro:
        'Myndin er notuð á síðu verkefna í úrslitum og á skjánum á verðlaunaathöfninni. Hún á að sýna verkefnið sjálft, til dæmis skjáskot eða verkefnið á tæki, en ekki eingöngu merki. Enginn texti á að vera í myndinni. Dómnefnd sér ekki myndina og hún hefur engin áhrif á dómgæsluna. Myndin er valfrjáls núna, en við biðjum um hana ef verkefnið verður eitt af fimm tilnefndum í sínum flokki.',
    },
    billing: {
      title: 'Greiðsla',
      intro: 'Veldu hver fær reikning frá SVEF fyrir verkefnið.',
    },
    review: {
      title: 'Yfirlit og innsending',
      intro: 'Skoðaðu svörin þín og hvað vantar enn.',
    },
  },
  blocks: {
    basics: 'Heiti og lýsing',
    links: 'Hlekkir',
    login: 'Innskráning',
    owners: 'Eigendur',
    collaborators: 'Samstarfsaðilar',
    credit: 'Birting',
    image: 'Kynningarmynd',
    otherCategories: 'Aðrir flokkar',
    payer: 'Greiðandi',
    missing: 'Eftir að gera',
    price: 'Verð',
    answers: 'Svörin þín',
    terms: 'Skilmálar',
    send: 'Senda',
  },
  complete: 'lokið',
  incomplete: 'ólokið',
  saving: 'Vista…',
  saved: 'Vistað',
  notSaved: 'Ekki vistað',
  retry: 'Reyna aftur',
  notSavedLock: 'Ekki vistað — einhver annar er að breyta',
  notSavedCheck: 'Ekki vistað — athugaðu reitina hér fyrir neðan',
  lockHeld: (name, since) =>
    `${name} er að breyta verkefninu (frá ${since}). Þú getur skoðað það en ekki breytt því.`,
  lockAcquiring: 'Opna verkefnið til breytinga…',
  lockError: 'Náði ekki sambandi við þjóninn, verkefnið er skrifvarið í bili.',
  lockTryAgain: 'Athuga aftur',
  lockLost:
    'Einhver annar byrjaði að breyta á meðan þú varst í burtu. Það sem þú skrifaðir geymist hér og vistast ef þú færð verkefnið aftur.',
  lockRecovered: 'Þú ert aftur að breyta. Nýjustu breytingar hafa verið vistaðar.',
  whyLocked: 'Af hverju get ég ekki breytt þessu?',
  whyLockedSubmitted:
    'Þetta læstist þegar verkefnið var sent inn svo dómnefnd meti það sem var sent. Til að breyta því þarf að draga innsendinguna til baka, en þá fellur snemmskráningarverðið niður.',
  whyLockedClosed: 'Innsendingum er lokið og engu er hægt að breyta nema SVEF biðji um lagfæringu.',
  whyLockedLock: 'Einhver annar er að breyta verkefninu núna.',
  add: 'Bæta við',
  remove: 'Fjarlægja',
  addPerson: 'Bæta við manneskju',
  addLink: 'Bæta við hlekk',
  canEdit: 'Má breyta (boðið með tölvupósti)',
  forcedOn: 'Ákvarðast af völdum flokkum og er ekki hægt að breyta.',
  noQuestions: 'Valdir flokkar hafa engar aukaspurningar.',
  chooseCategories: 'Veldu fyrst að minnsta kosti einn flokk.',
  blockedBecause: 'Ekki í boði með núverandi vali.',
  pitchTitle: (c) => `Af hverju þessi flokkur? (${c})`,
  pitchAdd: (c) => `Bæta við athugasemd fyrir dómnefnd í flokknum ${c}`,
  laterNote: 'Þessi hluti kemur í síðara skrefi.',
  characters: (n, max) => `${n} af ${max} stöfum`,
  startDate: 'Frá',
  endDate: 'Til',
  loginMethodLegend: 'Hvernig skráir dómnefnd sig inn?',
  loginMethod: {
    password: 'Með notandanafni og lykilorði',
    other: 'Á annan hátt (t.d. með rafrænum skilríkjum)',
  },
  loginUsername: 'Notandanafn',
  loginPassword: 'Lykilorð',
  loginShow: 'Sýna',
  loginHide: 'Fela',
  loginShowLabel: 'Sýna lykilorðið',
  loginHideLabel: 'Fela lykilorðið',
  loginNotes: 'Athugasemdir (valkvætt)',
  loginInstructions: 'Hvernig kemst dómnefnd inn?',
  loginInstructionsHint:
    'Lýstu nákvæmlega hvað dómnefnd þarf að gera, t.d. hver sendir henni boð eða hvaða prófunaraðgang hún fær. Stjórn fer yfir þetta áður en dómgæsla hefst.',
  categoryError: 'Ekki var hægt að breyta flokkum.',
  submittedLocked: 'Innsent',
  moreInfo: 'Nánari upplýsingar',
  chooseSize: 'Veldu stærð',
  deselectTier: 'Veldu valda stærð aftur til að afvelja hana.',
  exclusiveHint: (n) => `Athugið að verkefni sem krefjast innskráningar skal senda inn í flokkinn „${n}“.`,
  earlyBird: 'Snemmskráning',
  regular: 'Almennt verð',
  currency: 'kr.',
  totalTitle: 'Samtals',
  totalEmpty: 'Veldu flokk til að sjá verðið.',
  totalChosen: 'Valið',
  totalEarlyOpen: (d) => `Ef þú klárar innsendinguna fyrir ${d}`,
  totalEarlyClosed: 'Snemmskráningu er lokið og almennt verð gildir.',
  priceLocked: 'verð staðfest',
  pinned: 'Þegar innsent. Dragðu innsendinguna til baka til að fjarlægja flokkinn.',
  exclusive: {
    toTitle: (x) => `Skipta yfir í ${x} eingöngu?`,
    toBody: (x, others) =>
      `Ef þú skiptir yfir í ${x} verða þessir flokkar afvaldir: ${others}.`,
    toConfirm: (x) => `Skipta yfir í ${x} eingöngu`,
    toKeep: 'Halda núverandi flokkum',
    fromTitle: (c) => `Skipta yfir í ${c}?`,
    fromBody: (x, c) =>
      `Ef þú velur ${c} verður ${x} afvalinn og innskráningarupplýsingarnar eiga ekki lengur við.`,
    fromConfirm: (c) => `Skipta yfir í ${c}`,
    fromKeep: (x) => `Halda ${x}`,
    pinned: 'Innsend færsla stendur í vegi fyrir skiptunum. Dragðu hana til baka til að skipta.',
  },
  loginEncrypted:
    'Innskráningarupplýsingar eru geymdar dulkóðaðar og eingöngu notaðar við dómgæslu.',
  rowLabel: {
    owners: (n) => `Eigandi ${n}`,
    collaborators: (n) => `Samstarfsaðili ${n}`,
  },
  addRow: { owners: 'Bæta við eiganda', collaborators: 'Bæta við samstarfsaðila' },
  removeRow: (l) => `Fjarlægja: ${l}`,
  moveUp: (l) => `Færa upp: ${l}`,
  moveDown: (l) => `Færa niður: ${l}`,
  moved: (l, pos, total) => `${l} er nú númer ${pos} af ${total}.`,
  emailForEdit: 'Netfang þarf til að senda boðið.',
  canEditHint:
    '„Má breyta“ þarf netfang og sendir viðkomandi boð. Þegar boðið er samþykkt (með nýjum eða eldri aðgangi hjá SVEF) getur viðkomandi opnað og breytt innsendingunni og sent hana inn. Aðeins þú, sem stofnaðir hana, getur dregið hana til baka. Ef þú tekur hakið af „Má breyta“ eða eyðir manneskjunni fellur boðið úr gildi og aðgangurinn líka ef boðið var samþykkt.',
  inviteWillSend: 'Boðið er sent þegar þetta vistast.',
  inviteInvited: (d) => `Boðið sent ${d}. Bíður eftir að það sé samþykkt.`,
  inviteExpired: (d) => `Boðið sent ${d}. Það er runnið út.`,
  inviteAccepted: (d) => `Samþykkt ${d}. Má breyta innsendingunni.`,
  inviteResend: 'Senda boð aftur',
  inviteResendFor: (w) => `Senda ${w} boðið aftur`,
  inviteSentNotice: (w) => `Nýtt boð var sent til ${w}.`,
  inviteFailedNotice: 'Ekki tókst að senda boðið í tölvupósti. Notaðu „Senda boð aftur“ til að reyna aftur.',
  inviteTooSoon: 'Boð var rétt í þessu sent. Reyndu aftur eftir mínútu.',
  imageDrop: 'Slepptu mynd hér, eða',
  imageChoose: 'Velja mynd',
  imageReplace: 'Skipta um mynd',
  imageRemove: 'Fjarlægja mynd',
  imageNone: 'Engin mynd enn. Hún er valfrjáls.',
  imageChecking: 'Athuga myndina…',
  imageUploading: (p) => `Hleð upp… ${p}%`,
  imageProcessing: 'Athuga upphleðsluna…',
  imageAdded: 'Myndinni var bætt við.',
  imageRemoved: 'Myndin var fjarlægð.',
  imageFailed: 'Ekki tókst að hlaða myndinni upp. Reyndu aftur.',
  imageAlt: 'Kynningarmynd verkefnisins',
  imageFile: (name, size) => `${name} (${size})`,
  billingProfiles: 'Hver á að fá reikninginn?',
  billingNone: 'Þú hefur ekki skráð neinn greiðanda enn. Bættu greiðanda við til að halda áfram.',
  billingAdd: 'Bæta við greiðanda',
  billingEdit: 'Breyta',
  billingDelete: 'Eyða',
  billingSave: 'Vista greiðanda',
  billingCancel: 'Hætta við',
  billingNote:
    'Reikningur er sendur á netfang greiðandans eftir að innsendingum lýkur. Þú getur notað sama greiðanda fyrir fleiri verkefni.',
  billingKennitala: 'Kennitala fyrirtækis eða einstaklings, 10 tölustafir.',
  billingInUse:
    'Þessi greiðandi er valinn á verkefni og því ekki hægt að eyða honum. Veldu annan þar fyrst.',
  billingOther: 'Valinn af öðrum á þessu verkefni',
  billingNoneChosen: 'Enginn greiðandi valinn.',
  billingFields: {
    companyName: 'Nafn fyrirtækis',
    kennitala: 'Kennitala',
    invoiceEmail: 'Netfang fyrir reikninga',
    address: 'Heimilisfang',
    reference: 'Tilvísun eða pöntunarnúmer (valfrjálst)',
  },
  billingFailed: 'Ekki tókst að vista greiðandann.',
  billingDeleteConfirm: (n) => `Eyða ${n}?`,
  billingDeleteYes: 'Já, eyða',
  billingChosenError: 'Ekki tókst að velja greiðandann.',
  yes: 'Já',
  no: 'Nei',
  reviewLoginSaved: {
    password: 'Notandanafn og lykilorð vistuð, ekki sýnd hér',
    other: 'Leiðbeiningar um innskráningu vistaðar, ekki sýndar hér',
  },
  reviewChange: 'Breyta',
  reviewCategory: 'Flokkur',
  reviewNotAnswered: 'Ósvarað',
  reviewNothingMissing: 'Ekkert vantar.',
  reviewTotal: 'Samtals',
  reviewEarlyHint: (d, e, r) =>
    `Sendu inn fyrir lok ${d} til að fá snemmskráningarverð, ${e} í stað ${r}`,
  reviewGoTo: 'Fara í',
  reviewBillingTo: (c, k) =>
    `Reikningur verður sendur á ${c}, kt. ${k}, eftir að innsendingum lýkur.`,
  termsBody: [
    'Með innsendingu staðfestir þú að þú megir senda verkefnið inn, að svörin séu rétt og að þau sem nefnd eru hafi samþykkt að vera nafngreind.',
    'Þátttökugjald er innheimt eftir að innsendingum lýkur, fyrir hverja innsendingu sem hefur ekki verið dregin til baka. Gjöld eru ekki endurgreidd, líka þegar innsending reynist ekki gjaldgeng.',
    'Dómnefnd metur verkefnið eins og það var sent inn. Eftir innsendingu læsast sum svör og til að breyta þeim þarf að draga innsendinguna til baka, sem fyrirgerir snemmskráningarverðinu.',
    'SVEF má birta heiti verkefnisins, kynningarmynd þess og nöfn þeirra sem nefnd eru í tengslum við verðlaunin.',
  ],
  termsAccept: 'Ég samþykki skilmála keppninnar',
  termsAcceptedAlready: 'Þú hefur samþykkt skilmála keppninnar fyrir þetta verkefni.',
  submitButton: 'Senda inn',
  submitWorking: 'Sendi inn…',
  submitEarlyExplain: (d, e, r) =>
    `Sendu inn fyrir lok ${d} til að tryggja snemmskráningarverðið, ${e} í stað ${r}`,
  submitEarlyOver: 'Snemmskráningu er lokið, svo almennt verð festist þegar þú sendir inn.',
  submitBlockers: 'Áður en þú getur sent inn',
  submitBlockTerms: 'Samþykktu skilmála keppninnar',
  submitBlockLock: 'Einhver annar er að breyta verkefninu og því er ekki hægt að senda inn núna.',
  submitBlockNotOpen: (d) => `Innsendingar opna ${d}.`,
  submitBlockClosed: 'Innsendingum er lokið.',
  submitBlockNothing: 'Ekkert er eftir til að senda inn.',
  verifyTitle: 'Staðfestu netfangið til að senda inn',
  verifyBody: (e) =>
    `Þú getur fyllt út verkefnið án staðfestingar en til að senda það inn þurfum við að vita að ${e} sé þitt. Opnaðu tengilinn í póstinum sem við sendum þér.`,
  verifyResend: 'Senda staðfestingarpóstinn aftur',
  verifySending: 'Sendi…',
  verifySent: 'Sent. Athugaðu pósthólfið.',
  verifyFailed: 'Ekki tókst að senda póstinn. Reyndu aftur eftir augnablik.',
  dialogTitle: 'Senda innsendingarnar inn?',
  dialogIntro: (n) =>
    n === 1
      ? 'Þú ert að fara að senda 1 innsendingu inn. Verðið festist um leið og þú sendir inn.'
      : `Þú ert að fara að senda ${n} innsendingar inn. Verðið festist um leið og þú sendir inn.`,
  dialogPrices: 'Verðið sem festist',
  dialogTotal: 'Samtals',
  dialogEditable: 'Hægt að breyta eftir innsendingu',
  dialogLocked: 'Læst eftir innsendingu',
  dialogWithdrawEarly: (d) =>
    `Til að breyta læstu svari þarf að draga innsendinguna til baka og þá fellur snemmskráningarverðið niður: ef hún er send aftur inn eftir ${d} kostar hún almennt verð.`,
  dialogWithdrawRegular:
    'Til að breyta læstu svari þarf að draga innsendinguna til baka. Ný innsending er verðlögð eftir því hvaða dag hún er send.',
  dialogCancel: 'Hætta við',
  dialogConfirm: 'Senda inn',
  entriesTitle: 'Innsendingarnar þínar',
  entryLockedPrice: (a, t) => `${a} (${t}, fest)`,
  tierEarly: 'snemmskráningarverð',
  tierRegular: 'almennt verð',
  submitThis: (c) => `Senda inn ${c}`,
  doneTitle: (n) => (n === 1 ? '1 innsending send inn' : `${n} innsendingar sendar inn`),
  doneLocked: 'Verðið er fest og breytist ekki.',
  doneReceipt: (e) => `Kvittun hefur verið send á ${e}.`,
  doneReceiptFailed: 'Innsendingarnar eru komnar inn en ekki tókst að senda kvittunina.',
  doneAlready: 'Þessar innsendingar voru þegar sendar inn.',
  doneSkipped: 'Ekki send inn',
  skipReason: {
    project_incomplete: 'enn vantar eitthvað í verkefnið',
    entry_incomplete: 'enn vantar eitthvað í þessa innsendingu',
    category_conflict: 'annar flokkur í verkefninu getur ekki verið með þessum',
  },
  submitErrors: {
    email_unverified: 'Staðfestu netfangið þitt til að senda inn.',
    intake_closed: 'Innsendingum er lokið.',
    intake_not_open: 'Innsendingar eru ekki opnar enn.',
    billing_required: 'Veldu greiðanda reiknings áður en þú sendir inn.',
    terms_required: 'Samþykktu skilmála keppninnar til að senda inn.',
    nothing_to_submit: 'Ekkert er eftir til að senda inn.',
    lock_required: 'Einhver annar er að breyta verkefninu og því var ekki hægt að senda inn.',
    forbidden: 'Þú getur ekki sent þetta verkefni inn.',
    not_found: 'Verkefnið fannst ekki.',
    unexpected: 'Eitthvað fór úrskeiðis og ekkert var sent inn. Reyndu aftur.',
  },
  submittedNote:
    'Sum svör eru nú læst en hin vistast áfram um leið og þú skrifar. Breytingar á þeim eru skráðar.',
  withdrawButton: (c) => `Draga ${c} til baka`,
  withdrawTitle: 'Draga innsendingu til baka?',
  withdrawIntro: (c) =>
    `${c} verður dregin til baka. Verðið er þá ekki lengur fest og innsendingin er ekki rukkuð nema þú sendir hana aftur inn.`,
  withdrawEarlyBeforeEnd: (d, a) =>
    `Þessi innsending er á snemmskráningarverði. Ef hún er send aftur inn eftir ${d} kostar hún ${a}${a.endsWith('.') ? '' : '.'}`,
  withdrawEarlyAfterEnd: (a) =>
    `Þessi innsending er á snemmskráningarverði sem er ekki lengur í boði. Ef hún er send aftur inn kostar hún ${a}${a.endsWith('.') ? '' : '.'}`,
  withdrawRegular: (a) => `Þessi innsending er á almennu verði. Ef hún er send aftur inn kostar hún ${a}${a.endsWith('.') ? '' : '.'}`,
  withdrawConfirm: 'Draga til baka',
  withdrawWorking: 'Dreg til baka…',
  withdrawDone: (c) => `${c} var dregin til baka. Verðið er ekki lengur fest.`,
  withdrawErrors: {
    forbidden: 'Aðeins sá sem stofnaði verkefnið getur dregið innsendingu til baka.',
    lock_required: 'Einhver annar er að breyta verkefninu og því var ekki hægt að draga innsendinguna til baka.',
    intake_closed: 'Innsendingum er lokið og ekki er lengur hægt að draga innsendingar til baka.',
    not_withdrawable: 'Ekki er hægt að draga þessa innsendingu til baka.',
    not_found: 'Innsendingin fannst ekki.',
    unexpected: 'Eitthvað fór úrskeiðis og ekkert var dregið til baka. Reyndu aftur.',
  },
  withdrawnTitle: 'Innsendingar sem hafa verið dregnar til baka',
  withdrawnNow: (p, t) => `${p} ef send inn núna (${t})`,
  resubmit: (c) => `Senda ${c} aftur inn`,
  resubmitNote: 'Ný innsending er verðlögð eftir þeim degi sem hún er send.',
  status: {
    draft: 'Drög',
    submitted: 'Innsent',
    eligibility_pending: 'Í hæfismati',
    eligible: 'Gjaldgengt',
    ineligible: 'Ekki gjaldgengt',
    needs_clarification: 'Þarfnast skýringa',
    withdrawn: 'Dregið til baka',
  },
}

export function getProjectFormCopy(locale: Locale): Strings {
  return locale === 'en' ? en : is
}
export type ProjectFormCopy = Strings
