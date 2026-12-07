import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { receiveRegistration } from '../src/domains/enrollment/service'
import { enrollmentSession, handleEnrollmentHTTP } from '../src/domains/enrollment/http'
import { enrollmentActivationErrors, validateRegistration, registrationTransition } from '../src/domains/enrollment/rules'
import { processTestRegistrationNotification } from '../src/domains/relationship/notifications'
import { cleanEnrollmentFixture, createEnrollmentFixture, identity, isolated, syntheticActivation } from './enrollment-fixtures'
isolated()
const p = await getPayload({ config })
const results: { name: string; result: string }[] = []
const check = (name: string, value: unknown) => { assert.ok(value, name); results.push({ name, result: 'pass' }); console.log('PASS: ' + name) }
const reject = async (name: string, fn: () => Promise<unknown>, status?: number) => { if (status) await assert.rejects(fn, (e: unknown) => e instanceof Error && 'status' in e && e.status === status, name); else await assert.rejects(fn, name); results.push({ name, result: 'pass' }); console.log('PASS: ' + name) }
const f = await createEnrollmentFixture(p)
const users: number[] = []
try {
  const mkUser = async (data: { canHandleRequests?: boolean; canManageRegistrations?: boolean }) => { const u = await p.create({ collection: 'users', data: { name: 'UTILIZADOR SINTÉTICO', email: randomBytes(8).toString('hex') + '@example.invalid', password: randomBytes(32).toString('hex'), role: 'editor', ...data } }); users.push(u.id); return identity(u) }
  const editor = await mkUser({}), commercial = await mkUser({ canHandleRequests: true }), manager = await mkUser({ canManageRegistrations: true })
  await reject('Recolha desactivada', () => receiveRegistration(p, {}, 'disabled'), 503)
  check('Desactivada não persiste inscrição/outbox/buckets', (await p.count({ collection: 'registrations' })).totalDocs === 0 && (await p.count({ collection: 'notification-outbox' })).totalDocs === 0 && (await p.db.pool.query('SELECT count(*) FROM enrollment_rate_limits')).rows[0].count === '0')
  for (const u of [editor, commercial, manager]) await reject('Só administrador configura activação: ' + u.id, () => p.updateGlobal({ slug: 'enrollment-intake', user: u, overrideAccess: false, data: { enabled: true } }), 403)
  await reject('Activação incompleta', () => p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { enabled: true } }), 400)
  const approved = syntheticActivation(manager.id)
  for (const key of ['purposeApproval', 'privacyNotice', 'privacyVersion', 'retentionPolicy', 'operationalOwner', 'participationRules', 'confirmationRules', 'commercialConditions', 'securityApproved', 'operationsApproved'] as const) check('Gate de activação: ' + key, enrollmentActivationErrors({ ...approved, [key]: null }).length > 0)
  await reject('Responsável comercial não gere inscrições', () => p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { ...approved, operationalOwner: commercial.id } }), 400)
  await p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: approved })
  await reject('Aviso alterado exige versão nova', () => p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { privacyNotice: 'OUTRO AVISO SINTÉTICO' } }), 400)
  await reject('Lista de espera exige regras', () => p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { waitlistEnabled: true, waitlistRules: '' } }), 400)
  const valid = await f.submission()
  for (const [name, patch] of Object.entries({ nome: { name: 10 }, curto: { name: 'x' }, telefone: { phone: '123' }, email: { email: 'invalid' }, edicao: { edition: '1' }, aviso: { acknowledged: false }, condicoes: { conditionsAcknowledged: false }, bot: { website: 'bot' }, tamanho: { name: 'x'.repeat(121) }, controlo: { name: '\x00' }, estado: { status: 'confirmed' }, anexos: { attachment: 'document' }, origem: { origin: '/private' }, chave: { idempotencyKey: 'bad' } })) {
    check('Validação servidor: ' + name, (() => { try { validateRegistration({ ...valid, ...patch }); return false } catch { return true } })())
  }
  check('Telefone local normalizado', validateRegistration({ ...valid, phone: '900 000 001', email: 'UPPER@EXAMPLE.INVALID' }).phone === '+244900000001')
  check('E-mail normalizado', validateRegistration({ ...valid, email: 'UPPER@EXAMPLE.INVALID' }).email === 'upper@example.invalid')
  await reject('Aviso desactualizado', () => receiveRegistration(p, { ...valid, privacyVersion: 'obsolete' }, 'obsolete'), 409)
  await reject('Condições desactualizadas', () => receiveRegistration(p, { ...valid, conditionsVersion: 'obsolete' }, 'obsolete2'), 409)
  for (const [name, patch] of Object.entries({ privada: { visibility: 'private' as const, _status: 'draft' as const }, encerrada: { operationalState: 'closed' as const }, cancelada: { operationalState: 'cancelled' as const }, prazo: { registrationDeadline: f.date(-1) }, futura: { registrationOpensAt: f.date(1) }, lotada: { confirmedSeats: 1 } })) {
    const ed = await f.edition(patch)
    await reject('Edição indisponível: ' + name, async () => receiveRegistration(p, await f.submission(ed.id), name), 409)
  }
  const hidden = await f.edition()
  await p.update({ collection: 'courses', id: f.course.id, user: f.user, data: { visibility: 'private' } })
  await reject('Curso privado bloqueia API directa', async () => receiveRegistration(p, await f.submission(hidden.id), 'private-course'), 409)
  await p.update({ collection: 'courses', id: f.course.id, user: f.user, data: { visibility: 'public' } })
  await p.db.pool.query('DELETE FROM enrollment_rate_limits')
  const receipt = await receiveRegistration(p, valid, 'valid')
  check('Referência pública imprevisível', /^GS-I-[A-F0-9]{32}$/.test(receipt.reference))
  const row = (await p.find({ collection: 'registrations', depth: 0, where: { reference: { equals: receipt.reference } } })).docs[0]
  check('Recepção não confirma vaga', row.status === 'received' && (await p.findByID({ collection: 'course-editions', id: f.e.id, user: f.user })).registrationConfirmedSeats === 0)
  check('Curso determinado pelo servidor', row.course === f.course.id && row.edition === f.e.id)
  check('Aviso, retenção e condições preservados', row.privacyNotice === approved.privacyNotice && row.retentionPolicy === approved.retentionPolicy && Boolean(row.conditionsSnapshot))
  const repeated = await Promise.all([receiveRegistration(p, valid, 'repeat1'), receiveRegistration(p, valid, 'repeat2')])
  check('Reenvios concorrentes idempotentes', repeated.every(r => r.reference === receipt.reference && r.duplicate) && (await p.count({ collection: 'registrations' })).totalDocs === 1)
  await reject('Chave idempotente não aceita outro conteúdo', () => receiveRegistration(p, { ...valid, name: 'OUTRO CANDIDATO SINTÉTICO' }, 'conflict'), 409)
  await reject('Duplicado com chave nova exige revisão', () => receiveRegistration(p, { ...valid, idempotencyKey: randomBytes(20).toString('hex') }, 'duplicate'), 409)
  const otherEd = await f.edition({ capacity: null })
  const otherReceipt = await receiveRegistration(p, await f.submission(otherEd.id, { name: valid.name, phone: valid.phone, email: valid.email }), 'other-edition')
  check('Contacto pode participar noutra edição', otherReceipt.reference !== receipt.reference)
  for (const user of [undefined, editor, commercial]) {
    for (const depth of [0, 1, 2]) await reject('Dados privados: ' + user?.id + ' depth ' + depth, () => p.findByID({ collection: 'registrations', id: row.id, user, overrideAccess: false, depth }))
    await reject('Sem permissão para confirmar: ' + user?.id, () => p.update({ collection: 'registrations', id: row.id, user, overrideAccess: false, data: { status: 'confirmed' } }), 403)
  }
  await reject('Editor não atribui capacidade a si próprio', () => p.update({ collection: 'users', id: editor.id, user: editor, overrideAccess: false, data: { canManageRegistrations: true } }), 403)
  await reject('Sem configuração pública', () => p.findGlobal({ slug: 'enrollment-intake', overrideAccess: false }), 403)
  await reject('Criação pública directa recusada', () => p.create({ collection: 'registrations', overrideAccess: false, data: { name: 'SINTÉTICO', phone: valid.phone, edition: f.e.id } }), 403)
  await reject('Registo manual desligado', () => p.create({ collection: 'registrations', user: manager, overrideAccess: false, data: { name: 'SINTÉTICO', phone: valid.phone, edition: f.e.id } }), 403)
  await reject('Imutabilidade dos dados recebidos', () => p.update({ collection: 'registrations', id: row.id, user: manager, overrideAccess: false, data: { name: 'ALTERADO' } }), 400)
  await reject('Confirmação não salta análise/aceitação', () => p.update({ collection: 'registrations', id: row.id, user: manager, data: { status: 'confirmed' } }), 409)
  const edited = await p.update({ collection: 'registrations', id: row.id, user: manager, data: { status: 'reviewing', newNote: 'NOTA SINTÉTICA', notes: [], history: [] } })
  check('Histórico inviolável e notas acrescentadas', edited.history?.length === 3 && edited.notes?.length === 1 && edited.history[0].action === 'received')
  await reject('Responsável sem capacidade', () => p.update({ collection: 'registrations', id: row.id, user: manager, data: { assignedTo: commercial.id } }), 400)
  await reject('Lista de espera não activada', () => p.update({ collection: 'registrations', id: row.id, user: manager, data: { status: 'waitlisted' } }), 400)
  await p.update({ collection: 'registrations', id: row.id, user: manager, data: { status: 'accepted' } })
  await reject('Confirmação exige verificação explícita', () => p.update({ collection: 'registrations', id: row.id, user: manager, data: { status: 'confirmed', decisionReason: 'ENSaio' } }), 400)
  await reject('Confirmação exige fundamento', () => p.update({ collection: 'registrations', id: row.id, user: manager, data: { status: 'confirmed', confirmationAcknowledged: true } }), 400)
  const secondReceipt = await receiveRegistration(p, await f.submission(), 'second')
  const second = (await p.find({ collection: 'registrations', depth: 0, where: { reference: { equals: secondReceipt.reference } } })).docs[0]
  for (const status of ['reviewing', 'accepted'] as const) await p.update({ collection: 'registrations', id: second.id, user: manager, data: { status } })
  const confirm = (id: number) => p.update({ collection: 'registrations', id, user: manager, overrideAccess: false, data: { status: 'confirmed', decisionReason: 'ANÁLISE E CONDIÇÕES SINTÉTICAS VERIFICADAS', confirmationAcknowledged: true } })
  const race = await Promise.allSettled([confirm(row.id), confirm(second.id)])
  check('Última vaga: só uma confirmação concorrente', race.filter(r => r.status === 'fulfilled').length === 1)
  const winner = race[0].status === 'fulfilled' ? row.id : second.id
  const loser = winner === row.id ? second.id : row.id
  const full = await p.findByID({ collection: 'course-editions', id: f.e.id, user: f.user })
  check('Ocupação real e edição lotada', full.registrationConfirmedSeats === 1 && full.availability === 'full' && full.registrationSummary?.includes('Vagas disponíveis: 0'))
  await reject('Não ultrapassa lotação', () => confirm(loser), 409)
  const tampered = await p.update({ collection: 'course-editions', id: f.e.id, user: f.user, overrideAccess: false, data: { registrationConfirmedSeats: 99 } })
  check('Não permite adulterar contador V7', tampered.registrationConfirmedSeats === 1)
  const publicEd = await p.findByID({ collection: 'course-editions', id: f.e.id, depth: 0, overrideAccess: false })
  check('API pública não expõe contagens internas', publicEd.registrationConfirmedSeats === undefined && publicEd.confirmedSeats === undefined && publicEd.registrationSummary === undefined && publicEd.availability === 'full')
  await p.update({ collection: 'course-editions', id: f.e.id, user: f.user, data: { capacity: 2 } })
  await confirm(loser)
  await reject('Redução de capacidade abaixo das confirmações', () => p.update({ collection: 'course-editions', id: f.e.id, user: f.user, data: { capacity: 1 } }), 400)
  await reject('Edição com inscrições não é eliminável', () => p.delete({ collection: 'course-editions', id: f.e.id, user: f.user }), 409)
  await reject('Curso com inscrições não é eliminável', () => p.delete({ collection: 'courses', id: f.course.id, user: f.user }), 409)
  await p.update({ collection: 'registrations', id: winner, user: manager, data: { status: 'cancelled', decisionReason: 'CANCELAMENTO SINTÉTICO' } })
  check('Cancelamento liberta vaga transaccionalmente', (await p.findByID({ collection: 'course-editions', id: f.e.id, user: f.user })).registrationConfirmedSeats === 1)
  await reject('Cancelada é terminal', () => p.update({ collection: 'registrations', id: winner, user: manager, data: { status: 'reviewing' } }), 409)
  await reject('Participação não é automática nem anterior ao início', () => p.update({ collection: 'registrations', id: loser, user: manager, data: { participation: 'attended', decisionReason: 'SINTÉTICO' } }), 400)
  const out = (await p.find({ collection: 'notification-outbox', depth: 0, where: { registration: { equals: loser } } })).docs[0]
  check('Falha de notificação preserva inscrição', await processTestRegistrationNotification(p, out.id, { deliver: async () => { throw new Error('synthetic') } }) === 'failed' && (await p.findByID({ collection: 'registrations', id: loser })).status === 'confirmed')
  let delivered = 0
  const adapter = { deliver: async (m: { eventKey: string; registrationID: number; event: string; audience: string }) => { check('Notificação sem cópia de dados pessoais', Object.keys(m).sort().join(',') === 'audience,event,eventKey,registrationID'); delivered++ } }
  await processTestRegistrationNotification(p, out.id, adapter)
  await Promise.all([processTestRegistrationNotification(p, out.id, adapter), processTestRegistrationNotification(p, out.id, adapter)])
  check('Notificação não repetida', delivered === 1)
  const notesBefore = (await p.findByID({ collection: 'registrations', id: loser })).notes?.length || 0
  await Promise.all(['A', 'B'].map(s => p.update({ collection: 'registrations', id: loser, user: manager, data: { newNote: 'NOTA CONCORRENTE ' + s } })))
  check('Histórico e notas concorrentes preservados', (await p.findByID({ collection: 'registrations', id: loser })).notes?.length === notesBefore + 2)
  await p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { manualEnabled: true, manualApproval: 'AUTORIZAÇÃO SINTÉTICA PARA REGISTO EXTERNO' } })
  const manual = await p.create({ collection: 'registrations', user: manager, overrideAccess: false, data: { edition: otherEd.id, name: 'CANDIDATO MANUAL SINTÉTICO', phone: '+244900000003', origin: 'manual-whatsapp', externalAuthorization: 'AUTORIZAÇÃO SINTÉTICA RECEBIDA', newNote: 'NOTA INICIAL SINTÉTICA', privacyPresented: true, conditionsAcknowledged: true } })
  check('Registo manual autorizado com origem explícita', manual.status === 'received' && manual.origin === 'manual-whatsapp' && manual.history?.[0].actor === String(manager.id))
  check('Nota inicial de registo manual fica preservada', manual.notes?.[0]?.body === 'NOTA INICIAL SINTÉTICA')
  for (const status of ['reviewing', 'accepted'] as const) await p.update({ collection: 'registrations', id: manual.id, user: manager, data: { status } })
  await confirm(manual.id)
  check('Capacidade ilimitada permite confirmação', (await p.findByID({ collection: 'course-editions', id: otherEd.id, user: f.user })).registrationConfirmedSeats === 1)
  await p.update({ collection: 'users', id: manager.id, data: { canManageRegistrations: false } })
  await reject('Revogação do responsável bloqueia recepção', async () => receiveRegistration(p, await f.submission(otherEd.id), 'revoked'), 503)
  await p.update({ collection: 'users', id: manager.id, data: { canManageRegistrations: true } })
  await p.db.pool.query('DELETE FROM enrollment_rate_limits')
  const rateBody = await f.submission(otherEd.id)
  for (let i = 0; i < 6; i++) { try { await receiveRegistration(p, { ...rateBody, idempotencyKey: randomBytes(20).toString('hex') }, 'rate') } catch (e) { if (!(e instanceof Error && 'status' in e && e.status === 409)) throw e } }
  await reject('Limite persistente por contacto', () => receiveRegistration(p, rateBody, 'rate2'), 429)
  await p.db.pool.query('DELETE FROM enrollment_rate_limits')
  const session = enrollmentSession(new Request('http://localhost:3000/api/enrollment-intake'))
  const cookie = session.headers.get('set-cookie')!.split(';')[0]
  const http = (body: unknown, headers: Record<string, string> = {}) => handleEnrollmentHTTP(new Request('http://localhost:3000/api/enrollment-intake', { method: 'POST', headers: { Origin: 'http://localhost:3000', 'Content-Type': 'application/json', Cookie: cookie, ...headers }, body: JSON.stringify(body) }), p)
  check('Origem cruzada recusada', (await http({}, { Origin: 'https://evil.invalid' })).status === 403)
  check('Sem sessão válida recusado', (await http({}, { Cookie: '' })).status === 403)
  check('Cookie falsificado recusado', (await http({}, { Cookie: cookie.slice(0, -1) + 'z' })).status === 403)
  check('Corpo excessivo recusado', (await http({ name: 'x'.repeat(9000) })).status === 413)
  check('Formato inválido recusado', (await http({}, { 'Content-Type': 'text/plain' })).status === 415)
  const httpReceipt = await http(await f.submission(otherEd.id))
  const safe = await httpReceipt.json()
  check('HTTP só confirma após persistência', httpReceipt.status === 201 && safe.received && Object.keys(safe).sort().join(',') === 'duplicate,received,reference')
  await reject('Gestor não elimina dados pessoais', () => p.delete({ collection: 'registrations', id: winner, user: manager, overrideAccess: false }), 403)
  await reject('Eliminação exige evidência', () => p.delete({ collection: 'registrations', id: winner, user: f.user }), 403)
  await p.update({ collection: 'registrations', id: winner, user: f.user, data: { deletionApproved: true, deletionReason: 'FIM DO ENSAIO' } })
  await p.delete({ collection: 'registrations', id: winner, user: f.user })
  check('Eliminação remove outbox e mantém auditoria mínima', (await p.count({ collection: 'notification-outbox', where: { registration: { equals: winner } } })).totalDocs === 0 && (await p.db.pool.query('SELECT count(*) FROM enrollment_deletion_audit')).rows[0].count !== '0')
  const txBody = await f.submission(otherEd.id)
  const beforeTx = (await p.count({ collection: 'registrations' })).totalDocs
  const beforeOut = (await p.count({ collection: 'notification-outbox' })).totalDocs
  await p.db.pool.query('ALTER TABLE notification_outbox ADD CONSTRAINT synthetic_v7_failure CHECK(false) NOT VALID')
  try { await reject('Falha de persistência da outbox reverte inscrição', () => receiveRegistration(p, txBody, 'rollback')) }
  finally { await p.db.pool.query('ALTER TABLE notification_outbox DROP CONSTRAINT synthetic_v7_failure') }
  check('Rollback não deixa inscrição ou notificação parcial', (await p.count({ collection: 'registrations' })).totalDocs === beforeTx && (await p.count({ collection: 'notification-outbox' })).totalDocs === beforeOut)
  const firstBody = await f.submission(otherEd.id)
  const firstRace = await Promise.all([receiveRegistration(p, firstBody, 'new-race-a'), receiveRegistration(p, firstBody, 'new-race-b')])
  check('Primeiras submissões concorrentes criam apenas um registo', firstRace[0].reference === firstRace[1].reference && firstRace.filter(r => !r.duplicate).length === 1)
  await reject('Contacto partilhado com nome distinto exige revisão, sem fundir pessoas', () => receiveRegistration(p, { ...firstBody, name: 'OUTRA PESSOA SINTÉTICA', idempotencyKey: randomBytes(20).toString('hex') }, 'shared-contact'), 409)
  await reject('Gestor não pode forçar possível duplicado', () => p.create({ collection: 'registrations', user: manager, overrideAccess: false, data: { edition: otherEd.id, name: 'OUTRA PESSOA SINTÉTICA', phone: firstBody.phone, origin: 'manual-other', externalAuthorization: 'AUTORIZAÇÃO SINTÉTICA', privacyPresented: true, conditionsAcknowledged: true, duplicateReviewEvidence: 'REVISÃO SINTÉTICA' } }), 409)
  const reviewed = await p.create({ collection: 'registrations', user: f.user, overrideAccess: false, data: { edition: otherEd.id, name: 'OUTRA PESSOA SINTÉTICA', phone: firstBody.phone, origin: 'manual-other', externalAuthorization: 'AUTORIZAÇÃO SINTÉTICA', privacyPresented: true, conditionsAcknowledged: true, duplicateReviewEvidence: 'PESSOAS DIFERENTES — CONTACTO PARTILHADO, ENSAIO SINTÉTICO' } })
  check('Administrador documenta duplicado revisto sem fusão', reviewed.id !== manual.id && reviewed.history?.some(e => e.action === 'duplicate-reviewed'))
  await reject('Notas excessivas recusadas no servidor', () => p.update({ collection: 'registrations', id: reviewed.id, user: manager, data: { newNote: 'x'.repeat(2001) } }), 400)
  await p.update({ collection: 'registrations', id: reviewed.id, user: manager, data: { status: 'reviewing' } })
  await p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { waitlistEnabled: true, waitlistRules: 'REGRAS SINTÉTICAS — sem confirmação automática.' } })
  const waiting = await p.update({ collection: 'registrations', id: reviewed.id, user: manager, data: { status: 'waitlisted' } })
  check('Lista de espera apenas quando autorizada e sem vaga consumida', waiting.status === 'waitlisted' && (await p.findByID({ collection: 'course-editions', id: otherEd.id, user: f.user })).registrationConfirmedSeats === 1)
  await p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { waitlistEnabled: false } })
  const onlyAcademyOutbox = await p.find({ collection: 'notification-outbox', user: manager, overrideAccess: false, depth: 2, limit: 100 })
  check('Gestor de inscrições consulta só a outbox de inscrições', onlyAcademyOutbox.docs.length > 0 && onlyAcademyOutbox.docs.every(n => Boolean(n.registration) && !n.request))
  check('Comercial não consulta relações/outbox de formandos', (await p.find({ collection: 'notification-outbox', user: commercial, overrideAccess: false, depth: 2 })).totalDocs === 0)
  const managerRow = await p.findByID({ collection: 'registrations', id: reviewed.id, user: manager, overrideAccess: false })
  check('Campos técnicos HMAC não saem na API administrativa normal', managerRow.phoneHash === undefined && managerRow.emailHash === undefined && managerRow.idempotencyHash === undefined && managerRow.fingerprint === undefined)
  const ce = await f.edition({ capacity: 2 })
  const contenders: number[] = []
  for (const source of ['capacity-a', 'capacity-b']) {
    const rr = await receiveRegistration(p, await f.submission(ce.id), source)
    const rrDoc = (await p.find({ collection: 'registrations', depth: 0, where: { reference: { equals: rr.reference } } })).docs[0]
    contenders.push(rrDoc.id)
    for (const status of ['reviewing', 'accepted'] as const) await p.update({ collection: 'registrations', id: rrDoc.id, user: manager, data: { status } })
  }
  await Promise.allSettled([confirm(contenders[0]), confirm(contenders[1]), p.update({ collection: 'course-editions', id: ce.id, user: f.user, data: { capacity: 1 } })])
  const afterRace = await p.findByID({ collection: 'course-editions', id: ce.id, user: f.user })
  check('Redução de capacidade concorrente não causa sobrelotação', Number(afterRace.registrationConfirmedSeats) <= Number(afterRace.capacity) && Number(afterRace.registrationConfirmedSeats) >= 1)
  await p.update({ collection: 'course-editions', id: otherEd.id, user: f.user, data: { registrationOpensAt: f.date(-20), registrationDeadline: f.date(-3), startsAt: f.date(-2), endsAt: f.date(-1), operationalState: 'completed' } })
  const attended = await p.update({ collection: 'registrations', id: manual.id, user: manager, data: { participation: 'attended', decisionReason: 'PRESENÇA VERIFICADA EM ENSAIO SINTÉTICO' } })
  check('Participação efectiva tem operação explícita e auditada', attended.participation === 'attended' && attended.history?.at(-1)?.action === 'participation-recorded')
  const invalidHTTP = await http({ ...await f.submission(ce.id), phone: 'INVALIDO-SINTETICO' })
  check('Resposta de validação sanitizada', invalidHTTP.status === 400 && !JSON.stringify(await invalidHTTP.json()).includes('INVALIDO-SINTETICO'))
  for (let i = 0; i < 12; i++) await reject('Tentativa inválida conta no limite persistente ' + i, () => receiveRegistration(p, { ...valid, phone: 'INVALIDO' }, 'invalid-attempt-session'), 400)
  await reject('Limite por sessão abrange dados inválidos', () => receiveRegistration(p, { ...valid, phone: 'INVALIDO' }, 'invalid-attempt-session'), 429)
  await p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { enabled: false } })
  check('API desactivada recusa nova inscrição', (await http(await f.submission(otherEd.id))).status === 503)
  check('Tabela de transições distingue aceite e confirmação', registrationTransition('accepted', 'confirmed') && !registrationTransition('received', 'confirmed') && !registrationTransition('cancelled', 'confirmed'))
  await fs.writeFile('auditoria/2026-12-07-inscricoes/verificacoes/regras-v7.json', JSON.stringify({ syntheticOnly: true, externalDeliveries: 0, checks: results.length, results }, null, 2))
  console.log(results.length + ' verificações V7 aprovadas.')
} finally {
  await cleanEnrollmentFixture(p, f)
  for (const id of users.reverse()) await p.delete({ collection: 'users', id })
  await p.destroy()
}
