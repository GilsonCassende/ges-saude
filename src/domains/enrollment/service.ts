import { randomBytes } from 'node:crypto'
import { APIError, type Payload, type PayloadRequest } from 'payload'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import { digest } from '../relationship/crypto'
import { canManageRegistrations, enrollmentActivationErrors, IntakeError, registrationContext, relationID, validateRegistration } from './rules'
import type { CourseEdition, EnrollmentIntake } from '../../payload-types'
export const transactionDB = async (req: Pick<PayloadRequest, 'payload' | 'transactionID'>) => {
  const id = await req.transactionID
  if (!id) throw new APIError('Operação exige transacção.', 503)
  return (req.payload.db as unknown as PostgresAdapter).sessions[id].db
}
export async function lockEdition(req: Pick<PayloadRequest, 'payload' | 'transactionID'>, id: number) {
  const db = await transactionDB(req)
  await db.execute(sql`SELECT pg_advisory_xact_lock(7071207, ${id}::integer)`)
  await db.execute(sql`SELECT id FROM course_editions WHERE id=${id} FOR UPDATE`)
}
export async function activeConfiguration(req: Pick<PayloadRequest, 'payload' | 'transactionID'>, manual = false) {
  const db = await transactionDB(req)
  await db.execute(sql`SELECT id FROM enrollment_intake FOR SHARE`)
  const s = await req.payload.findGlobal({ slug: 'enrollment-intake', depth: 0, req, overrideAccess: true })
  if (enrollmentActivationErrors(s, manual).length) throw new IntakeError(503, 'disabled')
  const owner = relationID(s.operationalOwner)
  await db.execute(sql`SELECT id FROM users WHERE id=${owner} FOR SHARE`)
  const u = await req.payload.findByID({ collection: 'users', id: owner, depth: 0, req, overrideAccess: true })
  if (!canManageRegistrations({ ...u, collection: 'users' })) throw new IntakeError(503, 'disabled')
  return s
}
export type ConditionEdition = Pick<CourseEdition, 'id' | 'course' | 'participationTerms' | 'cancellationPolicy' | 'paymentTerms' | 'investment' | 'registrationFee' | 'currency' | 'startsAt' | 'endsAt' | 'schedule' | 'location' | 'modality' | 'trainers'>
export function conditionsSnapshot(e: ConditionEdition, s: EnrollmentIntake) {
  return JSON.stringify({ edition: e.id, course: relationID(e.course), participation: e.participationTerms, cancellation: e.cancellationPolicy, payment: e.paymentTerms, investment: e.investment, fee: e.registrationFee, currency: e.currency, startsAt: e.startsAt, endsAt: e.endsAt, schedule: e.schedule, location: e.location, modality: e.modality, trainers: e.trainers?.map(t => ({ name: t.name, biography: t.biography })), participationRules: s.participationRules, confirmationRules: s.confirmationRules, commercialConditions: s.commercialConditions })
}
export const conditionsVersion = (e: ConditionEdition, s: EnrollmentIntake) => digest('registration-conditions:' + conditionsSnapshot(e, s))
export async function availableEdition(req: Pick<PayloadRequest, 'payload' | 'transactionID'>, id: number) {
  const e = await req.payload.findByID({ collection: 'course-editions', id, depth: 0, draft: false, req, overrideAccess: true }).catch(() => null)
  if (!e || e._status !== 'published' || e.visibility !== 'public' || e.approval !== 'approved' || e.availability !== 'window') throw new IntakeError(409, 'unavailable')
  const db = await transactionDB(req)
  await db.execute(sql`SELECT id FROM courses WHERE id=${relationID(e.course)} FOR SHARE`)
  const c = await req.payload.findByID({ collection: 'courses', id: relationID(e.course), depth: 0, draft: false, req, overrideAccess: true }).catch(() => null)
  if (!c || c._status !== 'published' || c.visibility !== 'public' || c.approval !== 'approved') throw new IntakeError(409, 'unavailable')
  const counts = await db.execute(sql`SELECT confirmed_seats,registration_confirmed_seats FROM course_editions WHERE id=${id}`)
  return { ...e, confirmedSeats: Number(counts.rows[0]?.confirmed_seats || 0), registrationConfirmedSeats: Number(counts.rows[0]?.registration_confirmed_seats || 0) }
}
// Índices e contagem efectivos, dentro do bloqueio da edição. O contador legado V5 é preservado.
export async function occupancy(req: Pick<PayloadRequest, 'payload' | 'transactionID'>, edition: number) {
  const db = await transactionDB(req)
  const r = await db.execute(sql`SELECT count(*)::integer AS count FROM registrations WHERE edition_id=${edition} AND status='confirmed'`)
  return Number(r.rows[0]?.count || 0)
}
export function contactHashes(d: { phone: string; email: string; name: string }, edition: number) {
  return { phoneHash: digest('registration-phone:' + d.phone), emailHash: d.email ? digest('registration-email:' + d.email) : null,
    candidateHash: digest('registration-person:' + edition + ':' + d.name.toLocaleLowerCase('pt-AO').replace(/\s+/g, ' ') + ':' + d.phone + ':' + d.email) }
}
export async function consumeEnrollmentRate(payload: Payload, source: string, phone?: string) {
  const limits = phone ? [{ key: 'contact:' + phone, max: 6, minutes: 15 }] : [{ key: 'browser:' + source, max: 12, minutes: 15 }, { key: 'global', max: 240, minutes: 10 }]
  for (const l of limits) {
    const window = new Date(Math.floor(Date.now() / (l.minutes * 60000)) * l.minutes * 60000)
    const r = await payload.db.pool.query('INSERT INTO enrollment_rate_limits (key,window_start,count) VALUES ($1,$2,1) ON CONFLICT (key,window_start) DO UPDATE SET count=enrollment_rate_limits.count+1 RETURNING count', [digest(l.key), window])
    if (Number(r.rows[0].count) > l.max) throw new IntakeError(429, 'limited')
  }
  await payload.db.pool.query("DELETE FROM enrollment_rate_limits WHERE window_start < now() - interval '30 minutes'")
}
export async function receiveRegistration(payload: Payload, input: unknown, source: string) {
  // A configuração é consultada antes de validar/gravar dados pessoais ou buckets.
  const initial = await payload.findGlobal({ slug: 'enrollment-intake', depth: 0, overrideAccess: true })
  if (enrollmentActivationErrors(initial).length) throw new IntakeError(503, 'disabled')
  await consumeEnrollmentRate(payload, source)
  const d = validateRegistration(input)
  await consumeEnrollmentRate(payload, source, d.phone)
  const idempotencyHash = digest('registration-idempotency:' + d.idempotencyKey)
  const { idempotencyKey: _key, website: _trap, ...body } = d
  void _key; void _trap
  const fingerprint = digest('registration-body:' + JSON.stringify(body))
  const transactionID = await payload.db.beginTransaction()
  if (!transactionID) throw new IntakeError(503, 'unavailable')
  const req = { transactionID, payload }
  try {
    const s = await activeConfiguration(req)
    // Chave global por submissão; depois bloqueio por edição. Não serializa todo o catálogo.
    const db = await transactionDB(req)
    await db.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${idempotencyHash}, 707))`)
    const existing = await payload.find({ collection: 'registrations', req, depth: 0, overrideAccess: true, limit: 1, where: { idempotencyHash: { equals: idempotencyHash } } })
    if (existing.docs.length) {
      const prior = existing.docs[0]
      if (prior.fingerprint !== fingerprint) throw new IntakeError(409, 'conflict')
      await payload.db.commitTransaction(transactionID)
      return { reference: prior.reference!, duplicate: true }
    }
    await lockEdition(req, d.edition)
    const e = await availableEdition(req, d.edition)
    if (s.privacyVersion !== d.privacyVersion) throw new IntakeError(409, 'notice-updated', 'acknowledged')
    if (conditionsVersion(e, s) !== d.conditionsVersion) throw new IntakeError(409, 'conditions-updated', 'conditionsAcknowledged')
    // Limite por contacto apenas para novos pedidos; reenvios técnicos não o consomem.
    const record = await payload.create({ collection: 'registrations', req, overrideAccess: true, context: { registrationToken: registrationContext }, data: {
      name: d.name, phone: d.phone, email: d.email, profession: d.profession, institution: d.institution, edition: d.edition,
      course: relationID(e.course), origin: 'website', reference: 'GS-I-' + randomBytes(16).toString('hex').toUpperCase(),
      receivedAt: new Date().toISOString(), status: 'received', privacyVersion: s.privacyVersion!, privacyNotice: s.privacyNotice!, retentionPolicy: s.retentionPolicy!,
      conditionsVersion: d.conditionsVersion, conditionsSnapshot: conditionsSnapshot(e, s), assignedTo: relationID(s.operationalOwner),
      idempotencyHash, fingerprint, ...contactHashes(d, d.edition),
    } })
    await payload.db.commitTransaction(transactionID)
    return { reference: record.reference!, duplicate: false }
  } catch (error) { await payload.db.rollbackTransaction(transactionID); throw error }
}
