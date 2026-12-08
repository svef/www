import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_page_text_feedback_subjects_subject" AS ENUM('general', 'awards', 'event-oct-8', 'event-oct-21', 'other');
  CREATE TABLE "home_page_awards_section_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "page_text_submissions_need" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar NOT NULL
  );
  
  CREATE TABLE "page_text_feedback_subjects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"subject" "enum_page_text_feedback_subjects_subject" NOT NULL
  );
  
  CREATE TABLE "page_text_feedback_subjects_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "page_text" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "page_text_locales" (
  	"events_title" varchar,
  	"events_lead" varchar,
  	"news_title" varchar,
  	"news_lead" varchar,
  	"photos_title" varchar,
  	"photos_lead" varchar,
  	"about_title" varchar,
  	"board_title" varchar,
  	"bylaws_title" varchar,
  	"bylaws_process_heading" varchar,
  	"bylaws_process_repo_lead" varchar,
  	"bylaws_process_how_to" varchar,
  	"bylaws_process_how_to_end" varchar,
  	"bylaws_process_meeting" varchar,
  	"bylaws_process_article8" varchar,
  	"contact_title" varchar,
  	"contact_lead" varchar,
  	"contact_direct_heading" varchar,
  	"submissions_title" varchar,
  	"submissions_lead" varchar,
  	"submissions_categories_lead" varchar,
  	"submissions_need_title" varchar,
  	"submissions_cta_title" varchar,
  	"submissions_cta_open" varchar,
  	"submissions_cta_before" varchar,
  	"submissions_cta_closed" varchar,
  	"feedback_title" varchar,
  	"feedback_lead" varchar,
  	"feedback_heading" varchar,
  	"talk_title" varchar,
  	"talk_lead" varchar,
  	"talk_heading" varchar,
  	"talk_intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "site_settings_locales" ADD COLUMN "meta_title" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "meta_description" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "footer_contact_heading" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "footer_programme_heading" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "footer_about_heading" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "footer_involved_heading" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "awards_section_meta" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "awards_section_teaser" varchar;
  ALTER TABLE "home_page_locales" ADD COLUMN "awards_section_open_link_label" varchar;
  ALTER TABLE "home_page_awards_section_lines" ADD CONSTRAINT "home_page_awards_section_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_text_submissions_need" ADD CONSTRAINT "page_text_submissions_need_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_text_feedback_subjects" ADD CONSTRAINT "page_text_feedback_subjects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_text_feedback_subjects_locales" ADD CONSTRAINT "page_text_feedback_subjects_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_text_feedback_subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_text_locales" ADD CONSTRAINT "page_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_text"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_page_awards_section_lines_order_idx" ON "home_page_awards_section_lines" USING btree ("_order");
  CREATE INDEX "home_page_awards_section_lines_parent_id_idx" ON "home_page_awards_section_lines" USING btree ("_parent_id");
  CREATE INDEX "home_page_awards_section_lines_locale_idx" ON "home_page_awards_section_lines" USING btree ("_locale");
  CREATE INDEX "page_text_submissions_need_order_idx" ON "page_text_submissions_need" USING btree ("_order");
  CREATE INDEX "page_text_submissions_need_parent_id_idx" ON "page_text_submissions_need" USING btree ("_parent_id");
  CREATE INDEX "page_text_submissions_need_locale_idx" ON "page_text_submissions_need" USING btree ("_locale");
  CREATE INDEX "page_text_feedback_subjects_order_idx" ON "page_text_feedback_subjects" USING btree ("_order");
  CREATE INDEX "page_text_feedback_subjects_parent_id_idx" ON "page_text_feedback_subjects" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "page_text_feedback_subjects_locales_locale_parent_id_unique" ON "page_text_feedback_subjects_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "page_text_locales_locale_parent_id_unique" ON "page_text_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "home_page_awards_section_lines" CASCADE;
  DROP TABLE "page_text_submissions_need" CASCADE;
  DROP TABLE "page_text_feedback_subjects" CASCADE;
  DROP TABLE "page_text_feedback_subjects_locales" CASCADE;
  DROP TABLE "page_text" CASCADE;
  DROP TABLE "page_text_locales" CASCADE;
  ALTER TABLE "site_settings_locales" DROP COLUMN "meta_title";
  ALTER TABLE "site_settings_locales" DROP COLUMN "meta_description";
  ALTER TABLE "site_settings_locales" DROP COLUMN "footer_contact_heading";
  ALTER TABLE "site_settings_locales" DROP COLUMN "footer_programme_heading";
  ALTER TABLE "site_settings_locales" DROP COLUMN "footer_about_heading";
  ALTER TABLE "site_settings_locales" DROP COLUMN "footer_involved_heading";
  ALTER TABLE "home_page_locales" DROP COLUMN "awards_section_meta";
  ALTER TABLE "home_page_locales" DROP COLUMN "awards_section_teaser";
  ALTER TABLE "home_page_locales" DROP COLUMN "awards_section_open_link_label";
  DROP TYPE "public"."enum_page_text_feedback_subjects_subject";`)
}
