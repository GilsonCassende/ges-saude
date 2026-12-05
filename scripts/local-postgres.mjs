import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const local = path.join(root, '.local')
const data = path.join(local, 'postgres')
const bin =
  process.env.PG_BIN ??
  ['/usr/lib/postgresql/16/bin', '/usr/local/pgsql/bin'].find((p) =>
    existsSync(path.join(p, 'initdb')),
  )
if (!bin)
  throw new Error(
    'PostgreSQL não encontrado. Defina PG_BIN; não é instalado nenhum serviço automaticamente.',
  )
mkdirSync(local, { recursive: true, mode: 0o700 })
const run = (name, args, options = {}) => {
  const result = spawnSync(path.join(bin, name), args, { cwd: root, encoding: 'utf8', ...options })
  if (result.status !== 0)
    throw new Error(`${name}: ${result.stderr || result.stdout || 'falha de execução'}`)
  return result.stdout
}
const action = process.argv[2]
if (action === 'setup') {
  if (existsSync(data) || existsSync('.env'))
    throw new Error(
      'Já existe .env ou cluster local. Preservado. Use db:start ou configure a ligação existente.',
    )
  const appPassword = randomBytes(32).toString('hex')
  const ownerPassword = randomBytes(32).toString('hex')
  const pwfile = path.join(local, 'pg-owner-password')
  writeFileSync(pwfile, ownerPassword, { mode: 0o600 })
  run('initdb', [
    '-D',
    data,
    '-U',
    'ges_saude_owner',
    '--pwfile',
    pwfile,
    '--auth-host=scram-sha-256',
    '--auth-local=trust',
    '--encoding=UTF8',
    '--locale=C.UTF-8',
  ])
  writeFileSync(
    path.join(data, 'postgresql.auto.conf'),
    "listen_addresses = '127.0.0.1'\nport = 55439\nunix_socket_directories = '" +
      local.replaceAll("'", "''") +
      "'\n",
  )
  run('pg_ctl', ['-D', data, '-l', path.join(local, 'postgres.log'), '-w', 'start'])
  const sql = `CREATE ROLE ges_saude_app LOGIN PASSWORD '${appPassword}';\nCREATE DATABASE ges_saude OWNER ges_saude_app;\n`
  run(
    'psql',
    [
      '-h',
      local,
      '-p',
      '55439',
      '-U',
      'ges_saude_owner',
      '-d',
      'postgres',
      '-v',
      'ON_ERROR_STOP=1',
    ],
    { input: sql },
  )
  writeFileSync(
    '.env',
    `DATABASE_URL=postgresql://ges_saude_app:${appPassword}@127.0.0.1:55439/ges_saude\nPAYLOAD_SECRET=${randomBytes(48).toString('hex')}\nNEXT_PUBLIC_SERVER_URL=http://localhost:3000\nMEDIA_DIR=./storage/media\nALLOW_INDEXING=false\n`,
    { mode: 0o600 },
  )
  console.log(
    'PostgreSQL isolado iniciado em 127.0.0.1:55439. Papel da aplicação sem superutilizador. .env protegido criado; segredos não impressos.',
  )
} else if (['start', 'stop', 'status'].includes(action)) {
  if (!existsSync(data))
    throw new Error(
      'Cluster local inexistente. Execute db:setup ou forneça DATABASE_URL externo autorizado.',
    )
  const args = [
    '-D',
    data,
    ...(action === 'start'
      ? ['-l', path.join(local, 'postgres.log'), '-w']
      : action === 'stop'
        ? ['-m', 'fast', '-w']
        : []),
    action,
  ]
  const status = spawnSync(path.join(bin, 'pg_ctl'), ['-D', data, 'status'], { encoding: 'utf8' })
  if (status.status === 3 && action !== 'start') {
    console.log('PostgreSQL local parado. Dados preservados.')
    process.exit(0)
  }
  if (status.status === 0 && action === 'start') {
    console.log('PostgreSQL local já está em execução.')
    process.exit(0)
  }
  console.log(run('pg_ctl', args).trim())
} else throw new Error('Acção esperada: setup, start, stop ou status.')
