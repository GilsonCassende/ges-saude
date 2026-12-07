import type { Payload } from 'payload'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import { outboxContext } from './rules'
export interface NotificationAdapter {
  deliver: (message: {
    eventKey: string
    requestID: number
  }) => Promise<void>
}
// Não existe adaptador de produção. Só a base de ensaios aceita este executor.
export async function processTestNotification(payload: Payload, id: number, adapter: NotificationAdapter) {
  if (!['/ges_saude_relationship_test', '/ges_saude_enrollment_test'].includes(new URL(process.env.DATABASE_URL!).pathname))
    throw new Error('Adaptador de teste restrito à base isolada.')
  const transactionID = await payload.db.beginTransaction()
  if (!transactionID)
    throw new Error('Transacção indisponível.')
  const req = { transactionID }
  try {
    await (payload.db as unknown as PostgresAdapter).sessions[transactionID].db.execute(sql`SELECT pg_advisory_xact_lock(6061207)`)
    const row = await payload.findByID({ collection: 'notification-outbox', id, depth: 0, req, overrideAccess: true })
    if (!row.request || row.registration) throw new Error('Evento não comercial.')
    if (row.status === 'sent' || row.attempts >= 3) {
      await payload.db.commitTransaction(transactionID)
      return row.status
    }
    let status: 'sent' | 'failed' = 'sent'
    try {
      await adapter.deliver({ eventKey: `commercial-request:${row.request}`, requestID: Number(row.request) })
    }
    catch {
      status = 'failed'
    }
    await payload.update({ collection: 'notification-outbox', id, req, overrideAccess: true, context: { notificationToken: outboxContext }, data: { status, attempts: row.attempts + 1, lastCode: status === 'sent' ? 'test-delivered' : 'adapter-failed' } })
    await payload.db.commitTransaction(transactionID)
    return status
  }
  catch (e) {
    await payload.db.rollbackTransaction(transactionID)
    throw e
  }
}

// Mesmo outbox, transacções e limites; só existe adaptador sintético, sem fornecedor externo.
export async function processTestRegistrationNotification(payload: Payload, id: number, adapter: { deliver: (event: { eventKey: string; registrationID: number; event: string; audience: string }) => Promise<void> }) {
  if (new URL(process.env.DATABASE_URL!).pathname !== '/ges_saude_enrollment_test') throw new Error('Adaptador restrito à base isolada V7.')
  const transactionID = await payload.db.beginTransaction()
  if (!transactionID) throw new Error('Transacção indisponível.')
  const req = { transactionID }
  try {
    await (payload.db as unknown as PostgresAdapter).sessions[transactionID].db.execute(sql`SELECT id FROM notification_outbox WHERE id=${id} FOR UPDATE`)
    const row = await payload.findByID({ collection: 'notification-outbox', id, req, depth: 0, overrideAccess: true })
    if (!row.registration || !row.eventKey || !row.event || !row.audience || row.request) throw new Error('Evento não pertence a inscrições.')
    if (row.status === 'sent' || row.attempts >= 3) { await payload.db.commitTransaction(transactionID); return row.status }
    let status: 'sent' | 'failed' = 'sent'
    try { await adapter.deliver({ eventKey: row.eventKey, registrationID: Number(row.registration), event: row.event, audience: row.audience }) } catch { status = 'failed' }
    await payload.update({ collection: 'notification-outbox', id, req, overrideAccess: true, context: { notificationToken: outboxContext }, data: { status, attempts: row.attempts + 1, lastCode: status === 'sent' ? 'test-delivered' : 'adapter-failed' } })
    await payload.db.commitTransaction(transactionID)
    return status
  } catch (error) { await payload.db.rollbackTransaction(transactionID); throw error }
}
