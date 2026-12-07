import { APIError, type GlobalConfig } from 'payload'
import { isAdmin } from '../access'
import { canManageRegistrations, enrollmentActivationErrors, relationID } from '../../domains/enrollment/rules'
export const EnrollmentIntake: GlobalConfig = {
  slug: 'enrollment-intake', label: 'Activação de inscrições', admin: { group: 'Academia', description: 'Aprovação independente dos formulários comerciais. Manter desactivada na base principal.' },
  access: { read: isAdmin, update: isAdmin, readVersions: isAdmin }, versions: { max: 30 },
  hooks: { beforeChange: [async ({ data, originalDoc, req }) => {
    const d = { ...originalDoc, ...data }
    if (originalDoc?.privacyNotice && d.privacyNotice !== originalDoc.privacyNotice && d.privacyVersion === originalDoc.privacyVersion) throw new APIError('Alterar o aviso exige uma nova versão.', 400)
    if (d.waitlistEnabled && !d.waitlistRules?.trim()) throw new APIError('A lista de espera exige regras aprovadas.', 400)
    if (d.enabled) {
      if (enrollmentActivationErrors(d).length || (d.manualEnabled && enrollmentActivationErrors(d, true).length)) throw new APIError('Activação incompleta: finalidade, aviso/versão, retenção, responsável, participação, confirmação, condições comerciais, segurança e operação.', 400)
      const u = await req.payload.findByID({ collection: 'users', id: relationID(d.operationalOwner), depth: 0, req, overrideAccess: true })
      if (!canManageRegistrations({ ...u, collection: 'users' })) throw new APIError('Responsável sem capacidade de inscrições.', 400)
    }
    return data
  }] },
  fields: [{ type: 'tabs', tabs: [
    { label: 'Activação', fields: [
      { name: 'enabled', label: 'Activar recolha de inscrições', type: 'checkbox', defaultValue: false },
      { name: 'purposeApproval', label: 'Evidência da finalidade aprovada', type: 'textarea' },
      { name: 'operationalOwner', label: 'Responsável operacional', type: 'relationship', relationTo: 'users', admin: { allowCreate: false }, filterOptions: { or: [{ role: { equals: 'admin' } }, { canManageRegistrations: { equals: true } }] } },
      { name: 'securityApproved', label: 'Configuração de segurança aprovada', type: 'checkbox', defaultValue: false },
      { name: 'operationsApproved', label: 'Condições operacionais aprovadas', type: 'checkbox', defaultValue: false },
    ] },
    { label: 'Privacidade', fields: [
      { name: 'privacyNotice', label: 'Aviso de privacidade aprovado', type: 'textarea', maxLength: 12000 },
      { name: 'privacyVersion', label: 'Versão do aviso', type: 'text', maxLength: 80 },
      { name: 'retentionPolicy', label: 'Política de retenção aprovada (incluindo histórico, notificações, auditoria e backups)', type: 'textarea', maxLength: 12000 },
    ] },
    { label: 'Regras institucionais', fields: [
      { name: 'participationRules', label: 'Regras aprovadas de participação', type: 'textarea', maxLength: 12000 },
      { name: 'confirmationRules', label: 'Regras aprovadas de confirmação de vagas', type: 'textarea', maxLength: 12000 },
      { name: 'commercialConditions', label: 'Condições comerciais aprovadas', type: 'textarea', maxLength: 12000 },
      { name: 'waitlistEnabled', label: 'Autorizar lista de espera administrativa', type: 'checkbox', defaultValue: false },
      { name: 'waitlistRules', label: 'Regras e aprovação da lista de espera', type: 'textarea' },
      { name: 'manualEnabled', label: 'Autorizar registo administrativo de inscrições externas', type: 'checkbox', defaultValue: false },
      { name: 'manualApproval', label: 'Autorização para tratamento de dados recebidos externamente', type: 'textarea' },
    ] },
  ] }],
}
