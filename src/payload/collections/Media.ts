import type { CollectionConfig } from 'payload'
import { cfImage } from '@/lib/cloudflare-image'
import { revalidateCollection } from '@/payload/hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  // An editor's save shows up on the next request rather than within the
  // five-minute window (svef/www#67). It can appear on any page, so this flushes
  // the whole site; see `hooks/paths.ts`.
  hooks: revalidateCollection('media'),
  upload: {
    // No pre-generated sizes: Cloudflare resizes on request (`src/lib/cloudflare-image.ts`),
    // and generating four copies per upload in a Vercel function was slow and redundant. The
    // old `sizes_*` columns stay in the database until the cutover, since `main` still
    // declares them (#35).
    imageSizes: [],
    adminThumbnail: ({ doc }) =>
      cfImage(typeof doc?.url === 'string' ? doc.url : null, { width: 320, format: 'auto', quality: 70 }),
    mimeTypes: ['image/*', 'application/pdf'],
  },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true },
    { name: 'caption', type: 'text', localized: true },
    {
      name: 'credit',
      type: 'text',
      label: 'Credit / Attribution',
    },
  ],
}
