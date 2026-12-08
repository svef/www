import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_jury_nominations_expertise" AS ENUM('development', 'design', 'ux', 'accessibility', 'ai', 'project-management', 'content', 'marketing', 'security', 'infrastructure', 'data', 'other');
  CREATE TYPE "public"."enum_jury_nominations_kind" AS ENUM('self', 'other');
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
  ALTER TABLE "page_text_locales" ADD COLUMN "submissions_jury_title" varchar;
  ALTER TABLE "page_text_locales" ADD COLUMN "submissions_jury_text" varchar;
  ALTER TABLE "page_text_locales" ADD COLUMN "jury_title" varchar;
  ALTER TABLE "page_text_locales" ADD COLUMN "jury_lead" varchar;
  ALTER TABLE "page_text_locales" ADD COLUMN "jury_heading" varchar;
  ALTER TABLE "page_text_locales" ADD COLUMN "jury_intro" varchar;
  ALTER TABLE "jury_nominations_expertise" ADD CONSTRAINT "jury_nominations_expertise_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jury_nominations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "jury_nominations_expertise_order_idx" ON "jury_nominations_expertise" USING btree ("order");
  CREATE INDEX "jury_nominations_expertise_parent_idx" ON "jury_nominations_expertise" USING btree ("parent_id");
  CREATE INDEX "jury_nominations_updated_at_idx" ON "jury_nominations" USING btree ("updated_at");
  CREATE INDEX "jury_nominations_created_at_idx" ON "jury_nominations" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jury_nominations_fk" FOREIGN KEY ("jury_nominations_id") REFERENCES "public"."jury_nominations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_jury_nominations_id_idx" ON "payload_locked_documents_rels" USING btree ("jury_nominations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "jury_nominations_expertise" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "jury_nominations" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "jury_nominations_expertise" CASCADE;
  DROP TABLE "jury_nominations" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_jury_nominations_fk";
  
  DROP INDEX "payload_locked_documents_rels_jury_nominations_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "jury_nominations_id";
  ALTER TABLE "page_text_locales" DROP COLUMN "submissions_jury_title";
  ALTER TABLE "page_text_locales" DROP COLUMN "submissions_jury_text";
  ALTER TABLE "page_text_locales" DROP COLUMN "jury_title";
  ALTER TABLE "page_text_locales" DROP COLUMN "jury_lead";
  ALTER TABLE "page_text_locales" DROP COLUMN "jury_heading";
  ALTER TABLE "page_text_locales" DROP COLUMN "jury_intro";
  DROP TYPE "public"."enum_jury_nominations_expertise";
  DROP TYPE "public"."enum_jury_nominations_kind";`)
}
