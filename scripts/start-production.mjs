import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const standalone = path.join(root, '.next/standalone')
await fs.access(path.join(standalone, 'server.js'))
await fs.cp(path.join(root, 'public'), path.join(standalone, 'public'), { recursive: true })
await fs.cp(path.join(root, '.next/static'), path.join(standalone, '.next/static'), {
  recursive: true,
})
// Não transportar ficheiros de ambiente para o artefacto standalone.
for (const name of await fs.readdir(standalone))
  if (name === '.env' || name.startsWith('.env.')) await fs.unlink(path.join(standalone, name))
// O servidor standalone muda o cwd: media persistente continua fora do build.
process.env.MEDIA_DIR = path.resolve(root, process.env.MEDIA_DIR || './storage/media')
process.env.HOSTNAME = process.env.GES_BIND_HOST || '127.0.0.1'
await import(pathToFileURL(path.join(standalone, 'server.js')).href)
