import { APIError, type GlobalConfig } from 'payload'
import { isAdmin } from '../access'
import { normalizePhone, safeExternalURL, weekdays } from '../../domains/relationship/contacts'
export const Institution: GlobalConfig = {
  slug: 'institution', label: 'Configuração institucional',
  admin: { group: 'Administração', description: 'Contactos aprovados alimentam o website. Configuração operacional e proveniência permanecem privadas.' },
  access: { read: isAdmin, update: isAdmin, readVersions: isAdmin },
  versions: { drafts: true, max: 50 },
  hooks: {
    beforeChange: [({ data, originalDoc }) => {
      const d = { ...originalDoc, ...data }
      for (const name of ['phone', 'secondaryPhone', 'whatsapp'])
        if (d[name] && !normalizePhone(d[name]))
          throw new APIError('Número internacional inválido.', 400)
      for (const row of d.socialLinks || [])
        if (!safeExternalURL(row.url))
          throw new APIError('A rede social requer uma ligação HTTPS sem credenciais.', 400)
      if (d.locationURL && !safeExternalURL(d.locationURL))
        throw new APIError('Localização requer HTTPS.', 400)
      const days = new Set()
      for (const row of d.hours || []) {
        if (days.has(row.day))
          throw new APIError('Dia de funcionamento duplicado.', 400)
        days.add(row.day)
        if (row.regular && (!/^([01]\d|2[0-3]):[0-5]\d$/.test(row.opens || '') || !/^([01]\d|2[0-3]):[0-5]\d$/.test(row.closes || '') || row.opens >= row.closes))
          throw new APIError('Horário regular inválido.', 400)
      }
      if (d.timezone && d.timezone !== 'Africa/Luanda')
        throw new APIError('O horário institucional utiliza Africa/Luanda.', 400)
      try {
        new Intl.DateTimeFormat('pt-AO', { timeZone: d.timezone || 'Africa/Luanda' })
      }
      catch {
        throw new APIError('Fuso horário inválido.', 400)
      }
      if (d._status === 'published' && d.contactApproval === 'approved' && !d.contactProvenance?.trim())
        throw new APIError('Publicação dos contactos requer proveniência.', 400)
      return data
    }]
  },
  fields: [
    { name: 'communicationName', label: 'Nome de comunicação', type: 'text', defaultValue: 'Ges-Saúde', required: true },
    { name: 'legalName', label: 'Denominação legal (reserva institucional)', type: 'text' },
    { name: 'contactApproval', label: 'Aprovação dos contactos', type: 'select', defaultValue: 'pending', options: [{ label: 'Pendente', value: 'pending' }, { label: 'Aprovados', value: 'approved' }], required: true },
    { name: 'phone', label: 'Telefone principal', type: 'text' },
    { name: 'secondaryPhone', label: 'Telefone secundário', type: 'text' },
    { name: 'whatsapp', label: 'WhatsApp comercial', type: 'text' },
    { name: 'email', label: 'E-mail institucional', type: 'email' },
    { name: 'departmentEmails', label: 'E-mails departamentais públicos', type: 'array', maxRows: 12, fields: [{ name: 'label', label: 'Departamento', type: 'text', required: true, maxLength: 80 }, { name: 'email', type: 'email', required: true }] },
    { name: 'socialLinks', label: 'Redes sociais oficiais', type: 'array', maxRows: 12, fields: [{ name: 'label', label: 'Nome', type: 'text', required: true, maxLength: 50 }, { name: 'url', label: 'Ligação HTTPS', type: 'text', required: true, maxLength: 600 }] },
    {
      name: 'hours', label: 'Horário de funcionamento', type: 'array', maxRows: 7, fields: [
        { name: 'day', label: 'Dia', type: 'select', required: true, options: weekdays.map((label, i) => ({ label, value: String(i + 1) })) },
        { name: 'regular', label: 'Com horário regular informado', type: 'checkbox', defaultValue: false },
        { name: 'opens', label: 'Abertura (HH:mm)', type: 'text' }, { name: 'closes', label: 'Fecho (HH:mm)', type: 'text' },
      ]
    },
    { name: 'timezone', label: 'Fuso horário', type: 'text', defaultValue: 'Africa/Luanda', required: true },
    { name: 'address', label: 'Morada confirmada', type: 'textarea' },
    { name: 'locationURL', label: 'Localização confirmada (HTTPS)', type: 'text' },
    { name: 'contactProvenance', label: 'Proveniência dos contactos (privada)', type: 'textarea' },
    { name: 'contactImportKey', label: 'Chave de integração (privada)', type: 'text', admin: { readOnly: true } },
    { name: 'validationNotes', label: 'Evidência e pendências (privadas)', type: 'textarea' },
  ],
}
