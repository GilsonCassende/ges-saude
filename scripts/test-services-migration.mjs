import { spawnSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
// Base descartável de nome fixo. O restauro nunca aponta para a base de trabalho.
const database = 'ges_saude_services_restore_test'
const bin = '/usr/lib/postgresql/16/bin/'
const connection = ['-h', path.resolve('.local'), '-p', '55439', '-U', 'ges_saude_owner']
const run = (name, args, options = {}) => {
  const r = spawnSync(bin + name, args, { encoding: 'utf8', ...options })
  if (r.status !== 0) throw new Error(`${name}: ${r.stderr || 'falha no ensaio isolado'}`)
  return r.stdout
}
const sql = (q) =>
  run('psql', [...connection, '-d', database, '-At', '-v', 'ON_ERROR_STOP=1', '-c', q]).trim()
// Não elimina uma cópia anterior automaticamente.
run('createdb', [...connection, '-O', 'ges_saude_app', database])
run('pg_restore', [
  ...connection,
  '-d',
  database,
  '--exit-on-error',
  '.local/backups/pre-servicos-2026-12-04.dump',
])
const snapshot = () =>
  sql(
    `SELECT json_build_object('pages',(SELECT json_agg(t) FROM (SELECT * FROM pages ORDER BY id)t),'versions',(SELECT json_agg(t) FROM (SELECT * FROM _pages_v ORDER BY id)t),'users',(SELECT count(*) FROM users),'media',(SELECT count(*) FROM media),'institution',(SELECT json_agg(t) FROM institution t))`,
  )
const before = snapshot()
const url = new URL(process.env.DATABASE_URL)
url.pathname = '/' + database
const r = spawnSync(process.execPath, ['node_modules/payload/bin.js', 'migrate'], {
  env: { ...process.env, DATABASE_URL: url.href },
  encoding: 'utf8',
})
if (r.status !== 0) throw new Error('Migração na cópia falhou: ' + r.stderr)
console.log(r.stdout)
// Compara projecção do schema anterior: campos novos nulos são esperados.
const after = snapshot()
const removeNew = (v) =>
  JSON.parse(v, (k, value) =>
    /^(?:version_)?institutional_(nif|registration_number|update_key)$/.test(k) ? undefined : value,
  )
if (JSON.stringify(removeNew(before)) !== JSON.stringify(removeNew(after)))
  throw new Error('A migração modificou dados anteriores.')
await fs.writeFile(
  'auditoria/2026-12-04-servicos/verificacoes/migracao-preservacao.json',
  JSON.stringify(
    {
      database,
      backupRestored: true,
      migrationApplied: true,
      previousDataAndVersionsPreserved: true,
    },
    null,
    2,
  ) + '\n',
)
console.log('Restauro e migração isolados aprovados; dados e versões anteriores preservados.')
