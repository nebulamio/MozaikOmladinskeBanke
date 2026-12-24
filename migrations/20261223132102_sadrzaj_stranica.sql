CREATE TABLE "page_contents" (
	"page_key" text PRIMARY KEY NOT NULL,
	"content" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "page_contents_page_key_check" CHECK ("page_contents"."page_key" = ANY (ARRAY['landing']::text[])),
	CONSTRAINT "page_contents_version_check" CHECK ("page_contents"."version" >= 1)
);
--> statement-breakpoint
ALTER TABLE "page_contents" ADD CONSTRAINT "page_contents_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_contents" ADD CONSTRAINT "page_contents_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;