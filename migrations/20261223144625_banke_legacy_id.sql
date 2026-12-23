ALTER TABLE "banks" ADD COLUMN "legacy_id" integer;--> statement-breakpoint
CREATE UNIQUE INDEX "banks_legacy_id_unique" ON "banks" USING btree ("legacy_id");