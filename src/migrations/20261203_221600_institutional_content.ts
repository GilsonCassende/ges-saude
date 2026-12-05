import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_institutional_approval" AS ENUM('pending', 'approved');
  CREATE TYPE "public"."enum__pages_v_version_institutional_approval" AS ENUM('pending', 'approved');
  CREATE TABLE "pages_institutional_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar
  );
  
  CREATE TABLE "pages_institutional_indicators" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"label" varchar,
  	"publication_approved" boolean DEFAULT false,
  	"source_reference" varchar
  );
  
  CREATE TABLE "pages_institutional_photographs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar
  );
  
  CREATE TABLE "_pages_v_version_institutional_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_version_institutional_indicators" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"label" varchar,
  	"publication_approved" boolean DEFAULT false,
  	"source_reference" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_version_institutional_photographs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "pages" ADD COLUMN "institutional_approval" "enum_pages_institutional_approval" DEFAULT 'pending';
  ALTER TABLE "pages" ADD COLUMN "institutional_legal_name" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_slogan" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_founding_year" numeric;
  ALTER TABLE "pages" ADD COLUMN "institutional_short_presentation" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_history" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_mission" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_vision" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_quality_policy" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_laboratory_description" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_laboratory_publication_approved" boolean DEFAULT false;
  ALTER TABLE "pages" ADD COLUMN "institutional_laboratory_certificate_evidence" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_laboratory_disclosure_authorization" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_provenance_source_reference" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_provenance_approval_evidence" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_provenance_original_history" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_provenance_pending_proposal" varchar;
  ALTER TABLE "pages" ADD COLUMN "institutional_provenance_import_key" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_approval" "enum__pages_v_version_institutional_approval" DEFAULT 'pending';
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_legal_name" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_slogan" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_founding_year" numeric;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_short_presentation" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_history" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_mission" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_vision" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_quality_policy" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_laboratory_description" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_laboratory_publication_approved" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_laboratory_certificate_evidence" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_laboratory_disclosure_authorization" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_provenance_source_reference" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_provenance_approval_evidence" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_provenance_original_history" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_provenance_pending_proposal" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_institutional_provenance_import_key" varchar;
  ALTER TABLE "pages_institutional_values" ADD CONSTRAINT "pages_institutional_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_institutional_indicators" ADD CONSTRAINT "pages_institutional_indicators_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_institutional_photographs" ADD CONSTRAINT "pages_institutional_photographs_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_institutional_photographs" ADD CONSTRAINT "pages_institutional_photographs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_institutional_values" ADD CONSTRAINT "_pages_v_version_institutional_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_institutional_indicators" ADD CONSTRAINT "_pages_v_version_institutional_indicators_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_institutional_photographs" ADD CONSTRAINT "_pages_v_version_institutional_photographs_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_institutional_photographs" ADD CONSTRAINT "_pages_v_version_institutional_photographs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_institutional_values_order_idx" ON "pages_institutional_values" USING btree ("_order");
  CREATE INDEX "pages_institutional_values_parent_id_idx" ON "pages_institutional_values" USING btree ("_parent_id");
  CREATE INDEX "pages_institutional_indicators_order_idx" ON "pages_institutional_indicators" USING btree ("_order");
  CREATE INDEX "pages_institutional_indicators_parent_id_idx" ON "pages_institutional_indicators" USING btree ("_parent_id");
  CREATE INDEX "pages_institutional_photographs_order_idx" ON "pages_institutional_photographs" USING btree ("_order");
  CREATE INDEX "pages_institutional_photographs_parent_id_idx" ON "pages_institutional_photographs" USING btree ("_parent_id");
  CREATE INDEX "pages_institutional_photographs_image_idx" ON "pages_institutional_photographs" USING btree ("image_id");
  CREATE INDEX "_pages_v_version_institutional_values_order_idx" ON "_pages_v_version_institutional_values" USING btree ("_order");
  CREATE INDEX "_pages_v_version_institutional_values_parent_id_idx" ON "_pages_v_version_institutional_values" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_institutional_indicators_order_idx" ON "_pages_v_version_institutional_indicators" USING btree ("_order");
  CREATE INDEX "_pages_v_version_institutional_indicators_parent_id_idx" ON "_pages_v_version_institutional_indicators" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_institutional_photographs_order_idx" ON "_pages_v_version_institutional_photographs" USING btree ("_order");
  CREATE INDEX "_pages_v_version_institutional_photographs_parent_id_idx" ON "_pages_v_version_institutional_photographs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_institutional_photographs_image_idx" ON "_pages_v_version_institutional_photographs" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_institutional_values" CASCADE;
  DROP TABLE "pages_institutional_indicators" CASCADE;
  DROP TABLE "pages_institutional_photographs" CASCADE;
  DROP TABLE "_pages_v_version_institutional_values" CASCADE;
  DROP TABLE "_pages_v_version_institutional_indicators" CASCADE;
  DROP TABLE "_pages_v_version_institutional_photographs" CASCADE;
  ALTER TABLE "pages" DROP COLUMN "institutional_approval";
  ALTER TABLE "pages" DROP COLUMN "institutional_legal_name";
  ALTER TABLE "pages" DROP COLUMN "institutional_slogan";
  ALTER TABLE "pages" DROP COLUMN "institutional_founding_year";
  ALTER TABLE "pages" DROP COLUMN "institutional_short_presentation";
  ALTER TABLE "pages" DROP COLUMN "institutional_history";
  ALTER TABLE "pages" DROP COLUMN "institutional_mission";
  ALTER TABLE "pages" DROP COLUMN "institutional_vision";
  ALTER TABLE "pages" DROP COLUMN "institutional_quality_policy";
  ALTER TABLE "pages" DROP COLUMN "institutional_laboratory_description";
  ALTER TABLE "pages" DROP COLUMN "institutional_laboratory_publication_approved";
  ALTER TABLE "pages" DROP COLUMN "institutional_laboratory_certificate_evidence";
  ALTER TABLE "pages" DROP COLUMN "institutional_laboratory_disclosure_authorization";
  ALTER TABLE "pages" DROP COLUMN "institutional_provenance_source_reference";
  ALTER TABLE "pages" DROP COLUMN "institutional_provenance_approval_evidence";
  ALTER TABLE "pages" DROP COLUMN "institutional_provenance_original_history";
  ALTER TABLE "pages" DROP COLUMN "institutional_provenance_pending_proposal";
  ALTER TABLE "pages" DROP COLUMN "institutional_provenance_import_key";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_approval";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_legal_name";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_slogan";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_founding_year";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_short_presentation";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_history";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_mission";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_vision";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_quality_policy";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_laboratory_description";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_laboratory_publication_approved";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_laboratory_certificate_evidence";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_laboratory_disclosure_authorization";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_provenance_source_reference";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_provenance_approval_evidence";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_provenance_original_history";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_provenance_pending_proposal";
  ALTER TABLE "_pages_v" DROP COLUMN "version_institutional_provenance_import_key";
  DROP TYPE "public"."enum_pages_institutional_approval";
  DROP TYPE "public"."enum__pages_v_version_institutional_approval";`)
}
