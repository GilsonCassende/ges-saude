import { sql } from '@payloadcms/db-postgres'
import { lockEdition, occupancy, transactionDB } from '../../domains/enrollment/service'
import { canManageRegistrations } from '../../domains/enrollment/rules'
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
    beforeDelete: [async ({ req, id }) => {
      await lockEdition(req, Number(id))
      if ((await req.payload.count({ collection: 'registrations', req, overrideAccess: true, where: { edition: { equals: id } } })).totalDocs) throw new APIError('A edição possui inscrições; preserve o registo e use o estado operacional.', 409)
    }],
    beforeRead: [
      ({ doc }) => {
        doc.availability = effectiveAvailability(doc)
        return doc
      },
    ],
    beforeChange: [
      publicationGuard,
      async ({ data, originalDoc, req, operation }) => {
        if (operation === 'update' && originalDoc) {
          await lockEdition(req, originalDoc.id)
          const fresh = await req.payload.findByID({ collection: 'course-editions', id: originalDoc.id, depth: 0, req, overrideAccess: true })
          data.registrationConfirmedSeats = await occupancy(req, originalDoc.id)
          // A capacidade enviada por um formulário antigo também enfrenta o contador actual.
          originalDoc = { ...originalDoc, confirmedSeats: fresh.confirmedSeats, registrationConfirmedSeats: data.registrationConfirmedSeats }
        } else data.registrationConfirmedSeats = 0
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
      async ({ doc, req }) => {
        if (!req.user) {
          // Só um estado derivado atravessa a API pública; contagens internas não são divulgadas.
          delete doc.confirmedSeats
          delete doc.registrationConfirmedSeats
        }
        if (canManageRegistrations(req.user)) {
          const query = sql`SELECT count(*) FILTER (WHERE status='received')::integer received, count(*) FILTER (WHERE status='reviewing')::integer reviewing, count(*) FILTER (WHERE status='confirmed')::integer confirmed, count(*) FILTER (WHERE status='cancelled')::integer cancelled FROM registrations WHERE edition_id=${doc.id}`
          const counts = await req.transactionID ? await (await transactionDB(req)).execute(query) : await req.payload.db.drizzle.execute(query)
          const c = counts.rows[0]
          doc.registrationSummary = `Recebidas: ${c.received} · Em análise: ${c.reviewing} · Confirmadas: ${c.confirmed} · Canceladas: ${c.cancelled} · Vagas disponíveis: ${doc.capacity == null ? 'sem limite definido' : Math.max(0, doc.capacity - (doc.confirmedSeats || 0) - Number(c.confirmed))}`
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
              labels: { singular: 'Formador', plural: 'Formadores' },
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
          label: 'Participação',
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
              label: 'Contagem legada anterior ao módulo de inscrições',
              type: 'number',
              min: 0,
              access: {
                read: ({ req }) => Boolean(req.user),
                create: adminField,
                update: adminField,
              },
              admin: {
                description:
                  'Contagem V5 preservada. Não altera estados de inscrições. Consome capacidade em conjunto com as vagas confirmadas pelo módulo V7.',
              },
            },
            { name: 'registrationConfirmedSeats', label: 'Vagas confirmadas pelo módulo de inscrições', type: 'number', defaultValue: 0, min: 0, access: { read: ({ req }) => canManageRegistrations(req.user), create: () => false, update: () => false }, admin: { readOnly: true } },
            { name: 'registrationSummary', label: 'Ocupação e inscrições (valores actuais)', type: 'textarea', virtual: true, access: { read: ({ req }) => canManageRegistrations(req.user), create: () => false, update: () => false }, admin: { readOnly: true } },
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
          label: 'Publicação',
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
