import { APIError, type GlobalConfig, type Field } from 'payload'
import { isAdmin } from '../access'
import { activationErrors, canHandle, requestTypes } from '../../domains/relationship/rules'
const fields: Field[] = [
  { name: 'enabled', label: 'Activar recepção (exige todas as aprovações)', type: 'checkbox', defaultValue: false },
  { name: 'purposeApproval', label: 'Evidência de aprovação da finalidade', type: 'textarea' },
  { name: 'privacyNotice', label: 'Aviso de privacidade aprovado', type: 'textarea' },
  { name: 'privacyVersion', label: 'Versão do aviso', type: 'text', maxLength: 80 },
  { name: 'retentionPolicy', label: 'Política institucional de retenção aprovada', type: 'textarea' },
  { name: 'operationalOwner', label: 'Responsável operacional autorizado', type: 'relationship', relationTo: 'users', admin:{allowCreate:false}, filterOptions: { or: [{ role: { equals: 'admin' } }, { canHandleRequests: { equals: true } }] } },
  { name: 'approvedChannel', label: 'Canal de recepção aprovado', type: 'text' },
  { name: 'securityApproved', label: 'Configuração de segurança aprovada', type: 'checkbox', defaultValue: false },
  { name: 'operationsApproved', label: 'Condições operacionais aprovadas', type: 'checkbox', defaultValue: false },
]
export const CommercialIntake: GlobalConfig = {
  slug: 'commercial-intake', label: 'Activação de formulários', admin: { group: 'Relacionamento', description: 'Desactivados por defeito. Contactos públicos não autorizam recolha nem envio de e-mails.' },
  access: { read: isAdmin, update: isAdmin, readVersions: isAdmin }, versions: { max: 30 },
  hooks: {
    beforeChange: [async ({ data, req, originalDoc }) => {
      for (const { value } of requestTypes) {
        const d = { ...originalDoc?.[value], ...data[value] }
        const prior = originalDoc?.[value]
        if (prior?.privacyNotice && d.privacyNotice !== prior.privacyNotice && d.privacyVersion === prior.privacyVersion)
          throw new APIError('Alterar o texto do aviso exige uma nova versão.', 400)
        if (d.enabled) {
          if (activationErrors(d).length)
            throw new APIError('Activação incompleta: aprovar finalidade, aviso, retenção, responsável, canal, segurança e operação.', 400)
          const id = typeof d.operationalOwner === 'object' ? d.operationalOwner.id : d.operationalOwner
          const u = await req.payload.findByID({ collection: 'users', id, depth: 0, req, overrideAccess: true })
          if (!canHandle({ ...u, collection: 'users' }))
            throw new APIError('Responsável sem capacidade comercial.', 400)
        }
      }
      return data
    }]
  },
  fields: requestTypes.map(t => ({ name: t.value, label: t.label, type: 'group', fields })),
}
