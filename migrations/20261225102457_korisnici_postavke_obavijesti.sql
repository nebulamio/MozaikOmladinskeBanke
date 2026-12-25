ALTER TABLE "users" ADD COLUMN "notif_in_app" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "notif_email" boolean DEFAULT true NOT NULL;