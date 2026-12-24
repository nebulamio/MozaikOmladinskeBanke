CREATE TABLE "bank_years" (
	"bank_id" integer NOT NULL,
	"year" integer NOT NULL,
	"funding_package" varchar(10),
	"description" varchar(5000),
	"oog_protocol" varchar(255),
	"oog_protocol_date" date,
	"fm_protocol" varchar(255),
	"fm_protocol_date" date,
	"mayor_name" varchar(255),
	"mayor_phone" varchar(50),
	"mayor_email" varchar(254),
	"representative_name" varchar(255),
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "bank_years_bank_id_year_pk" PRIMARY KEY("bank_id","year"),
	CONSTRAINT "bank_years_year_check" CHECK ("bank_years"."year" BETWEEN 2020 AND 2100),
	CONSTRAINT "bank_years_version_check" CHECK ("bank_years"."version" >= 1)
);
--> statement-breakpoint
CREATE TABLE "banks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "banks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"place" varchar(100) NOT NULL,
	"municipality_type" text NOT NULL,
	"code" varchar(10),
	"status" text DEFAULT 'in_preparation' NOT NULL,
	"founded_year" integer,
	"address" varchar(1000),
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "banks_place_not_blank_check" CHECK (btrim("banks"."place") <> ''),
	CONSTRAINT "banks_code_not_blank_check" CHECK (btrim("banks"."code") <> ''),
	CONSTRAINT "banks_code_uppercase_check" CHECK ("banks"."code" = upper("banks"."code")),
	CONSTRAINT "banks_municipality_type_check" CHECK ("banks"."municipality_type" = ANY (ARRAY['city', 'opstina', 'opcina']::text[])),
	CONSTRAINT "banks_status_check" CHECK ("banks"."status" = ANY (ARRAY['active', 'inactive', 'in_preparation']::text[])),
	CONSTRAINT "banks_founded_year_check" CHECK ("banks"."founded_year" BETWEEN 1990 AND 2100),
	CONSTRAINT "banks_version_check" CHECK ("banks"."version" >= 1)
);
--> statement-breakpoint
ALTER TABLE "bank_years" ADD CONSTRAINT "bank_years_bank_id_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_years" ADD CONSTRAINT "bank_years_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_years" ADD CONSTRAINT "bank_years_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "banks" ADD CONSTRAINT "banks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "banks" ADD CONSTRAINT "banks_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "banks_place_unique" ON "banks" USING btree (translate(lower("place"), 'čćšžđ', 'ccszd'));--> statement-breakpoint
CREATE UNIQUE INDEX "banks_code_unique" ON "banks" USING btree ("code");