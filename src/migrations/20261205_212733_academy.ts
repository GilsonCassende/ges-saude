import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_courses_modalities" AS ENUM('presential', 'online', 'hybrid');
  CREATE TYPE "public"."enum_courses_area" AS ENUM('management', 'quality', 'safety', 'organization', 'nursing');
  CREATE TYPE "public"."enum_courses_visibility" AS ENUM('private', 'public', 'archived');
  CREATE TYPE "public"."enum_courses_approval" AS ENUM('pending', 'approved');
  CREATE TYPE "public"."enum_courses_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__courses_v_version_modalities" AS ENUM('presential', 'online', 'hybrid');
  CREATE TYPE "public"."enum__courses_v_version_area" AS ENUM('management', 'quality', 'safety', 'organization', 'nursing');
  CREATE TYPE "public"."enum__courses_v_version_visibility" AS ENUM('private', 'public', 'archived');
  CREATE TYPE "public"."enum__courses_v_version_approval" AS ENUM('pending', 'approved');
  CREATE TYPE "public"."enum__courses_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_course_editions_modality" AS ENUM('presential', 'online', 'hybrid');
  CREATE TYPE "public"."enum_course_editions_currency" AS ENUM('AOA', 'EUR', 'USD');
  CREATE TYPE "public"."enum_course_editions_operational_state" AS ENUM('planned', 'open', 'closed', 'running', 'completed', 'cancelled');
  CREATE TYPE "public"."enum_course_editions_visibility" AS ENUM('private', 'public', 'archived');
  CREATE TYPE "public"."enum_course_editions_approval" AS ENUM('pending', 'approved');
  CREATE TYPE "public"."enum_course_editions_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__course_editions_v_version_modality" AS ENUM('presential', 'online', 'hybrid');
  CREATE TYPE "public"."enum__course_editions_v_version_currency" AS ENUM('AOA', 'EUR', 'USD');
  CREATE TYPE "public"."enum__course_editions_v_version_operational_state" AS ENUM('planned', 'open', 'closed', 'running', 'completed', 'cancelled');
  CREATE TYPE "public"."enum__course_editions_v_version_visibility" AS ENUM('private', 'public', 'archived');
  CREATE TYPE "public"."enum__course_editions_v_version_approval" AS ENUM('pending', 'approved');
  CREATE TYPE "public"."enum__course_editions_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "courses_modules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"content" varchar
  );
  
  CREATE TABLE "courses_modalities" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_courses_modalities",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "courses_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "courses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"slug" varchar,
  	"area" "enum_courses_area",
  	"summary" varchar,
  	"description" varchar,
  	"objectives" varchar,
  	"competencies" varchar,
  	"audience" varchar,
  	"prerequisites" varchar,
  	"hours" numeric,
  	"methodology" varchar,
  	"certification" varchar,
  	"training_entity" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"visibility" "enum_courses_visibility" DEFAULT 'private',
  	"approval" "enum_courses_approval" DEFAULT 'pending',
  	"provenance_source_reference" varchar,
  	"provenance_approval_evidence" varchar,
  	"provenance_import_key" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_courses_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "courses_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_courses_v_version_modules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"content" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_modalities" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__courses_v_version_modalities",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_courses_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_area" "enum__courses_v_version_area",
  	"version_summary" varchar,
  	"version_description" varchar,
  	"version_objectives" varchar,
  	"version_competencies" varchar,
  	"version_audience" varchar,
  	"version_prerequisites" varchar,
  	"version_hours" numeric,
  	"version_methodology" varchar,
  	"version_certification" varchar,
  	"version_training_entity" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_visibility" "enum__courses_v_version_visibility" DEFAULT 'private',
  	"version_approval" "enum__courses_v_version_approval" DEFAULT 'pending',
  	"version_provenance_source_reference" varchar,
  	"version_provenance_approval_evidence" varchar,
  	"version_provenance_import_key" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__courses_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_courses_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "course_editions_trainers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"biography" varchar
  );
  
  CREATE TABLE "course_editions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"course_id" integer,
  	"starts_at" timestamp(3) with time zone,
  	"ends_at" timestamp(3) with time zone,
  	"schedule" varchar,
  	"modality" "enum_course_editions_modality",
  	"location" varchar,
  	"registration_opens_at" timestamp(3) with time zone,
  	"registration_deadline" timestamp(3) with time zone,
  	"capacity" numeric,
  	"confirmed_seats" numeric,
  	"investment" numeric,
  	"registration_fee" numeric,
  	"currency" "enum_course_editions_currency",
  	"payment_terms" varchar,
  	"participation_terms" varchar,
  	"cancellation_policy" varchar,
  	"operational_state" "enum_course_editions_operational_state" DEFAULT 'planned',
  	"visibility" "enum_course_editions_visibility" DEFAULT 'private',
  	"approval" "enum_course_editions_approval" DEFAULT 'pending',
  	"provenance_source_reference" varchar,
  	"provenance_approval_evidence" varchar,
  	"provenance_import_key" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_course_editions_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_course_editions_v_version_trainers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"biography" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_course_editions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_course_id" integer,
  	"version_starts_at" timestamp(3) with time zone,
  	"version_ends_at" timestamp(3) with time zone,
  	"version_schedule" varchar,
  	"version_modality" "enum__course_editions_v_version_modality",
  	"version_location" varchar,
  	"version_registration_opens_at" timestamp(3) with time zone,
  	"version_registration_deadline" timestamp(3) with time zone,
  	"version_capacity" numeric,
  	"version_confirmed_seats" numeric,
  	"version_investment" numeric,
  	"version_registration_fee" numeric,
  	"version_currency" "enum__course_editions_v_version_currency",
  	"version_payment_terms" varchar,
  	"version_participation_terms" varchar,
  	"version_cancellation_policy" varchar,
  	"version_operational_state" "enum__course_editions_v_version_operational_state" DEFAULT 'planned',
  	"version_visibility" "enum__course_editions_v_version_visibility" DEFAULT 'private',
  	"version_approval" "enum__course_editions_v_version_approval" DEFAULT 'pending',
  	"version_provenance_source_reference" varchar,
  	"version_provenance_approval_evidence" varchar,
  	"version_provenance_import_key" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__course_editions_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "course_editions_id" integer;
  ALTER TABLE "courses_modules" ADD CONSTRAINT "courses_modules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_modalities" ADD CONSTRAINT "courses_modalities_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_faqs" ADD CONSTRAINT "courses_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_modules" ADD CONSTRAINT "_courses_v_version_modules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_modalities" ADD CONSTRAINT "_courses_v_version_modalities_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_faqs" ADD CONSTRAINT "_courses_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_parent_id_courses_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "course_editions_trainers" ADD CONSTRAINT "course_editions_trainers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."course_editions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "course_editions" ADD CONSTRAINT "course_editions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_course_editions_v_version_trainers" ADD CONSTRAINT "_course_editions_v_version_trainers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_course_editions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_course_editions_v" ADD CONSTRAINT "_course_editions_v_parent_id_course_editions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."course_editions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_course_editions_v" ADD CONSTRAINT "_course_editions_v_version_course_id_courses_id_fk" FOREIGN KEY ("version_course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "courses_modules_order_idx" ON "courses_modules" USING btree ("_order");
  CREATE INDEX "courses_modules_parent_id_idx" ON "courses_modules" USING btree ("_parent_id");
  CREATE INDEX "courses_modalities_order_idx" ON "courses_modalities" USING btree ("order");
  CREATE INDEX "courses_modalities_parent_idx" ON "courses_modalities" USING btree ("parent_id");
  CREATE INDEX "courses_faqs_order_idx" ON "courses_faqs" USING btree ("_order");
  CREATE INDEX "courses_faqs_parent_id_idx" ON "courses_faqs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "courses_slug_idx" ON "courses" USING btree ("slug");
  CREATE UNIQUE INDEX "courses_provenance_provenance_import_key_idx" ON "courses" USING btree ("provenance_import_key");
  CREATE INDEX "courses_updated_at_idx" ON "courses" USING btree ("updated_at");
  CREATE INDEX "courses_created_at_idx" ON "courses" USING btree ("created_at");
  CREATE INDEX "courses__status_idx" ON "courses" USING btree ("_status");
  CREATE INDEX "courses_rels_order_idx" ON "courses_rels" USING btree ("order");
  CREATE INDEX "courses_rels_parent_idx" ON "courses_rels" USING btree ("parent_id");
  CREATE INDEX "courses_rels_path_idx" ON "courses_rels" USING btree ("path");
  CREATE INDEX "courses_rels_media_id_idx" ON "courses_rels" USING btree ("media_id");
  CREATE INDEX "_courses_v_version_modules_order_idx" ON "_courses_v_version_modules" USING btree ("_order");
  CREATE INDEX "_courses_v_version_modules_parent_id_idx" ON "_courses_v_version_modules" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_modalities_order_idx" ON "_courses_v_version_modalities" USING btree ("order");
  CREATE INDEX "_courses_v_version_modalities_parent_idx" ON "_courses_v_version_modalities" USING btree ("parent_id");
  CREATE INDEX "_courses_v_version_faqs_order_idx" ON "_courses_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_courses_v_version_faqs_parent_id_idx" ON "_courses_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_parent_idx" ON "_courses_v" USING btree ("parent_id");
  CREATE INDEX "_courses_v_version_version_slug_idx" ON "_courses_v" USING btree ("version_slug");
  CREATE INDEX "_courses_v_version_provenance_version_provenance_import__idx" ON "_courses_v" USING btree ("version_provenance_import_key");
  CREATE INDEX "_courses_v_version_version_updated_at_idx" ON "_courses_v" USING btree ("version_updated_at");
  CREATE INDEX "_courses_v_version_version_created_at_idx" ON "_courses_v" USING btree ("version_created_at");
  CREATE INDEX "_courses_v_version_version__status_idx" ON "_courses_v" USING btree ("version__status");
  CREATE INDEX "_courses_v_created_at_idx" ON "_courses_v" USING btree ("created_at");
  CREATE INDEX "_courses_v_updated_at_idx" ON "_courses_v" USING btree ("updated_at");
  CREATE INDEX "_courses_v_latest_idx" ON "_courses_v" USING btree ("latest");
  CREATE INDEX "_courses_v_rels_order_idx" ON "_courses_v_rels" USING btree ("order");
  CREATE INDEX "_courses_v_rels_parent_idx" ON "_courses_v_rels" USING btree ("parent_id");
  CREATE INDEX "_courses_v_rels_path_idx" ON "_courses_v_rels" USING btree ("path");
  CREATE INDEX "_courses_v_rels_media_id_idx" ON "_courses_v_rels" USING btree ("media_id");
  CREATE INDEX "course_editions_trainers_order_idx" ON "course_editions_trainers" USING btree ("_order");
  CREATE INDEX "course_editions_trainers_parent_id_idx" ON "course_editions_trainers" USING btree ("_parent_id");
  CREATE INDEX "course_editions_course_idx" ON "course_editions" USING btree ("course_id");
  CREATE INDEX "course_editions_starts_at_idx" ON "course_editions" USING btree ("starts_at");
  CREATE INDEX "course_editions_modality_idx" ON "course_editions" USING btree ("modality");
  CREATE INDEX "course_editions_operational_state_idx" ON "course_editions" USING btree ("operational_state");
  CREATE UNIQUE INDEX "course_editions_provenance_provenance_import_key_idx" ON "course_editions" USING btree ("provenance_import_key");
  CREATE INDEX "course_editions_updated_at_idx" ON "course_editions" USING btree ("updated_at");
  CREATE INDEX "course_editions_created_at_idx" ON "course_editions" USING btree ("created_at");
  CREATE INDEX "course_editions__status_idx" ON "course_editions" USING btree ("_status");
  CREATE INDEX "_course_editions_v_version_trainers_order_idx" ON "_course_editions_v_version_trainers" USING btree ("_order");
  CREATE INDEX "_course_editions_v_version_trainers_parent_id_idx" ON "_course_editions_v_version_trainers" USING btree ("_parent_id");
  CREATE INDEX "_course_editions_v_parent_idx" ON "_course_editions_v" USING btree ("parent_id");
  CREATE INDEX "_course_editions_v_version_version_course_idx" ON "_course_editions_v" USING btree ("version_course_id");
  CREATE INDEX "_course_editions_v_version_version_starts_at_idx" ON "_course_editions_v" USING btree ("version_starts_at");
  CREATE INDEX "_course_editions_v_version_version_modality_idx" ON "_course_editions_v" USING btree ("version_modality");
  CREATE INDEX "_course_editions_v_version_version_operational_state_idx" ON "_course_editions_v" USING btree ("version_operational_state");
  CREATE INDEX "_course_editions_v_version_provenance_version_provenance_idx" ON "_course_editions_v" USING btree ("version_provenance_import_key");
  CREATE INDEX "_course_editions_v_version_version_updated_at_idx" ON "_course_editions_v" USING btree ("version_updated_at");
  CREATE INDEX "_course_editions_v_version_version_created_at_idx" ON "_course_editions_v" USING btree ("version_created_at");
  CREATE INDEX "_course_editions_v_version_version__status_idx" ON "_course_editions_v" USING btree ("version__status");
  CREATE INDEX "_course_editions_v_created_at_idx" ON "_course_editions_v" USING btree ("created_at");
  CREATE INDEX "_course_editions_v_updated_at_idx" ON "_course_editions_v" USING btree ("updated_at");
  CREATE INDEX "_course_editions_v_latest_idx" ON "_course_editions_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_course_editions_fk" FOREIGN KEY ("course_editions_id") REFERENCES "public"."course_editions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_courses_id_idx" ON "payload_locked_documents_rels" USING btree ("courses_id");
  CREATE INDEX "payload_locked_documents_rels_course_editions_id_idx" ON "payload_locked_documents_rels" USING btree ("course_editions_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "courses_modules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses_modalities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_version_modules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_version_modalities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "course_editions_trainers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "course_editions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_course_editions_v_version_trainers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_course_editions_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "courses_modules" CASCADE;
  DROP TABLE "courses_modalities" CASCADE;
  DROP TABLE "courses_faqs" CASCADE;
  DROP TABLE "courses" CASCADE;
  DROP TABLE "courses_rels" CASCADE;
  DROP TABLE "_courses_v_version_modules" CASCADE;
  DROP TABLE "_courses_v_version_modalities" CASCADE;
  DROP TABLE "_courses_v_version_faqs" CASCADE;
  DROP TABLE "_courses_v" CASCADE;
  DROP TABLE "_courses_v_rels" CASCADE;
  DROP TABLE "course_editions_trainers" CASCADE;
  DROP TABLE "course_editions" CASCADE;
  DROP TABLE "_course_editions_v_version_trainers" CASCADE;
  DROP TABLE "_course_editions_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_courses_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_course_editions_fk";
  
  DROP INDEX "payload_locked_documents_rels_courses_id_idx";
  DROP INDEX "payload_locked_documents_rels_course_editions_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "courses_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "course_editions_id";
  DROP TYPE "public"."enum_courses_modalities";
  DROP TYPE "public"."enum_courses_area";
  DROP TYPE "public"."enum_courses_visibility";
  DROP TYPE "public"."enum_courses_approval";
  DROP TYPE "public"."enum_courses_status";
  DROP TYPE "public"."enum__courses_v_version_modalities";
  DROP TYPE "public"."enum__courses_v_version_area";
  DROP TYPE "public"."enum__courses_v_version_visibility";
  DROP TYPE "public"."enum__courses_v_version_approval";
  DROP TYPE "public"."enum__courses_v_version_status";
  DROP TYPE "public"."enum_course_editions_modality";
  DROP TYPE "public"."enum_course_editions_currency";
  DROP TYPE "public"."enum_course_editions_operational_state";
  DROP TYPE "public"."enum_course_editions_visibility";
  DROP TYPE "public"."enum_course_editions_approval";
  DROP TYPE "public"."enum_course_editions_status";
  DROP TYPE "public"."enum__course_editions_v_version_modality";
  DROP TYPE "public"."enum__course_editions_v_version_currency";
  DROP TYPE "public"."enum__course_editions_v_version_operational_state";
  DROP TYPE "public"."enum__course_editions_v_version_visibility";
  DROP TYPE "public"."enum__course_editions_v_version_approval";
  DROP TYPE "public"."enum__course_editions_v_version_status";`)
}
