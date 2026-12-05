import fs from 'node:fs/promises'
import path from 'node:path'

for (const name of await fs.readdir('.next/standalone')) {
  if (name === '.env' || name.startsWith('.env.'))
    await fs.unlink(path.join('.next/standalone', name))
}
const secrets = [process.env.PAYLOAD_SECRET]
if (process.env.DATABASE_URL) secrets.push(new URL(process.env.DATABASE_URL).password)
const forbidden = secrets.filter((value) => value && value.length >= 16)
async function inspect(directory) {
  for (const file of await fs.readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, file.name)
    if (file.isDirectory()) await inspect(target)
    else {
      const data = await fs.readFile(target)
      if (forbidden.some((value) => data.includes(Buffer.from(value))))
        throw new Error(`Segredo detectado num recurso público: ${target}. Valor não impresso.`)
    }
  }
}
await inspect('public')
await inspect('.next/static')
console.log('Standalone sem ficheiros .env. Segredos verificados ausentes dos recursos públicos.')
