CREATE TABLE "article_categories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "article_categories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(100) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"description" varchar(1000),
	"icon" varchar(16),
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	"deleted_at" timestamp with time zone,
	"deleted_by" integer,
	CONSTRAINT "article_categories_name_not_blank_check" CHECK (btrim("article_categories"."name") <> ''),
	CONSTRAINT "article_categories_slug_check" CHECK ("article_categories"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "article_categories_description_not_blank_check" CHECK (btrim("article_categories"."description") <> ''),
	CONSTRAINT "article_categories_icon_not_blank_check" CHECK (btrim("article_categories"."icon") <> ''),
	CONSTRAINT "article_categories_status_check" CHECK ("article_categories"."status" = ANY (ARRAY['draft', 'published', 'archived']::text[])),
	CONSTRAINT "article_categories_sort_order_check" CHECK ("article_categories"."sort_order" BETWEEN -1000000 AND 1000000),
	CONSTRAINT "article_categories_version_check" CHECK ("article_categories"."version" >= 1),
	CONSTRAINT "article_categories_deleted_by_check" CHECK ("article_categories"."deleted_by" IS NULL OR "article_categories"."deleted_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "article_category_links" (
	"article_id" integer NOT NULL,
	"category_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	CONSTRAINT "article_category_links_article_id_category_id_pk" PRIMARY KEY("article_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "article_pages" (
	"article_id" integer PRIMARY KEY NOT NULL,
	"content" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "article_pages_version_check" CHECK ("article_pages"."version" >= 1)
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "articles_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"short_description" varchar(1000),
	"status" text DEFAULT 'draft' NOT NULL,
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
	CONSTRAINT "articles_title_not_blank_check" CHECK (btrim("articles"."title") <> ''),
	CONSTRAINT "articles_slug_check" CHECK ("articles"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "articles_short_description_not_blank_check" CHECK (btrim("articles"."short_description") <> ''),
	CONSTRAINT "articles_status_check" CHECK ("articles"."status" = ANY (ARRAY['draft', 'published', 'archived']::text[])),
	CONSTRAINT "articles_image_check" CHECK (num_nonnulls("articles"."image_id", "articles"."image_width", "articles"."image_height") IN (0, 3)
        AND "articles"."image_width" > 0 AND "articles"."image_height" > 0),
	CONSTRAINT "articles_version_check" CHECK ("articles"."version" >= 1),
	CONSTRAINT "articles_deleted_by_check" CHECK ("articles"."deleted_by" IS NULL OR "articles"."deleted_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "bank_year_logos" (
	"bank_id" integer NOT NULL,
	"year" integer NOT NULL,
	"kind" text NOT NULL,
	"image_id" uuid NOT NULL,
	"image_width" integer NOT NULL,
	"image_height" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	CONSTRAINT "bank_year_logos_bank_id_year_kind_pk" PRIMARY KEY("bank_id","year","kind"),
	CONSTRAINT "bank_year_logos_kind_check" CHECK ("bank_year_logos"."kind" = ANY (ARRAY['bank', 'municipality']::text[])),
	CONSTRAINT "bank_year_logos_image_size_check" CHECK ("bank_year_logos"."image_width" > 0 AND "bank_year_logos"."image_height" > 0)
);
--> statement-breakpoint
CREATE TABLE "quiz_answers" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quiz_answers_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"question_id" integer NOT NULL,
	"position" integer NOT NULL,
	"text" varchar(1000) NOT NULL,
	"score" integer NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	CONSTRAINT "quiz_answers_question_id_id_unique" UNIQUE("question_id","id"),
	CONSTRAINT "quiz_answers_position_check" CHECK ("quiz_answers"."position" >= 1),
	CONSTRAINT "quiz_answers_text_not_blank_check" CHECK (btrim("quiz_answers"."text") <> ''),
	CONSTRAINT "quiz_answers_score_check" CHECK ("quiz_answers"."score" BETWEEN 0 AND 1000)
);
--> statement-breakpoint
CREATE TABLE "quiz_banks" (
	"quiz_id" integer NOT NULL,
	"bank_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	CONSTRAINT "quiz_banks_quiz_id_bank_id_pk" PRIMARY KEY("quiz_id","bank_id")
);
--> statement-breakpoint
CREATE TABLE "quiz_questions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quiz_questions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"step_id" integer NOT NULL,
	"position" integer NOT NULL,
	"text" varchar(2000) NOT NULL,
	"type" text NOT NULL,
	"is_scoring" boolean DEFAULT true NOT NULL,
	"is_firewall" boolean DEFAULT false NOT NULL,
	"is_big_five" boolean DEFAULT false NOT NULL,
	CONSTRAINT "quiz_questions_position_check" CHECK ("quiz_questions"."position" >= 1),
	CONSTRAINT "quiz_questions_text_not_blank_check" CHECK (btrim("quiz_questions"."text") <> ''),
	CONSTRAINT "quiz_questions_type_check" CHECK ("quiz_questions"."type" = ANY (ARRAY['single', 'text']::text[])),
	CONSTRAINT "quiz_questions_firewall_type_check" CHECK (NOT "quiz_questions"."is_firewall" OR "quiz_questions"."type" = 'single'),
	CONSTRAINT "quiz_questions_big_five_check" CHECK (NOT "quiz_questions"."is_big_five" OR ("quiz_questions"."is_firewall" AND NOT "quiz_questions"."is_scoring"))
);
--> statement-breakpoint
CREATE TABLE "quiz_results" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quiz_results_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"quiz_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"min_score" integer NOT NULL,
	"max_score" integer NOT NULL,
	"description" varchar(5000),
	"type" text,
	CONSTRAINT "quiz_results_name_not_blank_check" CHECK (btrim("quiz_results"."name") <> ''),
	CONSTRAINT "quiz_results_description_not_blank_check" CHECK (btrim("quiz_results"."description") <> ''),
	CONSTRAINT "quiz_results_type_check" CHECK ("quiz_results"."type" = ANY (ARRAY['yes', 'maybe', 'no']::text[])),
	CONSTRAINT "quiz_results_range_check" CHECK ("quiz_results"."min_score" <= "quiz_results"."max_score")
);
--> statement-breakpoint
CREATE TABLE "quiz_steps" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quiz_steps_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"quiz_id" integer NOT NULL,
	"position" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	CONSTRAINT "quiz_steps_position_check" CHECK ("quiz_steps"."position" >= 1),
	CONSTRAINT "quiz_steps_title_not_blank_check" CHECK (btrim("quiz_steps"."title") <> '')
);
--> statement-breakpoint
CREATE TABLE "quiz_submission_answers" (
	"submission_id" integer NOT NULL,
	"question_id" integer NOT NULL,
	"question_text" varchar(2000) NOT NULL,
	"answer_id" integer,
	"answer_text" varchar(1000),
	"answer_score" integer,
	"free_text" varchar(5000),
	CONSTRAINT "quiz_submission_answers_submission_id_question_id_pk" PRIMARY KEY("submission_id","question_id"),
	CONSTRAINT "quiz_submission_answers_question_text_not_blank_check" CHECK (btrim("quiz_submission_answers"."question_text") <> ''),
	CONSTRAINT "quiz_submission_answers_answer_check" CHECK (num_nonnulls("quiz_submission_answers"."answer_id", "quiz_submission_answers"."answer_text", "quiz_submission_answers"."answer_score") IN (0, 3)),
	CONSTRAINT "quiz_submission_answers_free_text_check" CHECK (num_nonnulls("quiz_submission_answers"."answer_id", "quiz_submission_answers"."free_text") <= 1),
	CONSTRAINT "quiz_submission_answers_free_text_not_blank_check" CHECK (btrim("quiz_submission_answers"."free_text") <> '')
);
--> statement-breakpoint
CREATE TABLE "quiz_submissions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quiz_submissions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"quiz_id" integer NOT NULL,
	"user_id" integer,
	"email" varchar(254),
	"attempt_number" integer NOT NULL,
	"bank_id" integer,
	"total_score" integer NOT NULL,
	"result_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quiz_submissions_quiz_user_attempt_unique" UNIQUE("quiz_id","user_id","attempt_number"),
	CONSTRAINT "quiz_submissions_quiz_email_attempt_unique" UNIQUE("quiz_id","email","attempt_number"),
	CONSTRAINT "quiz_submissions_person_check" CHECK (num_nonnulls("quiz_submissions"."user_id", "quiz_submissions"."email") = 1),
	CONSTRAINT "quiz_submissions_email_lowercase_check" CHECK ("quiz_submissions"."email" = lower("quiz_submissions"."email")),
	CONSTRAINT "quiz_submissions_bank_requires_user_check" CHECK ("quiz_submissions"."bank_id" IS NULL OR "quiz_submissions"."user_id" IS NOT NULL),
	CONSTRAINT "quiz_submissions_attempt_number_check" CHECK ("quiz_submissions"."attempt_number" >= 1),
	CONSTRAINT "quiz_submissions_total_score_check" CHECK ("quiz_submissions"."total_score" >= 0)
);
--> statement-breakpoint
CREATE TABLE "quizzes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quizzes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(255) NOT NULL,
	"type" text NOT NULL,
	"slug" varchar(255),
	"is_anonymous_allowed" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" integer,
	"deleted_at" timestamp with time zone,
	"deleted_by" integer,
	CONSTRAINT "quizzes_title_not_blank_check" CHECK (btrim("quizzes"."title") <> ''),
	CONSTRAINT "quizzes_slug_check" CHECK ("quizzes"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "quizzes_type_check" CHECK ("quizzes"."type" = ANY (ARRAY['recruitment', 'orange', 'blue']::text[])),
	CONSTRAINT "quizzes_status_check" CHECK ("quizzes"."status" = ANY (ARRAY['draft', 'published', 'archived']::text[])),
	CONSTRAINT "quizzes_published_slug_check" CHECK ("quizzes"."status" <> 'published' OR "quizzes"."slug" IS NOT NULL),
	CONSTRAINT "quizzes_recruitment_sign_in_check" CHECK ("quizzes"."type" <> 'recruitment' OR NOT "quizzes"."is_anonymous_allowed"),
	CONSTRAINT "quizzes_version_check" CHECK ("quizzes"."version" >= 1),
	CONSTRAINT "quizzes_deleted_by_check" CHECK ("quizzes"."deleted_by" IS NULL OR "quizzes"."deleted_at" IS NOT NULL)
);
--> statement-breakpoint
ALTER TABLE "banks" ADD COLUMN "slug" varchar(255);--> statement-breakpoint
-- Postojeće banke dobijaju istu adresu kao u starom sistemu; dvije banke s istom adresom razlikuje ID.
WITH "base" AS (
  SELECT "id", btrim(regexp_replace(lower(regexp_replace(normalize(
    replace(replace('Omladinska banka ' || "place", 'đ', 'dj'), 'Đ', 'dj'), NFD), '[\u0300-\u036f]', '', 'g')),
    '[^a-z0-9]+', '-', 'g'), '-') AS "slug" FROM "banks"
), "numbered" AS (
  SELECT "id", "slug", row_number() OVER (PARTITION BY "slug" ORDER BY "id") AS "n" FROM "base"
)
UPDATE "banks" SET "slug" = CASE WHEN "numbered"."n" = 1 THEN "numbered"."slug" ELSE "numbered"."slug" || '-' || "numbered"."id" END
FROM "numbered" WHERE "numbered"."id" = "banks"."id";--> statement-breakpoint
ALTER TABLE "banks" ALTER COLUMN "slug" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "article_categories" ADD CONSTRAINT "article_categories_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_categories" ADD CONSTRAINT "article_categories_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_categories" ADD CONSTRAINT "article_categories_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_category_links" ADD CONSTRAINT "article_category_links_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_category_links" ADD CONSTRAINT "article_category_links_category_id_article_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."article_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_category_links" ADD CONSTRAINT "article_category_links_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_pages" ADD CONSTRAINT "article_pages_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_pages" ADD CONSTRAINT "article_pages_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_pages" ADD CONSTRAINT "article_pages_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_logos" ADD CONSTRAINT "bank_year_logos_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_logos" ADD CONSTRAINT "bank_year_logos_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_logos" ADD CONSTRAINT "bank_year_logos_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_year_logos" ADD CONSTRAINT "bank_year_logos_bank_id_year_bank_years_bank_id_year_fk" FOREIGN KEY ("bank_id","year") REFERENCES "public"."bank_years"("bank_id","year") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_answers" ADD CONSTRAINT "quiz_answers_question_id_quiz_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."quiz_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_banks" ADD CONSTRAINT "quiz_banks_quiz_id_quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_banks" ADD CONSTRAINT "quiz_banks_bank_id_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_banks" ADD CONSTRAINT "quiz_banks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_step_id_quiz_steps_id_fk" FOREIGN KEY ("step_id") REFERENCES "public"."quiz_steps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_results" ADD CONSTRAINT "quiz_results_quiz_id_quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_steps" ADD CONSTRAINT "quiz_steps_quiz_id_quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_submission_answers" ADD CONSTRAINT "quiz_submission_answers_submission_id_quiz_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."quiz_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_submission_answers" ADD CONSTRAINT "quiz_submission_answers_question_id_quiz_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."quiz_questions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_submission_answers" ADD CONSTRAINT "quiz_submission_answers_question_answer_fk" FOREIGN KEY ("question_id","answer_id") REFERENCES "public"."quiz_answers"("question_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_submissions" ADD CONSTRAINT "quiz_submissions_quiz_id_quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_submissions" ADD CONSTRAINT "quiz_submissions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_submissions" ADD CONSTRAINT "quiz_submissions_bank_id_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_submissions" ADD CONSTRAINT "quiz_submissions_result_id_quiz_results_id_fk" FOREIGN KEY ("result_id") REFERENCES "public"."quiz_results"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "article_categories_name_unique" ON "article_categories" USING btree (translate(lower("name"), 'čćšžđ', 'ccszd')) WHERE "article_categories"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "article_categories_slug_unique" ON "article_categories" USING btree ("slug") WHERE "article_categories"."deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "article_category_links_category_id_idx" ON "article_category_links" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "articles_slug_unique" ON "articles" USING btree ("slug") WHERE "articles"."deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "quiz_questions_step_position_idx" ON "quiz_questions" USING btree ("step_id","position");--> statement-breakpoint
CREATE INDEX "quiz_results_quiz_min_score_idx" ON "quiz_results" USING btree ("quiz_id","min_score");--> statement-breakpoint
CREATE INDEX "quiz_steps_quiz_position_idx" ON "quiz_steps" USING btree ("quiz_id","position");--> statement-breakpoint
CREATE INDEX "quiz_submission_answers_question_answer_idx" ON "quiz_submission_answers" USING btree ("question_id","answer_id");--> statement-breakpoint
CREATE INDEX "quiz_submissions_quiz_created_at_id_idx" ON "quiz_submissions" USING btree ("quiz_id","created_at","id");--> statement-breakpoint
CREATE INDEX "quiz_submissions_result_id_idx" ON "quiz_submissions" USING btree ("result_id");--> statement-breakpoint
CREATE UNIQUE INDEX "quizzes_slug_unique" ON "quizzes" USING btree ("slug") WHERE "quizzes"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "banks_slug_unique" ON "banks" USING btree ("slug");--> statement-breakpoint
ALTER TABLE "banks" ADD CONSTRAINT "banks_slug_check" CHECK ("banks"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');