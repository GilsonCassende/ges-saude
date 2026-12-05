import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'

const root = 'auditoria/2026-12-04-servicos'
const target = 'auditoria/GES-SAUDE-servicos-especializados-2026-12-04.zip'
const staging = path.join(root, 'pacote-tecnico')
const resultSummary = JSON.parse(
  await fs.readFile(path.join(root, 'verificacoes/resumo-final.json'), 'utf8'),
)
if (!resultSummary.requiredAssertionsPassed || !resultSummary.requiredEvidenceComplete)
  throw new Error('O pacote final exige as verificações concluídas com sucesso.')
await fs.rm(staging, { recursive: true, force: true })
await fs.mkdir(staging, { recursive: true })
const required = [
  'RELATORIO-INTERVENCAO.md',
  'verificacoes/resumo-final.json',
  'verificacoes/playwright.json',
  'verificacoes/e2e-final.log',
  'verificacoes/encerramento-e2e.log',
  'verificacoes/playwright-encerramento.json',
  'verificacoes/ambiente-final-isolado.json',
  'verificacoes/typescript-final.log',
  'verificacoes/eslint-final.log',
  'verificacoes/build-final.log',
  'verificacoes/migracoes-status.log',
  'verificacoes/migracao-preservacao.json',
  'verificacoes/integridade-conteudos.json',
  'verificacoes/integridade-final.json',
  'verificacoes/integridade-ensaios.json',
  'verificacoes/idempotencia.json',
  'verificacoes/integracao-copia.json',
  'verificacoes/diagnostico-compilacao.json',
  'verificacoes/acessos-fundacao.log',
  'verificacoes/acessos-institucionais.log',
  'verificacoes/acessos-servicos-final.log',
  'verificacoes/performance-final.json',
  'verificacoes/revisao-visual.json',
]
const entries = required.map((name) => ({ file: path.join(root, name), archive: name }))
for (const file of await fs.readdir(path.join(root, 'capturas'))) {
  if (!file.endsWith('.png') || file.startsWith('preview')) continue
  // Screenshots completos da fonte institucional podem conter a chave privada da integração.
  if (
    file.startsWith('admin-') &&
    !/^(admin-servic|admin-campo-(nif|matricula|denominacao|politica|missao)|admin-painel|admin-entrada)/.test(
      file,
    )
  )
    continue
  entries.push({ file: path.join(root, 'capturas', file), archive: 'capturas/' + file })
}
for (const [file, archive] of [
  [
    'referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-04.md',
    'fontes/CONTEUDOS-INSTITUCIONAIS-2026-12-04.md',
  ],
  ['scripts/services-source.json', 'fontes/servicos-editoriais.json'],
  ['scripts/institutional-update-2026-12-04.json', 'fontes/adenda-publica.json'],
  [
    'src/migrations/20261204_213432_services_and_legal.ts',
    'tecnica/migracao-servicos-e-dados-legais.ts',
  ],
])
  entries.push({ file, archive })
const secrets = [
  process.env.PAYLOAD_SECRET,
  process.env.DATABASE_URL,
  process.env.DATABASE_URL
    ? decodeURIComponent(new URL(process.env.DATABASE_URL).password)
    : undefined,
].filter((v) => v && v.length >= 8)
const manifest = []
for (const entry of entries) {
  if (/(^|\/)\.env(?:\.|$)|\.(dump|sql|zip)$/.test(entry.archive))
    throw new Error('Ficheiro privado ou não autorizado no pacote.')
  let buffer = await fs.readFile(entry.file)
  if (secrets.some((value) => buffer.includes(Buffer.from(value))))
    throw new Error('Segredo conhecido detectado: pacote não criado.')
  if (/\.(log|json|md|ts|txt)$/.test(entry.archive)) {
    buffer = Buffer.from(buffer.toString('utf8').replaceAll(process.cwd(), '<PROJECT_ROOT>'))
    const safeFile = path.join(staging, entry.archive)
    await fs.mkdir(path.dirname(safeFile), { recursive: true })
    await fs.writeFile(safeFile, buffer)
    entry.file = safeFile
  }
  manifest.push({
    file: entry.archive,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  })
}
const manifestFile = path.join(root, 'MANIFESTO.json')
await fs.writeFile(
  manifestFile,
  JSON.stringify(
    {
      scopeDate: '2026-12-04',
      generatedAt: new Date().toISOString(),
      knownSecretsAbsent: true,
      textSanitization:
        'Caminho absoluto do workspace substituído por <PROJECT_ROOT> na cópia de exportação; resultados e originais preservados.',
      excluded: [
        'credenciais',
        '.env',
        'backups e dumps',
        'traces autenticados',
        'campos administrativos privados',
        'fontes históricas com reservas privadas',
      ],
      files: manifest,
    },
    null,
    2,
  ) + '\n',
)
entries.push({ file: manifestFile, archive: 'MANIFESTO.json' })
const python = `import sys,json,zipfile\ndata=json.load(sys.stdin)\nwith zipfile.ZipFile(data['target'],'w',compression=zipfile.ZIP_DEFLATED) as z:\n for item in data['entries']: z.write(item['file'],item['archive'])\nwith zipfile.ZipFile(data['target']) as z:\n assert z.testzip() is None\n assert len(z.namelist())==len(data['entries'])\n`
const result = spawnSync('python3', ['-c', python], {
  input: JSON.stringify({ target, entries }),
  encoding: 'utf8',
})
if (result.status !== 0) throw new Error('Falha ao criar/verificar o ZIP: ' + result.stderr)
console.log(
  `ZIP verificado: ${entries.length} ficheiros seleccionados, sem segredos conhecidos ou fontes privadas.`,
)
