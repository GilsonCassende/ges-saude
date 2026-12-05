import type { Access, FieldAccess } from 'payload'

export const isAdmin: Access = ({ req }) =>
  req.user?.collection === 'users' && req.user.role === 'admin'
export const isStaff: Access = ({ req }) => req.user?.collection === 'users'
export const adminField: FieldAccess = ({ req }) =>
  req.user?.collection === 'users' && req.user.role === 'admin'
export const publishedOrStaff: Access = ({ req }) =>
  req.user?.collection === 'users' || { _status: { equals: 'published' } }
