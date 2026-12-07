import { APIError, type CollectionConfig } from 'payload'
import { isAdmin, isStaff } from '../access'
import {
  academyRead,
  editorialFields,
  paragraphs,
  publicationGuard,
  slugField,
} from '../fields/academy'
import { areas, modalities } from '../../domains/academy/rules'
export const Courses: CollectionConfig = {
  slug: 'courses',
  labels: { singular: 'Curso', plural: 'Cursos' },
  admin: {
    useAsTitle: 'name',
    group: 'Academia',
    defaultColumns: ['name', 'area', '_status', 'approval', 'visibility'],
    description:
      'Programas pedagógicos. Referências históricas permanecem privadas até validação. Sem inscrições públicas.',
  },
  access: {
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
    read: academyRead,
    readVersions: isStaff,
  },
  versions: { drafts: true, maxPerDoc: 30 },
  hooks: {
    beforeDelete: [async ({ req, id }) => {
      if ((await req.payload.count({ collection: 'registrations', req, overrideAccess: true, where: { course: { equals: id } } })).totalDocs) throw new APIError('O curso possui inscrições; preserve o registo e use a visibilidade editorial.', 409)
    }],
    beforeChange: [
      publicationGuard,
      ({ data, originalDoc }) => {
        const d = { ...originalDoc, ...data }
        if (d._status === 'published' && (!d.summary?.trim() || !d.description?.trim() || !d.area))
          throw new APIError('Publicar requer área, resumo e descrição oficiais.', 400)
        return data
      },
    ],
    afterRead: [
      async ({ doc, req }) => {
        if (req.user || !doc.images?.length) return doc
        const ids = doc.images.map((v: number | { id: number }) =>
          typeof v === 'number' ? v : v.id,
        )
        const allowed = await req.payload.find({
          collection: 'media',
          overrideAccess: false,
          depth: 0,
          limit: 6,
          where: { id: { in: ids } },
          select: { publicUseApproved: true },
        })
        const visible = new Set(allowed.docs.map((d) => d.id))
        doc.images = doc.images.filter((v: number | { id: number }) =>
          visible.has(typeof v === 'number' ? v : v.id),
        )
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Nome oficial', type: 'text', required: true, maxLength: 250 },
    slugField,
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Apresentação',
          fields: [
            { name: 'area', label: 'Área de formação', type: 'select', options: [...areas] },
            paragraphs('summary', 'Resumo'),
            paragraphs('description', 'Descrição'),
            {
              name: 'images',
              label: 'Imagens autorizadas',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              maxRows: 6,
            },
          ],
        },
        {
          label: 'Programa',
          fields: [
            paragraphs('objectives', 'Objectivos'),
            paragraphs('competencies', 'Competências'),
            paragraphs('audience', 'Destinatários'),
            paragraphs('prerequisites', 'Pré-requisitos'),
            {
              name: 'modules',
              label: 'Conteúdo programático por módulos',
              type: 'array',
              maxRows: 50,
              fields: [
                { name: 'title', label: 'Módulo', type: 'text', required: true, maxLength: 250 },
                paragraphs('content', 'Conteúdo'),
              ],
            },
            { name: 'hours', label: 'Carga horária (horas)', type: 'number', min: 0.5, max: 10000 },
            paragraphs('methodology', 'Metodologia'),
            {
              name: 'modalities',
              label: 'Modalidades aplicáveis',
              type: 'select',
              hasMany: true,
              options: [...modalities],
            },
            paragraphs('certification', 'Certificação ou declaração — formulação aprovada'),
            { name: 'trainingEntity', label: 'Entidade formadora', type: 'text', maxLength: 250 },
            {
              name: 'faqs',
              label: 'Perguntas frequentes',
              type: 'array',
              maxRows: 20,
              fields: [
                {
                  name: 'question',
                  label: 'Pergunta',
                  type: 'text',
                  required: true,
                  maxLength: 250,
                },
                {
                  name: 'answer',
                  label: 'Resposta',
                  type: 'textarea',
                  required: true,
                  maxLength: 3000,
                },
              ],
            },
          ],
        },
        {
          label: 'SEO e publicação',
          fields: [
            {
              name: 'seo',
              label: 'Metadados SEO',
              type: 'group',
              fields: [
                { name: 'title', label: 'Título SEO', type: 'text', maxLength: 180 },
                { name: 'description', label: 'Descrição SEO', type: 'textarea', maxLength: 300 },
              ],
            },
            ...editorialFields,
          ],
        },
      ],
    },
  ],
}
