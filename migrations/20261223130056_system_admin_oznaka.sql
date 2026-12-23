ALTER TABLE "packages" DROP CONSTRAINT "packages_system_key_check";--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "is_system_admin" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Aktivna osoba s paketom „System admin“ dobija oznaku na računu; sam paket više ne postoji.
UPDATE "users" SET "is_system_admin" = true, "updated_at" = now() WHERE "status" = 'active' AND "email_verified_at" IS NOT NULL AND "deleted_at" IS NULL AND "id" IN (
  SELECT "user_packages"."user_id" FROM "user_packages"
  INNER JOIN "packages" ON "packages"."id" = "user_packages"."package_id"
  WHERE "packages"."system_key" = 'system_admin'
);--> statement-breakpoint
DO $$ BEGIN
  IF (SELECT count(*) FROM "users" WHERE "is_system_admin") > 1 THEN
    RAISE EXCEPTION 'More than one active user holds the "System admin" package; leave only one and run the migration again';
  END IF;
END $$;--> statement-breakpoint
-- Trag za svakoga ko je imao paket: šta je imao prije i da li je dobio oznaku.
INSERT INTO "access_audit" ("type", "user_id", "details")
SELECT 'user_access_changed', "users"."id", jsonb_build_object(
  'before', jsonb_build_object(
    'packages', (SELECT jsonb_agg("held"."name" ORDER BY "held"."name") FROM "user_packages" INNER JOIN "packages" AS "held" ON "held"."id" = "user_packages"."package_id" WHERE "user_packages"."user_id" = "users"."id"),
    'actions', (SELECT coalesce(jsonb_agg("user_actions"."action_key" ORDER BY "user_actions"."action_key"), '[]') FROM "user_actions" WHERE "user_actions"."user_id" = "users"."id")
  ),
  'after', jsonb_build_object('isSystemAdmin', "users"."is_system_admin")
)
FROM "users"
INNER JOIN "user_packages" AS "admin_package" ON "admin_package"."user_id" = "users"."id"
INNER JOIN "packages" ON "packages"."id" = "admin_package"."package_id" AND "packages"."system_key" = 'system_admin';--> statement-breakpoint
-- System admin je izvan dodjele, pa mu ne ostaje nijedan paket ni pojedinačna akcija.
DELETE FROM "user_packages" WHERE "package_id" IN (SELECT "id" FROM "packages" WHERE "system_key" = 'system_admin') OR "user_id" IN (SELECT "id" FROM "users" WHERE "is_system_admin");--> statement-breakpoint
DELETE FROM "user_actions" WHERE "user_id" IN (SELECT "id" FROM "users" WHERE "is_system_admin");--> statement-breakpoint
DELETE FROM "packages" WHERE "system_key" = 'system_admin';--> statement-breakpoint
CREATE UNIQUE INDEX "users_system_admin_unique" ON "users" USING btree ("is_system_admin") WHERE "users"."is_system_admin";--> statement-breakpoint
ALTER TABLE "packages" ADD CONSTRAINT "packages_system_key_check" CHECK ("packages"."system_key" = ANY (ARRAY['user_zone']::text[]));--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_system_admin_active_check" CHECK (NOT "users"."is_system_admin" OR ("users"."status" = 'active' AND "users"."email_verified_at" IS NOT NULL AND "users"."deleted_at" IS NULL));