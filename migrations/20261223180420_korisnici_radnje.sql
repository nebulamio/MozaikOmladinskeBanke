ALTER TABLE "access_audit" DROP CONSTRAINT "access_audit_type_check";--> statement-breakpoint
ALTER TABLE "auth_codes" DROP CONSTRAINT "auth_codes_purpose_check";--> statement-breakpoint
ALTER TABLE "notification_emails" DROP CONSTRAINT "notification_emails_action_check";--> statement-breakpoint
ALTER TABLE "notification_templates" DROP CONSTRAINT "notification_templates_action_check";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "terms_accepted_at" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "privacy_accepted_at" DROP NOT NULL;--> statement-breakpoint
CREATE INDEX "access_audit_user_id_id_idx" ON "access_audit" USING btree ("user_id","id");--> statement-breakpoint
ALTER TABLE "access_audit" ADD CONSTRAINT "access_audit_type_check" CHECK ("access_audit"."type" = ANY (ARRAY['package_created', 'package_updated', 'package_deleted', 'user_access_changed', 'user_banks_changed', 'bank_team_added', 'bank_team_removed', 'user_created', 'user_updated', 'user_password_reset_sent', 'user_deleted', 'user_suspended', 'user_activated']::text[]));--> statement-breakpoint
ALTER TABLE "auth_codes" ADD CONSTRAINT "auth_codes_purpose_check" CHECK ("auth_codes"."purpose" = ANY (ARRAY['email_verification', 'password_reset', 'password_reset_link']::text[]));--> statement-breakpoint
ALTER TABLE "notification_emails" ADD CONSTRAINT "notification_emails_action_check" CHECK ("notification_emails"."action" = ANY (ARRAY['account_verification', 'password_reset_requested', 'password_reset_by_admin']::text[]));--> statement-breakpoint
ALTER TABLE "notification_templates" ADD CONSTRAINT "notification_templates_action_check" CHECK ("notification_templates"."action" = ANY (ARRAY['account_verification', 'password_reset_requested', 'password_reset_by_admin']::text[]));