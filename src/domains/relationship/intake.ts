import { randomBytes } from 'node:crypto'
import { digest } from './crypto'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import { activationErrors, canHandle, intakeContext, IntakeError, requestTypes, validateSubmission, type RequestKind } from './rules'
import type { CommercialIntake } from '../../payload-types'
export async function getActivation(payload: Payload, kind: RequestKind) {
  const settings = await payload.findGlobal({ slug: 'commercial-intake', depth: 0, overrideAccess: true })
  return settings[kind]
}
export async function receiveRequest(payload: Payload, input: unknown, sourceKey: string) {
  // Consulta do interruptor antecede validação/persistência de quaisquer dados pessoais.
  const kind = input && typeof input === 'object' && !Array.isArray(input) ? (input as {
    kind?: unknown
  }).kind : null
  if (!requestTypes.some(t => t.value === kind))
    throw new IntakeError(400, 'invalid')
  const settings = await getActivation(payload, kind as RequestKind)
  if (activationErrors(settings).length)
    throw new IntakeError(503, 'disabled')
  const d = validateSubmission(input)
  if (d.service) {
    const r = await payload.find({ collection: 'services', overrideAccess: false, depth: 0, limit: 1, where: { id: { equals: Number(d.service) } }, select: { name: true } })
    if (!r.docs.length)
      throw new IntakeError(400, 'invalid')
  }
  if (d.kind === 'consulting' && !d.service && !d.area)
    throw new IntakeError(400, 'invalid')
  const idempotencyHash = digest(d.idempotencyKey)
  const { idempotencyKey: _key, website: _trap, ...body } = d
  void _key
  void _trap
  const fingerprint = digest(JSON.stringify(body))
  const transactionID = await payload.db.beginTransaction()
  if (!transactionID)
    throw new IntakeError(503, 'unavailable')
  const db = (payload.db as unknown as PostgresAdapter).sessions[transactionID].db
  const req = { transactionID }
  try {
    // Bloqueio transaccional comum: serializa recepções e evita duplicados entre instâncias.
    await db.execute(sql`SELECT pg_advisory_xact_lock(6061206)`)
    await db.execute(sql`SELECT id FROM commercial_intake FOR SHARE`)
    const current = await payload.findGlobal({ slug: 'commercial-intake', depth: 0, req, overrideAccess: true })
    const active = current[d.kind] as NonNullable<CommercialIntake[RequestKind]>
    if (activationErrors(active).length)
      throw new IntakeError(503, 'disabled')
    if (d.privacyVersion !== active.privacyVersion)
      throw new IntakeError(409, 'notice-updated', 'acknowledged')
    const ownerID = typeof active.operationalOwner === 'object' ? active.operationalOwner?.id : active.operationalOwner
    await db.execute(sql`SELECT id FROM users WHERE id = ${ownerID} FOR SHARE`)
    const owner = await payload.findByID({ collection: 'users', id: ownerID!, depth: 0, req, overrideAccess: true })
    if (!canHandle({ ...owner, collection: 'users' }))
      throw new IntakeError(503, 'disabled')
    const duplicate = await payload.find({ collection: 'commercial-requests', req, overrideAccess: true, depth: 0, limit: 1, where: { or: [{ idempotencyHash: { equals: idempotencyHash } }, { and: [{ fingerprint: { equals: fingerprint } }, { receivedAt: { greater_than: new Date(Date.now() - 86400000).toISOString() } }] }] } })
    if (duplicate.docs.length) {
      const prior = duplicate.docs[0]
      if (prior.idempotencyHash === idempotencyHash && prior.fingerprint !== fingerprint)
        throw new IntakeError(409, 'conflict')
      await payload.db.commitTransaction(transactionID)
      return { reference: prior.reference, duplicate: true }
    }
    const key = digest(sourceKey)
    const window = new Date(Math.floor(Date.now() / 600000) * 600000).toISOString()
    const rate = await db.execute(sql`INSERT INTO commercial_rate_limits (key, window_start, count) VALUES (${key},${window},1) ON CONFLICT (key, window_start) DO UPDATE SET count=commercial_rate_limits.count+1 RETURNING count`)
    if (Number(rate.rows[0]?.count) > 5) {
      await payload.db.commitTransaction(transactionID)
      throw new IntakeError(429, 'limited')
    }
    await db.execute(sql`DELETE FROM commercial_rate_limits WHERE window_start < now() - interval '20 minutes'`)
    const reference = 'GS-' + randomBytes(12).toString('hex').toUpperCase()
    const record = await payload.create({
      collection: 'commercial-requests', req, overrideAccess: true, context: { intakeToken: intakeContext }, data: {
        ...body, kind: d.kind, message: d.message, status: 'received', service: d.service ? Number(d.service) : undefined, reference, idempotencyHash, fingerprint, receivedAt: new Date().toISOString(),
        privacyVersion: active.privacyVersion!, privacyNotice: active.privacyNotice!, retentionPolicy: active.retentionPolicy!, assignedTo: typeof active.operationalOwner === 'object' ? active.operationalOwner?.id : active.operationalOwner,
      }
    })
    // Apenas referência: os dados pessoais não são copiados para notificações.
    await payload.create({ collection: 'notification-outbox', req, overrideAccess: true, context: { notificationToken: intakeContext }, data: { request: record.id, status: 'pending', attempts: 0, lastCode: 'disabled' } })
    await payload.db.commitTransaction(transactionID)
    return { reference, duplicate: false }
  }
  catch (error) {
    await payload.db.rollbackTransaction(transactionID)
    throw error
  }
}
export async function handleIntakeHTTP(request: Request, payload: Payload, sourceKey = 'shared-untrusted-network') {
  const respond = (body: object, status: number) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    const expected = new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').origin
    if (request.headers.get('origin') !== expected)
      throw new IntakeError(403, 'origin')
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
      throw new IntakeError(415, 'invalid')
    if (Number(request.headers.get('content-length') || 0) > 16384)
      throw new IntakeError(413, 'too-large')
    const reader = request.body?.getReader()
    if (!reader)
      throw new IntakeError(400, 'invalid')
    let size = 0
    const chunks: Uint8Array[] = []
    while (true) {
      const { done, value } = await reader.read()
      if (done)
        break
      size += value.byteLength
      if (size > 16384) {
        await reader.cancel()
        throw new IntakeError(413, 'too-large')
      }
      chunks.push(value)
    }
    const input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    // Não confiar em X-Forwarded-For/Real-IP: bucket partilhado conservador até proxy aprovado.
    return respond({ received: true, ...await receiveRequest(payload, input, sourceKey) }, 201)
  }
  catch (error) {
    const e = error instanceof IntakeError ? error : new IntakeError(error instanceof SyntaxError ? 400 : 503, 'unavailable')
    return respond({ received: false, code: e.code, field: e.field, message: e.code === 'notice-updated' ? 'O aviso de privacidade foi actualizado. Recarregue a página e reveja o aviso antes de enviar.' : e.code === 'disabled' ? 'A recepção por formulário está desactivada. Utilize os contactos directos.' : e.code === 'limited' ? 'Aguarde antes de tentar novamente.' : 'Não foi possível receber o pedido. Verifique os dados ou utilize os contactos directos.' }, e.status)
  }
}
