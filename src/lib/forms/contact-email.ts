import type { EmailContent } from '@/lib/awards/email/templates'

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

/**
 * The email a contact-form message becomes, addressed to the association. Icelandic, since
 * the board reads it; the language the visitor wrote from is one of the lines. Plain lines
 * rather than a designed template: it is read once, answered with Reply (the visitor is the
 * reply-to) and archived.
 */
export function contactEmail(message: {
  name: string
  email: string
  message: string
  locale: string
}): EmailContent {
  const lines: [string, string][] = [
    ['Nafn', message.name],
    ['Netfang', message.email],
    ['Tungumál', message.locale],
  ]
  const text = [
    ...lines.map(([label, value]) => `${label}: ${value}`),
    '',
    message.message,
    '',
    '— Sent af hafa samband-forminu á svef.is. Svaraðu þessum pósti til að svara sendanda.',
  ].join('\n')
  const html = [
    '<p>',
    lines.map(([label, value]) => `<strong>${label}:</strong> ${escapeHtml(value)}`).join('<br>'),
    '</p>',
    `<p style="white-space:pre-wrap">${escapeHtml(message.message)}</p>`,
    '<p style="color:#666">Sent af hafa samband-forminu á svef.is. Svaraðu þessum pósti til að svara sendanda.</p>',
  ].join('\n')
  return { subject: `Skilaboð af svef.is frá ${message.name}`, text, html }
}
