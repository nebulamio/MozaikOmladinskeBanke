CREATE TABLE "bank_year_budgets" (
	"bank_id" integer NOT NULL,
	"year" integer NOT NULL,
	"category" text NOT NULL,
	"source" text NOT NULL,
	"amount" numeric(14, 2),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "bank_year_budgets_bank_id_year_category_source_pk" PRIMARY KEY("bank_id","year","category","source"),
	CONSTRAINT "bank_year_budgets_category_check" CHECK ("bank_year_budgets"."category" = ANY (ARRAY['program', 'projects', 'businesses']::text[])),
	CONSTRAINT "bank_year_budgets_source_check" CHECK ("bank_year_budgets"."source" = ANY (ARRAY['oog', 'fm']::text[])),
	CONSTRAINT "bank_year_budgets_amount_check" CHECK ("bank_year_budgets"."amount" BETWEEN 0 AND 99999999.99)
);
--> statement-breakpoint
CREATE TABLE "bank_year_grants" (
	"bank_id" integer NOT NULL,
	"year" integer NOT NULL,
	"grant_type" text NOT NULL,
	"planned_count" integer,
	"min_amount" numeric(14, 2),
	"max_amount" numeric(14, 2),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "bank_year_grants_bank_id_year_grant_type_pk" PRIMARY KEY("bank_id","year","grant_type"),
	CONSTRAINT "bank_year_grants_type_check" CHECK ("bank_year_grants"."grant_type" = ANY (ARRAY['orange', 'blue']::text[])),
	CONSTRAINT "bank_year_grants_planned_count_check" CHECK ("bank_year_grants"."planned_count" >= 0),
	CONSTRAINT "bank_year_grants_min_amount_check" CHECK ("bank_year_grants"."min_amount" BETWEEN 0 AND 99999999.99),
	CONSTRAINT "bank_year_grants_max_amount_check" CHECK ("bank_year_grants"."max_amount" BETWEEN 0 AND 99999999.99),
	CONSTRAINT "bank_year_grants_blue_limits_check" CHECK ("bank_year_grants"."grant_type" <> 'blue'
        or coalesce(nullif("bank_year_grants"."min_amount", 0), 1000)
        <= coalesce(nullif("bank_year_grants"."max_amount", 0), 6000))
);
--> statement-breakpoint
ALTER TABLE "bank_year_budgets" ADD CONSTRAINT "bank_year_budgets_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_budgets" ADD CONSTRAINT "bank_year_budgets_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_budgets" ADD CONSTRAINT "bank_year_budgets_bank_id_year_bank_years_bank_id_year_fk" FOREIGN KEY ("bank_id","year") REFERENCES "public"."bank_years"("bank_id","year") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_grants" ADD CONSTRAINT "bank_year_grants_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_grants" ADD CONSTRAINT "bank_year_grants_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_grants" ADD CONSTRAINT "bank_year_grants_bank_id_year_bank_years_bank_id_year_fk" FOREIGN KEY ("bank_id","year") REFERENCES "public"."bank_years"("bank_id","year") ON DELETE cascade ON UPDATE no action;