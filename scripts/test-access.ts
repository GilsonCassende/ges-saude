import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'

assert.ok(['/ges_saude_relationship_test','/ges_saude_enrollment_test','/ges_saude_academy_test','/ges_saude_services_final_test','/ges_saude_institutional_restore_test'].includes(new URL(process.env.DATABASE_URL!).pathname),'Ensaios de escrita exclusivamente numa base isolada aprovada.')

const payload = await getPayload({ config })
const suffix = randomBytes(8).toString('hex')
const users: number[] = []
const pages: number[] = []
const media: number[] = []
let passed = 0
const denied = async (operation: () => Promise<unknown>) => {
  await assert.rejects(operation)
  passed++
}
try {
  // Bootstrap sintético estritamente interno ao ensaio. Credenciais aleatórias e eliminadas no finally.
  const admin = await payload.create({
    collection: 'users',
    data: {
      name: 'Auditoria técnica',
      email: `admin-${suffix}@example.invalid`,
      password: randomBytes(32).toString('hex'),
      role: 'admin',
    },
    overrideAccess: true,
  })
  users.push(admin.id)
  const editor = await payload.create({
    collection: 'users',
    data: {
      name: 'Auditoria editorial',
      email: `editor-${suffix}@example.invalid`,
      password: randomBytes(32).toString('hex'),
      role: 'editor',
    },
    overrideAccess: true,
  })
  users.push(editor.id)
  const staffAdmin = { ...admin, collection: 'users' as const }
  const staffEditor = { ...editor, collection: 'users' as const }
  await denied(() => payload.find({ collection: 'users', overrideAccess: false }))
  await denied(() =>
    payload.create({
      collection: 'users',
      overrideAccess: false,
      data: {
        name: 'Bloqueado',
        email: `blocked-${suffix}@example.invalid`,
        password: randomBytes(32).toString('hex'),
        role: 'editor',
      },
    }),
  )
  await denied(() => payload.findGlobal({ slug: 'institution', overrideAccess: false }))
  await denied(() =>
    payload.update({
      collection: 'users',
      id: editor.id,
      overrideAccess: false,
      user: staffEditor,
      data: { role: 'admin' },
    }),
  )
  const draft = await payload.create({
    collection: 'pages',
    overrideAccess: false,
    user: staffEditor,
    data: {
      title: 'Conteúdo sintético',
      slug: `audit-${suffix}`,
      summary: 'Ensaio descartável',
      internalNotes: 'Não público',
      _status: 'draft',
    },
  })
  pages.push(draft.id)
  const hidden = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    where: { id: { equals: draft.id } },
  })
  assert.equal(hidden.totalDocs, 0)
  passed++
  await denied(() => payload.findVersions({ collection: 'pages', overrideAccess: false }))
  await denied(() =>
    payload.update({
      collection: 'pages',
      id: draft.id,
      overrideAccess: false,
      user: staffEditor,
      data: { _status: 'published' },
    }),
  )
  await payload.update({
    collection: 'pages',
    id: draft.id,
    overrideAccess: false,
    user: staffAdmin,
    data: { _status: 'published' },
  })
  const visible = await payload.findByID({
    collection: 'pages',
    id: draft.id,
    overrideAccess: false,
  })
  assert.equal(visible.internalNotes, undefined)
  passed++
  const image = await sharp({ create: { width: 4, height: 4, channels: 4, background: '#ffffff' } })
    .png()
    .toBuffer()
  const file = await payload.create({
    collection: 'media',
    overrideAccess: false,
    user: staffAdmin,
    data: {
      alt: 'Imagem sintética de teste',
      credit: 'Ensaio técnico descartável',
      authorizationReference: 'SYNTHETIC-TEST',
      publicUseApproved: false,
    },
    file: { data: image, mimetype: 'image/png', name: `audit-${suffix}.png`, size: image.length },
  })
  media.push(file.id)
  const restricted = await payload.find({
    collection: 'media',
    overrideAccess: false,
    where: { id: { equals: file.id } },
  })
  assert.equal(restricted.totalDocs, 0)
  passed++
  const baseURL =
    process.env.TEST_BASE_URL || process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const raw = await fetch(`${baseURL}/api/media/file/${file.filename}`)
  assert.ok([403, 404].includes(raw.status))
  await raw.arrayBuffer()
  passed++
  await payload.update({
    collection: 'media',
    id: file.id,
    overrideAccess: false,
    user: staffAdmin,
    data: { publicUseApproved: true },
  })
  const approved = await payload.findByID({
    collection: 'media',
    id: file.id,
    overrideAccess: false,
  })
  assert.equal(approved.authorizationReference, undefined)
  passed++
  const publicFile = await fetch(`${baseURL}/api/media/file/${file.filename}`)
  assert.equal(publicFile.status, 200)
  await publicFile.arrayBuffer()
  passed++
  console.log(
    `${passed} verificações de acesso aprovadas: Local API real, permissões, rascunhos, campos internos e ficheiros HTTP.`,
  )
} finally {
  for (const id of pages) await payload.delete({ collection: 'pages', id, overrideAccess: true })
  for (const id of media) await payload.delete({ collection: 'media', id, overrideAccess: true })
  for (const id of users.reverse())
    await payload.delete({ collection: 'users', id, overrideAccess: true })
  await payload.destroy()
}
// A CLI só termina com sucesso depois das asserções e da limpeza aguardadas.
process.exit(0)
