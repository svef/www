CREATE TABLE "jury_nomination" (
	"id" uuid PRIMARY KEY NOT NULL,
	"edition_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"nominee_name" text NOT NULL,
	"nominee_email" text,
	"nominee_workplace" text,
	"nominee_link" text,
	"expertise" text[] DEFAULT '{}'::text[] NOT NULL,
	"reason" text NOT NULL,
	"nominator_name" text,
	"nominator_email" text,
	"nominee_informed" boolean,
	"locale" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "jury_nomination_kind_check" CHECK ("jury_nomination"."kind" in ('self', 'other')),
	CONSTRAINT "jury_nomination_status_check" CHECK ("jury_nomination"."status" in ('new', 'contacted', 'accepted', 'declined')),
	CONSTRAINT "jury_nomination_locale_check" CHECK ("jury_nomination"."locale" in ('is', 'en')),
	CONSTRAINT "jury_nomination_expertise_check" CHECK ("jury_nomination"."expertise" <@ array['development', 'design', 'ux', 'accessibility', 'ai', 'project-management', 'content', 'marketing', 'security', 'infrastructure', 'data', 'other']::text[]),
	CONSTRAINT "jury_nomination_nominator_check" CHECK ("jury_nomination"."kind" = 'self' or ("jury_nomination"."nominator_name" is not null and "jury_nomination"."nominator_email" is not null)),
	CONSTRAINT "jury_nomination_self_email_check" CHECK ("jury_nomination"."kind" = 'other' or "jury_nomination"."nominee_email" is not null)
);
--> statement-breakpoint
CREATE TABLE "jury_nomination_event" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nomination_id" uuid NOT NULL,
	"actor_user_id" uuid,
	"type" text NOT NULL,
	"data" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jury_nomination_event_type_check" CHECK (length("jury_nomination_event"."type") > 0)
);
--> statement-breakpoint
ALTER TABLE "jury_nomination" ADD CONSTRAINT "jury_nomination_edition_id_edition_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."edition"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jury_nomination_event" ADD CONSTRAINT "jury_nomination_event_nomination_id_jury_nomination_id_fk" FOREIGN KEY ("nomination_id") REFERENCES "public"."jury_nomination"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jury_nomination_event" ADD CONSTRAINT "jury_nomination_event_actor_user_id_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "jury_nomination_edition_idx" ON "jury_nomination" USING btree ("edition_id","created_at");--> statement-breakpoint
CREATE INDEX "jury_nomination_event_nomination_idx" ON "jury_nomination_event" USING btree ("nomination_id","created_at");--> statement-breakpoint
-- jury_nomination_event is an append-only log, like entry_event (0001) and user_event (0007).
CREATE FUNCTION "jury_nomination_event_reject_change"() RETURNS trigger AS $$
BEGIN
	RAISE EXCEPTION 'jury_nomination_event is append-only: % is not allowed', TG_OP
		USING ERRCODE = 'restrict_violation';
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER "jury_nomination_event_no_update_delete"
	BEFORE UPDATE OR DELETE ON "jury_nomination_event"
	FOR EACH ROW EXECUTE FUNCTION "jury_nomination_event_reject_change"();--> statement-breakpoint
CREATE TRIGGER "jury_nomination_event_no_truncate"
	BEFORE TRUNCATE ON "jury_nomination_event"
	FOR EACH STATEMENT EXECUTE FUNCTION "jury_nomination_event_reject_change"();
