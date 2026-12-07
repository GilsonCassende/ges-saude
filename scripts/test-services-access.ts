import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'
import type { Service } from '../src/payload-types'
import fs from 'node:fs/promises'
assert.ok(['/ges_saude_relationship_test','/ges_saude_enrollment_test','/ges_saude_academy_test','/ges_saude_services_final_test','/ges_saude_institutional_restore_test'].includes(new URL(process.env.DATABASE_URL!).pathname),'Ensaios de escrita exclusivamente numa base isolada aprovada.')

const payload = await getPayload({ config })
const ids: number[] = [],
  users: number[] = [],
  media: number[] = []
let passed = 0
const ok = (condition: unknown) => {
  assert.ok(condition)
  passed++
}
const denied = async (f: () => Promise<unknown>) => {
  await assert.rejects(f)
  passed++
}
try {
  const suffix = randomBytes(6).toString('hex')
  const makeUser = async (role: 'admin' | 'editor') => {
    const u = await payload.create({
      collection: 'users',
      data: {
        name: 'Ensaio temporário',
        email: `${role}-${suffix}@example.invalid`,
        password: randomBytes(32).toString('hex'),
        role,
      },
    })
    users.push(u.id)
    return { ...u, collection: 'users' as const }
  }
  const a = await makeUser('admin'),
    e = await makeUser('editor')
  const [source] = JSON.parse(await fs.readFile('scripts/services-source.json', 'utf8'))
  const { relatedSlugs, ...base } = source
  void relatedSlugs
  const create = async (slug: string, published: boolean) => {
    const d = await payload.create({
      collection: 'services',
      overrideAccess: false,
      user: a,
      data: {
        ...base,
        slug,
        _status: published ? 'published' : 'draft',
        approval: 'approved',
        provenance: {
          sourceReference: 'PRIVATE-SERVICE-SOURCE',
          approvalEvidence: 'PRIVATE-SERVICE-APPROVAL',
        },
        internalNotes: 'PRIVATE-SERVICE-NOTES',
      },
    })
    ids.push(d.id)
    return d
  }
  const hidden = await create(`hidden-${suffix}`, false),
    visible = await create(`visible-${suffix}`, true)
  await payload.update({
    collection: 'services',
    id: visible.id,
    user: a,
    overrideAccess: false,
    data: { relatedServices: [hidden.id] },
  })
  for (const depth of [0, 1, 2]) {
    const result = await payload.findByID({
      collection: 'services',
      id: visible.id,
      overrideAccess: false,
      depth,
    })
    ok(!JSON.stringify(result).includes('PRIVATE-'))
    ok(result.relatedServices?.length === 0)
    ok(
      (
        await payload.find({
          collection: 'services',
          where: { id: { equals: hidden.id } },
          overrideAccess: false,
          depth,
        })
      ).totalDocs === 0,
    )
  }
  await denied(() => payload.findVersions({ collection: 'services', overrideAccess: false }))
  await denied(() =>
    payload.create({
      collection: 'services',
      overrideAccess: false,
      data: { ...base, slug: `blocked-${suffix}` },
    }),
  )
  await denied(() =>
    payload.update({
      collection: 'services',
      id: visible.id,
      overrideAccess: false,
      user: e,
      data: { summary: 'Tentativa sem estado' },
    }),
  )
  await denied(() =>
    payload.update({
      collection: 'services',
      id: hidden.id,
      overrideAccess: false,
      user: e,
      data: { _status: 'published' },
    }),
  )
  await denied(() =>
    payload.update({
      collection: 'services',
      id: visible.id,
      user: a,
      overrideAccess: false,
      data: { slug: `changed-${suffix}` },
    }),
  )
  const drafted = await payload.update({
    collection: 'services',
    id: visible.id,
    user: e,
    overrideAccess: false,
    draft: true,
    data: { _status: 'draft', summary: 'PRIVATE-DRAFT-CONTENT', approval: 'pending' },
  })
  ok(drafted.approval === 'approved')
  ok(
    (
      await payload.findByID({
        collection: 'services',
        id: visible.id,
        overrideAccess: false,
        draft: false,
      })
    ).summary === base.summary,
  )
  await denied(() =>
    payload.findByID({
      collection: 'services',
      id: visible.id,
      overrideAccess: false,
      draft: true,
    }),
  )
  await denied(() =>
    payload.update({
      collection: 'services',
      id: hidden.id,
      user: a,
      overrideAccess: false,
      data: { _status: 'published', approval: 'pending' },
    }),
  )
  ok(
    (
      await payload.find({
        collection: 'services',
        overrideAccess: false,
        where: { id: { equals: hidden.id } },
      })
    ).totalDocs === 0,
  )
  const image = await sharp({ create: { width: 4, height: 4, channels: 4, background: '#fff' } })
    .png()
    .toBuffer()
  const photo = await payload.create({
    collection: 'media',
    user: a,
    overrideAccess: false,
    data: {
      alt: 'Ensaio',
      credit: 'Ensaio',
      authorizationReference: 'PRIVATE-PHOTO',
      publicUseApproved: false,
    },
    file: { data: image, mimetype: 'image/png', name: `service-${suffix}.png`, size: image.length },
  })
  media.push(photo.id)
  await payload.update({
    collection: 'services',
    id: visible.id,
    user: a,
    overrideAccess: false,
    data: { _status: 'published', summary: base.summary, images: [photo.id] },
  })
  for (const depth of [0, 1])
    ok(
      (
        await payload.findByID({
          collection: 'services',
          id: visible.id,
          depth,
          overrideAccess: false,
        })
      ).images?.length === 0,
    )
  await payload.update({
    collection: 'media',
    id: photo.id,
    user: a,
    overrideAccess: false,
    data: { publicUseApproved: true },
  })
  const withImage = await payload.findByID({
    collection: 'services',
    id: visible.id,
    overrideAccess: false,
    depth: 1,
  })
  ok(withImage.images?.length === 1 && !JSON.stringify(withImage).includes('PRIVATE-'))
  const published = await payload.find({
    collection: 'services',
    limit: 100,
    overrideAccess: false,
  })
  ok(published.docs.every((s) => s._status === 'published' && s.approval === 'approved'))
  const institution = (
    await payload.find({
      collection: 'pages',
      overrideAccess: false,
      where: { slug: { equals: 'sobre' } },
    })
  ).docs[0].institutional
  ok(institution?.nif === '5001317407' && institution.registrationNumber === '54215-22/221226')
  ok(!institution?.updateKey && !institution?.provenance)
  // Asserção de tipos para manter o ensaio ligado ao contrato gerado.
  const typed: Service = visible
  ok(Boolean(typed.slug))
  console.log(
    `${passed} verificações de serviços aprovadas: aprovação, rascunhos, slug, versões, relações e media, dados legais e privacidade.`,
  )
} finally {
  for (const id of ids.reverse()) await payload.delete({ collection: 'services', id })
  for (const id of media) await payload.delete({ collection: 'media', id })
  for (const id of users.reverse()) await payload.delete({ collection: 'users', id })
  await payload.destroy()
}
process.exit(0)
