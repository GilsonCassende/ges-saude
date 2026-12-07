import { randomBytes } from 'node:crypto'
import { APIError, type CollectionConfig, type Field } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import { digest } from '../../domains/relationship/crypto'
import { isAdmin } from '../access'
import { canManageRegistrations, enrollmentActivationErrors, registrationContext, registrationNotificationContext, registrationStatuses, registrationTransition, relationID, validateRegistration } from '../../domains/enrollment/rules'
import { activeConfiguration, availableEdition, conditionsSnapshot, conditionsVersion, contactHashes, lockEdition, occupancy, transactionDB } from '../../domains/enrollment/service'
const manage = ({ req }: { req: { user: Parameters<typeof canManageRegistrations>[0] } }) => canManageRegistrations(req.user)
const immutable = ['reference', 'name', 'phone', 'email', 'profession', 'institution', 'edition', 'course', 'origin', 'receivedAt', 'privacyNotice', 'privacyVersion', 'retentionPolicy', 'conditionsSnapshot', 'conditionsVersion', 'externalAuthorization', 'idempotencyHash', 'fingerprint', 'phoneHash', 'emailHash', 'candidateHash']
const readonlyText = (name: string, label: string, type: 'text' | 'textarea' = 'text', required = false): Field => (type === 'text' ? { name, label, type: 'text', required, admin: { readOnly: true } } : { name, label, type: 'textarea', required, admin: { readOnly: true } })
export const Registrations: CollectionConfig = {
  slug: 'registrations', labels: { singular: 'Inscrição', plural: 'Inscrições' },
  admin: { group: 'Academia', useAsTitle: 'reference', defaultColumns: ['reference', 'name', 'edition', 'status', 'assignedTo', 'receivedAt'], listSearchableFields: ['reference', 'name', 'phone', 'email', 'institution'], description: 'Dados privados. Os dados de recepção são imutáveis após criação. Recepção, aceitação, vaga confirmada e participação são estados distintos. Sem pagamentos ou certificados.' },
  access: { create: async ({ req }) => canManageRegistrations(req.user) && enrollmentActivationErrors(await req.payload.findGlobal({ slug: 'enrollment-intake', req, depth: 0, overrideAccess: true }), true).length === 0, read: manage, update: manage, delete: isAdmin },
  hooks: {
    beforeChange: [async ({ data, operation, originalDoc, req, context }) => {
      for (const [key, max] of Object.entries({ newNote: 2000, decisionReason: 1000, externalAuthorization: 1000, duplicateReviewEvidence: 1000 }))
        if (data[key] != null && (typeof data[key] !== 'string' || data[key].length > max)) throw new APIError('Texto interno inválido ou demasiado longo.', 400)

      if (operation === 'create') {
        const internal = context.registrationToken === registrationContext
        if (!internal && !canManageRegistrations(req.user)) throw new APIError('Sem permissão de inscrições.', 403)
        const s = await activeConfiguration(req, !internal)
        const editionID = relationID(data.edition)
        if (!Number.isSafeInteger(editionID) || editionID < 1) throw new APIError('Seleccione uma edição válida.', 400)
        await lockEdition(req, editionID)
        const e = await availableEdition(req, editionID)
        if (!internal) {
          if (!data.externalAuthorization?.trim() || data.privacyPresented !== true) throw new APIError('Registe autorização do tratamento externo e confirme o aviso apresentado.', 400)
          if (!['manual-whatsapp', 'manual-other'].includes(data.origin)) throw new APIError('Identifique a origem externa.', 400)
          const d = validateRegistration({ name: data.name, phone: data.phone, email: data.email || '', profession: data.profession || '', institution: data.institution || '', edition: editionID, privacyVersion: s.privacyVersion, conditionsVersion: conditionsVersion(e, s), idempotencyKey: randomBytes(24).toString('hex'), acknowledged: true, conditionsAcknowledged: data.conditionsAcknowledged === true })
          data = { ...data, ...d, reference: 'GS-I-' + randomBytes(16).toString('hex').toUpperCase(), course: relationID(e.course), receivedAt: new Date().toISOString(), privacyVersion: s.privacyVersion, privacyNotice: s.privacyNotice, retentionPolicy: s.retentionPolicy, conditionsVersion: conditionsVersion(e, s), conditionsSnapshot: conditionsSnapshot(e, s), assignedTo: relationID(s.operationalOwner), idempotencyHash: digest('manual:' + d.idempotencyKey), fingerprint: digest('manual-body:' + JSON.stringify(d)), ...contactHashes(d, editionID) }
        }
        const possible = await req.payload.find({ collection: 'registrations', depth: 0, limit: 1, req, overrideAccess: true, where: { and: [{ edition: { equals: editionID } }, { or: [{ phoneHash: { equals: data.phoneHash } }, ...(data.emailHash ? [{ emailHash: { equals: data.emailHash } }] : [])] }] } })
        if (possible.docs.length && (internal || req.user?.role !== 'admin' || !data.duplicateReviewEvidence?.trim())) throw new APIError('A submissão requer revisão pelo canal institucional.', 409)
        const now = new Date().toISOString()
        const initialNote = !internal && data.newNote?.trim() ? { body: data.newNote.trim(), at: now, actor: String(req.user!.id) } : null
        return { ...data, status: 'received', participation: 'not-recorded', deletionApproved: false, deletionReason: null, history: [{ action: 'received', at: now, actor: internal ? 'public-intake' : String(req.user!.id), to: 'received' }, ...(possible.docs.length ? [{ action: 'duplicate-reviewed', at: now, actor: String(req.user!.id), reason: data.duplicateReviewEvidence }] : []), ...(initialNote ? [{ action: 'note-added', at: now, actor: String(req.user!.id) }] : [])], notes: initialNote ? [initialNote] : [], newNote: null, decisionReason: null, confirmationAcknowledged: false, privacyPresented: false, conditionsAcknowledged: false }
      }
      if (!canManageRegistrations(req.user)) throw new APIError('Sem permissão de inscrições.', 403)
      const editionID = relationID(originalDoc.edition)
      // Mesma ordem de bloqueios da recepção: configuração → edição → inscrição.
      const db = await transactionDB(req)
      await db.execute(sql`SELECT id FROM enrollment_intake FOR SHARE`)
      await lockEdition(req, editionID)
      await db.execute(sql`SELECT id FROM registrations WHERE id=${originalDoc.id} FOR UPDATE`)
      const current = await req.payload.findByID({ collection: 'registrations', id: originalDoc.id, depth: 0, req, overrideAccess: true })
      for (const k of immutable) {
        const same = ['edition', 'course'].includes(k) ? relationID(data[k]) === relationID(current[k as 'edition' | 'course']) : JSON.stringify(data[k]) === JSON.stringify(current[k as keyof typeof current])
        if (data[k] !== undefined && !same) throw new APIError('Os dados da recepção são imutáveis.', 400)
      }
      const next = data.status || current.status
      if (!registrationTransition(current.status!, next)) throw new APIError('Transição de estado não permitida. Recarregue o registo.', 409)
      const reason = typeof data.decisionReason === 'string' ? data.decisionReason.trim() : ''
      const history = [...(current.history || [])], notes = [...(current.notes || [])]
      const event = (action: string, from?: string, to?: string, reason?: string) => history.push({ action, at: new Date().toISOString(), actor: String(req.user!.id), from, to, reason })
      if (next !== current.status) {
        if (['confirmed', 'cancelled', 'rejected', 'spam'].includes(next) && !reason) throw new APIError('Indique o fundamento da decisão.', 400)
        if (next === 'waitlisted') {
          const s = await req.payload.findGlobal({ slug: 'enrollment-intake', req, depth: 0, overrideAccess: true })
          if (!s.waitlistEnabled || !s.waitlistRules?.trim()) throw new APIError('Lista de espera não autorizada.', 400)
        }
        if (next === 'confirmed') {
          await activeConfiguration(req)
          if (data.confirmationAcknowledged !== true) throw new APIError('Confirme a verificação das condições institucionais e comerciais aplicáveis.', 400)
          const e = await availableEdition(req, editionID)
          const confirmed = await occupancy(req, editionID)
          if (e.capacity != null && (e.confirmedSeats || 0) + confirmed >= e.capacity) throw new APIError('Não existe vaga disponível.', 409)
          // Não confirma pagamento ou certificação; o fundamento documenta a análise humana.
          event('seat-confirmed', current.status!, next, reason)
        } else event('status-changed', current.status!, next, reason || undefined)
      }
      if (data.assignedTo !== undefined && relationID(data.assignedTo) !== relationID(current.assignedTo)) {
        if (data.assignedTo) {
          const u = await req.payload.findByID({ collection: 'users', id: relationID(data.assignedTo), req, depth: 0, overrideAccess: true })
          if (!canManageRegistrations({ ...u, collection: 'users' })) throw new APIError('Responsável sem capacidade de inscrições.', 400)
        }
        event('assignment-changed')
      }
      if (data.newNote?.trim()) {
        notes.push({ body: data.newNote.trim(), at: new Date().toISOString(), actor: String(req.user!.id) }); event('note-added')
      }
      const participation = data.participation || current.participation
      if (participation !== current.participation) {
        const e = await req.payload.findByID({ collection: 'course-editions', id: editionID, req, depth: 0, overrideAccess: true })
        if (next !== 'confirmed' || !e.startsAt || Date.parse(e.startsAt) > Date.now() || !reason) throw new APIError('A participação exige vaga confirmada, início da edição e fundamento.', 400)
        event('participation-recorded', current.participation || undefined, participation, reason)
      }
      for (const k of ['deletionApproved', 'deletionReason', 'retentionReviewAt'])
        if (data[k] !== undefined && data[k] !== current[k as keyof typeof current]) event(k + '-changed')
      return { ...data, status: next, participation, history, notes, newNote: null, decisionReason: null, confirmationAcknowledged: false, privacyPresented: false, conditionsAcknowledged: false }
    }],
    afterChange: [async ({ doc, previousDoc, operation, req }) => {
      const db = await transactionDB(req)
      if (doc.status === 'confirmed' || previousDoc?.status === 'confirmed') {
        const count = await occupancy(req, relationID(doc.edition))
        await db.execute(sql`UPDATE course_editions SET registration_confirmed_seats=${count} WHERE id=${relationID(doc.edition)}`)
      }
      const event = operation === 'create' ? 'received' : doc.status !== previousDoc.status && ['confirmed', 'rejected', 'cancelled'].includes(doc.status) ? doc.status : null
      if (event) {
        // Uma chave por evento do histórico e audiência, sem copiar contactos/conteúdo pessoal.
        const sequence = doc.history?.length || 1
        for (const audience of event === 'received' ? ['candidate', 'owner'] as const : ['candidate'] as const)
          await req.payload.create({ collection: 'notification-outbox', req, overrideAccess: true, context: { notificationToken: registrationNotificationContext }, data: { registration: doc.id, eventKey: `registration:${doc.id}:${sequence}:${event}:${audience}`, event, audience, status: 'pending', attempts: 0, lastCode: 'disabled' } })
      }
    }],
    beforeDelete: [async ({ req, id }) => {
      const initial = await req.payload.findByID({ collection: 'registrations', id, req, depth: 0, overrideAccess: false })
      await lockEdition(req, relationID(initial.edition))
      const d = await req.payload.findByID({ collection: 'registrations', id, req, depth: 0, overrideAccess: false })
      if (req.user?.role !== 'admin' || !d.deletionApproved || !d.deletionReason?.trim() || !['cancelled', 'rejected', 'spam'].includes(d.status || '')) throw new APIError('Eliminação exige estado terminal, aprovação administrativa e fundamento.', 403)
      const db = await transactionDB(req)
      await db.execute(sql`INSERT INTO enrollment_deletion_audit (registration_hash,actor_id,reason_hash,retention_policy_hash) VALUES (${digest('delete-registration:' + d.reference)},${String(req.user.id)},${digest('delete-reason:' + d.deletionReason)},${digest('retention-policy:' + (d.retentionPolicy || ''))})`)
      const notifications = await req.payload.find({ collection: 'notification-outbox', req, depth: 0, limit: 100, overrideAccess: true, where: { registration: { equals: id } } })
      for (const notification of notifications.docs) await req.payload.delete({ collection: 'notification-outbox', id: notification.id, req, overrideAccess: true })
    }],
  },
  fields: [
    { name: 'reference', label: 'Referência', type: 'text', unique: true, admin: { readOnly: true } },
    { name: 'status', label: 'Estado administrativo', type: 'select', options: [...registrationStatuses], defaultValue: 'received', index: true },
    { type: 'tabs', tabs: [
      { label: 'Candidato e edição', fields: [
        { name: 'edition', label: 'Edição', type: 'relationship', relationTo: 'course-editions', required: true, index: true, admin: { allowCreate: false } },
        { name: 'course', label: 'Curso (determinado pela edição)', type: 'relationship', relationTo: 'courses', index: true, admin: { readOnly: true, allowCreate: false } },
        { name: 'name', label: 'Nome completo', type: 'text', required: true, minLength: 2, maxLength: 120 },
        { name: 'phone', label: 'Telefone', type: 'text', required: true, maxLength: 40 },
        { name: 'email', label: 'E-mail (opcional)', type: 'text', maxLength: 254 },
        { name: 'profession', label: 'Profissão (opcional)', type: 'text', maxLength: 120 },
        { name: 'institution', label: 'Instituição (opcional)', type: 'text', maxLength: 180 },
        { name: 'origin', label: 'Origem', type: 'select', options: [{ label: 'Website', value: 'website' }, { label: 'Registo manual — WhatsApp', value: 'manual-whatsapp' }, { label: 'Registo manual — outro canal', value: 'manual-other' }], defaultValue: 'manual-other' },
        { name: 'externalAuthorization', admin: { condition: (data) => data.origin !== 'website' }, label: 'Evidência de autorização para tratamento externo (registo manual)', type: 'textarea', maxLength: 1000 },
        { name: 'privacyPresented', label: 'Registo manual: aviso actual efectivamente apresentado', type: 'checkbox', virtual: true, admin: { readOnly: false, condition: (data, _siblings, { operation }) => operation === 'create' && data.origin !== 'website' } },
        { name: 'conditionsAcknowledged', label: 'Registo manual: condições actuais comunicadas e aceites', type: 'checkbox', virtual: true, admin: { readOnly: false, condition: (data, _siblings, { operation }) => operation === 'create' && data.origin !== 'website' } },
        { name: 'duplicateReviewEvidence', label: 'Administrador: fundamento para novo registo após revisão de possível duplicado', type: 'textarea', virtual: true, admin: { readOnly: false, condition: (_data, _siblings, { operation }) => operation === 'create' }, maxLength: 1000, access: { create: ({ req }) => req.user?.role === 'admin', update: () => false } },
        { name: 'receivedAt', label: 'Data de recepção', type: 'date', index: true, admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } } },
      ] },
      { label: 'Tratamento', fields: [
        { name: 'assignedTo', label: 'Responsável', type: 'relationship', relationTo: 'users', admin: { allowCreate: false }, filterOptions: { or: [{ role: { equals: 'admin' } }, { canManageRegistrations: { equals: true } }] } },
        { name: 'decisionReason', label: 'Fundamento da decisão (será acrescentado ao histórico)', type: 'textarea', virtual: true, admin: { readOnly: false, condition: (_data, _siblings, { operation }) => operation === 'update' }, maxLength: 1000 },
        { name: 'confirmationAcknowledged', label: 'Verifiquei as regras de participação, confirmação e condições comerciais aplicáveis; esta decisão não regista um pagamento', type: 'checkbox', virtual: true, admin: { readOnly: false, condition: (_data, _siblings, { operation }) => operation === 'update' } },
        { name: 'participation', admin: { condition: (_data, _siblings, { operation }) => operation === 'update' }, label: 'Participação efectiva (registo explícito)', type: 'select', defaultValue: 'not-recorded', options: [{ label: 'Não registada', value: 'not-recorded' }, { label: 'Participou', value: 'attended' }, { label: 'Não participou', value: 'absent' }] },
        { name: 'newNote', label: 'Adicionar nota interna', type: 'textarea', virtual: true, admin: { readOnly: false }, maxLength: 2000 },
        { name: 'notes', label: 'Notas internas', type: 'array', admin: { readOnly: true }, fields: [{ name: 'body', label: 'Nota', type: 'textarea', required: true }, { name: 'at', label: 'Data', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } } }, { name: 'actor', label: 'Autor (ID)', type: 'text', required: true }] },
      ] },
      { label: 'Histórico', fields: [
        { name: 'history', label: 'Histórico operacional', type: 'array', admin: { readOnly: true }, fields: [readonlyText('action', 'Operação', 'text', true), { name: 'at', label: 'Data', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } } }, readonlyText('actor', 'Autor (ID)', 'text', true), readonlyText('from', 'Estado anterior'), readonlyText('to', 'Novo estado'), readonlyText('reason', 'Fundamento', 'textarea')] },
      ] },
      { label: 'Privacidade e retenção', fields: [
        readonlyText('privacyVersion', 'Versão do aviso'), readonlyText('privacyNotice', 'Aviso apresentado', 'textarea'), readonlyText('conditionsVersion', 'Versão das condições'), readonlyText('conditionsSnapshot', 'Condições apresentadas (registo técnico)', 'textarea'), readonlyText('retentionPolicy', 'Política de retenção aplicável', 'textarea'),
        { name: 'retentionReviewAt', label: 'Revisão de retenção', type: 'date' },
        { name: 'deletionApproved', label: 'Eliminação aprovada', type: 'checkbox', defaultValue: false, access: { create: () => false, update: ({ req }) => req.user?.role === 'admin' } },
        { name: 'deletionReason', label: 'Evidência e fundamento para eliminação', type: 'textarea', maxLength: 1000, access: { create: () => false, update: ({ req }) => req.user?.role === 'admin' } },
      ] },
    ] },
    ...['idempotencyHash', 'fingerprint', 'phoneHash', 'emailHash', 'candidateHash'].map(name => ({ name, type: 'text' as const, index: true, unique: name === 'idempotencyHash', admin: { hidden: true }, access: { read: () => false } })),
  ],
}
