import { spawnSync } from 'node:child_process'
import path from 'node:path'
import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
const conn = ['-h', path.resolve('.local'), '-p', '55439', '-U', 'ges_saude_owner']
const target = process.argv[2] === 'main' ? 'ges_saude' : 'ges_saude_academy_test'
const sql = (query) => {
  const r = spawnSync(
    '/usr/lib/postgresql/16/bin/psql',
    [...conn, '-d', target, '-At', '-v', 'ON_ERROR_STOP=1', '-c', query],
    { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 },
  )
  if (r.status !== 0) throw new Error('Falha na verificação SQL.')
  return r.stdout.trim()
}
const snapshot = () => {
  const tables = JSON.parse(
    sql(
      `SELECT json_agg(table_name ORDER BY table_name) FROM information_schema.tables WHERE table_schema='public' AND (table_name LIKE 'courses%' OR table_name LIKE '_courses_v%' OR table_name LIKE 'course_editions%' OR table_name LIKE '_course_editions_v%')`,
    ),
  )
  return Object.fromEntries(
    tables.map((t) => [
      t,
      createHash('sha256')
        .update(
          sql(
            `SELECT coalesce(json_agg(row_to_json(t) ORDER BY row_to_json(t)::text),'[]'::json) FROM "${t}" t`,
          ),
        )
        .digest('hex'),
    ]),
  )
}
const beforeFile = `.local/academy-idempotence-${target}.json`
if (process.argv[3] === 'before') {
  await fs.writeFile(beforeFile, JSON.stringify(snapshot()))
  process.exit(0)
}
if (process.argv[3] === 'after') {
  const before = JSON.parse(await fs.readFile(beforeFile, 'utf8'))
  if (JSON.stringify(before) !== JSON.stringify(snapshot()))
    throw new Error('A repetição alterou conteúdo ou histórico da Academia.')
  await fs.writeFile(
    `auditoria/2026-12-05-academia/verificacoes/idempotencia-${target}.json`,
    JSON.stringify(
      { target, tablesCompared: Object.keys(before).length, noDocumentsOrVersionsChanged: true },
      null,
      2,
    ),
  )
}
const state = JSON.parse(
  sql(
    `SELECT json_build_object('courses',(SELECT count(*) FROM courses),'publishedCourses',(SELECT count(*) FROM courses WHERE _status='published'),'privatePendingDrafts',(SELECT count(*) FROM courses WHERE _status='draft' AND visibility='private' AND approval='pending'),'editions',(SELECT count(*) FROM course_editions),'users',(SELECT count(*) FROM users),'services',(SELECT count(*) FROM services WHERE _status='published' AND approval='approved'),'institutionalVersions',(SELECT count(*) FROM _pages_v),'serviceVersions',(SELECT count(*) FROM _services_v))`,
  ),
)
if (
  state.courses !== 6 ||
  state.privatePendingDrafts !== 6 ||
  state.publishedCourses !== 0 ||
  state.editions !== 0 ||
  state.users !== 0 ||
  state.services !== 7
)
  throw new Error('Estado final inesperado: ' + JSON.stringify(state))
await fs.writeFile(
  `auditoria/2026-12-05-academia/verificacoes/integridade-${target}.json`,
  JSON.stringify(
    { target, ...state, academyHistoricalOnly: true, noSyntheticAcademyDocumentsOrAccounts: true },
    null,
    2,
  ),
)
console.log(
  'Integridade confirmada: seis rascunhos históricos; zero edições, oferta de cursos publicada ou contas temporárias em ' +
    target,
)
