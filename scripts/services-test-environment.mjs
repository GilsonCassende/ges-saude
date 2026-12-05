import { spawn } from 'node:child_process'

// Usa o mesmo build/configuração; apenas a base de dados é uma cópia isolada.
process.loadEnvFile('.env')
const url = new URL(process.env.DATABASE_URL)
url.pathname = '/ges_saude_services_final_test'
const commands = {
  start: ['start'],
  e2e: ['exec', 'playwright', 'test'],
  foundation: ['test:access'],
  institutional: ['test:institutional-access'],
  services: ['test:services-access'],
}
const command = commands[process.argv[2]]
if (!command) throw new Error('Escolha um ensaio previsto para a cópia isolada.')
const args = process.argv[2] === 'e2e' ? [...command, ...process.argv.slice(3)] : command
const child = spawn('pnpm', args, {
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: url.href },
})
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
child.on('exit', (code, signal) => {
  console.log(`Processo de ensaio terminado: código=${code}, sinal=${signal ?? 'nenhum'}.`)
  process.exit(code ?? 1)
})
