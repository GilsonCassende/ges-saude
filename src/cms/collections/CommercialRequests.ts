import { APIError, type CollectionConfig } from 'payload'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import { digest } from '../../domains/relationship/crypto'
import { isAdmin } from '../access'
import { canHandle, canTransition, intakeContext, requestTypes, statuses } from '../../domains/relationship/rules'
const privateAccess = ({ req }: {
  req: {
    user: Parameters<typeof canHandle>[0]
  }
}) => canHandle(req.user)
export const CommercialRequests: CollectionConfig = {
  slug: 'commercial-requests', labels: { singular: 'Pedido comercial', plural: 'Pedidos comerciais' },
  admin: { group: 'Relacionamento', useAsTitle: 'reference', defaultColumns: ['reference', 'kind', 'status', 'assignedTo', 'createdAt'], listSearchableFields: ['reference', 'name', 'institution', 'subject'], description: 'Pedidos de informação. Não constituem contratos, inscrições, reservas ou pagamentos.' },
  access: { create: () => false, read: privateAccess, update: privateAccess, delete: isAdmin },
  timestamps: true,
  hooks: {
    beforeChange: [async ({ data, originalDoc, operation, req, context }) => {
      if (operation === 'create') {
        if (context.intakeToken !== intakeContext)
          throw new APIError('Recepção apenas pelo serviço validado.', 403)
        return { ...data, status: 'received', history: [{ action: 'received', at: new Date().toISOString(), actor: 'intake' }], notes: [] }
      }
      if (!canHandle(req.user))
        throw new APIError('Sem permissão comercial.', 403)
      const immutable = ['reference', 'kind', 'name', 'institution', 'role', 'email', 'phone', 'province', 'service', 'area', 'participants', 'modality', 'partnershipType', 'subject', 'message', 'origin', 'privacyVersion', 'privacyNotice', 'retentionPolicy', 'fingerprint', 'idempotencyHash', 'receivedAt']
      for (const key of immutable)
        if (data[key] !== undefined && JSON.stringify(data[key]) !== JSON.stringify(originalDoc[key]))
          throw new APIError('Os dados de recepção são imutáveis.', 400)
      const status = data.status || originalDoc.status
      if (!canTransition(originalDoc.status, status))
        throw new APIError('Transição de estado não permitida.', 400)
      const events = [...(originalDoc.history || [])], notes = [...(originalDoc.notes || [])]
      const event = (action: string) => events.push({ action, at: new Date().toISOString(), actor: String(req.user!.id) })
      if (status !== originalDoc.status)
        event(`${originalDoc.status} → ${status}`)
      const idOf = (v: unknown) => v && typeof v === 'object' ? (v as {
        id: number
      }).id : v
      if (data.assignedTo !== undefined && idOf(data.assignedTo) !== idOf(originalDoc.assignedTo)) {
        if (data.assignedTo) {
          const u = await req.payload.findByID({ collection: 'users', id: idOf(data.assignedTo) as number, depth: 0, req, overrideAccess: true })
          if (!canHandle({ ...u, collection: 'users' }))
            throw new APIError('Responsável sem capacidade comercial.', 400)
        }
        event('assignment-changed')
      }
      if (data.newNote?.trim()) {
        notes.push({ body: data.newNote.trim(), at: new Date().toISOString(), actor: String(req.user!.id) })
        event('note-added')
      }
      if (data.deletionApproved && req.user?.role !== 'admin')
        throw new APIError('Eliminação requer administrador.', 403)
      if (data.retentionReviewAt !== undefined && data.retentionReviewAt !== originalDoc.retentionReviewAt)
        event('retention-reviewed')
      if (data.deletionApproved !== undefined && data.deletionApproved !== originalDoc.deletionApproved)
        event('deletion-approval-changed')
      return { ...data, status, history: events, notes, newNote: null }
    }], beforeDelete: [async ({ req, id }) => {
      const d = await req.payload.findByID({ collection: 'commercial-requests', id, depth: 0, req, overrideAccess: false })
      if (req.user?.role !== 'admin' || !d.deletionApproved || !d.deletionReason?.trim())
        throw new APIError('A eliminação requer aprovação administrativa e motivo documentado no pedido.', 403)
      const transactionID = await req.transactionID
      if (!transactionID)
        throw new APIError('A eliminação requer uma transacção auditável.', 503)
      const db = (req.payload.db as unknown as PostgresAdapter).sessions[transactionID].db
      await db.execute(sql`INSERT INTO commercial_deletion_audit (request_hash,actor_id,reason_hash,retention_policy_hash) VALUES (${digest('delete-request:' + d.reference)},${String(req.user.id)},${digest('delete-reason:' + d.deletionReason)},${digest('retention-policy:' + d.retentionPolicy)})`)
      await req.payload.delete({ collection: 'notification-outbox', where: { request: { equals: id } }, req, overrideAccess: true })
    }]
  },
  fields: [
    { name: 'reference', label: 'Referência', type: 'text', required: true, unique: true, admin: { readOnly: true } },
    { name: 'kind', label: 'Tipo', type: 'select', required: true, options: [...requestTypes], admin: { readOnly: true } },
    { name: 'status', label: 'Estado', type: 'select', required: true, defaultValue: 'received', options: statuses, index: true },
    { name: 'assignedTo', label: 'Responsável', type: 'relationship', relationTo: 'users', admin:{allowCreate:false}, filterOptions: { or: [{ role: { equals: 'admin' } }, { canHandleRequests: { equals: true } }] } },
    ...(['name', 'institution', 'role', 'email', 'phone', 'province', 'area', 'modality', 'partnershipType', 'subject', 'origin'] as const).map(name => ({ name, label: ({ name: 'Nome', institution: 'Instituição / entidade', role: 'Função', email: 'E-mail', phone: 'Telefone', province: 'Província', area: 'Área de formação', modality: 'Modalidade preferida', partnershipType: 'Tipo de parceria', subject: 'Assunto', origin: 'Origem' })[name], type: 'text' as const, maxLength: 300, admin: { readOnly: true } })),
    { name: 'participants', label: 'Participantes estimados', type: 'number', admin: { readOnly: true } },
    { name: 'service', label: 'Serviço', type: 'relationship', relationTo: 'services', admin: { readOnly: true, allowCreate:false } },
    { name: 'message', label: 'Mensagem', type: 'textarea', required: true, maxLength: 3000, admin: { readOnly: true } },
    { name: 'receivedAt', label: 'Recepção', type: 'date', required: true, admin: { readOnly: true }, index: true },
    { name: 'newNote', label: 'Adicionar nota interna', type: 'textarea', maxLength: 2000 },
    { name: 'notes', label: 'Notas internas', type: 'array', admin: { readOnly: true }, fields: [{ name: 'body', label:'Nota', type: 'textarea', required: true }, { name: 'at', label:'Data', type: 'date', required: true }, { name: 'actor', label:'Autor (identificador)', type: 'text', required: true }] },
    { name: 'history', label: 'Histórico operacional', type: 'array', admin: { readOnly: true }, fields: [{ name: 'action', label:'Operação', type: 'text', required: true }, { name: 'at', label:'Data', type: 'date', required: true }, { name: 'actor', label:'Autor (identificador)', type: 'text', required: true }] },
    { name: 'privacyVersion', label: 'Versão do aviso', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'privacyNotice', label: 'Aviso aplicado', type: 'textarea', required: true, admin: { readOnly: true } },
    { name: 'retentionPolicy', label: 'Política de retenção aplicada', type: 'textarea', required: true, admin: { readOnly: true } },
    { name: 'retentionReviewAt', label: 'Revisão de retenção autorizada', type: 'date' },
    { name: 'deletionApproved', label: 'Eliminação aprovada', type: 'checkbox', defaultValue: false, access: { update: ({ req }) => req.user?.role === 'admin' } },
    { name: 'deletionReason', label: 'Fundamento e evidência para eliminação', type: 'textarea', maxLength: 1000, access: { update: ({ req }) => req.user?.role === 'admin' } },
    { name: 'idempotencyHash', type: 'text', required: true, unique: true, admin: { hidden: true } },
    { name: 'fingerprint', type: 'text', required: true, index: true, admin: { hidden: true } },
  ],
}
