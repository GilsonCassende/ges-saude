import { getPayload } from 'payload'
import config from '../src/payload.config'
import { cleanEnrollmentFixture, identity, isolated } from './enrollment-fixtures'
isolated()
const p = await getPayload({ config })
try {
  const admins = await p.find({ collection: 'users', limit: 100, depth: 0, where: { name: { equals: 'ADMINISTRADOR SINTÉTICO V7' } } })
  for (const admin of admins.docs) {
    if (!admin.email.endsWith('@example.invalid')) throw new Error('Conta fora do recorte sintético.')
    const courses = await p.find({ collection: 'courses', limit: 100, depth: 0, where: { slug: { like: 'sintetico-inscricoes-' } } })
    for (const course of courses.docs) {
      const editions = await p.find({ collection: 'course-editions', limit: 100, depth: 0, where: { course: { equals: course.id } } })
      await cleanEnrollmentFixture(p, { admin, user: identity(admin), course, editionIDs: editions.docs.map(e => e.id) })
    }
  }
  console.log('Limpeza do ensaio V7 interrompido concluída na base isolada.')
} finally { await p.destroy() }
