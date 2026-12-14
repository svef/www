import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "page_text_jury_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"when" varchar NOT NULL,
  	"what" varchar NOT NULL
  );
  
  ALTER TABLE "page_text_locales" ADD COLUMN "jury_body" jsonb;
  ALTER TABLE "page_text_locales" ADD COLUMN "jury_timeline_title" varchar;
  ALTER TABLE "page_text_jury_timeline" ADD CONSTRAINT "page_text_jury_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_text"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "page_text_jury_timeline_order_idx" ON "page_text_jury_timeline" USING btree ("_order");
  CREATE INDEX "page_text_jury_timeline_parent_id_idx" ON "page_text_jury_timeline" USING btree ("_parent_id");
  CREATE INDEX "page_text_jury_timeline_locale_idx" ON "page_text_jury_timeline" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "page_text_jury_timeline" CASCADE;
  ALTER TABLE "page_text_locales" DROP COLUMN "jury_body";
  ALTER TABLE "page_text_locales" DROP COLUMN "jury_timeline_title";`)
}
