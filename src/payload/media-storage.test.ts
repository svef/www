import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Client uploads (`mediaStorage` in `payload.config.ts`) need the S3 upload handler in the admin's
 * import map. The storage plugin only registers it when R2 credentials are present, which they
 * are on Vercel and not locally, so `npm run generate:importmap` on a laptop drops it — and the
 * admin's upload then fails in production only. Keep the entry when regenerating.
 */
describe('admin import map', () => {
  it('keeps the S3 client upload handler', () => {
    const importMap = readFileSync(
      path.resolve(__dirname, '../app/(payload)/admin/importMap.js'),
      'utf8',
    )
    expect(importMap).toContain('"@payloadcms/storage-s3/client#S3ClientUploadHandler"')
  })
})
