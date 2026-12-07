import { sql, type MigrateUpArgs, type MigrateDownArgs } from '@payloadcms/db-postgres'
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE enrollment_rate_limits (key varchar(64) NOT NULL, window_start timestamptz NOT NULL, count integer NOT NULL CHECK(count>0), PRIMARY KEY(key,window_start));
    CREATE TABLE enrollment_deletion_audit (id bigserial PRIMARY KEY, registration_hash varchar(64) NOT NULL UNIQUE, actor_id varchar(100) NOT NULL, deleted_at timestamptz NOT NULL DEFAULT now(), reason_hash varchar(64) NOT NULL, retention_policy_hash varchar(64) NOT NULL);
    ALTER TABLE registrations DROP CONSTRAINT registrations_edition_id_course_editions_id_fk;
    ALTER TABLE registrations ADD CONSTRAINT registrations_edition_id_course_editions_id_fk FOREIGN KEY(edition_id) REFERENCES course_editions(id) ON DELETE RESTRICT;
    ALTER TABLE registrations DROP CONSTRAINT registrations_course_id_courses_id_fk;
    ALTER TABLE registrations ADD CONSTRAINT registrations_course_id_courses_id_fk FOREIGN KEY(course_id) REFERENCES courses(id) ON DELETE RESTRICT;
    ALTER TABLE registrations ADD CONSTRAINT registrations_server_integrity CHECK(reference IS NOT NULL AND course_id IS NOT NULL AND received_at IS NOT NULL AND privacy_version IS NOT NULL AND privacy_notice IS NOT NULL AND retention_policy IS NOT NULL AND conditions_snapshot IS NOT NULL AND conditions_version IS NOT NULL AND idempotency_hash IS NOT NULL AND fingerprint IS NOT NULL AND phone_hash IS NOT NULL AND status IS NOT NULL);
    ALTER TABLE course_editions ADD CONSTRAINT enrollment_capacity CHECK (registration_confirmed_seats>=0 AND registration_confirmed_seats=trunc(registration_confirmed_seats) AND (capacity IS NULL OR coalesce(confirmed_seats,0)+registration_confirmed_seats<=capacity));
    ALTER TABLE notification_outbox ADD CONSTRAINT outbox_source CHECK ((request_id IS NOT NULL AND registration_id IS NULL) OR (request_id IS NULL AND registration_id IS NOT NULL AND event_key IS NOT NULL AND event IS NOT NULL AND audience IS NOT NULL));
    CREATE INDEX registrations_edition_status_idx ON registrations(edition_id,status);
    CREATE INDEX registrations_edition_phone_idx ON registrations(edition_id,phone_hash);
    CREATE INDEX registrations_edition_email_idx ON registrations(edition_id,email_hash) WHERE email_hash IS NOT NULL;
  `)
}
export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Recorte destrutivo: só para recuperação excepcional expressamente autorizada.
  await db.execute(sql`DROP TABLE enrollment_rate_limits; DROP TABLE enrollment_deletion_audit; ALTER TABLE registrations DROP CONSTRAINT registrations_server_integrity; ALTER TABLE course_editions DROP CONSTRAINT enrollment_capacity; ALTER TABLE notification_outbox DROP CONSTRAINT outbox_source; DROP INDEX registrations_edition_status_idx; DROP INDEX registrations_edition_phone_idx; DROP INDEX registrations_edition_email_idx;`)
}
