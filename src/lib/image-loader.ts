import type { ImageLoaderProps } from 'next/image'

import { cfImage } from '@/lib/cloudflare-image'

/**
 * The global next/image loader: images are resized by Cloudflare at the edge, not by Vercel.
 *
 * Configured through `images.loaderFile` rather than the per-component `loader` prop, because
 * a function cannot be passed from a Server Component to a Client Component, and `next/image`
 * is one.
 *
 * Anything `cfImage` cannot transform comes back untouched — files in `public/`, the dev
 * fixtures, Payload's `/api/media/file/...` route — so it is served as it is, unresized.
 */
export default function cloudflareLoader({ src, width, quality }: ImageLoaderProps): string {
  return cfImage(src, { width, quality: quality ?? 80, format: 'auto' })
}
