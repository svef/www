import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * The cutover cleanup (#35): drops what the redesign left behind, now that `main` runs the
 * same code as `dev` and nothing declares these any more. Held back until then because the
 * two branches shared one database, and dropping a column `main` still declared would have
 * broken production. Placeholder or empty data only:
 *
 * - `home_page`: the pre-redesign fields (hero hook, "happening now", winners and photos
 *   strips), the one-sentence headline, the news section and the About block.
 * - `site_settings_locales.tagline`, read by nothing since the redesign.
 * - `media.sizes_*`: Cloudflare resizes on request, so no sizes are generated (none stored).
 * - The Payload-side jury nominations tables: nominations live in the awards database.
 *
 * `IF EXISTS` throughout, so a database that already lost any of these still migrates.
 * Must not reach the shared database before `main` carries this code.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_jury_nominations_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_jury_nominations_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "jury_nominations_id";
  DROP TABLE IF EXISTS "jury_nominations_expertise" CASCADE;
  DROP TABLE IF EXISTS "jury_nominations" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_jury_nominations_expertise";
  DROP TYPE IF EXISTS "public"."enum_jury_nominations_kind";

  ALTER TABLE "home_page" DROP CONSTRAINT IF EXISTS "home_page_happening_now_winner_id_award_winners_id_fk";
  DROP INDEX IF EXISTS "home_page_happening_now_happening_now_winner_idx";
  ALTER TABLE "home_page" DROP COLUMN IF EXISTS "show_latest_news";
  ALTER TABLE "home_page" DROP COLUMN IF EXISTS "happening_now_mode";
  ALTER TABLE "home_page" DROP COLUMN IF EXISTS "happening_now_winner_id";
  ALTER TABLE "home_page" DROP COLUMN IF EXISTS "show_recent_winners";
  ALTER TABLE "home_page" DROP COLUMN IF EXISTS "show_photos";
  ALTER TABLE "home_page_locales" DROP COLUMN IF EXISTS "about_section_heading";
  ALTER TABLE "home_page_locales" DROP COLUMN IF EXISTS "about_section_text";
  ALTER TABLE "home_page_locales" DROP COLUMN IF EXISTS "about_section_link_label";
  ALTER TABLE "home_page_locales" DROP COLUMN IF EXISTS "hero_sentence";
  ALTER TABLE "home_page_locales" DROP COLUMN IF EXISTS "news_section_heading";
  ALTER TABLE "home_page_locales" DROP COLUMN IF EXISTS "news_section_link_label";
  ALTER TABLE "home_page_locales" DROP COLUMN IF EXISTS "hero_hook";
  DROP TYPE IF EXISTS "public"."enum_home_page_happening_now_mode";

  ALTER TABLE "site_settings_locales" DROP COLUMN IF EXISTS "tagline";

  DROP INDEX IF EXISTS "media_sizes_thumbnail_sizes_thumbnail_filename_idx";
  DROP INDEX IF EXISTS "media_sizes_medium_sizes_medium_filename_idx";
  DROP INDEX IF EXISTS "media_sizes_large_sizes_large_filename_idx";
  DROP INDEX IF EXISTS "media_sizes_hero_sizes_hero_filename_idx";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_thumbnail_url";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_thumbnail_width";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_thumbnail_height";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_thumbnail_mime_type";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_thumbnail_filesize";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_thumbnail_filename";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_medium_url";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_medium_width";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_medium_height";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_medium_mime_type";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_medium_filesize";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_medium_filename";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_large_url";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_large_width";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_large_height";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_large_mime_type";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_large_filesize";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_large_filename";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_hero_url";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_hero_width";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_hero_height";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_hero_mime_type";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_hero_filesize";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "sizes_hero_filename";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_jury_nominations_expertise" AS ENUM('development', 'design', 'ux', 'accessibility', 'ai', 'project-management', 'content', 'marketing', 'security', 'infrastructure', 'data', 'other');
  CREATE TYPE "public"."enum_jury_nominations_kind" AS ENUM('self', 'other');
  CREATE TYPE "public"."enum_home_page_happening_now_mode" AS ENUM('nextEvent', 'winner', 'hidden');
  CREATE TABLE "jury_nominations_expertise" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_jury_nominations_expertise",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "jury_nominations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_jury_nominations_kind" NOT NULL,
  	"nominee_name" varchar NOT NULL,
  	"nominee_email" varchar,
  	"nominee_workplace" varchar,
  	"nominee_link" varchar,
  	"reason" varchar NOT NULL,
  	"nominator_name" varchar,
  	"nominator_email" varchar,
  	"nominee_informed" boolean,
  	"locale" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jury_nominations_id" integer;
  ALTER TABLE "site_settings_locales" ADD COLUMN "tagline" varchar;
  ALTER TABLE "home_page" ADD COLUMN "show_latest_news" boolean DEFAULT true;
  ALTER TABLE "home_page" ADD COLUMN "happening_now_mode" "enum_home_page_happening_now_mode" DEFAULT 'nextEvent';
  ALTER TABLE "home_page" ADD COLUMN "happening_now_winner_id" integer;
  ALTER TABLE "home_page" ADD COLUMN "show_recent_winners" boolean DEFAULT true;
  ALTER TABLE "home_page" ADD COLUMN "show_photos" boolean DEFAULT true;
  ALTER TABLE "home_page_locales" ADD COLUMN "about_section_heading" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "about_section_text" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "about_section_link_label" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "hero_sentence" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "news_section_heading" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "news_section_link_label" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "hero_hook" varchar;
  ALTER TABLE "jury_nominations_expertise" ADD CONSTRAINT "jury_nominations_expertise_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jury_nominations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "jury_nominations_expertise_order_idx" ON "jury_nominations_expertise" USING btree ("order");
  CREATE INDEX "jury_nominations_expertise_parent_idx" ON "jury_nominations_expertise" USING btree ("parent_id");
  CREATE INDEX "jury_nominations_updated_at_idx" ON "jury_nominations" USING btree ("updated_at");
  CREATE INDEX "jury_nominations_created_at_idx" ON "jury_nominations" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jury_nominations_fk" FOREIGN KEY ("jury_nominations_id") REFERENCES "public"."jury_nominations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_happening_now_winner_id_award_winners_id_fk" FOREIGN KEY ("happening_now_winner_id") REFERENCES "public"."award_winners"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_jury_nominations_id_idx" ON "payload_locked_documents_rels" USING btree ("jury_nominations_id");
  CREATE INDEX "home_page_happening_now_happening_now_winner_idx" ON "home_page" USING btree ("happening_now_winner_id");
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_thumbnail_url" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_thumbnail_width" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_thumbnail_height" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_thumbnail_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_thumbnail_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_thumbnail_filename" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_medium_url" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_medium_width" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_medium_height" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_medium_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_medium_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_medium_filename" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_large_url" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_large_width" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_large_height" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_large_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_large_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_large_filename" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_hero_url" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_hero_width" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_hero_height" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_hero_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_hero_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "sizes_hero_filename" varchar;
  CREATE INDEX IF NOT EXISTS "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX IF NOT EXISTS "media_sizes_medium_sizes_medium_filename_idx" ON "media" USING btree ("sizes_medium_filename");
  CREATE INDEX IF NOT EXISTS "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE INDEX IF NOT EXISTS "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");`)
}
