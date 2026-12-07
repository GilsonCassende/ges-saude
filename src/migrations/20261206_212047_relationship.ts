import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE commercial_rate_limits (
    key varchar(64) NOT NULL,
    window_start timestamptz NOT NULL,
    count integer NOT NULL CHECK (count > 0),
    PRIMARY KEY (key, window_start)
   );
   CREATE TYPE "public"."enum_commercial_requests_kind" AS ENUM('consulting', 'tailored', 'partnership', 'general');
  CREATE TYPE "public"."enum_commercial_requests_status" AS ENUM('received', 'reviewing', 'following', 'resolved', 'closed', 'spam');
  CREATE TYPE "public"."enum_notification_outbox_status" AS ENUM('pending', 'sent', 'failed');
  CREATE TYPE "public"."enum_notification_outbox_last_code" AS ENUM('test-delivered', 'adapter-failed', 'disabled');
  CREATE TYPE "public"."enum_institution_hours_day" AS ENUM('1', '2', '3', '4', '5', '6', '7');
  CREATE TYPE "public"."enum_institution_contact_approval" AS ENUM('pending', 'approved');
  CREATE TYPE "public"."enum_institution_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__institution_v_version_hours_day" AS ENUM('1', '2', '3', '4', '5', '6', '7');
  CREATE TYPE "public"."enum__institution_v_version_contact_approval" AS ENUM('pending', 'approved');
  CREATE TYPE "public"."enum__institution_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "commercial_requests_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"body" varchar NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL,
  	"actor" varchar NOT NULL
  );
  
  CREATE TABLE "commercial_requests_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"action" varchar NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL,
  	"actor" varchar NOT NULL
  );
  
  CREATE TABLE "commercial_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"kind" "enum_commercial_requests_kind" NOT NULL,
  	"status" "enum_commercial_requests_status" DEFAULT 'received' NOT NULL,
  	"assigned_to_id" integer,
  	"name" varchar,
  	"institution" varchar,
  	"role" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"province" varchar,
  	"area" varchar,
  	"modality" varchar,
  	"partnership_type" varchar,
  	"subject" varchar,
  	"origin" varchar,
  	"participants" numeric,
  	"service_id" integer,
  	"message" varchar NOT NULL,
  	"received_at" timestamp(3) with time zone NOT NULL,
  	"new_note" varchar,
  	"privacy_version" varchar NOT NULL,
  	"privacy_notice" varchar NOT NULL,
  	"retention_policy" varchar NOT NULL,
  	"retention_review_at" timestamp(3) with time zone,
  	"deletion_approved" boolean DEFAULT false,
  	"deletion_reason" varchar,
  	"idempotency_hash" varchar NOT NULL,
  	"fingerprint" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "notification_outbox" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"request_id" integer NOT NULL,
  	"status" "enum_notification_outbox_status" DEFAULT 'pending' NOT NULL,
  	"attempts" numeric DEFAULT 0 NOT NULL,
  	"last_code" "enum_notification_outbox_last_code",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "institution_department_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"email" varchar
  );
  
  CREATE TABLE "institution_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "institution_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" "enum_institution_hours_day",
  	"regular" boolean DEFAULT false,
  	"opens" varchar,
  	"closes" varchar
  );
  
  CREATE TABLE "_institution_v_version_department_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"email" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_institution_v_version_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_institution_v_version_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"day" "enum__institution_v_version_hours_day",
  	"regular" boolean DEFAULT false,
  	"opens" varchar,
  	"closes" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_institution_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_communication_name" varchar DEFAULT 'Ges-Saúde',
  	"version_legal_name" varchar,
  	"version_contact_approval" "enum__institution_v_version_contact_approval" DEFAULT 'pending',
  	"version_phone" varchar,
  	"version_secondary_phone" varchar,
  	"version_whatsapp" varchar,
  	"version_email" varchar,
  	"version_timezone" varchar DEFAULT 'Africa/Luanda',
  	"version_address" varchar,
  	"version_location_u_r_l" varchar,
  	"version_contact_provenance" varchar,
  	"version_contact_import_key" varchar,
  	"version_validation_notes" varchar,
  	"version__status" "enum__institution_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "commercial_intake" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"consulting_enabled" boolean DEFAULT false,
  	"consulting_purpose_approval" varchar,
  	"consulting_privacy_notice" varchar,
  	"consulting_privacy_version" varchar,
  	"consulting_retention_policy" varchar,
  	"consulting_operational_owner_id" integer,
  	"consulting_approved_channel" varchar,
  	"consulting_security_approved" boolean DEFAULT false,
  	"consulting_operations_approved" boolean DEFAULT false,
  	"tailored_enabled" boolean DEFAULT false,
  	"tailored_purpose_approval" varchar,
  	"tailored_privacy_notice" varchar,
  	"tailored_privacy_version" varchar,
  	"tailored_retention_policy" varchar,
  	"tailored_operational_owner_id" integer,
  	"tailored_approved_channel" varchar,
  	"tailored_security_approved" boolean DEFAULT false,
  	"tailored_operations_approved" boolean DEFAULT false,
  	"partnership_enabled" boolean DEFAULT false,
  	"partnership_purpose_approval" varchar,
  	"partnership_privacy_notice" varchar,
  	"partnership_privacy_version" varchar,
  	"partnership_retention_policy" varchar,
  	"partnership_operational_owner_id" integer,
  	"partnership_approved_channel" varchar,
  	"partnership_security_approved" boolean DEFAULT false,
  	"partnership_operations_approved" boolean DEFAULT false,
  	"general_enabled" boolean DEFAULT false,
  	"general_purpose_approval" varchar,
  	"general_privacy_notice" varchar,
  	"general_privacy_version" varchar,
  	"general_retention_policy" varchar,
  	"general_operational_owner_id" integer,
  	"general_approved_channel" varchar,
  	"general_security_approved" boolean DEFAULT false,
  	"general_operations_approved" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_commercial_intake_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_consulting_enabled" boolean DEFAULT false,
  	"version_consulting_purpose_approval" varchar,
  	"version_consulting_privacy_notice" varchar,
  	"version_consulting_privacy_version" varchar,
  	"version_consulting_retention_policy" varchar,
  	"version_consulting_operational_owner_id" integer,
  	"version_consulting_approved_channel" varchar,
  	"version_consulting_security_approved" boolean DEFAULT false,
  	"version_consulting_operations_approved" boolean DEFAULT false,
  	"version_tailored_enabled" boolean DEFAULT false,
  	"version_tailored_purpose_approval" varchar,
  	"version_tailored_privacy_notice" varchar,
  	"version_tailored_privacy_version" varchar,
  	"version_tailored_retention_policy" varchar,
  	"version_tailored_operational_owner_id" integer,
  	"version_tailored_approved_channel" varchar,
  	"version_tailored_security_approved" boolean DEFAULT false,
  	"version_tailored_operations_approved" boolean DEFAULT false,
  	"version_partnership_enabled" boolean DEFAULT false,
  	"version_partnership_purpose_approval" varchar,
  	"version_partnership_privacy_notice" varchar,
  	"version_partnership_privacy_version" varchar,
  	"version_partnership_retention_policy" varchar,
  	"version_partnership_operational_owner_id" integer,
  	"version_partnership_approved_channel" varchar,
  	"version_partnership_security_approved" boolean DEFAULT false,
  	"version_partnership_operations_approved" boolean DEFAULT false,
  	"version_general_enabled" boolean DEFAULT false,
  	"version_general_purpose_approval" varchar,
  	"version_general_privacy_notice" varchar,
  	"version_general_privacy_version" varchar,
  	"version_general_retention_policy" varchar,
  	"version_general_operational_owner_id" integer,
  	"version_general_approved_channel" varchar,
  	"version_general_security_approved" boolean DEFAULT false,
  	"version_general_operations_approved" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "institution" ALTER COLUMN "communication_name" DROP NOT NULL;
  ALTER TABLE "users" ADD COLUMN "can_handle_requests" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "commercial_requests_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "notification_outbox_id" integer;
  ALTER TABLE "institution" ADD COLUMN "contact_approval" "enum_institution_contact_approval" DEFAULT 'pending';
  ALTER TABLE "institution" ADD COLUMN "secondary_phone" varchar;
  ALTER TABLE "institution" ADD COLUMN "whatsapp" varchar;
  ALTER TABLE "institution" ADD COLUMN "timezone" varchar DEFAULT 'Africa/Luanda';
  ALTER TABLE "institution" ADD COLUMN "location_u_r_l" varchar;
  ALTER TABLE "institution" ADD COLUMN "contact_provenance" varchar;
  ALTER TABLE "institution" ADD COLUMN "contact_import_key" varchar;
  ALTER TABLE "institution" ADD COLUMN "_status" "enum_institution_status" DEFAULT 'draft';
  ALTER TABLE "commercial_requests_notes" ADD CONSTRAINT "commercial_requests_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."commercial_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "commercial_requests_history" ADD CONSTRAINT "commercial_requests_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."commercial_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "commercial_requests" ADD CONSTRAINT "commercial_requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "commercial_requests" ADD CONSTRAINT "commercial_requests_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notification_outbox" ADD CONSTRAINT "notification_outbox_request_id_commercial_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."commercial_requests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "institution_department_emails" ADD CONSTRAINT "institution_department_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."institution"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "institution_social_links" ADD CONSTRAINT "institution_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."institution"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "institution_hours" ADD CONSTRAINT "institution_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."institution"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_institution_v_version_department_emails" ADD CONSTRAINT "_institution_v_version_department_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_institution_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_institution_v_version_social_links" ADD CONSTRAINT "_institution_v_version_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_institution_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_institution_v_version_hours" ADD CONSTRAINT "_institution_v_version_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_institution_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "commercial_intake" ADD CONSTRAINT "commercial_intake_consulting_operational_owner_id_users_id_fk" FOREIGN KEY ("consulting_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "commercial_intake" ADD CONSTRAINT "commercial_intake_tailored_operational_owner_id_users_id_fk" FOREIGN KEY ("tailored_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "commercial_intake" ADD CONSTRAINT "commercial_intake_partnership_operational_owner_id_users_id_fk" FOREIGN KEY ("partnership_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "commercial_intake" ADD CONSTRAINT "commercial_intake_general_operational_owner_id_users_id_fk" FOREIGN KEY ("general_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_commercial_intake_v" ADD CONSTRAINT "_commercial_intake_v_version_consulting_operational_2223bfe0_fk" FOREIGN KEY ("version_consulting_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_commercial_intake_v" ADD CONSTRAINT "_commercial_intake_v_version_tailored_operational_o_099bcc7e_fk" FOREIGN KEY ("version_tailored_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_commercial_intake_v" ADD CONSTRAINT "_commercial_intake_v_version_partnership_operationa_188fea68_fk" FOREIGN KEY ("version_partnership_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_commercial_intake_v" ADD CONSTRAINT "_commercial_intake_v_version_general_operational_ow_f5ca8990_fk" FOREIGN KEY ("version_general_operational_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "commercial_requests_notes_order_idx" ON "commercial_requests_notes" USING btree ("_order");
  CREATE INDEX "commercial_requests_notes_parent_id_idx" ON "commercial_requests_notes" USING btree ("_parent_id");
  CREATE INDEX "commercial_requests_history_order_idx" ON "commercial_requests_history" USING btree ("_order");
  CREATE INDEX "commercial_requests_history_parent_id_idx" ON "commercial_requests_history" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "commercial_requests_reference_idx" ON "commercial_requests" USING btree ("reference");
  CREATE INDEX "commercial_requests_status_idx" ON "commercial_requests" USING btree ("status");
  CREATE INDEX "commercial_requests_assigned_to_idx" ON "commercial_requests" USING btree ("assigned_to_id");
  CREATE INDEX "commercial_requests_service_idx" ON "commercial_requests" USING btree ("service_id");
  CREATE INDEX "commercial_requests_received_at_idx" ON "commercial_requests" USING btree ("received_at");
  CREATE UNIQUE INDEX "commercial_requests_idempotency_hash_idx" ON "commercial_requests" USING btree ("idempotency_hash");
  CREATE INDEX "commercial_requests_fingerprint_idx" ON "commercial_requests" USING btree ("fingerprint");
  CREATE INDEX "commercial_requests_updated_at_idx" ON "commercial_requests" USING btree ("updated_at");
  CREATE INDEX "commercial_requests_created_at_idx" ON "commercial_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "notification_outbox_request_idx" ON "notification_outbox" USING btree ("request_id");
  CREATE INDEX "notification_outbox_updated_at_idx" ON "notification_outbox" USING btree ("updated_at");
  CREATE INDEX "notification_outbox_created_at_idx" ON "notification_outbox" USING btree ("created_at");
  CREATE INDEX "institution_department_emails_order_idx" ON "institution_department_emails" USING btree ("_order");
  CREATE INDEX "institution_department_emails_parent_id_idx" ON "institution_department_emails" USING btree ("_parent_id");
  CREATE INDEX "institution_social_links_order_idx" ON "institution_social_links" USING btree ("_order");
  CREATE INDEX "institution_social_links_parent_id_idx" ON "institution_social_links" USING btree ("_parent_id");
  CREATE INDEX "institution_hours_order_idx" ON "institution_hours" USING btree ("_order");
  CREATE INDEX "institution_hours_parent_id_idx" ON "institution_hours" USING btree ("_parent_id");
  CREATE INDEX "_institution_v_version_department_emails_order_idx" ON "_institution_v_version_department_emails" USING btree ("_order");
  CREATE INDEX "_institution_v_version_department_emails_parent_id_idx" ON "_institution_v_version_department_emails" USING btree ("_parent_id");
  CREATE INDEX "_institution_v_version_social_links_order_idx" ON "_institution_v_version_social_links" USING btree ("_order");
  CREATE INDEX "_institution_v_version_social_links_parent_id_idx" ON "_institution_v_version_social_links" USING btree ("_parent_id");
  CREATE INDEX "_institution_v_version_hours_order_idx" ON "_institution_v_version_hours" USING btree ("_order");
  CREATE INDEX "_institution_v_version_hours_parent_id_idx" ON "_institution_v_version_hours" USING btree ("_parent_id");
  CREATE INDEX "_institution_v_version_version__status_idx" ON "_institution_v" USING btree ("version__status");
  CREATE INDEX "_institution_v_created_at_idx" ON "_institution_v" USING btree ("created_at");
  CREATE INDEX "_institution_v_updated_at_idx" ON "_institution_v" USING btree ("updated_at");
  CREATE INDEX "_institution_v_latest_idx" ON "_institution_v" USING btree ("latest");
  CREATE INDEX "commercial_intake_consulting_consulting_operational_owne_idx" ON "commercial_intake" USING btree ("consulting_operational_owner_id");
  CREATE INDEX "commercial_intake_tailored_tailored_operational_owner_idx" ON "commercial_intake" USING btree ("tailored_operational_owner_id");
  CREATE INDEX "commercial_intake_partnership_partnership_operational_ow_idx" ON "commercial_intake" USING btree ("partnership_operational_owner_id");
  CREATE INDEX "commercial_intake_general_general_operational_owner_idx" ON "commercial_intake" USING btree ("general_operational_owner_id");
  CREATE INDEX "_commercial_intake_v_version_consulting_version_consulti_idx" ON "_commercial_intake_v" USING btree ("version_consulting_operational_owner_id");
  CREATE INDEX "_commercial_intake_v_version_tailored_version_tailored_o_idx" ON "_commercial_intake_v" USING btree ("version_tailored_operational_owner_id");
  CREATE INDEX "_commercial_intake_v_version_partnership_version_partner_idx" ON "_commercial_intake_v" USING btree ("version_partnership_operational_owner_id");
  CREATE INDEX "_commercial_intake_v_version_general_version_general_ope_idx" ON "_commercial_intake_v" USING btree ("version_general_operational_owner_id");
  CREATE INDEX "_commercial_intake_v_created_at_idx" ON "_commercial_intake_v" USING btree ("created_at");
  CREATE INDEX "_commercial_intake_v_updated_at_idx" ON "_commercial_intake_v" USING btree ("updated_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_commercial_requests_fk" FOREIGN KEY ("commercial_requests_id") REFERENCES "public"."commercial_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_notification_outbox_fk" FOREIGN KEY ("notification_outbox_id") REFERENCES "public"."notification_outbox"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_commercial_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("commercial_requests_id");
  CREATE INDEX "payload_locked_documents_rels_notification_outbox_id_idx" ON "payload_locked_documents_rels" USING btree ("notification_outbox_id");
  CREATE INDEX "institution__status_idx" ON "institution" USING btree ("_status");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE commercial_rate_limits;
   ALTER TABLE "commercial_requests_notes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "commercial_requests_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "commercial_requests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notification_outbox" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "institution_department_emails" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "institution_social_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "institution_hours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_institution_v_version_department_emails" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_institution_v_version_social_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_institution_v_version_hours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_institution_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "commercial_intake" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_commercial_intake_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "commercial_requests_notes" CASCADE;
  DROP TABLE "commercial_requests_history" CASCADE;
  DROP TABLE "commercial_requests" CASCADE;
  DROP TABLE "notification_outbox" CASCADE;
  DROP TABLE "institution_department_emails" CASCADE;
  DROP TABLE "institution_social_links" CASCADE;
  DROP TABLE "institution_hours" CASCADE;
  DROP TABLE "_institution_v_version_department_emails" CASCADE;
  DROP TABLE "_institution_v_version_social_links" CASCADE;
  DROP TABLE "_institution_v_version_hours" CASCADE;
  DROP TABLE "_institution_v" CASCADE;
  DROP TABLE "commercial_intake" CASCADE;
  DROP TABLE "_commercial_intake_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_commercial_requests_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_notification_outbox_fk";
  
  DROP INDEX "payload_locked_documents_rels_commercial_requests_id_idx";
  DROP INDEX "payload_locked_documents_rels_notification_outbox_id_idx";
  DROP INDEX "institution__status_idx";
  ALTER TABLE "institution" ALTER COLUMN "communication_name" SET NOT NULL;
  ALTER TABLE "users" DROP COLUMN "can_handle_requests";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "commercial_requests_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "notification_outbox_id";
  ALTER TABLE "institution" DROP COLUMN "contact_approval";
  ALTER TABLE "institution" DROP COLUMN "secondary_phone";
  ALTER TABLE "institution" DROP COLUMN "whatsapp";
  ALTER TABLE "institution" DROP COLUMN "timezone";
  ALTER TABLE "institution" DROP COLUMN "location_u_r_l";
  ALTER TABLE "institution" DROP COLUMN "contact_provenance";
  ALTER TABLE "institution" DROP COLUMN "contact_import_key";
  ALTER TABLE "institution" DROP COLUMN "_status";
  DROP TYPE "public"."enum_commercial_requests_kind";
  DROP TYPE "public"."enum_commercial_requests_status";
  DROP TYPE "public"."enum_notification_outbox_status";
  DROP TYPE "public"."enum_notification_outbox_last_code";
  DROP TYPE "public"."enum_institution_hours_day";
  DROP TYPE "public"."enum_institution_contact_approval";
  DROP TYPE "public"."enum_institution_status";
  DROP TYPE "public"."enum__institution_v_version_hours_day";
  DROP TYPE "public"."enum__institution_v_version_contact_approval";
  DROP TYPE "public"."enum__institution_v_version_status";`)
}
