CREATE TABLE "notification_emails" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "notification_emails_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"action" text NOT NULL,
	"template_id" integer,
	"user_id" integer NOT NULL,
	"email" text NOT NULL,
	"subject" varchar(255) NOT NULL,
	"body_html" text NOT NULL,
	"status" text DEFAULT 'sending' NOT NULL,
	"last_error" text,
	"provider_message_id" text,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_emails_action_check" CHECK ("notification_emails"."action" = ANY (ARRAY['account_verification', 'password_reset_requested']::text[])),
	CONSTRAINT "notification_emails_status_check" CHECK ("notification_emails"."status" = ANY (ARRAY['sending', 'sent', 'failed']::text[])),
	CONSTRAINT "notification_emails_sent_at_check" CHECK (("notification_emails"."status" = 'sent') = ("notification_emails"."sent_at" IS NOT NULL)),
	CONSTRAINT "notification_emails_last_error_check" CHECK (("notification_emails"."status" = 'failed') = ("notification_emails"."last_error" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "notification_template_texts" (
	"template_id" integer NOT NULL,
	"locale" text NOT NULL,
	"subject" varchar(255) NOT NULL,
	"body_html" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "notification_template_texts_template_id_locale_pk" PRIMARY KEY("template_id","locale"),
	CONSTRAINT "notification_template_texts_locale_check" CHECK ("notification_template_texts"."locale" = ANY (ARRAY['bs', 'en']::text[])),
	CONSTRAINT "notification_template_texts_subject_not_blank_check" CHECK (btrim("notification_template_texts"."subject") <> ''),
	CONSTRAINT "notification_template_texts_body_not_blank_check" CHECK (btrim("notification_template_texts"."body_html") <> '')
);
--> statement-breakpoint
CREATE TABLE "notification_templates" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "notification_templates_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"action" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "notification_templates_action_unique" UNIQUE("action"),
	CONSTRAINT "notification_templates_action_check" CHECK ("notification_templates"."action" = ANY (ARRAY['account_verification', 'password_reset_requested']::text[]))
);
--> statement-breakpoint
ALTER TABLE "notification_emails" ADD CONSTRAINT "notification_emails_template_id_notification_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."notification_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_emails" ADD CONSTRAINT "notification_emails_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_template_texts" ADD CONSTRAINT "notification_template_texts_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_template_texts" ADD CONSTRAINT "notification_template_texts_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_template_texts" ADD CONSTRAINT "notification_template_texts_template_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."notification_templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_templates" ADD CONSTRAINT "notification_templates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_templates" ADD CONSTRAINT "notification_templates_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notification_emails_created_at_idx" ON "notification_emails" USING btree ("created_at");