ALTER TABLE "credential" ADD COLUMN "method" text DEFAULT 'other' NOT NULL;--> statement-breakpoint
ALTER TABLE "credential" ADD COLUMN "username_encrypted" "bytea";--> statement-breakpoint
ALTER TABLE "credential" ADD COLUMN "reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "credential" ADD COLUMN "reviewed_by" uuid;--> statement-breakpoint
ALTER TABLE "credential" ADD CONSTRAINT "credential_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credential" ADD CONSTRAINT "credential_method_check" CHECK ("credential"."method" in ('password', 'other'));