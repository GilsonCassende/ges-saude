import path from 'node:path'
import type { CollectionConfig } from 'payload'
import { isAdmin, isStaff } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ficheiro', plural: 'Multimédia' },
  admin: {
    group: 'Conteúdo',
    description:
      'Publicar apenas activos oficiais com autorização. Não carregar dados clínicos ou documentos privados.',
  },
  access: {
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
    read: ({ req }) =>
      req.user?.collection === 'users' ? true : { publicUseApproved: { equals: true } },
  },
  upload: {
    staticDir: path.resolve(process.env.MEDIA_DIR || './storage/media'),
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif'],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, fit: 'inside' },
      { name: 'editorial', width: 1600, withoutEnlargement: true },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    { name: 'alt', label: 'Texto alternativo', type: 'text', required: true, maxLength: 250 },
    { name: 'credit', label: 'Crédito / origem', type: 'text', required: true, maxLength: 250 },
    {
      name: 'authorizationReference',
      label: 'Referência da autorização (interna)',
      type: 'text',
      required: true,
      access: { read: ({ req }) => req.user?.collection === 'users' },
    },
    {
      name: 'publicUseApproved',
      label: 'Autorizado para uso público',
      type: 'checkbox',
      defaultValue: false,
      access: {
        create: ({ req }) => req.user?.role === 'admin',
        update: ({ req }) => req.user?.role === 'admin',
      },
    },
  ],
}
