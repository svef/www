import type { CollectionConfig } from 'payload'
import { revalidateCollection } from '@/payload/hooks/revalidate'
import { validateExternalUrl } from '@/lib/link-target'
import { BOARD_LINK_NETWORKS, BOARD_LINK_LABELS } from '@/lib/content/board-links'

// Rendered as a grid under Um SVEF (About).
export const BoardMembers: CollectionConfig = {
  slug: 'board-members',
  access: { read: () => true },
  // An editor's save shows up on the next request rather than within the
  // five-minute window (svef/www#67). Which pages it reaches: `hooks/paths.ts`.
  hooks: revalidateCollection('board-members'),
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role', 'company', 'order'] },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text', localized: true },
    { name: 'company', type: 'text' },
    { name: 'bio', type: 'textarea', localized: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    {
      // Shown as icons under the bio, in this order; an empty one is left out.
      name: 'links',
      type: 'group',
      admin: { description: 'Full addresses (https://…). Leave empty what the person does not want shown.' },
      fields: BOARD_LINK_NETWORKS.map((network) => ({
        name: network,
        type: 'text' as const,
        label: BOARD_LINK_LABELS[network],
        validate: validateExternalUrl,
      })),
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
