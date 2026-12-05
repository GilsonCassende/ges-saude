import type { Field } from 'payload'
import { adminField } from '../access'

const staffRead = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

// A fonte institucional é uma página versionada; não duplica o global privado de contactos.
export const institutional: Field = {
  name: 'institutional',
  label: 'Conteúdos institucionais partilhados',
  type: 'group',
  admin: {
    condition: (data) => data.slug === 'sobre',
    description:
      'Fonte única de /sobre, início, rodapé e Política da Qualidade. Publicar exige aprovação administrativa.',
  },
  access: {
    read: ({ req, doc }) => Boolean(req.user) || doc?.institutional?.approval === 'approved',
  },
  fields: [
    {
      name: 'approval',
      label: 'Aprovação institucional',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Em revisão', value: 'pending' },
        { label: 'Aprovado para apresentação local', value: 'approved' },
      ],
      access: { create: adminField, update: adminField },
    },
    { name: 'legalName', label: 'Denominação', type: 'text', maxLength: 250 },
    {
      name: 'nif',
      label: 'NIF',
      type: 'text',
      validate: (v: unknown) =>
        !v || (typeof v === 'string' && /^\d{10}$/.test(v)) || 'Indique os dez algarismos do NIF.',
    },
    { name: 'registrationNumber', label: 'Número de matrícula', type: 'text', maxLength: 100 },
    {
      name: 'updateKey',
      label: 'Chave da actualização autorizada (privada)',
      type: 'text',
      access: { read: staffRead, create: adminField, update: adminField },
    },
    { name: 'slogan', label: 'Slogan', type: 'text', maxLength: 250 },
    { name: 'foundingYear', label: 'Ano de fundação', type: 'number', min: 1900, max: 2100 },
    {
      name: 'shortPresentation',
      label: 'Síntese para a página inicial',
      type: 'textarea',
      maxLength: 600,
    },
    {
      name: 'history',
      label: 'História e posicionamento (texto público)',
      type: 'textarea',
      maxLength: 6000,
    },
    { name: 'mission', label: 'Missão', type: 'textarea', maxLength: 3000 },
    { name: 'vision', label: 'Visão', type: 'textarea', maxLength: 3000 },
    {
      name: 'values',
      label: 'Valores',
      type: 'array',
      maxRows: 12,
      fields: [
        { name: 'title', label: 'Valor', type: 'text', required: true, maxLength: 100 },
        { name: 'body', label: 'Significado', type: 'textarea', required: true, maxLength: 1000 },
      ],
    },
    {
      name: 'qualityPolicy',
      label: 'Política da Qualidade — texto oficial integral',
      type: 'textarea',
      maxLength: 6000,
    },
    {
      name: 'indicators',
      label: 'Indicadores institucionais',
      type: 'array',
      maxRows: 20,
      fields: [
        {
          name: 'value',
          label: 'Valor',
          type: 'number',
          required: true,
          min: 0,
          validate: (value: unknown) =>
            (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) ||
            'Indique um número inteiro não negativo.',
        },
        { name: 'label', label: 'Designação', type: 'text', required: true, maxLength: 120 },
        {
          name: 'publicationApproved',
          label: 'Divulgação aprovada',
          type: 'checkbox',
          defaultValue: false,
          access: { create: adminField, update: adminField },
        },
        {
          name: 'sourceReference',
          label: 'Referência de origem (privada)',
          type: 'textarea',
          access: { read: staffRead },
        },
      ],
    },
    {
      name: 'laboratory',
      label: 'Referência diferenciada — laboratório',
      type: 'group',
      admin: {
        description:
          'Oculto até comprovação e autorização. A certificação pertence ao laboratório; a Ges-Saúde não é apresentada como certificadora.',
      },
      access: {
        create: adminField,
        update: adminField,
        read: ({ req, doc }) =>
          Boolean(req.user) ||
          Boolean(
            doc?.institutional?.laboratory?.publicationApproved &&
            doc?.institutional?.laboratory?.certificateEvidence &&
            doc?.institutional?.laboratory?.disclosureAuthorization,
          ),
      },
      fields: [
        {
          name: 'description',
          label: 'Descrição institucional',
          type: 'textarea',
          maxLength: 1500,
        },
        {
          name: 'publicationApproved',
          label: 'Publicação da referência aprovada',
          type: 'checkbox',
          defaultValue: false,
          access: { create: adminField, update: adminField },
        },
        {
          name: 'certificateEvidence',
          label: 'Comprovativo de certificação (referência privada)',
          type: 'textarea',
          access: { read: staffRead },
        },
        {
          name: 'disclosureAuthorization',
          label: 'Autorização de divulgação (referência privada)',
          type: 'textarea',
          access: { read: staffRead },
        },
      ],
    },
    {
      name: 'photographs',
      label: 'Fotografias institucionais',
      type: 'array',
      maxRows: 12,
      admin: {
        description:
          'Apenas imagens autênticas. O ficheiro deve ter uso público autorizado em Multimédia.',
      },
      fields: [
        { name: 'image', label: 'Fotografia', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', label: 'Legenda pública', type: 'text', maxLength: 300 },
      ],
    },
    {
      name: 'provenance',
      label: 'Origem e validação (privado)',
      type: 'group',
      access: { read: staffRead },
      fields: [
        { name: 'sourceReference', label: 'Fonte', type: 'textarea' },
        {
          name: 'approvalEvidence',
          label: 'Evidência da aprovação e âmbito',
          type: 'textarea',
          access: { create: adminField, update: adminField },
        },
        { name: 'originalHistory', label: 'Formulação original recebida', type: 'textarea' },
        { name: 'pendingProposal', label: 'Proposta pendente', type: 'textarea' },
        {
          name: 'importKey',
          label: 'Identificador da integração controlada',
          type: 'text',
          access: { create: adminField, update: adminField },
        },
      ],
    },
  ],
}
