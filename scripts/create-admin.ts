import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
try {
  const existing = await payload.count({ collection: 'users', overrideAccess: true })
  if (existing.totalDocs > 0)
    throw new Error('Já existem utilizadores. Gerir contas com um administrador autenticado.')
  const input = createInterface({ input: stdin, output: stdout })
  const name = await input.question('Nome do administrador: ')
  const email = await input.question('E-mail administrativo: ')
  input.close()
  // Password lida sem eco; não há credenciais de fábrica nem ficheiros de password.
  if (!stdin.isTTY)
    throw new Error('Execute num terminal interactivo para introduzir a password com segurança.')
  stdout.write('Password (mínimo 16 caracteres, entrada oculta): ')
  const password = await new Promise<string>((resolve) => {
    let value = ''
    stdin.setRawMode(true)
    stdin.resume()
    const listener = (chunk: Buffer) => {
      for (const character of chunk.toString()) {
        if (character === '\u0003') process.exit(130)
        if (character === '\r' || character === '\n') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.off('data', listener)
          stdout.write('\n')
          resolve(value)
          return
        }
        if (character === '\u007f') value = value.slice(0, -1)
        else value += character
      }
    }
    stdin.on('data', listener)
  })
  if (password.length < 16) throw new Error('Password insuficiente.')
  await payload.create({
    collection: 'users',
    data: { name, email, password, role: 'admin' },
    overrideAccess: true,
  })
  console.log(
    'Administrador criado. Autentique-se em /admin. A password não foi guardada em ficheiro.',
  )
} finally {
  await payload.destroy()
}
process.exit(0)
