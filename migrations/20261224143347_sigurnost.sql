CREATE TABLE "allowed_countries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "allowed_countries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"code" char(2) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"deleted_at" timestamp with time zone,
	"deleted_by" integer,
	CONSTRAINT "allowed_countries_code_check" CHECK ("allowed_countries"."code" ~ '^[A-Z]{2}$'),
	CONSTRAINT "allowed_countries_deleted_by_check" CHECK ("allowed_countries"."deleted_by" IS NULL OR "allowed_countries"."deleted_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "ip_blocks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ip_blocks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"range" "cidr" NOT NULL,
	"reason" varchar(200),
	"source" text NOT NULL,
	"expires_at" timestamp with time zone,
	"hit_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	"deleted_at" timestamp with time zone,
	"deleted_by" integer,
	CONSTRAINT "ip_blocks_source_check" CHECK ("ip_blocks"."source" = ANY (ARRAY['manual', 'auto']::text[])),
	CONSTRAINT "ip_blocks_reason_not_blank_check" CHECK (btrim("ip_blocks"."reason") <> ''),
	CONSTRAINT "ip_blocks_manual_reason_check" CHECK ("ip_blocks"."source" = 'auto' OR "ip_blocks"."reason" IS NOT NULL),
	CONSTRAINT "ip_blocks_hit_count_check" CHECK ("ip_blocks"."hit_count" >= 0),
	CONSTRAINT "ip_blocks_deleted_by_check" CHECK ("ip_blocks"."deleted_by" IS NULL OR "ip_blocks"."deleted_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "ip_exceptions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ip_exceptions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"range" "cidr" NOT NULL,
	"description" varchar(200) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	"deleted_at" timestamp with time zone,
	"deleted_by" integer,
	CONSTRAINT "ip_exceptions_description_not_blank_check" CHECK (btrim("ip_exceptions"."description") <> ''),
	CONSTRAINT "ip_exceptions_deleted_by_check" CHECK ("ip_exceptions"."deleted_by" IS NULL OR "ip_exceptions"."deleted_at" IS NOT NULL)
);
--> statement-breakpoint
ALTER TABLE "security_events" DROP CONSTRAINT "security_events_type_check";--> statement-breakpoint
ALTER TABLE "blocked_email_domains" ADD COLUMN "reason" varchar(200);--> statement-breakpoint
ALTER TABLE "security_events" ADD COLUMN "country_code" char(2);--> statement-breakpoint
ALTER TABLE "security_events" ADD COLUMN "domain" varchar(253);--> statement-breakpoint
UPDATE "security_events" SET "domain" = "metadata"->>'domain', "metadata" = "metadata" - 'domain' WHERE "metadata" ? 'domain';--> statement-breakpoint
ALTER TABLE "security_events" ADD COLUMN "reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "security_events" ADD COLUMN "reviewed_by" integer;--> statement-breakpoint
ALTER TABLE "allowed_countries" ADD CONSTRAINT "allowed_countries_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "allowed_countries" ADD CONSTRAINT "allowed_countries_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ip_blocks" ADD CONSTRAINT "ip_blocks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ip_blocks" ADD CONSTRAINT "ip_blocks_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ip_blocks" ADD CONSTRAINT "ip_blocks_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ip_exceptions" ADD CONSTRAINT "ip_exceptions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ip_exceptions" ADD CONSTRAINT "ip_exceptions_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ip_exceptions" ADD CONSTRAINT "ip_exceptions_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "allowed_countries_code_unique" ON "allowed_countries" USING btree ("code") WHERE "allowed_countries"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "ip_blocks_range_unique" ON "ip_blocks" USING btree ("range") WHERE "ip_blocks"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "ip_exceptions_range_unique" ON "ip_exceptions" USING btree ("range") WHERE "ip_exceptions"."deleted_at" IS NULL;--> statement-breakpoint
ALTER TABLE "security_events" ADD CONSTRAINT "security_events_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "security_events_type_created_at_idx" ON "security_events" USING btree ("type","created_at");--> statement-breakpoint
ALTER TABLE "blocked_email_domains" ADD CONSTRAINT "blocked_email_domains_reason_not_blank_check" CHECK (btrim("blocked_email_domains"."reason") <> '');--> statement-breakpoint
ALTER TABLE "security_events" ADD CONSTRAINT "security_events_reviewed_check" CHECK (("security_events"."reviewed_at" IS NULL) = ("security_events"."reviewed_by" IS NULL));--> statement-breakpoint
ALTER TABLE "security_events" ADD CONSTRAINT "security_events_country_code_check" CHECK ("security_events"."country_code" ~ '^[A-Z]{2}$');--> statement-breakpoint
ALTER TABLE "security_events" ADD CONSTRAINT "security_events_type_check" CHECK ("security_events"."type" = ANY (ARRAY['login_failed', 'registration_blocked', 'suspended_login_attempt', 'address_rejected', 'country_rejected', 'address_auto_blocked', 'block_created', 'block_updated', 'block_removed', 'exception_created', 'exception_updated', 'exception_removed', 'country_allowed', 'country_removed', 'domain_blocked', 'domain_unblocked']::text[]));