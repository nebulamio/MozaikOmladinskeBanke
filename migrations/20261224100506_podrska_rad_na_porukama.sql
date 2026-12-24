CREATE TABLE "support_ticket_events" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "support_ticket_events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"ticket_id" integer NOT NULL,
	"type" text NOT NULL,
	"old_value" text,
	"new_value" text,
	"old_assignee_id" integer,
	"new_assignee_id" integer,
	"actor_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "support_ticket_events_type_check" CHECK ("support_ticket_events"."type" = ANY (ARRAY['status', 'priority', 'assignment', 'notes']::text[])),
	CONSTRAINT "support_ticket_events_values_check" CHECK (CASE "support_ticket_events"."type"
        WHEN 'status'
          THEN (num_nonnulls("support_ticket_events"."old_value", "support_ticket_events"."new_value") = 2 AND "support_ticket_events"."old_value" = ANY (ARRAY['open', 'resolved']::text[]) AND "support_ticket_events"."new_value" = ANY (ARRAY['open', 'resolved']::text[]) AND "support_ticket_events"."old_value" <> "support_ticket_events"."new_value")
        WHEN 'priority'
          THEN (num_nonnulls("support_ticket_events"."old_value", "support_ticket_events"."new_value") = 2 AND "support_ticket_events"."old_value" = ANY (ARRAY['low', 'normal', 'high', 'urgent']::text[]) AND "support_ticket_events"."new_value" = ANY (ARRAY['low', 'normal', 'high', 'urgent']::text[]) AND "support_ticket_events"."old_value" <> "support_ticket_events"."new_value")
        ELSE num_nonnulls("support_ticket_events"."old_value", "support_ticket_events"."new_value") = 0 END),
	CONSTRAINT "support_ticket_events_assignees_check" CHECK (CASE WHEN "support_ticket_events"."type" = 'assignment'
        THEN "support_ticket_events"."old_assignee_id" IS DISTINCT FROM "support_ticket_events"."new_assignee_id"
        ELSE num_nonnulls("support_ticket_events"."old_assignee_id", "support_ticket_events"."new_assignee_id") = 0 END)
);
--> statement-breakpoint
ALTER TABLE "support_tickets" ADD COLUMN "status" text DEFAULT 'open' NOT NULL;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD COLUMN "priority" text DEFAULT 'normal' NOT NULL;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD COLUMN "assigned_to" integer;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD COLUMN "internal_notes" varchar(5000);--> statement-breakpoint
ALTER TABLE "support_tickets" ADD COLUMN "notes_version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "support_ticket_events" ADD CONSTRAINT "support_ticket_events_ticket_id_support_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."support_tickets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_ticket_events" ADD CONSTRAINT "support_ticket_events_old_assignee_id_users_id_fk" FOREIGN KEY ("old_assignee_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_ticket_events" ADD CONSTRAINT "support_ticket_events_new_assignee_id_users_id_fk" FOREIGN KEY ("new_assignee_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_ticket_events" ADD CONSTRAINT "support_ticket_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "support_ticket_events_ticket_id_idx" ON "support_ticket_events" USING btree ("ticket_id","id");--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "support_tickets_status_created_at_idx" ON "support_tickets" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "support_tickets_assigned_to_idx" ON "support_tickets" USING btree ("assigned_to");--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_status_check" CHECK ("support_tickets"."status" = ANY (ARRAY['open', 'resolved']::text[]));--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_priority_check" CHECK ("support_tickets"."priority" = ANY (ARRAY['low', 'normal', 'high', 'urgent']::text[]));--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_internal_notes_not_blank_check" CHECK (btrim("support_tickets"."internal_notes") <> '');--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_notes_version_check" CHECK ("support_tickets"."notes_version" >= 1);