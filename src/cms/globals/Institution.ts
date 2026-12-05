import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access'

export const Institution: GlobalConfig = {
  slug: 'institution',
  label: 'Configuração institucional',
  admin: {
    group: 'Administração',
    description:
      'Dados internos até validação institucional. Não são expostos na API pública nem usados automaticamente no website.',
  },
  access: { read: isAdmin, update: isAdmin },
  fields: [
    {
      name: 'communicationName',
      label: 'Nome de comunicação',
      type: 'text',
      defaultValue: 'Ges-Saúde',
      required: true,
    },
    { name: 'legalName', label: 'Denominação legal (por validar)', type: 'text' },
    { name: 'email', label: 'E-mail oficial (por validar)', type: 'email' },
    { name: 'phone', label: 'Telefone (por validar)', type: 'text' },
    { name: 'address', label: 'Morada (por validar)', type: 'textarea' },
    { name: 'validationNotes', label: 'Evidência e pendências', type: 'textarea' },
  ],
}
