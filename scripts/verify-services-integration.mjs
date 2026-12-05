import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
const sql = (query) => {
  const r = spawnSync(
    '/usr/lib/postgresql/16/bin/psql',
    [
      '-h',
      path.resolve('.local'),
      '-p',
      '55439',
      '-U',
      'ges_saude_owner',
      '-d',
      'ges_saude',
      '-At',
      '-v',
      'ON_ERROR_STOP=1',
      '-c',
      query,
    ],
    { encoding: 'utf8' },
  )
  if (r.status !== 0) throw new Error('Não foi possível medir a integridade local.')
  return r.stdout.trim()
}
const tables = sql(
  "SELECT tablename FROM pg_tables WHERE schemaname='public' AND (tablename LIKE 'pages%' OR tablename LIKE '_pages_v%' OR tablename LIKE 'services%' OR tablename LIKE '_services_v%') ORDER BY tablename",
).split('\n')
const snapshot = () =>
  createHash('sha256')
    .update(
      tables
        .map((t) =>
          sql(
            `SELECT coalesce(json_agg(r ORDER BY r::text)::text,'[]') FROM (SELECT row_to_json(t) r FROM "${t}" t) q`,
          ),
        )
        .join('\n'),
    )
    .digest('hex')
const before = snapshot()
const result = spawnSync(
  process.execPath,
  ['--env-file=.env', '--import', 'tsx', 'scripts/integrate-services.ts'],
  { encoding: 'utf8' },
)
if (result.status !== 0) throw new Error('Repetição da integração falhou: ' + result.stderr)
console.log(result.stdout)
const after = snapshot()
if (before !== after) throw new Error('A repetição alterou documentos ou histórico.')
await fs.writeFile(
  'auditoria/2026-12-04-servicos/verificacoes/idempotencia.json',
  JSON.stringify(
    { sameDocumentsAndVersions: true, comparedTables: tables.length, before, after },
    null,
    2,
  ) + '\n',
)
console.log('Repetição sem alteração de documentos, arrays, relações ou versões.')
