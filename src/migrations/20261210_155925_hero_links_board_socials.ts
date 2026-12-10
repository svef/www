import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Where the home page's hero buttons go (`heroPrimaryLink`, `heroSecondaryLink`), and board
 * members' profile links (`links.*`). Purely additive, since `main` shares the database.
 *
 * Generated, then trimmed: the generator also proposed dropping the old Payload
 * `jury_nominations` tables (nominations moved to the awards database), which waits for the
 * cutover like the other drops (#35). The snapshot beside this file keeps them for that reason.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "board_members" ADD COLUMN IF NOT EXISTS "links_website" varchar;
  ALTER TABLE "board_members" ADD COLUMN IF NOT EXISTS "links_linkedin" varchar;
  ALTER TABLE "board_members" ADD COLUMN IF NOT EXISTS "links_x" varchar;
  ALTER TABLE "board_members" ADD COLUMN IF NOT EXISTS "links_instagram" varchar;
  ALTER TABLE "board_members" ADD COLUMN IF NOT EXISTS "links_tiktok" varchar;
  ALTER TABLE "board_members" ADD COLUMN IF NOT EXISTS "links_facebook" varchar;
  ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "hero_primary_link" varchar;
  ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "hero_secondary_link" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "board_members" DROP COLUMN IF EXISTS "links_website";
  ALTER TABLE "board_members" DROP COLUMN IF EXISTS "links_linkedin";
  ALTER TABLE "board_members" DROP COLUMN IF EXISTS "links_x";
  ALTER TABLE "board_members" DROP COLUMN IF EXISTS "links_instagram";
  ALTER TABLE "board_members" DROP COLUMN IF EXISTS "links_tiktok";
  ALTER TABLE "board_members" DROP COLUMN IF EXISTS "links_facebook";
  ALTER TABLE "home_page" DROP COLUMN IF EXISTS "hero_primary_link";
  ALTER TABLE "home_page" DROP COLUMN IF EXISTS "hero_secondary_link";`)
}
