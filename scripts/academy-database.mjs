import { spawnSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
process.loadEnvFile('.env')
const bin = '/usr/lib/postgresql/16/bin/'
const conn = ['-h', path.resolve('.local'), '-p', '55439', '-U', 'ges_saude_owner']
const database = 'ges_saude_academy_test'
const folder = 'auditoria/2026-12-05-academia/verificacoes'
const run = (program, args) => {
  const r = spawnSync(program, args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
  if (r.status !== 0)
    throw new Error(`${path.basename(program)} terminou com código ${r.status}: ${r.stderr}`)
  return r.stdout
}
const sql = (db, query) =>
  run(bin + 'psql', [...conn, '-d', db, '-At', '-v', 'ON_ERROR_STOP=1', '-c', query]).trim()
const action = process.argv[2]
if (action === 'restore') {
  run(bin + 'createdb', [...conn, '-O', 'ges_saude_app', database])
  run(bin + 'pg_restore', [
    ...conn,
    '-d',
    database,
    '--exit-on-error',
    '.local/backups/pre-academia-2026-12-05.dump',
  ])
  console.log('Backup restaurado em base isolada; nenhuma base foi eliminada.')
}
const tables = JSON.parse(
  sql(
    'ges_saude',
    `SELECT json_agg(t) FROM (SELECT table_name, json_agg(column_name ORDER BY ordinal_position) AS columns FROM information_schema.columns WHERE table_schema='public' AND table_name NOT IN ('payload_migrations','payload_locked_documents','payload_locked_documents_rels','payload_preferences','payload_preferences_rels') GROUP BY table_name ORDER BY table_name)t`,
  ),
)
const hash = (value) => createHash('sha256').update(value).digest('hex')
const snapshot = (db) =>
  Object.fromEntries(
    tables.map((t) => [
      t.table_name,
      hash(
        sql(
          db,
          `SELECT coalesce(json_agg(row_to_json(t) ORDER BY row_to_json(t)::text),'[]'::json) FROM (SELECT ${t.columns.map((c) => '"' + c + '"').join(',')} FROM "${t.table_name}")t`,
        ),
      ),
    ]),
  )
if (action === 'restore' || action === 'snapshot') {
  await fs.writeFile(
    '.local/academy-before.json',
    JSON.stringify({ tables, hashes: snapshot('ges_saude') }),
  )
  if (action === 'restore') {
    const main = snapshot('ges_saude'),
      isolated = snapshot(database)
    if (JSON.stringify(main) !== JSON.stringify(isolated))
      throw new Error('Restauro divergente da base principal.')
    await fs.writeFile(
      `${folder}/restauro.json`,
      JSON.stringify({ restored: true, priorTables: tables.length, identical: true }, null, 2),
    )
  }
}
if (action === 'verify') {
  const before = JSON.parse(await fs.readFile('.local/academy-before.json', 'utf8'))
  const target = process.argv[3] === 'main' ? 'ges_saude' : database
  const hashes = Object.fromEntries(
    before.tables.map((t) => [
      t.table_name,
      hash(
        sql(
          target,
          `SELECT coalesce(json_agg(row_to_json(t) ORDER BY row_to_json(t)::text),'[]'::json) FROM (SELECT ${t.columns.map((c) => '"' + c + '"').join(',')} FROM "${t.table_name}")t`,
        ),
      ),
    ]),
  )
  if (JSON.stringify(before.hashes) !== JSON.stringify(hashes))
    throw new Error('Dados ou histórico anteriores divergentes.')
  await fs.writeFile(
    `${folder}/preservacao-${target}.json`,
    JSON.stringify(
      { target, priorTables: before.tables.length, allPriorColumnsAndRowsUnchanged: true, hashes },
      null,
      2,
    ),
  )
  console.log('Conteúdos e histórico anteriores inalterados em ' + target)
}
