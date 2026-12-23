CREATE TABLE "support_ticket_attachments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"ticket_id" integer NOT NULL,
	"file_name" varchar(200) NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "support_ticket_attachments_ticket_position_unique" UNIQUE("ticket_id","position"),
	CONSTRAINT "support_ticket_attachments_position_check" CHECK ("support_ticket_attachments"."position" BETWEEN 0 AND 2),
	CONSTRAINT "support_ticket_attachments_file_name_not_blank_check" CHECK (btrim("support_ticket_attachments"."file_name") <> '')
);
--> statement-breakpoint
CREATE TABLE "support_tickets" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "support_tickets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" integer,
	"email" varchar(254) NOT NULL,
	"category" text NOT NULL,
	"subject" varchar(200) NOT NULL,
	"message" varchar(5000) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "support_tickets_category_check" CHECK ("support_tickets"."category" = ANY (ARRAY['general', 'technical', 'profile', 'grants', 'billing', 'donations']::text[])),
	CONSTRAINT "support_tickets_email_lowercase_check" CHECK ("support_tickets"."email" = lower("support_tickets"."email")),
	CONSTRAINT "support_tickets_subject_not_blank_check" CHECK (btrim("support_tickets"."subject") <> ''),
	CONSTRAINT "support_tickets_message_not_blank_check" CHECK (btrim("support_tickets"."message") <> '')
);
--> statement-breakpoint
ALTER TABLE "support_ticket_attachments" ADD CONSTRAINT "support_ticket_attachments_ticket_id_support_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."support_tickets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;