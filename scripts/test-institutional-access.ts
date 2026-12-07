import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import sharp from 'sharp'

assert.ok(['/ges_saude_relationship_test','/ges_saude_enrollment_test','/ges_saude_academy_test','/ges_saude_services_final_test','/ges_saude_institutional_restore_test'].includes(new URL(process.env.DATABASE_URL!).pathname),'Ensaios de escrita exclusivamente numa base isolada aprovada.')

const payload = await getPayload({ config })
const suffix = randomBytes(8).toString('hex')
const users: number[] = [],
  pages: number[] = [],
  mediaIds: number[] = []
let passed = 0
try {
  const admin = await payload.create({
    collection: 'users',
    data: {
      name: 'Ensaio institucional',
      email: `admin-${suffix}@example.invalid`,
      password: randomBytes(32).toString('hex'),
      role: 'admin',
    },
  })
  users.push(admin.id)
  const editor = await payload.create({
    collection: 'users',
    data: {
      name: 'Ensaio editorial',
      email: `editor-${suffix}@example.invalid`,
      password: randomBytes(32).toString('hex'),
      role: 'editor',
    },
  })
  users.push(editor.id)
  const a = { ...admin, collection: 'users' as const },
    e = { ...editor, collection: 'users' as const }
  const doc = await payload.create({
    collection: 'pages',
    overrideAccess: false,
    user: a,
    data: {
      title: 'Ensaio descartável',
      slug: `audit-institution-${suffix}`,
      summary: 'Dados sintéticos.',
      _status: 'published',
      institutional: {
        approval: 'approved',
        mission: 'Missão de teste',
        provenance: { sourceReference: 'PRIVATE-SOURCE', approvalEvidence: 'PRIVATE-APPROVAL' },
        laboratory: { description: 'PRIVATE-LAB', publicationApproved: false },
        indicators: [
          {
            value: 10,
            label: 'Autorizado',
            publicationApproved: true,
            sourceReference: 'PRIVATE-INDICATOR',
          },
          { value: 20, label: 'PRIVATE-UNAPPROVED', publicationApproved: false },
        ],
      },
    },
  })
  pages.push(doc.id)
  const pub = await payload.findByID({ collection: 'pages', id: doc.id, overrideAccess: false })
  assert.equal(pub.institutional?.provenance, undefined)
  assert.equal(pub.institutional?.laboratory, undefined)
  assert.equal(pub.institutional?.indicators?.length, 1)
  assert.equal(pub.institutional?.indicators?.[0].sourceReference, undefined)
  assert.ok(!JSON.stringify(pub).includes('PRIVATE-'))
  passed += 5
  const image = await sharp({ create: { width: 4, height: 4, channels: 4, background: '#ffffff' } })
    .png()
    .toBuffer()
  const photo = await payload.create({
    collection: 'media',
    overrideAccess: false,
    user: a,
    data: {
      alt: 'Imagem sintética descartável',
      credit: 'Ensaio',
      authorizationReference: 'PRIVATE-PHOTO-PROOF',
      publicUseApproved: false,
    },
    file: {
      data: image,
      mimetype: 'image/png',
      name: `audit-institution-${suffix}.png`,
      size: image.length,
    },
  })
  mediaIds.push(photo.id)
  await payload.update({
    collection: 'pages',
    id: doc.id,
    user: a,
    overrideAccess: false,
    data: {
      institutional: { photographs: [{ image: photo.id, caption: 'PRIVATE-PHOTO-CAPTION' }] },
    },
  })
  for (const depth of [0, 1]) {
    const privatePhoto = await payload.findByID({
      collection: 'pages',
      id: doc.id,
      overrideAccess: false,
      depth,
    })
    assert.equal(privatePhoto.institutional?.photographs?.length, 0)
    assert.ok(!JSON.stringify(privatePhoto).includes('PRIVATE-PHOTO'))
    passed += 2
  }
  await payload.update({
    collection: 'media',
    id: photo.id,
    user: a,
    overrideAccess: false,
    data: { publicUseApproved: true },
  })
  const publicPhoto = await payload.findByID({
    collection: 'pages',
    id: doc.id,
    overrideAccess: false,
    depth: 1,
  })
  assert.equal(publicPhoto.institutional?.photographs?.length, 1)
  const media = publicPhoto.institutional?.photographs?.[0].image
  assert.equal(typeof media === 'object' ? media?.authorizationReference : 'unpopulated', undefined)
  passed += 2
  await assert.rejects(() =>
    payload.update({
      collection: 'pages',
      id: doc.id,
      overrideAccess: false,
      user: a,
      data: { institutional: { laboratory: { publicationApproved: true } } },
    }),
  )
  passed++
  // A omissão de _status não permite a um editor alterar uma versão publicada.
  await assert.rejects(() =>
    payload.update({
      collection: 'pages',
      id: doc.id,
      overrideAccess: false,
      user: e,
      data: { summary: 'Alteração indevida' },
    }),
  )
  passed++
  await payload.update({
    collection: 'pages',
    id: doc.id,
    overrideAccess: false,
    user: e,
    draft: true,
    data: { _status: 'draft', institutional: { mission: 'PRIVATE-DRAFT', approval: 'pending' } },
  })
  const draft = await payload.findByID({
    collection: 'pages',
    id: doc.id,
    overrideAccess: false,
    user: e,
    draft: true,
  })
  assert.equal(draft.institutional?.approval, 'approved')
  passed++
  await assert.rejects(() =>
    payload.findByID({ collection: 'pages', id: doc.id, overrideAccess: false, draft: true }),
  )
  passed++
  const stillPublished = await payload.findByID({
    collection: 'pages',
    id: doc.id,
    overrideAccess: false,
    draft: false,
  })
  assert.equal(stillPublished.institutional?.mission, 'Missão de teste')
  passed++
  await assert.rejects(() => payload.findVersions({ collection: 'pages', overrideAccess: false }))
  passed++
  await payload.update({
    collection: 'pages',
    id: doc.id,
    overrideAccess: false,
    user: a,
    data: {
      _status: 'published',
      institutional: {
        laboratory: {
          description: 'Referência sintética aprovada',
          publicationApproved: true,
          certificateEvidence: 'PRIVATE-CERTIFICATE',
          disclosureAuthorization: 'PRIVATE-AUTHORIZATION',
        },
      },
    },
  })
  const approvedLab = await payload.findByID({
    collection: 'pages',
    id: doc.id,
    overrideAccess: false,
  })
  assert.equal(approvedLab.institutional?.laboratory?.description, 'Referência sintética aprovada')
  assert.equal(approvedLab.institutional?.laboratory?.certificateEvidence, undefined)
  assert.equal(approvedLab.institutional?.laboratory?.disclosureAuthorization, undefined)
  passed += 3
  await payload.update({
    collection: 'pages',
    id: doc.id,
    overrideAccess: false,
    user: a,
    data: { _status: 'published', institutional: { approval: 'pending' } },
  })
  const pending = await payload.findByID({ collection: 'pages', id: doc.id, overrideAccess: false })
  assert.equal(pending.institutional, undefined)
  passed++
  console.log(
    `${passed} verificações institucionais aprovadas: proveniência privada, laboratório bloqueado, indicadores filtrados, publicação administrativa, protecção de rascunhos e versões.`,
  )
} finally {
  for (const id of pages) await payload.delete({ collection: 'pages', id, overrideAccess: true })
  for (const id of mediaIds) await payload.delete({ collection: 'media', id, overrideAccess: true })
  for (const id of users.reverse())
    await payload.delete({ collection: 'users', id, overrideAccess: true })
  await payload.destroy()
}
process.exit(0)
