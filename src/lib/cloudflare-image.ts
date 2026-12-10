/**
 * Cloudflare Image Transformations, for the CMS media bucket.
 *
 * Originals live in R2 behind its custom domain and are resized at the edge on request:
 *   https://assets.svef.is/cdn-cgi/image/{options}/{path}
 *
 * Billing is per unique image-and-options combination per month, the first 5,000 free, so
 * reuse the presets below rather than inventing widths per component.
 *
 * Two things in Cloudflare have to be true, and neither is something this repo can set:
 * transformations enabled on the svef.is zone, and the asset hostname listed under Images >
 * Transformations > Sources. With either missing, a `/cdn-cgi/image/...` URL does not quietly
 * serve the original — it 404s, so assuming they are on would break every image on the site.
 * `NEXT_PUBLIC_IMAGE_TRANSFORMS=on` is how a deployment says both are done; off by default,
 * because an untransformed image is a slow image and a missing one is a bug.
 *
 * Only media served from `NEXT_PUBLIC_ASSET_URL` is transformed. Everything else passes
 * through untouched: files in `public/`, the dev fixtures, and Payload's own
 * `/api/media/file/...` route, which is what local development uses with no bucket.
 *
 * @see https://developers.cloudflare.com/images/transform-images/transform-via-url/
 */

export interface CloudflareImageOptions {
  /** Max width in pixels, or 'auto' to use client hints. */
  width?: number | 'auto'
  /** Max height in pixels. */
  height?: number
  fit?: 'scale-down' | 'contain' | 'cover' | 'crop' | 'pad'
  /** 1-100. */
  quality?: number
  format?: 'auto' | 'avif' | 'webp' | 'jpeg'
  /** Device pixel ratio multiplier. */
  dpr?: number
  gravity?: 'auto' | 'face' | 'left' | 'right' | 'top' | 'bottom' | string
  sharpen?: number
  /** Fall back to the original if the transformation fails. */
  onerror?: 'redirect'
}

const PARAM_NAMES: Record<string, string> = {
  width: 'w',
  height: 'h',
  quality: 'q',
  format: 'f',
  gravity: 'g',
}

/** The bucket's public origin, without a trailing slash, or '' when there is none. */
export const assetOrigin = (): string => process.env.NEXT_PUBLIC_ASSET_URL?.replace(/\/+$/, '') ?? ''

/** Whether Cloudflare will actually resize anything; see the note at the top. */
export const transformsEnabled = (): boolean => process.env.NEXT_PUBLIC_IMAGE_TRANSFORMS === 'on'

/**
 * Whether `url` can be transformed: on the asset origin, with transformations switched on.
 * Compared by origin rather than by prefix, so `https://assets.svef.is.evil.example` is not a match.
 */
export function isTransformable(url: string): boolean {
  const origin = assetOrigin()
  if (!origin || !transformsEnabled()) return false
  try {
    return new URL(url).origin === new URL(origin).origin
  } catch {
    return false
  }
}

/** The options as Cloudflare's comma-separated segment, undefined values left out. */
export function optionsSegment(options: CloudflareImageOptions): string {
  return Object.entries(options)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${PARAM_NAMES[key] ?? key}=${value}`)
    .join(',')
}

/**
 * A transformed URL for a media `url`, or the `url` unchanged when it cannot be transformed
 * (not on the asset origin, transformations off, or no options given).
 */
export function cfImage(url: string, options?: CloudflareImageOptions): string
export function cfImage(url: string | null | undefined, options?: CloudflareImageOptions): string | null
export function cfImage(url: string | null | undefined, options: CloudflareImageOptions = {}): string | null {
  if (!url) return null
  const segment = optionsSegment(options)
  if (!segment || !isTransformable(url)) return url
  const { pathname } = new URL(url)
  return `${assetOrigin()}/cdn-cgi/image/${segment}${pathname}`
}

/**
 * Shared presets. Prefer these over ad-hoc widths: each distinct combination is billed
 * separately, and a shared set keeps rendering consistent too.
 */
export const imagePresets = {
  thumbnail: { width: 400, fit: 'cover', format: 'auto', quality: 80 },
  card: { width: 800, fit: 'cover', format: 'auto', quality: 80 },
  hero: { width: 1920, fit: 'cover', format: 'auto', quality: 85 },
  og: { width: 1200, height: 630, fit: 'cover', format: 'jpeg', quality: 85 },
} satisfies Record<string, CloudflareImageOptions>

export type ImagePreset = keyof typeof imagePresets
