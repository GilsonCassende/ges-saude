import { randomBytes, timingSafeEqual } from 'node:crypto'
import type { Payload } from 'payload'
import { digest } from '../relationship/crypto'
import { IntakeError } from './rules'
import { receiveRegistration } from './service'
const cookieName = 'gs-enrollment-session'
const expectedOrigin = () => new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').origin
const response = (body: object, status: number, headers?: Record<string, string>) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
function validSession(request: Request) {
  const raw = request.headers.get('cookie')?.split(';').map(s => s.trim()).find(s => s.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
  if (!raw || !/^[a-f0-9]{48}\.[0-9]{13}\.[a-f0-9]{64}$/.test(raw)) return null
  const [nonce, at, signature] = raw.split('.')
  const age = Date.now() - Number(at)
  if (age < 0 || age > 86400000) return null
  const actual = digest('enrollment-session:' + nonce + '.' + at)
  return timingSafeEqual(Buffer.from(signature), Buffer.from(actual)) ? nonce : null
}
export function enrollmentSession(request: Request) {
  // Mesmo site; token de sessão não contém identidade. Nunca confiar em cabeçalhos de IP/proxy.
  if (request.headers.get('sec-fetch-site') === 'cross-site') return response({ ready: false }, 403)
  const nonce = validSession(request) || randomBytes(24).toString('hex')
  const content = nonce + '.' + Date.now()
  return response({ ready: true }, 200, { 'Set-Cookie': `${cookieName}=${content}.${digest('enrollment-session:' + content)}; HttpOnly; SameSite=Strict; Path=/api/enrollment-intake; Max-Age=86400${expectedOrigin().startsWith('https:') ? '; Secure' : ''}` })
}
export async function handleEnrollmentHTTP(request: Request, payload: Payload) {
  try {
    if (request.headers.get('origin') !== expectedOrigin()) throw new IntakeError(403, 'origin')
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') throw new IntakeError(415, 'invalid')
    const session = validSession(request)
    if (!session) throw new IntakeError(403, 'session')
    if (Number(request.headers.get('content-length') || 0) > 8192) throw new IntakeError(413, 'too-large')
    const reader = request.body?.getReader()
    if (!reader) throw new IntakeError(400, 'invalid')
    const chunks: Uint8Array[] = []; let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 8192) { await reader.cancel(); throw new IntakeError(413, 'too-large') }
      chunks.push(value)
    }
    const result = await receiveRegistration(payload, JSON.parse(Buffer.concat(chunks).toString('utf8')), session)
    return response({ received: true, ...result }, 201)
  } catch (error) {
    const e = error instanceof IntakeError ? error : new IntakeError(error instanceof SyntaxError ? 400 : error instanceof Error && 'status' in error && error.status === 409 ? 409 : 503, 'unavailable')
    const messages: Record<string, string> = {
      disabled: 'As inscrições públicas estão desactivadas. Utilize os canais de informação.',
      'notice-updated': 'O aviso de privacidade foi actualizado. Recarregue a página e reveja o aviso.',
      'conditions-updated': 'As condições foram actualizadas. Recarregue a página e reveja as condições.',
      limited: 'Aguarde antes de voltar a tentar ou utilize os canais de informação.',
      conflict: 'Não foi possível concluir esta submissão. Recarregue a página ou utilize o canal institucional.',
    }
    return response({ received: false, code: e.code, field: e.field, message: messages[e.code] || 'Não foi possível concluir a inscrição automaticamente. Verifique os dados e a disponibilidade ou utilize o canal institucional.' }, e.status)
  }
}
