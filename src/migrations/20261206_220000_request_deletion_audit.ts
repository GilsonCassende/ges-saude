import { sql, type MigrateUpArgs, type MigrateDownArgs } from '@payloadcms/db-postgres'

// Metadados mínimos de eliminação: nenhuma cópia de nome, canal, mensagem ou nota.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE commercial_deletion_audit (
      id bigserial PRIMARY KEY,
      request_hash varchar(64) NOT NULL UNIQUE,
      actor_id varchar(100) NOT NULL,
      deleted_at timestamptz NOT NULL DEFAULT now(),
      reason_hash varchar(64) NOT NULL,
      retention_policy_hash varchar(64) NOT NULL
    );
  `)
}
export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Apenas recuperação excepcional autorizada; não executar na base principal por rotina.
  await db.execute(sql`DROP TABLE commercial_deletion_audit`)
}
