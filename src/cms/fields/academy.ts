import {
  APIError,
  type Access,
  type CollectionBeforeChangeHook,
  type Field,
  type Where,
} from 'payload'
import { adminField } from '../access'
export const academyPublicWhere: Where = {
  and: [
    { _status: { equals: 'published' } },
    { approval: { equals: 'approved' } },
    { visibility: { equals: 'public' } },
  ],
}
export const academyRead: Access = ({ req }) =>
  req.user?.collection === 'users' || academyPublicWhere
const staffRead = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)
export const publicationGuard: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  req,
  operation,
}) => {
  if (operation === 'update' && originalDoc && data.slug && data.slug !== originalDoc.slug)
    throw new APIError('O endereço é estável; alterações requerem redireccionamentos.', 400)
  const d = {
    ...originalDoc,
    ...data,
    provenance: { ...originalDoc?.provenance, ...data.provenance },
  }
  if (d._status === 'published') {
    if (req.user?.role !== 'admin') throw new APIError('A publicação requer um administrador.', 403)
    if (
      d.approval !== 'approved' ||
      !d.provenance?.sourceReference?.trim() ||
      !d.provenance?.approvalEvidence?.trim()
    )
      throw new APIError('Registe aprovação, fonte e evidência antes de publicar.', 400)
  }
  return data
}
export const editorialFields: Field[] = [
  {
    name: 'visibility',
    label: 'Visibilidade editorial',
    type: 'select',
    required: true,
    defaultValue: 'private',
    options: [
      { label: 'Privado', value: 'private' },
      { label: 'Público', value: 'public' },
      { label: 'Arquivado', value: 'archived' },
    ],
  },
  {
    name: 'approval',
    label: 'Aprovação institucional',
    type: 'select',
    required: true,
    defaultValue: 'pending',
    options: [
      { label: 'Validação pendente', value: 'pending' },
      { label: 'Aprovado para apresentação local', value: 'approved' },
    ],
    access: { create: adminField, update: adminField },
  },
  {
    name: 'provenance',
    label: 'Proveniência e aprovação (privado)',
    type: 'group',
    access: { read: staffRead },
    fields: [
      { name: 'sourceReference', label: 'Fonte institucional', type: 'textarea' },
      {
        name: 'approvalEvidence',
        label: 'Evidência e âmbito da aprovação',
        type: 'textarea',
        access: { create: adminField, update: adminField },
      },
      {
        name: 'importKey',
        label: 'Chave da integração histórica',
        type: 'text',
        unique: true,
        access: { create: adminField, update: adminField },
      },
    ],
  },
  {
    name: 'internalNotes',
    label: 'Notas internas privadas',
    type: 'textarea',
    access: { read: staffRead },
  },
]
export const paragraphs = (name: string, label: string): Field => ({
  name,
  label,
  type: 'textarea',
  maxLength: 12000,
})
export const slugField: Field = {
  name: 'slug',
  label: 'Slug estável',
  type: 'text',
  unique: true,
  index: true,
  required: true,
  maxLength: 180,
  validate: (v: unknown) =>
    (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) ||
    'Use minúsculas, números e hífen.',
}
