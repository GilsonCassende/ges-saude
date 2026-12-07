import { canManageRegistrations, registrationNotificationContext } from '../../domains/enrollment/rules'
import { APIError, type CollectionConfig, type Where } from 'payload'
import { canHandle, intakeContext, outboxContext } from '../../domains/relationship/rules'
export const NotificationOutbox: CollectionConfig = {
  slug: 'notification-outbox', labels: { singular: 'Notificação', plural: 'Notificações (outbox)' },
  admin: { group: 'Relacionamento', useAsTitle: 'id', defaultColumns: ['request', 'registration', 'event', 'status', 'attempts', 'updatedAt'], description: 'Infraestrutura preparada. Não existem envios externos configurados.' },
  access: { create: () => false, read: ({ req }) => { const commercial = canHandle(req.user), academy = canManageRegistrations(req.user); return commercial && academy ? true : commercial ? { request: { exists: true } } as Where : academy ? { registration: { exists: true } } as Where : false }, update: () => false, delete: () => false },
  hooks: {
    beforeChange: [({ data, context, operation }) => {
      if (!(operation === 'create' ? [intakeContext, registrationNotificationContext] : [outboxContext]).includes(context.notificationToken as symbol))
        throw new APIError('Operação interna restrita.', 403); return data
    }]
  },
  fields: [
    { name: 'request', label: 'Pedido', type: 'relationship', relationTo: 'commercial-requests', unique: true, admin: { allowCreate: false } },
    { name: 'registration', label: 'Inscrição', type: 'relationship', relationTo: 'registrations', index: true, admin: { allowCreate: false } },
    { name: 'eventKey', label: 'Chave idempotente do evento', type: 'text', unique: true },
    { name: 'event', label: 'Evento de inscrição', type: 'select', options: ['received', 'confirmed', 'rejected', 'cancelled'] },
    { name: 'audience', label: 'Destinatário previsto', type: 'select', options: [{ label: 'Candidato', value: 'candidate' }, { label: 'Responsável', value: 'owner' }] },
    { name: 'status', label: 'Estado', type: 'select', required: true, defaultValue: 'pending', options: [{ label: 'Pendente', value: 'pending' }, { label: 'Enviado', value: 'sent' }, { label: 'Falhado', value: 'failed' }] },
    { name: 'attempts', label: 'Tentativas', type: 'number', defaultValue: 0, required: true, min: 0, max: 3 },
    { name: 'lastCode', label: 'Código técnico sanitizado', type: 'select', options: ['test-delivered', 'adapter-failed', 'disabled'] },
  ],
}
