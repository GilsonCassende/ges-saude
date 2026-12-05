import { APIError, type CollectionConfig } from 'payload'
import { isAdmin, isStaff, adminField } from '../access'
import {
  academyPublicWhere,
  editorialFields,
  paragraphs,
  publicationGuard,
} from '../fields/academy'
import { editionErrors, modalities, operationStates } from '../../domains/academy/rules'
export const CourseEditions: CollectionConfig = {
  slug: 'course-editions',
  labels: { singular: 'Edição de curso', plural: 'Edições de cursos' },
  admin: {
    useAsTitle: 'name',
    group: 'Academia',
    defaultColumns: ['name', 'course', 'startsAt', 'operationalState', '_status'],
    description:
      'Calendário e condições por edição. Publicação e período de inscrição são independentes. A recolha pública permanece desactivada.',
  },
  access: {
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
    readVersions: isStaff,
    read: ({ req }) =>
      req.user?.collection === 'users' || {
        and: [
          academyPublicWhere,
          { 'course._status': { equals: 'published' } },
          { 'course.approval': { equals: 'approved' } },
          { 'course.visibility': { equals: 'public' } },
        ],
      },
  },
  versions: { drafts: true, maxPerDoc: 30 },
  hooks: {
    beforeRead: [
      ({ doc }) => {
        doc.availability = effectiveAvailability(doc)
        return doc
      },
    ],
    beforeChange: [
      publicationGuard,
      async ({ data, originalDoc, req, operation }) => {
        const d = { ...originalDoc, ...data }
        const errors = editionErrors(d)
        if (errors.length) throw new APIError(errors.join(' '), 400)
        if (d.operationalState === 'completed' && (!d.endsAt || Date.parse(d.endsAt) > Date.now()))
          throw new APIError('Uma edição só pode ser concluída após o término.', 400)
        if (
          d.operationalState === 'running' &&
          (!d.startsAt ||
            !d.endsAt ||
            Date.parse(d.startsAt) > Date.now() ||
            Date.parse(d.endsAt) <= Date.now())
        )
          throw new APIError(
            'Uma edição em realização deve estar dentro do seu intervalo de datas.',
            400,
          )
        if (d._status === 'published') {
          if ((d.investment != null || d.registrationFee != null) && !d.currency)
            throw new APIError('Indique a moeda dos valores comerciais.', 400)
          if (!d.startsAt || !d.endsAt || !d.schedule?.trim() || !d.location?.trim() || !d.modality)
            throw new APIError(
              'Publicar uma edição requer datas, horário, modalidade e local ou plataforma.',
              400,
            )
          const courseID = typeof d.course === 'object' ? d.course.id : d.course
          const course = await req.payload.findByID({
            collection: 'courses',
            id: courseID,
            depth: 0,
            draft: false,
            req,
          })
          if (
            course._status !== 'published' ||
            course.approval !== 'approved' ||
            course.visibility !== 'public'
          )
            throw new APIError('Publique e aprove o curso antes da edição.', 400)
          if (!course.modalities?.includes(d.modality))
            throw new APIError('A modalidade deve estar prevista no curso.', 400)
          if (d.operationalState === 'open' && !d.trainers?.length)
            throw new APIError('Identifique os formadores autorizados antes da abertura.', 400)
        }
        if (
          operation === 'update' &&
          originalDoc &&
          d.course !== originalDoc.course &&
          String(typeof d.course === 'object' ? d.course.id : d.course) !==
            String(
              typeof originalDoc.course === 'object' ? originalDoc.course.id : originalDoc.course,
            )
        )
          throw new APIError(
            'O curso da edição é estável. Crie uma nova edição para outro programa.',
            400,
          )
        if (
          originalDoc &&
          ['completed', 'cancelled'].includes(originalDoc.operationalState) &&
          data.operationalState &&
          data.operationalState !== originalDoc.operationalState
        )
          throw new APIError(
            'Uma edição concluída ou cancelada é terminal; crie uma nova edição.',
            400,
          )
        return data
      },
    ],
    afterRead: [
      ({ doc, req }) => {
        if (!req.user) {
          // Só um estado derivado atravessa a API pública; contagens internas não são divulgadas.
          delete doc.confirmedSeats
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Designação da edição', type: 'text', required: true, maxLength: 250 },
    {
      name: 'course',
      label: 'Curso',
      type: 'relationship',
      relationTo: 'courses',
      required: true,
      index: true,
      maxDepth: 1,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Calendário',
          fields: [
            {
              name: 'startsAt',
              label: 'Data e hora de início',
              type: 'date',
              index: true,
              admin: {
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
              },
            },
            {
              name: 'endsAt',
              label: 'Data e hora de término',
              type: 'date',
              admin: {
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
              },
            },
            {
              name: 'schedule',
              label: 'Horário e fuso horário',
              type: 'text',
              maxLength: 500,
              admin: {
                description:
                  'Indique explicitamente o fuso aplicável, incluindo em formações online.',
              },
            },
            {
              name: 'modality',
              label: 'Modalidade',
              type: 'select',
              options: [...modalities],
              index: true,
            },
            {
              name: 'location',
              label: 'Local ou plataforma (informação pública)',
              type: 'text',
              maxLength: 500,
              admin: {
                description: 'Nunca inserir links privados de acesso às aulas ou credenciais.',
              },
            },
            {
              name: 'trainers',
              label: 'Formadores com divulgação autorizada',
              type: 'array',
              maxRows: 20,
              fields: [
                {
                  name: 'name',
                  label: 'Nome público autorizado',
                  type: 'text',
                  required: true,
                  maxLength: 250,
                },
                paragraphs('biography', 'Apresentação aprovada'),
              ],
            },
          ],
        },
        {
          label: 'Participação e investimento',
          fields: [
            {
              name: 'registrationOpensAt',
              label: 'Abertura do período de inscrição',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayAndTime' } },
            },
            {
              name: 'registrationDeadline',
              label: 'Prazo de inscrição',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayAndTime' } },
            },
            {
              name: 'capacity',
              label: 'Número de vagas (quando aplicável)',
              type: 'number',
              min: 1,
            },
            {
              name: 'confirmedSeats',
              label: 'Vagas confirmadas (controlo interno)',
              type: 'number',
              min: 0,
              access: {
                read: ({ req }) => Boolean(req.user),
                create: adminField,
                update: adminField,
              },
              admin: {
                description:
                  'Não constitui uma inscrição. Futuro controlo transaccional depende da activação aprovada.',
              },
            },
            { name: 'investment', label: 'Investimento', type: 'number', min: 0 },
            { name: 'registrationFee', label: 'Taxa de inscrição', type: 'number', min: 0 },
            {
              name: 'currency',
              label: 'Moeda',
              type: 'select',
              options: [
                { label: 'Kwanza (AOA)', value: 'AOA' },
                { label: 'Euro (EUR)', value: 'EUR' },
                { label: 'Dólar americano (USD)', value: 'USD' },
              ],
              admin: { description: 'Privilegiar AOA. Sem valor comercial predefinido.' },
            },
            paragraphs('paymentTerms', 'Condições de pagamento'),
            paragraphs('participationTerms', 'Condições de participação'),
            paragraphs('cancellationPolicy', 'Política de cancelamento'),
          ],
        },
        {
          label: 'Estado e publicação',
          fields: [
            {
              name: 'operationalState',
              label: 'Estado operacional',
              type: 'select',
              required: true,
              defaultValue: 'planned',
              options: [...operationStates],
              index: true,
            },
            {
              name: 'availability',
              label: 'Disponibilidade efectiva (calculada)',
              type: 'text',
              virtual: true,
              admin: { hidden: true },
              access: { create: () => false, update: () => false },
            },
            ...editorialFields,
          ],
        },
      ],
    },
  ],
}
import { effectiveAvailability } from '../../domains/academy/rules'
