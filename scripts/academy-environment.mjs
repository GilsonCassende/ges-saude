import { spawn } from 'node:child_process'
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
const child = spawn(process.execPath, [...commands[action], ...process.argv.slice(3)], {
  stdio: 'inherit',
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
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
child.on('exit', (code, signal) => {
  console.log(`Ensaio ${action}: código=${code}; sinal=${signal ?? 'nenhum'}`)
  process.exit(code ?? 1)
})
