import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'

const folder = 'auditoria/2026-12-04-servicos/verificacoes'
const database = process.env.TEST_DATABASE_NAME || 'ges_saude'
assert.ok(['ges_saude', 'ges_saude_services_final_test'].includes(database))
const sql = (query) => {
  const result = spawnSync(
    '/usr/lib/postgresql/16/bin/psql',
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
      query,
    ],
    { encoding: 'utf8' },
  )
  assert.equal(result.status, 0, 'Falha na verificação local de integridade.')
  return result.stdout.trim()
}
const baseline = JSON.parse(
  await fs.readFile('.local/backups/pre-testes-servicos-historico.json', 'utf8'),
)
const queries = {
  versions:
    "SELECT coalesce(json_agg(r ORDER BY id)::text,'[]') FROM (SELECT to_jsonb(t)-'latest' r,id FROM _pages_v t WHERE id<=32) q",
  values:
    "SELECT coalesce(json_agg(t ORDER BY id)::text,'[]') FROM _pages_v_version_institutional_values t WHERE _parent_id<=32",
  indicators:
    "SELECT coalesce(json_agg(t ORDER BY id)::text,'[]') FROM _pages_v_version_institutional_indicators t WHERE _parent_id<=32",
}
const history = {}
for (const [key, query] of Object.entries(queries)) {
  history[key] = createHash('sha256').update(sql(query)).digest('hex')
  assert.equal(history[key], baseline[key], `Histórico anterior alterado: ${key}.`)
}
const counts = {}
for (const table of ['users', 'pages', 'media', 'services', '_pages_v', '_services_v'])
  counts[table] = Number(sql(`SELECT count(*) FROM "${table}"`))
assert.equal(counts.users, 0, 'Conta temporária residual.')
assert.equal(counts.pages, 1)
assert.equal(counts.media, 0)
assert.equal(counts.services, 7)
for (const table of ['_pages_v', '_services_v'])
  assert.equal(
    Number(sql(`SELECT count(*) FROM "${table}" WHERE latest=true AND version__status='draft'`)),
    0,
    'Rascunho residual.',
  )
assert.equal(
  Number(sql("SELECT count(*) FROM services WHERE _status='published' AND approval='approved'")),
  7,
)
const baseURL = process.env.TEST_BASE_URL || 'http://localhost:3000'
const read = async (route) => {
  const response = await fetch(new URL(route, baseURL))
  assert.equal(response.status, 200)
  return response.json()
}
const institution = (await read('/api/pages?where[slug][equals]=sobre')).docs[0]
const update = JSON.parse(await fs.readFile('scripts/institutional-update-2026-12-04.json', 'utf8'))
for (const [key, value] of Object.entries(update))
  assert.equal(institution.institutional[key], value)
const services = (await read('/api/services?limit=100&sort=order&depth=0')).docs
const source = JSON.parse(await fs.readFile('scripts/services-source.json', 'utf8'))
for (const item of source) {
  const actual = services.find((s) => s.slug === item.slug)
  assert.ok(actual)
  for (const [key, expected] of Object.entries(item)) {
    if (key === 'relatedSlugs') {
      assert.deepEqual(
        actual.relatedServices.map((id) => services.find((s) => s.id === id)?.slug),
        expected,
      )
    } else if (Array.isArray(expected)) {
      assert.deepEqual(
        actual[key].map(({ id, ...fields }) => {
          void id
          return fields
        }),
        expected,
      )
    } else assert.deepEqual(actual[key], expected)
  }
  assert.equal(actual.provenance, undefined)
  assert.equal(actual.internalNotes, undefined)
}
assert.equal(institution.institutional.provenance, undefined)
assert.equal(institution.institutional.updateKey, undefined)
const files = await fs.readdir('referencias')
const pdf = files.find((name) => name.toLowerCase().endsWith('.pdf'))
assert.ok(pdf, 'Briefing original em falta.')
const briefingSHA256 = createHash('sha256')
  .update(await fs.readFile(path.join('referencias', pdf)))
  .digest('hex')
assert.equal(briefingSHA256, '4744a82d1ce74c3944d317f033f51cadde2385b3218a70a1bc8c118cd407dc66')
await fs.writeFile(
  `${folder}/${database === 'ges_saude' ? 'integridade-final' : 'integridade-ensaios'}.json`,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      database,
      counts,
      originalHistoryUnchanged: true,
      historyHashes: history,
      officialServiceContentAndRelationsRestored: true,
      exactLegalDataAndQualityPolicy: true,
      noTemporaryAccountsOrDocuments: true,
      originalBriefingUnchanged: true,
      briefingSHA256,
      limits:
        'Compara o histórico institucional anterior aos ensaios por hash, os conteúdos actuais com as fontes estruturadas e a ausência de resíduos. Não constitui auditoria de toda a informação da base.',
    },
    null,
    2,
  ) + '\n',
)
console.log('Conteúdo oficial, relações, histórico anterior, PDF e limpeza final confirmados.')
