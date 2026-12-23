CREATE TABLE "user_banks" (
	"user_id" integer NOT NULL,
	"bank_id" integer NOT NULL,
	"year" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	CONSTRAINT "user_banks_user_id_bank_id_year_pk" PRIMARY KEY("user_id","bank_id","year")
);
--> statement-breakpoint
ALTER TABLE "access_audit" DROP CONSTRAINT "access_audit_type_check";--> statement-breakpoint
ALTER TABLE "user_banks" ADD CONSTRAINT "user_banks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_banks" ADD CONSTRAINT "user_banks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_banks" ADD CONSTRAINT "user_banks_bank_id_year_bank_years_bank_id_year_fk" FOREIGN KEY ("bank_id","year") REFERENCES "public"."bank_years"("bank_id","year") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_banks_bank_id_year_idx" ON "user_banks" USING btree ("bank_id","year");--> statement-breakpoint
ALTER TABLE "access_audit" ADD CONSTRAINT "access_audit_type_check" CHECK ("access_audit"."type" = ANY (ARRAY['package_created', 'package_updated', 'package_deleted', 'user_access_changed', 'user_banks_changed', 'bank_team_added', 'bank_team_removed', 'user_suspended', 'user_activated']::text[]));