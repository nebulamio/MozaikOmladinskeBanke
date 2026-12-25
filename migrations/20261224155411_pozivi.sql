CREATE TABLE "call_banks" (
	"call_id" integer NOT NULL,
	"bank_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	CONSTRAINT "call_banks_call_id_bank_id_pk" PRIMARY KEY("call_id","bank_id")
);
--> statement-breakpoint
CREATE TABLE "call_pages" (
	"call_id" integer PRIMARY KEY NOT NULL,
	"content" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "call_pages_version_check" CHECK ("call_pages"."version" >= 1)
);
--> statement-breakpoint
CREATE TABLE "calls" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "calls_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"description" varchar(5000) NOT NULL,
	"grant_type" text NOT NULL,
	"year" integer NOT NULL,
	"status" text NOT NULL,
	"is_status_automatic" boolean DEFAULT true NOT NULL,
	"application_start_at" timestamp with time zone,
	"application_end_at" timestamp with time zone,
	"crowdfunding_start_at" timestamp with time zone,
	"crowdfunding_end_at" timestamp with time zone,
	"is_bank_crowdfunding_allowed" boolean DEFAULT false NOT NULL,
	"activity_start_date" date,
	"activity_end_date" date,
	"report_deadline_days" integer,
	"min_team_members" integer,
	"max_team_members" integer,
	"min_age" integer NOT NULL,
	"max_age" integer,
	"support_url" varchar(500),
	"image_id" uuid,
	"image_width" integer,
	"image_height" integer,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	"deleted_at" timestamp with time zone,
	"deleted_by" integer,
	CONSTRAINT "calls_title_not_blank_check" CHECK (btrim("calls"."title") <> ''),
	CONSTRAINT "calls_description_not_blank_check" CHECK (btrim("calls"."description") <> ''),
	CONSTRAINT "calls_slug_check" CHECK ("calls"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "calls_grant_type_check" CHECK ("calls"."grant_type" = ANY (ARRAY['orange', 'blue']::text[])),
	CONSTRAINT "calls_year_check" CHECK ("calls"."year" BETWEEN 2020 AND 2100),
	CONSTRAINT "calls_status_check" CHECK ("calls"."status" = ANY (ARRAY['scheduled', 'open', 'closed']::text[])),
	CONSTRAINT "calls_application_period_check" CHECK ("calls"."application_start_at" <= "calls"."application_end_at"),
	CONSTRAINT "calls_crowdfunding_period_check" CHECK ("calls"."crowdfunding_start_at" <= "calls"."crowdfunding_end_at"),
	CONSTRAINT "calls_activity_period_check" CHECK ("calls"."activity_start_date" <= "calls"."activity_end_date"),
	CONSTRAINT "calls_report_deadline_days_check" CHECK ("calls"."report_deadline_days" BETWEEN 1 AND 365),
	CONSTRAINT "calls_min_team_members_check" CHECK ("calls"."min_team_members" BETWEEN 1 AND 100),
	CONSTRAINT "calls_max_team_members_check" CHECK ("calls"."max_team_members" BETWEEN 1 AND 100),
	CONSTRAINT "calls_team_limits_check" CHECK ("calls"."min_team_members" <= "calls"."max_team_members"),
	CONSTRAINT "calls_min_age_check" CHECK ("calls"."min_age" BETWEEN 16 AND 120),
	CONSTRAINT "calls_max_age_check" CHECK ("calls"."max_age" BETWEEN 16 AND 120),
	CONSTRAINT "calls_age_limits_check" CHECK ("calls"."min_age" <= "calls"."max_age"),
	CONSTRAINT "calls_grant_type_fields_check" CHECK (CASE WHEN "calls"."grant_type" = 'blue'
        THEN num_nonnulls("calls"."min_team_members", "calls"."max_team_members", "calls"."max_age", "calls"."crowdfunding_start_at", "calls"."crowdfunding_end_at") = 0
          AND NOT "calls"."is_bank_crowdfunding_allowed"
        ELSE num_nonnulls("calls"."min_team_members", "calls"."max_team_members", "calls"."max_age") = 3
      END),
	CONSTRAINT "calls_image_check" CHECK (num_nonnulls("calls"."image_id", "calls"."image_width", "calls"."image_height") IN (0, 3)
        AND "calls"."image_width" > 0 AND "calls"."image_height" > 0),
	CONSTRAINT "calls_version_check" CHECK ("calls"."version" >= 1),
	CONSTRAINT "calls_deleted_by_check" CHECK ("calls"."deleted_by" IS NULL OR "calls"."deleted_at" IS NOT NULL)
);
--> statement-breakpoint
ALTER TABLE "call_banks" ADD CONSTRAINT "call_banks_call_id_calls_id_fk" FOREIGN KEY ("call_id") REFERENCES "public"."calls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_banks" ADD CONSTRAINT "call_banks_bank_id_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_banks" ADD CONSTRAINT "call_banks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_pages" ADD CONSTRAINT "call_pages_call_id_calls_id_fk" FOREIGN KEY ("call_id") REFERENCES "public"."calls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_pages" ADD CONSTRAINT "call_pages_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_pages" ADD CONSTRAINT "call_pages_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calls" ADD CONSTRAINT "calls_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calls" ADD CONSTRAINT "calls_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calls" ADD CONSTRAINT "calls_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calls" ADD CONSTRAINT "calls_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "calls_slug_unique" ON "calls" USING btree ("slug") WHERE "calls"."deleted_at" IS NULL;