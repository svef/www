import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Media alt text becomes optional (`Media.ts`). Relaxing a constraint only, so it is safe while
 * `main` shares the database: `main` still requires alt in the admin and always writes one.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media_locales" ALTER COLUMN "alt" DROP NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "media_locales" SET "alt" = '' WHERE "alt" IS NULL;
  ALTER TABLE "media_locales" ALTER COLUMN "alt" SET NOT NULL;`)
}
