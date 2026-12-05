import { APIError, type CollectionConfig, type Field, type Access } from 'payload'
import { adminField, isAdmin, isStaff } from '../access'

const entries = (name: string, label: string): Field => ({
  name,
  label,
  type: 'array',
  required: true,
  minRows: 1,
  maxRows: 12,
  fields: [
    { name: 'title', label: 'Título', type: 'text', required: true, maxLength: 180 },
    { name: 'body', label: 'Texto', type: 'textarea', required: true, maxLength: 2000 },
  ],
})
const publicRead: Access = ({ req }) => {
  if (req.user?.collection === 'users') return true
  return { _status: { equals: 'published' }, approval: { equals: 'approved' } }
}
const staffRead = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)
export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Serviço', plural: 'Serviços' },
  admin: {
    useAsTitle: 'name',
    group: 'Conteúdo',
    defaultColumns: ['name', 'order', '_status', 'approval'],
    description:
      'Catálogo partilhado pelo início e páginas de serviços. Publicação local reservada a administradores; não autoriza lançamento comercial.',
  },
  access: {
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
    readVersions: isStaff,
    read: publicRead,
  },
  defaultSort: 'order',
  versions: { drafts: true, maxPerDoc: 30 },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req, operation }) => {
        if (operation === 'update' && originalDoc && data.slug && data.slug !== originalDoc.slug)
          throw new APIError(
            'O slug é estável. Uma alteração de endereço exige gestão de redireccionamentos.',
            400,
          )
        if ((data._status ?? originalDoc?._status) === 'published') {
          if (req.user?.role !== 'admin' && !req.context.trustedServicesImport)
            throw new APIError('A publicação editorial requer um administrador.', 403)
          const merged = { ...originalDoc, ...data }
          if (
            merged.approval !== 'approved' ||
            !merged.provenance?.sourceReference?.trim() ||
            !merged.provenance?.approvalEvidence?.trim()
          )
            throw new APIError(
              'Registe a fonte e a aprovação para apresentação local antes de publicar.',
              400,
            )
        }
        return data
      },
    ],
    afterRead: [
      async ({ doc, req }) => {
        if (req.user) return doc
        // Filtra também relações em depth=0: nem IDs de rascunhos chegam à API pública.
        for (const [field, collection] of [
          ['relatedServices', 'services'],
          ['images', 'media'],
        ] as const) {
          const values = (doc[field] || []).filter(Boolean)
          if (!values.length) {
            doc[field] = []
            continue
          }
          const ids = values.map((v: number | { id: number }) => (typeof v === 'number' ? v : v.id))
          const result = await req.payload.find({
            collection,
            overrideAccess: false,
            draft: false,
            depth: 0,
            limit: 100,
            where: { id: { in: ids } },
            select: { createdAt: true },
          })
          const allowed = new Set(result.docs.map((d) => d.id))
          doc[field] = values.filter((v: number | { id: number }) =>
            allowed.has(typeof v === 'number' ? v : v.id),
          )
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Nome', type: 'text', required: true, maxLength: 180 },
    {
      name: 'slug',
      label: 'Slug estável',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (v: unknown) =>
        (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) ||
        'Use minúsculas, números e hífen, sem acentos.',
    },
    { name: 'summary', label: 'Resumo', type: 'textarea', required: true, maxLength: 600 },
    { name: 'scope', label: 'Âmbito em síntese', type: 'text', required: true, maxLength: 200 },
    {
      name: 'description',
      label: 'Descrição aprofundada',
      type: 'textarea',
      required: true,
      maxLength: 6000,
    },
    {
      name: 'needs',
      label: 'Necessidades institucionais',
      type: 'textarea',
      required: true,
      maxLength: 3000,
    },
    entries('interventions', 'Áreas de intervenção'),
    entries('benefits', 'Benefícios potenciais'),
    entries('methodology', 'Metodologia aplicável'),
    {
      name: 'editorial',
      label: 'Conteúdos editoriais',
      type: 'array',
      maxRows: 8,
      fields: [
        { name: 'heading', label: 'Título', type: 'text', required: true, maxLength: 180 },
        { name: 'body', label: 'Texto', type: 'textarea', required: true, maxLength: 3000 },
      ],
    },
    {
      name: 'relatedServices',
      label: 'Serviços relacionados',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      maxRows: 4,
    },
    {
      name: 'images',
      label: 'Imagens autorizadas',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: 6,
      admin: {
        description:
          'Só media com autorização pública será apresentado. Sem imagem, a composição permanece completa.',
      },
    },
    { name: 'order', label: 'Ordem de apresentação', type: 'number', required: true, min: 1 },
    {
      name: 'composition',
      label: 'Composição editorial',
      type: 'select',
      defaultValue: 'strategy',
      required: true,
      options: [
        { label: 'Estratégia e organização', value: 'strategy' },
        { label: 'Sistema e avaliação', value: 'system' },
        { label: 'Conhecimento e pessoas', value: 'learning' },
      ],
    },
    {
      name: 'seo',
      label: 'Metadados SEO',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título SEO', type: 'text', required: true, maxLength: 180 },
        {
          name: 'description',
          label: 'Descrição SEO',
          type: 'textarea',
          required: true,
          maxLength: 300,
        },
      ],
    },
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
          label: 'Chave de integração',
          type: 'text',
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
  ],
}
