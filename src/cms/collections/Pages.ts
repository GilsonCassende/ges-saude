import { APIError, type CollectionConfig } from 'payload'
import { isAdmin, isStaff, publishedOrStaff } from '../access'
import { institutional } from '../fields/institutional'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Página', plural: 'Páginas' },
  admin: {
    useAsTitle: 'title',
    group: 'Conteúdo',
    description:
      'A publicação editorial no CMS não autoriza publicação comercial. A indexação permanece desligada. A página inicial usa o slug inicio.',
  },
  access: {
    create: isStaff,
    read: publishedOrStaff,
    update: isStaff,
    delete: isAdmin,
    readVersions: isStaff,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterRead: [
      async ({ doc, req }) => {
        if (!req.user && doc.institutional?.indicators)
          doc.institutional.indicators = doc.institutional.indicators.filter(
            (item: { publicationApproved?: boolean }) => item.publicationApproved,
          )
        if (!req.user && doc.institutional?.photographs?.length) {
          const ids = doc.institutional.photographs
            .map((photo: { image: number | { id: number } }) =>
              typeof photo.image === 'number' ? photo.image : photo.image?.id,
            )
            .filter(Boolean)
          const media = await req.payload.find({
            collection: 'media',
            overrideAccess: false,
            depth: 0,
            limit: 12,
            where: { id: { in: ids } },
            select: { publicUseApproved: true },
          })
          const allowed = new Set(media.docs.map((image) => image.id))
          doc.institutional.photographs = doc.institutional.photographs.filter(
            (photo: { image: number | { id: number } }) =>
              allowed.has(typeof photo.image === 'number' ? photo.image : photo.image?.id),
          )
        }
        return doc
      },
    ],
    beforeChange: [
      ({ data, req, originalDoc }) => {
        const slug = data.slug ?? originalDoc?.slug
        const institution = { ...originalDoc?.institutional, ...data.institutional }
        if (
          institution.laboratory?.publicationApproved &&
          (!institution.laboratory.certificateEvidence?.trim() ||
            !institution.laboratory.disclosureAuthorization?.trim())
        )
          throw new APIError(
            'A referência ao laboratório exige comprovativo e autorização de divulgação.',
            400,
          )
        if (slug === 'sobre' && (data._status ?? originalDoc?._status) === 'published') {
          const required = [
            'legalName',
            'slogan',
            'history',
            'mission',
            'vision',
            'qualityPolicy',
          ] as const
          if (
            institution.approval !== 'approved' ||
            required.some((key) => !institution[key]?.trim()) ||
            !institution.foundingYear ||
            !institution.values?.length ||
            !institution.provenance?.approvalEvidence?.trim()
          )
            throw new APIError(
              'Complete os conteúdos, a origem e a aprovação institucional antes de publicar.',
              400,
            )
        }
        if (
          (data._status ?? originalDoc?._status) === 'published' &&
          req.user?.role !== 'admin' &&
          !req.context.trustedInstitutionalImport
        )
          throw new APIError('A publicação editorial requer um administrador.', 403)
        return data
      },
    ],
  },
  fields: [
    institutional,
    { name: 'title', label: 'Título', type: 'text', required: true, maxLength: 180 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (value: unknown) =>
        (typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
        'Use letras minúsculas sem acentos, números e hífen.',
    },
    { name: 'summary', label: 'Apresentação', type: 'textarea', required: true, maxLength: 600 },
    {
      name: 'sections',
      label: 'Secções editoriais',
      type: 'array',
      maxRows: 20,
      fields: [
        { name: 'heading', label: 'Título', type: 'text', required: true, maxLength: 180 },
        { name: 'body', label: 'Texto', type: 'textarea', required: true, maxLength: 4000 },
      ],
    },
    {
      name: 'internalNotes',
      label: 'Validação institucional (notas internas)',
      type: 'textarea',
      access: { read: ({ req }) => req.user?.collection === 'users' },
    },
  ],
}
