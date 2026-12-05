import { spawnSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'

// Só a cópia descartável restaurada do backup. Nunca opera na base de trabalho.
const database = 'ges_saude_institutional_restore_test'
const url = new URL(process.env.DATABASE_URL)
url.pathname = `/${database}`
const env = { ...process.env, DATABASE_URL: url.href }
const pg = '/usr/lib/postgresql/16/bin/psql'
const psql = (sql) => {
  const r = spawnSync(
    pg,
    [
      '-h',
      path.resolve('.local'),
      '-p',
      '55439',
      '-U',
      'ges_saude_owner',
      '-d',
      database,
      '-At',
      '-v',
      'ON_ERROR_STOP=1',
      '-c',
      sql,
    ],
    { encoding: 'utf8' },
  )
  if (r.status !== 0) throw new Error('Falha SQL na cópia de ensaio; consultar diagnóstico local.')
  return r.stdout.trim()
}
const cli = (command) => {
  const r = spawnSync(process.execPath, ['node_modules/payload/bin.js', command], {
    env,
    stdio: 'inherit',
  })
  if (r.status !== 0) throw new Error(`Falha ${command} na cópia de ensaio.`)
}
cli('migrate:down')
psql(
  "INSERT INTO pages(title,slug,summary,_status) VALUES ('Ensaio de preservação','migration-preservation-test','Conteúdo sintético anterior à expansão.','published')",
)
const sql =
  "SELECT id,title,slug,summary,_status FROM pages WHERE slug='migration-preservation-test'"
const before = psql(sql)
cli('migrate')
const after = psql(sql)
if (before !== after) throw new Error('O documento sintético foi alterado pela migração.')
const record = {
  database,
  steps: [
    'Restauro de backup numa base isolada',
    'Migração aditiva aplicada',
    'Reversão da expansão apenas na cópia descartável',
    'Criação de página sintética no schema anterior',
    'Reaplicação da migração',
    'Comparação integral dos campos anteriores',
  ],
  preserved: before === after,
}
await fs.writeFile(
  'auditoria/2026-12-03-conteudos-institucionais/verificacoes/migracao-reversao.json',
  JSON.stringify(record, null, 2) + '\n',
)
console.log('Reversão/reaplicação na cópia descartável aprovadas; documento sintético preservado.')
