/**
 * A sender as written in an env var, `SVEF <svef@svef.is>` or just `svef@svef.is`, split into
 * the name and address Payload's Resend adapter takes separately. A bare address gets
 * `fallbackName`. Anything without an `@` is not an address: null.
 */
export function parseSender(
  value: string | undefined,
  fallbackName = 'SVEF',
): { name: string; address: string } | null {
  const v = value?.trim()
  if (!v) return null
  const named = /^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/.exec(v)
  if (named) return { name: named[1].replace(/^"|"$/g, '').trim() || fallbackName, address: named[2] }
  return /^[^<>\s]+@[^<>\s]+$/.test(v) ? { name: fallbackName, address: v } : null
}
