import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_registrations_status" AS ENUM('received', 'reviewing', 'accepted', 'confirmed', 'waitlisted', 'rejected', 'cancelled', 'spam');
  CREATE TYPE "public"."enum_registrations_origin" AS ENUM('website', 'manual-whatsapp', 'manual-other');
  CREATE TYPE "public"."enum_registrations_participation" AS ENUM('not-recorded', 'attended', 'absent');
  CREATE TYPE "public"."enum_notification_outbox_event" AS ENUM('received', 'confirmed', 'rejected', 'cancelled');
  CREATE TYPE "public"."enum_notification_outbox_audience" AS ENUM('candidate', 'owner');
  CREATE TABLE "registrations_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"body" varchar NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL,
  	"actor" varchar NOT NULL
  );
  
  CREATE TABLE "registrations_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"action" varchar NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL,
  	"actor" varchar NOT NULL,
  	"from" varchar,
  	"to" varchar,
  	"reason" varchar
  );
  
  CREATE TABLE "registrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar,
  	"status" "enum_registrations_status" DEFAULT 'received',
  	"edition_id" integer NOT NULL,
  	"course_id" integer,
  	"name" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"email" varchar,
  	"profession" varchar,
  	"institution" varchar,
  	"origin" "enum_registrations_origin" DEFAULT 'manual-other',
  	"external_authorization" varchar,
  	"received_at" timestamp(3) with time zone,
  	"assigned_to_id" integer,
  	"participation" "enum_registrations_participation" DEFAULT 'not-recorded',
  	"privacy_version" varchar,
  	"privacy_notice" varchar,
  	"conditions_version" varchar,
  	"conditions_snapshot" varchar,
  	"retention_policy" varchar,
  	"retention_review_at" timestamp(3) with time zone,
  	"deletion_approved" boolean DEFAULT false,
  	"deletion_reason" varchar,
  	"idempotency_hash" varchar,
  	"fingerprint" varchar,
  	"phone_hash" varchar,
  	"email_hash" varchar,
  	"candidate_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "enrollment_intake" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT false,
  	"purpose_approval" varchar,
  	"operational_owner_id" integer,
  	"security_approved" boolean DEFAULT false,
  	"operations_approved" boolean DEFAULT false,
  	"privacy_notice" varchar,
  	"privacy_version" varchar,
  	"retention_policy" varchar,
  	"participation_rules" varchar,
  	"confirmation_rules" varchar,
  	"commercial_conditions" varchar,
  	"waitlist_enabled" boolean DEFAULT false,
  	"waitlist_rules" varchar,
  	"manual_enabled" boolean DEFAULT false,
  	"manual_approval" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_enrollment_intake_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_enabled" boolean DEFAULT false,
  	"version_purpose_approval" varchar,
  	"version_operational_owner_id" integer,
  	"version_security_approved" boolean DEFAULT false,
  	"version_operations_approved" boolean DEFAULT false,
  	"version_privacy_notice" varchar,
  	"version_privacy_version" varchar,
  	"version_retention_policy" varchar,
  	"version_participation_rules" varchar,
  	"version_confirmation_rules" varchar,
  	"version_commercial_conditions" varchar,
  	"version_waitlist_enabled" boolean DEFAULT false,
  	"version_waitlist_rules" varchar,
  	"version_manual_enabled" boolean DEFAULT false,
  	"version_manual_approval" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "notification_outbox" ALTER COLUMN "request_id" DROP NOT NULL;
  ALTER TABLE "users" ADD COLUMN "can_manage_registrations" boolean DEFAULT false;
  ALTER TABLE "course_editions" ADD COLUMN "registration_confirmed_seats" numeric DEFAULT 0;
  ALTER TABLE "_course_editions_v" ADD COLUMN "version_registration_confirmed_seats" numeric DEFAULT 0;
  ALTER TABLE "notification_outbox" ADD COLUMN "registration_id" integer;
  ALTER TABLE "notification_outbox" ADD COLUMN "event_key" varchar;
  ALTER TABLE "notification_outbox" ADD COLUMN "event" "enum_notification_outbox_event";
  ALTER TABLE "notification_outbox" ADD COLUMN "audience" "enum_notification_outbox_audience";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "registrations_id" integer;
  ALTER TABLE "registrations_notes" ADD CONSTRAINT "registrations_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."registrations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "registrations_history" ADD CONSTRAINT "registrations_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."registrations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "registrations" ADD CONSTRAINT "registrations_edition_id_course_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."course_editions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "registrations" ADD CONSTRAINT "registrations_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "registrations" ADD CONSTRAINT "registrations_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enrollment_intake" ADD CONSTRAINT "enrollment_intake_operational_owner_id_users_id_fk" FOREIGN KEY ("operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_enrollment_intake_v" ADD CONSTRAINT "_enrollment_intake_v_version_operational_owner_id_users_id_fk" FOREIGN KEY ("version_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "registrations_notes_order_idx" ON "registrations_notes" USING btree ("_order");
  CREATE INDEX "registrations_notes_parent_id_idx" ON "registrations_notes" USING btree ("_parent_id");
  CREATE INDEX "registrations_history_order_idx" ON "registrations_history" USING btree ("_order");
  CREATE INDEX "registrations_history_parent_id_idx" ON "registrations_history" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "registrations_reference_idx" ON "registrations" USING btree ("reference");
  CREATE INDEX "registrations_status_idx" ON "registrations" USING btree ("status");
  CREATE INDEX "registrations_edition_idx" ON "registrations" USING btree ("edition_id");
  CREATE INDEX "registrations_course_idx" ON "registrations" USING btree ("course_id");
  CREATE INDEX "registrations_received_at_idx" ON "registrations" USING btree ("received_at");
  CREATE INDEX "registrations_assigned_to_idx" ON "registrations" USING btree ("assigned_to_id");
  CREATE UNIQUE INDEX "registrations_idempotency_hash_idx" ON "registrations" USING btree ("idempotency_hash");
  CREATE INDEX "registrations_fingerprint_idx" ON "registrations" USING btree ("fingerprint");
  CREATE INDEX "registrations_phone_hash_idx" ON "registrations" USING btree ("phone_hash");
  CREATE INDEX "registrations_email_hash_idx" ON "registrations" USING btree ("email_hash");
  CREATE INDEX "registrations_candidate_hash_idx" ON "registrations" USING btree ("candidate_hash");
  CREATE INDEX "registrations_updated_at_idx" ON "registrations" USING btree ("updated_at");
  CREATE INDEX "registrations_created_at_idx" ON "registrations" USING btree ("created_at");
  CREATE INDEX "enrollment_intake_operational_owner_idx" ON "enrollment_intake" USING btree ("operational_owner_id");
  CREATE INDEX "_enrollment_intake_v_version_version_operational_owner_idx" ON "_enrollment_intake_v" USING btree ("version_operational_owner_id");
  CREATE INDEX "_enrollment_intake_v_created_at_idx" ON "_enrollment_intake_v" USING btree ("created_at");
  CREATE INDEX "_enrollment_intake_v_updated_at_idx" ON "_enrollment_intake_v" USING btree ("updated_at");
  ALTER TABLE "notification_outbox" ADD CONSTRAINT "notification_outbox_registration_id_registrations_id_fk" FOREIGN KEY ("registration_id") REFERENCES "public"."registrations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_registrations_fk" FOREIGN KEY ("registrations_id") REFERENCES "public"."registrations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "notification_outbox_registration_idx" ON "notification_outbox" USING btree ("registration_id");
  CREATE UNIQUE INDEX "notification_outbox_event_key_idx" ON "notification_outbox" USING btree ("event_key");
  CREATE INDEX "payload_locked_documents_rels_registrations_id_idx" ON "payload_locked_documents_rels" USING btree ("registrations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "registrations_notes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "registrations_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "registrations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "enrollment_intake" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_enrollment_intake_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "registrations_notes" CASCADE;
  DROP TABLE "registrations_history" CASCADE;
  DROP TABLE "registrations" CASCADE;
  DROP TABLE "enrollment_intake" CASCADE;
  DROP TABLE "_enrollment_intake_v" CASCADE;
  ALTER TABLE "notification_outbox" DROP CONSTRAINT IF EXISTS "notification_outbox_registration_id_registrations_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_registrations_fk";
  
  DROP INDEX "notification_outbox_registration_idx";
  DROP INDEX "notification_outbox_event_key_idx";
  DROP INDEX "payload_locked_documents_rels_registrations_id_idx";
  ALTER TABLE "notification_outbox" ALTER COLUMN "request_id" SET NOT NULL;
  ALTER TABLE "users" DROP COLUMN "can_manage_registrations";
  ALTER TABLE "course_editions" DROP COLUMN "registration_confirmed_seats";
  ALTER TABLE "_course_editions_v" DROP COLUMN "version_registration_confirmed_seats";
  ALTER TABLE "notification_outbox" DROP COLUMN "registration_id";
  ALTER TABLE "notification_outbox" DROP COLUMN "event_key";
  ALTER TABLE "notification_outbox" DROP COLUMN "event";
  ALTER TABLE "notification_outbox" DROP COLUMN "audience";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "registrations_id";
  DROP TYPE "public"."enum_registrations_status";
  DROP TYPE "public"."enum_registrations_origin";
  DROP TYPE "public"."enum_registrations_participation";
  DROP TYPE "public"."enum_notification_outbox_event";
  DROP TYPE "public"."enum_notification_outbox_audience";`)
}
