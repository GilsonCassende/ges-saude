import { APIError, type CollectionConfig } from 'payload'
import { adminField, isAdmin } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilizador administrativo', plural: 'Utilizadores administrativos' },
  admin: {
    useAsTitle: 'name',
    group: 'Administração',
    description:
      'Contas individuais. O primeiro administrador é criado exclusivamente pela CLI local.',
  },
  auth: {
    tokenExpiration: 7200,
    maxLoginAttempts: 5,
    lockTime: 600000,
    useSessions: true,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: isAdmin,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', label: 'Nome', type: 'text', required: true, maxLength: 100 },
    {
      name: 'role',
      label: 'Papel',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Administrador', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      access: { create: adminField, update: adminField },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.password && data.password.length < 16)
          throw new APIError('A password administrativa deve ter pelo menos 16 caracteres.', 400)
        return data
      },
    ],
    beforeDelete: [
      async ({ req, id }) => {
        if (req.user?.id === id)
          throw new APIError('Não é permitido eliminar a própria conta em sessão.', 403)
      },
    ],
  },
}
