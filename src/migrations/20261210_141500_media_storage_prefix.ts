import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * CMS media moves to R2 with client uploads (`payload.config.ts`, `mediaStorage`).
 *
 * Hand-written and purely additive, because `main` and `dev` share the database: the adapter's
 * `prefix` column is added, and the `sizes_*` columns, which `Media` no longer declares now that
 * Cloudflare resizes on request, are left where they are. `main` still declares them; they are
 * dropped at the cutover (#35). The snapshot beside this file already leaves them out, so
 * nothing proposes the drop before then.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "prefix" varchar DEFAULT 'media';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DROP COLUMN IF EXISTS "prefix";`)
}
