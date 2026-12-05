export function getServerEnvironment() {
  const databaseURL = process.env.DATABASE_URL
  const secret = process.env.PAYLOAD_SECRET
  if (!databaseURL || !/^postgres(ql)?:\/\//.test(databaseURL))
    throw new Error('DATABASE_URL PostgreSQL é obrigatório. Consulte .env.example.')
  if (!secret || secret.length < 32)
    throw new Error('PAYLOAD_SECRET deve conter pelo menos 32 caracteres aleatórios.')
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const url = new URL(serverURL)
  if (
    process.env.NODE_ENV === 'production' &&
    !['localhost', '127.0.0.1'].includes(url.hostname) &&
    url.protocol !== 'https:'
  )
    throw new Error('Produção requer URL HTTPS.')
  return { databaseURL, secret, serverURL }
}
