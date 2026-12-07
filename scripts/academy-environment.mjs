import { spawn } from 'node:child_process'
import { appendFileSync, writeFileSync } from 'node:fs'
process.loadEnvFile('.env')
const url = new URL(process.env.DATABASE_URL)
url.pathname = '/ges_saude_academy_test'
const commands = {
  migrate: ['node_modules/payload/bin.js', 'migrate'],
  integrate: ['--import', 'tsx', 'scripts/integrate-academy.ts'],
  access: ['--import', 'tsx', 'scripts/test-academy.ts'],
  start: ['scripts/start-production.mjs'],
  e2e: ['node_modules/@playwright/test/cli.js', 'test'],
  foundation: ['--import', 'tsx', 'scripts/test-access.ts'],
  institutional: ['--import', 'tsx', 'scripts/test-institutional-access.ts'],
  services: ['--import', 'tsx', 'scripts/test-services-access.ts'],
}
const action = process.argv[2]
if (!commands[action]) throw new Error('Acção de ensaio desconhecida.')
const startedAt = new Date().toISOString()
const forwardedSignals = []
const logFile = process.env.ACADEMY_LOG_FILE
if (logFile) writeFileSync(logFile, '', { mode: 0o600 })
const output = (data, error = false) => {
  if (logFile) appendFileSync(logFile, data)
  ;(error ? process.stderr : process.stdout).write(data)
}
const child = spawn(process.execPath, [...commands[action], ...process.argv.slice(3)], {
  stdio: logFile ? ['inherit', 'pipe', 'pipe'] : 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production',
    DATABASE_URL: url.href,
    ...(action === 'start'
      ? { PORT: '3000', NEXT_PUBLIC_SERVER_URL: 'http://localhost:3000' }
      : {}),
    TEST_BASE_URL: 'http://localhost:3000',
    AUDIT_CAPTURE_DIR: 'auditoria/2026-12-05-academia/capturas',
    PLAYWRIGHT_JSON_FILE:
      process.env.PLAYWRIGHT_JSON_FILE ||
      'auditoria/2026-12-05-academia/verificacoes/playwright-academia.json',
  },
})
child.stdout?.on('data', (data) => output(data))
child.stderr?.on('data', (data) => output(data, true))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  forwardedSignals.push(signal)
  child.kill(signal)
})
child.on('close', (code, signal) => {
  const exitCode = code ?? 1
  writeFileSync(process.env.ACADEMY_STATUS_FILE || `auditoria/2026-12-05-academia/verificacoes/processo-${action}.json`, JSON.stringify({ action, startedAt, finishedAt: new Date().toISOString(), childExitCode: code, childSignal: signal, forwardedSignals, wrapperExitCode: exitCode }, null, 2) + '\n')
  output(`Ensaio ${action}: código=${code}; sinal=${signal ?? 'nenhum'}\n`)
  process.exitCode = exitCode
})
