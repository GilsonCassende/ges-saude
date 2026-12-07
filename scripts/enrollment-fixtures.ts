import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import type { Payload } from 'payload'
import type { CourseEdition, User } from '../src/payload-types'
import { conditionsVersion } from '../src/domains/enrollment/service'
export const isolated = () => assert.equal(new URL(process.env.DATABASE_URL!).pathname, '/ges_saude_enrollment_test', 'Escrita exclusivamente na base isolada V7.')
export const identity = (u: User) => ({ ...u, collection: 'users' as const })
export const syntheticActivation = (owner: number) => ({ enabled: true, purposeApproval: 'APROVAÇÃO SINTÉTICA — ENSAIO ISOLADO', privacyNotice: 'AVISO SINTÉTICO — Dados de ensaio. Não constitui política institucional aprovada.', privacyVersion: 'SYNTHETIC-V7-1', retentionPolicy: 'POLÍTICA SINTÉTICA — limpeza no fim do ensaio. Sem prazo jurídico presumido.', operationalOwner: owner, participationRules: 'REGRAS SINTÉTICAS — participação sujeita a análise administrativa.', confirmationRules: 'REGRAS SINTÉTICAS — confirmar apenas após análise e verificação das condições aplicáveis.', commercialConditions: 'CONDIÇÕES SINTÉTICAS — não é oferta comercial.', securityApproved: true, operationsApproved: true })
export async function createEnrollmentFixture(payload: Payload) {
  isolated()
  const suffix = randomBytes(6).toString('hex'), password = randomBytes(32).toString('hex')
  const admin = await payload.create({ collection: 'users', data: { name: 'ADMINISTRADOR SINTÉTICO V7', email: `v7-${suffix}@example.invalid`, password, role: 'admin' } })
  const user = identity(admin)
  const provenance = { sourceReference: 'FONTE SINTÉTICA V7', approvalEvidence: 'APROVAÇÃO EXCLUSIVAMENTE SINTÉTICA' }
  const course = await payload.create({ collection: 'courses', user, overrideAccess: false, data: { name: 'TESTE SINTÉTICO — Gestão de inscrições', slug: `sintetico-inscricoes-${suffix}`, summary: 'Programa exclusivamente sintético para ensaio isolado da gestão de inscrições.', description: 'Esta ficha é uma evidência técnica. Não constitui oferta comercial ou programa aprovado.', area: 'management', modalities: ['online'], visibility: 'public', approval: 'approved', _status: 'published', provenance } })
  const date = (days: number) => new Date(Date.now() + days * 86400000).toISOString()
  const base = { name: 'TESTE SINTÉTICO — Edição disponível', course: course.id, startsAt: date(30), endsAt: date(31), schedule: '09h00–12h00, Africa/Luanda (UTC+1)', modality: 'online' as const, location: 'Plataforma sintética de ensaio', trainers: [{ name: 'FORMADOR SINTÉTICO' }], registrationOpensAt: date(-10), registrationDeadline: date(29), investment: 0, registrationFee: 0, currency: 'AOA' as const, paymentTerms: 'CONDIÇÕES SINTÉTICAS — sem pagamento real.', participationTerms: 'PARTICIPAÇÃO SINTÉTICA — ensaio sem actividade formativa real.', cancellationPolicy: 'CANCELAMENTO SINTÉTICO — apenas teste.', capacity: 1, confirmedSeats: 0, operationalState: 'open' as const, approval: 'approved' as const, visibility: 'public' as const, _status: 'published' as const, provenance }
  const editionIDs: number[] = []
  const edition = async (data: Partial<CourseEdition> = {}) => { const e = await payload.create({ collection: 'course-editions', user, overrideAccess: false, data: { ...base, ...data } }); editionIDs.push(e.id); return e }
  const e = await edition()
  const submission = async (target = e.id, patch: Record<string, unknown> = {}) => {
    const s = await payload.findGlobal({ slug: 'enrollment-intake', depth: 0 })
    const ed = await payload.findByID({ collection: 'course-editions', id: target, depth: 0, user })
    const n = randomBytes(4).readUInt32BE() % 100000000
    return { name: 'CANDIDATO SINTÉTICO', phone: '+2449' + String(n).padStart(8, '0'), email: `synthetic-${randomBytes(5).toString('hex')}@example.invalid`, profession: '', institution: '', edition: target, privacyVersion: s.privacyVersion || '', conditionsVersion: conditionsVersion(ed, s), idempotencyKey: randomBytes(20).toString('hex'), acknowledged: true, conditionsAcknowledged: true, ...patch }
  }
  return { admin, user, course, e, edition, editionIDs, submission, password, date, provenance }
}
export async function cleanEnrollmentFixture(payload: Payload, f: Pick<Awaited<ReturnType<typeof createEnrollmentFixture>>, 'admin' | 'user' | 'course' | 'editionIDs'>) {
  isolated()
  const rows = await payload.find({ collection: 'registrations', depth: 0, limit: 1000, where: { course: { equals: f.course.id } } })
  for (const row of rows.docs) {
    if (!['cancelled', 'rejected', 'spam'].includes(row.status || '')) await payload.update({ collection: 'registrations', id: row.id, user: f.user, data: { status: 'cancelled', decisionReason: 'FIM DO ENSAIO SINTÉTICO' } })
    await payload.update({ collection: 'registrations', id: row.id, user: f.user, data: { deletionApproved: true, deletionReason: 'LIMPEZA SINTÉTICA AUTORIZADA' } })
    await payload.delete({ collection: 'registrations', id: row.id, user: f.user })
  }
  await payload.updateGlobal({ slug: 'enrollment-intake', data: { enabled: false, manualEnabled: false, waitlistEnabled: false, operationalOwner: null } })
  for (const id of f.editionIDs) await payload.delete({ collection: 'course-editions', id, user: f.user })
  await payload.delete({ collection: 'courses', id: f.course.id, user: f.user })
  await payload.delete({ collection: 'users', id: f.admin.id })
  await payload.db.pool.query('DELETE FROM enrollment_rate_limits')
}
