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
    // Optional: most pages render a photo as decoration next to text that already says what
    // it shows (a board portrait under the person's name), where the right alt is empty.
    // When an editor writes one it is announced; the mappers turn a missing one into ''.
    { name: 'alt', type: 'text', localized: true },
    { name: 'caption', type: 'text', localized: true },
    {
      name: 'credit',
      type: 'text',
      label: 'Credit / Attribution',
    },
  ],
}
