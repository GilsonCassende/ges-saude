import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { receiveRequest, handleIntakeHTTP } from '../src/domains/relationship/intake'
import { requestTypes, validateSubmission, canTransition } from '../src/domains/relationship/rules'
import { digest } from '../src/domains/relationship/crypto'
import { processTestNotification } from '../src/domains/relationship/notifications'
import { normalizePhone, telephoneLink, whatsappLink, contactMessages, serviceMessage, courseMessage, safeExternalURL, scheduleLines } from '../src/domains/relationship/contacts'
assert.ok(['/ges_saude_relationship_test', '/ges_saude_enrollment_test'].includes(new URL(process.env.DATABASE_URL!).pathname), 'Escrita apenas na base isolada.')
const payload = await getPayload({ config })
const results: {
  name: string
  result: string
}[] = []
const check = (name: string, condition: unknown) => { assert.ok(condition, name); results.push({ name, result: 'pass' }) }
const reject = async (name: string, fn: () => unknown) => { await assert.rejects(async () => fn(), name); results.push({ name, result: 'pass' }) }
const userIDs: number[] = []
const initial = await payload.findGlobal({ slug: 'institution', depth: 0, draft: true })
const settingsBefore = await payload.findGlobal({ slug: 'commercial-intake', depth: 0 })
const base = (kind = 'general') => ({ kind, name: 'TESTE SINTÉTICO', email: 'synthetic@example.invalid', institution: 'ENTIDADE SINTÉTICA', subject: 'Ensaio isolado', message: 'Mensagem exclusivamente sintética para teste.', area: 'Qualidade', partnershipType: 'Cooperação sintética', origin: '/contactos', acknowledged: true, privacyVersion: 'synthetic-v1', idempotencyKey: randomBytes(20).toString('hex') })
try {
  check('Normalização internacional', normalizePhone('+244 (932) 696-664') === '244932696664')
  for (const bad of ['javascript:alert(1)', '123', '+00012345678', {}, '+244932696664?x=1'])
    check('Telefone inválido recusado ' + String(bad), normalizePhone(bad) === null)
  check('tel exacto', telephoneLink(initial.phone) === 'tel:+244932696664')
  check('WhatsApp exacto e codificação', whatsappLink(initial.whatsapp, contactMessages.consulting) === `https://wa.me/244932696664?text=${encodeURIComponent(contactMessages.consulting)}`)
  check('Mensagem de serviço', decodeURIComponent(whatsappLink(initial.whatsapp, serviceMessage('Qualidade & Gestão'))!).includes('Qualidade & Gestão'))
  check('Mensagem de curso/edição', courseMessage('CURSO SINTÉTICO', 'EDIÇÃO SINTÉTICA').includes('EDIÇÃO SINTÉTICA'))
  check('Protocolos e credenciais recusados', safeExternalURL('javascript:alert(1)') === null && safeExternalURL('https://u:p@example.invalid') === null && safeExternalURL('http://example.invalid') === null)
  check('Horário oficial', scheduleLines(initial.hours || [])[0] === 'Segunda-feira a sábado — 08h00 às 20h00.')
  for (const row of requestTypes)
    await reject('Recepção desactivada ' + row.value, () => receiveRequest(payload, base(row.value), 'disabled'))
  check('Sem persistência quando desactivado', (await payload.count({ collection: 'commercial-requests' })).totalDocs === 0 && (await payload.count({ collection: 'notification-outbox' })).totalDocs === 0)
  const admin = await payload.create({ collection: 'users', data: { name: 'ADMIN SINTÉTICO', email: `admin-${randomBytes(6).toString('hex')}@example.invalid`, password: randomBytes(32).toString('hex'), role: 'admin' } })
  userIDs.push(admin.id)
  const editor = await payload.create({ collection: 'users', data: { name: 'EDITOR SINTÉTICO', email: `editor-${randomBytes(6).toString('hex')}@example.invalid`, password: randomBytes(32).toString('hex'), role: 'editor' } })
  userIDs.push(editor.id)
  const handler = await payload.create({ collection: 'users', data: { name: 'COMERCIAL SINTÉTICO', email: `commercial-${randomBytes(6).toString('hex')}@example.invalid`, password: randomBytes(32).toString('hex'), role: 'editor', canHandleRequests: true } })
  userIDs.push(handler.id)
  const a = { ...admin, collection: 'users' as const }, e = { ...editor, collection: 'users' as const }, h = { ...handler, collection: 'users' as const }
  await reject('Editor não atribui capacidade a si próprio', () => payload.update({ collection: 'users', id: editor.id, user: e, overrideAccess: false, data: { canHandleRequests: true } }))
  for (const t of requestTypes)
    await reject('Activação incompleta ' + t.value, () => payload.updateGlobal({ slug: 'commercial-intake', user: a, overrideAccess: false, data: { [t.value]: { enabled: true } } }))
  const approved = { enabled: true, purposeApproval: 'APROVAÇÃO SINTÉTICA — APENAS TESTE', privacyNotice: 'AVISO SINTÉTICO — NÃO É POLÍTICA DA GES-SAÚDE.', privacyVersion: 'synthetic-v1', retentionPolicy: 'RETENÇÃO SINTÉTICA — NÃO ACTIVA ELIMINAÇÃO AUTOMÁTICA.', operationalOwner: handler.id, approvedChannel: 'PAINEL SINTÉTICO', securityApproved: true, operationsApproved: true }
  for (const t of requestTypes)
    await payload.updateGlobal({ slug: 'commercial-intake', user: a, overrideAccess: false, data: { [t.value]: approved } })
  await reject('Texto de aviso alterado exige nova versão', () => payload.updateGlobal({ slug: 'commercial-intake', user: a, overrideAccess: false, data: { general: { ...approved, privacyNotice: 'OUTRO AVISO SINTÉTICO' } } }))
  await reject('Formulário com aviso antigo não é recebido', () => receiveRequest(payload, { ...base(), privacyVersion: 'obsolete-synthetic' }, 'obsolete'))
  for (const [name, patch] of Object.entries({ tipo: { kind: 'unknown' }, nome: { name: 1 }, tamanho: { message: 'x'.repeat(3001) }, canal: { email: '', phone: '' }, email: { email: 'invalid' }, telefone: { email: '', phone: '123' }, participantes: { participants: -1 }, aviso: { acknowledged: false }, bot: { website: 'filled' }, extra: { status: 'resolved' }, origem: { origin: 'https://evil.invalid' }, chave: { idempotencyKey: 'short' }, referencia: { service: 'bad' } }))
    await reject('Validação ' + name, () => validateSubmission({ ...base(), ...patch }))
  await reject('Serviço inexistente', () => receiveRequest(payload, { ...base('consulting'), service: '999999999' }, 'invalid'))
  await reject('Formação sem área', () => receiveRequest(payload, { ...base('tailored'), area: '' }, 'invalid'))
  await reject('Parceria sem tipo', () => receiveRequest(payload, { ...base('partnership'), partnershipType: '' }, 'invalid'))
  await reject('Geral sem assunto', () => receiveRequest(payload, { ...base(), subject: '' }, 'invalid'))
  const beforeFailure = (await payload.count({ collection: 'commercial-requests' })).totalDocs
  await payload.db.pool.query('ALTER TABLE notification_outbox ADD CONSTRAINT synthetic_v6_failure CHECK (false) NOT VALID')
  try {
    await reject('Falha de outbox reverte transacção', () => receiveRequest(payload, { ...base(), subject: 'Falha transaccional sintética' }, 'rollback'))
  }
  finally {
    await payload.db.pool.query('ALTER TABLE notification_outbox DROP CONSTRAINT synthetic_v6_failure')
  }
  check('Sem recepção parcial após falha', (await payload.count({ collection: 'commercial-requests' })).totalDocs === beforeFailure)
  const valid = base()
  const receipt = await receiveRequest(payload, valid, 'valid')
  check('Referência não previsível', /^GS-[A-F0-9]{24}$/.test(receipt.reference))
  const again = await receiveRequest(payload, valid, 'valid')
  check('Idempotência', again.reference === receipt.reference && again.duplicate)
  const dup = await receiveRequest(payload, { ...valid, idempotencyKey: randomBytes(20).toString('hex') }, 'valid')
  check('Prevenção de duplicados', dup.reference === receipt.reference)
  await reject('Mesma chave com conteúdo distinto', () => receiveRequest(payload, { ...valid, message: 'Outra mensagem sintética e diferente.' }, 'valid'))
  const concurrent = base('tailored')
  const pair = await Promise.all([receiveRequest(payload, concurrent, 'concurrent'), receiveRequest(payload, concurrent, 'concurrent')])
  check('Concorrência sem duplicados', pair[0].reference === pair[1].reference)
  for (const kind of ['consulting', 'partnership'])
    await receiveRequest(payload, base(kind), 'kind-' + kind)
  check('Quatro finalidades persistidas', (await payload.count({ collection: 'commercial-requests' })).totalDocs === 4)
  const d = (await payload.find({ collection: 'commercial-requests', where: { reference: { equals: receipt.reference } }, depth: 0 })).docs[0]
  check('Aviso e retenção preservados', d.privacyVersion === 'synthetic-v1' && d.privacyNotice === approved.privacyNotice && d.retentionPolicy === approved.retentionPolicy)
  for (const user of [undefined, e])
    for (const depth of [0, 1, 2])
      await reject('Pedido privado ' + String(user?.role) + ' depth=' + depth, () => payload.findByID({ collection: 'commercial-requests', id: d.id, user, overrideAccess: false, depth }))
  for (const collection of ['notification-outbox'] as const)
    for (const user of [undefined, e])
      await reject('Outbox privada ' + String(user?.role), () => payload.find({ collection, user, overrideAccess: false }))
  await reject('Global de activação privado', () => payload.findGlobal({ slug: 'commercial-intake', overrideAccess: false }))
  await reject('Global de contactos privado', () => payload.findGlobal({ slug: 'institution', overrideAccess: false }))
  await reject('Criação não contorna serviço', () => payload.create({ collection: 'commercial-requests', data: { ...d, id: undefined } }))
  await reject('REST/Local create comercial recusado', () => payload.create({ collection: 'commercial-requests', user: h, overrideAccess: false, data: { ...d, id: undefined } }))
  await reject('Editor sem capacidade não altera estados', () => payload.update({ collection: 'commercial-requests', id: d.id, user: e, overrideAccess: false, data: { status: 'reviewing' } }))
  await payload.update({ collection: 'users', id: handler.id, data: { canHandleRequests: false } })
  const beforeRevocation = (await payload.count({ collection: 'commercial-requests' })).totalDocs
  await reject('Capacidade revogada bloqueia nova recepção', () => receiveRequest(payload, { ...base(), subject: 'Responsável revogado' }, 'revoked'))
  check('Revogação não persiste pedido', (await payload.count({ collection: 'commercial-requests' })).totalDocs === beforeRevocation)
  await payload.update({ collection: 'users', id: handler.id, data: { canHandleRequests: true } })
  const visible = await payload.findByID({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, depth: 2 })
  check('Capacidade comercial permite tratamento', visible.reference === d.reference)
  await reject('Transição arbitrária', () => payload.update({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, data: { status: 'resolved' } }))
  await reject('Recepção imutável', () => payload.update({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, data: { name: 'ALTERADO' } }))
  await reject('Responsável sem capacidade', () => payload.update({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, data: { assignedTo: editor.id } }))
  const updated = await payload.update({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, data: { status: 'reviewing', assignedTo: admin.id, newNote: 'NOTA INTERNA SINTÉTICA', history: [], notes: [] } })
  check('Estado e atribuição', updated.status === 'reviewing' && (typeof updated.assignedTo === 'object' ? updated.assignedTo?.id : updated.assignedTo) === admin.id)
  check('Histórico imutável e auditável', updated.history?.length === 4 && updated.history[0].action === 'received' && updated.history[1].actor === String(handler.id))
  check('Nota acrescentada', updated.notes?.length === 1 && updated.newNote === null)
  await payload.update({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, data: { status: 'resolved' } })
  await payload.update({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, data: { status: 'closed' } })
  await reject('Estado encerrado terminal', () => payload.update({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false, data: { status: 'reviewing' } }))
  check('Tabela de transições', canTransition('received', 'reviewing') && !canTransition('closed', 'received'))
  const out = (await payload.find({ collection: 'notification-outbox', where: { request: { equals: d.id } }, depth: 0 })).docs[0]
  check('Outbox após persistência', out.status === 'pending' && out.attempts === 0)
  check('Falha de adaptador', await processTestNotification(payload, out.id, { deliver: async () => { throw new Error('synthetic') } }) === 'failed')
  check('Pedido preservado após falha', (await payload.findByID({ collection: 'commercial-requests', id: d.id })).reference === receipt.reference)
  let deliveries = 0
  const adapter = {
    deliver: async (message: {
      eventKey: string
      requestID: number
    }) => { check('Notificação sem conteúdo pessoal', Object.keys(message).length === 2); deliveries++ }
  }
  check('Reprocessamento', await processTestNotification(payload, out.id, adapter) === 'sent')
  await Promise.all([processTestNotification(payload, out.id, adapter), processTestNotification(payload, out.id, adapter)])
  check('Envio não repetido', deliveries === 1)
  const other = (await payload.find({ collection: 'notification-outbox', where: { id: { not_equals: out.id } }, limit: 1, depth: 0 })).docs[0]
  for (let i = 0; i < 4; i++)
    await processTestNotification(payload, other.id, { deliver: async () => { throw new Error('synthetic') } })
  check('Tentativas limitadas', (await payload.findByID({ collection: 'notification-outbox', id: other.id })).attempts === 3)
  for (let i = 0; i < 5; i++)
    await receiveRequest(payload, { ...base(), subject: 'Limite ' + i }, 'rate-synthetic')
  await reject('Limite persistente', () => receiveRequest(payload, { ...base(), subject: 'Limite 6' }, 'rate-synthetic'))
  const http = (body: unknown, origin = 'http://localhost:3000', headers = {}) => handleIntakeHTTP(new Request('http://localhost:3000/api/commercial-intake', { method: 'POST', headers: { origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }), payload)
  const invalidPhone = await http({ ...base(), phone: 'invalid-synthetic' })
  const invalidReply = await invalidPhone.json()
  check('Erro contextual sem eco de dados pessoais', invalidPhone.status === 400 && invalidReply.field === 'phone' && !JSON.stringify(invalidReply).includes('synthetic@example.invalid'))
  check('Origem recusada', (await http(base(), 'https://evil.invalid')).status === 403)
  check('Origem ausente recusada', (await handleIntakeHTTP(new Request('http://localhost:3000/api/commercial-intake', { method: 'POST', body: '{}' }), payload)).status === 403)
  check('Requisição grande recusada', (await http({ message: 'x'.repeat(20000) })).status === 413)
  check('Formato recusado', (await http(base(), 'http://localhost:3000', { 'Content-Type': 'text/plain' })).status === 415)
  const response = await http(base())
  check('HTTP confirma recepção persistida', response.status === 201 && (await response.json()).received)
  await reject('Eliminação sem autorização', () => payload.delete({ collection: 'commercial-requests', id: d.id, user: a, overrideAccess: false }))
  await reject('Comercial não elimina', () => payload.delete({ collection: 'commercial-requests', id: d.id, user: h, overrideAccess: false }))
  await payload.update({ collection: 'commercial-requests', id: d.id, user: a, overrideAccess: false, data: { deletionApproved: true, deletionReason: 'FIM DO ENSAIO SINTÉTICO' } })
  await payload.delete({ collection: 'commercial-requests', id: d.id, user: a, overrideAccess: false })
  check('Eliminação autorizada remove outbox', (await payload.count({ collection: 'notification-outbox', where: { request: { equals: d.id } } })).totalDocs === 0)
  const audit = await payload.db.pool.query('SELECT * FROM commercial_deletion_audit WHERE request_hash=$1', [digest('delete-request:' + receipt.reference)])
  check('Eliminação conserva autor e data', audit.rows.length === 1 && audit.rows[0].actor_id === String(admin.id) && Boolean(audit.rows[0].deleted_at))
  check('Auditoria de eliminação sem cópia de dados pessoais', JSON.stringify(Object.keys(audit.rows[0]).sort()) === JSON.stringify(['id', 'request_hash', 'actor_id', 'deleted_at', 'reason_hash', 'retention_policy_hash'].sort()) && !JSON.stringify(audit.rows[0]).includes(valid.email))
  await payload.updateGlobal({ slug: 'commercial-intake', user: a, overrideAccess: false, data: { general: { enabled: false } } })
  check('HTTP desactivado', (await http(base())).status === 503)
  await reject('Editor não altera contactos', () => payload.updateGlobal({ slug: 'institution', user: e, overrideAccess: false, data: { phone: '+244 999 999 999' } }))
  await reject('Rede social insegura', () => payload.updateGlobal({ slug: 'institution', user: a, overrideAccess: false, data: { socialLinks: [{ label: 'Inseguro', url: 'javascript:alert(1)' }] } }))
  await reject('Horário invertido', () => payload.updateGlobal({ slug: 'institution', user: a, overrideAccess: false, data: { hours: [{ day: '1', regular: true, opens: '20:00', closes: '08:00' }] } }))
  await payload.updateGlobal({ slug: 'institution', user: a, overrideAccess: false, draft: true, data: { phone: '+244 999 999 999' } })
  check('Rascunho preserva contacto público', (await payload.findGlobal({ slug: 'institution', draft: false })).phone === initial.phone)
  await fs.writeFile(process.env.RELATIONSHIP_CHECK_FILE || 'auditoria/2026-12-06-relacionamento/verificacoes/regras-acessos-seguranca.json', JSON.stringify({ checks: results.length, results, externalDeliveries: 0, syntheticOnly: true }, null, 2))
  console.log(`${results.length} verificações V6 aprovadas.`)
}
finally {
  const admin = await payload.findByID({ collection: 'users', id: userIDs[0]!, depth: 0 }).catch(() => null)
  if (admin) {
    const a = { ...admin, collection: 'users' as const }
    const docs = await payload.find({ collection: 'commercial-requests', limit: 100, depth: 0 })
    for (const d of docs.docs) {
      await payload.update({ collection: 'commercial-requests', id: d.id, user: a, data: { deletionApproved: true, deletionReason: 'LIMPEZA SINTÉTICA AUTORIZADA' } })
      await payload.delete({ collection: 'commercial-requests', id: d.id, user: a })
    }
  }
  await payload.updateGlobal({ slug: 'institution', data: { ...initial, _status: 'published' }, draft: false })
  await payload.updateGlobal({ slug: 'commercial-intake', data: Object.fromEntries(requestTypes.map(t => [t.value, { ...(settingsBefore[t.value] || {}), enabled: false, operationalOwner: null }])) })
  for (const id of userIDs.reverse())
    await payload.delete({ collection: 'users', id })
  await payload.db.pool.query('DELETE FROM commercial_rate_limits')
  await payload.destroy()
}
