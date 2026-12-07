import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'
import sharp from 'sharp'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { editionErrors, effectiveAvailability } from '../src/domains/academy/rules'
import type { Course, CourseEdition } from '../src/payload-types'
assert.ok(
  ['/ges_saude_academy_test','/ges_saude_relationship_test','/ges_saude_enrollment_test'].includes(new URL(process.env.DATABASE_URL!).pathname),
  'Ensaios de escrita apenas na base isolada.',
)
const payload = await getPayload({ config })
const suffix = randomBytes(8).toString('hex')
let checks = 0
const records: { test: string; result: string }[] = []
const check = (name: string, condition: unknown) => {
  assert.ok(condition, name)
  checks++
  records.push({ test: name, result: 'pass' })
}
const denied = async (name: string, fn: () => Promise<unknown>) => {
  await assert.rejects(fn, name)
  checks++
  records.push({ test: name, result: 'pass' })
}
const ids: number[] = [],
  editionIDs: number[] = [],
  userIDs: number[] = [],
  mediaIDs: number[] = []
const now = Date.now(),
  day = 86400000
const date = (offset: number) => new Date(now + offset * day).toISOString()
try {
  const admin = await payload.create({
    collection: 'users',
    data: {
      name: 'Ensaio sintético',
      email: `academy-admin-${suffix}@example.invalid`,
      password: randomBytes(32).toString('hex'),
      role: 'admin',
    },
  })
  const editor = await payload.create({
    collection: 'users',
    data: {
      name: 'Ensaio sintético',
      email: `academy-editor-${suffix}@example.invalid`,
      password: randomBytes(32).toString('hex'),
      role: 'editor',
    },
  })
  userIDs.push(admin.id, editor.id)
  const a = { ...admin, collection: 'users' as const },
    e = { ...editor, collection: 'users' as const }
  const base = {
    name: 'TESTE SINTÉTICO — Programa de Qualidade',
    slug: `test-academy-${suffix}`,
    area: 'quality' as const,
    summary: 'Conteúdo exclusivamente sintético para validação.',
    description: 'Descrição sintética. Não é oferta da Ges-Saúde.',
    modalities: ['online' as const],
    approval: 'approved' as const,
    visibility: 'public' as const,
    _status: 'published' as const,
    provenance: { sourceReference: 'PRIVATE-SOURCE', approvalEvidence: 'PRIVATE-EVIDENCE' },
    internalNotes: 'PRIVATE-NOTES',
  }
  const create = async (data: Partial<Course>) => {
    const c = await payload.create({
      collection: 'courses',
      user: a,
      overrideAccess: false,
      data: { ...base, ...data },
    })
    ids.push(c.id)
    return c
  }
  const visible = await create({})
  const hidden = await create({
    name: 'PRIVATE-COURSE',
    slug: `private-${suffix}`,
    _status: 'draft',
    visibility: 'private',
    approval: 'pending',
  })
  const privatePublished = await create({
    name: 'PRIVATE-PUBLISHED',
    slug: `private-published-${suffix}`,
    visibility: 'private',
  })
  const archived = await create({ slug: `archived-${suffix}`, visibility: 'archived' })
  for (const depth of [0, 1, 2]) {
    const result = await payload.findByID({
      collection: 'courses',
      id: visible.id,
      depth,
      overrideAccess: false,
    })
    check(
      `Sem notas ou proveniência em depth=${depth}`,
      !JSON.stringify(result).includes('PRIVATE-'),
    )
    for (const c of [hidden, privatePublished, archived])
      await denied(`Curso oculto ${c.visibility}/${c._status} depth=${depth}`, () =>
        payload.findByID({ collection: 'courses', id: c.id, depth, overrideAccess: false }),
      )
  }
  await denied('Versões de curso privadas', () =>
    payload.findVersions({ collection: 'courses', overrideAccess: false }),
  )
  await denied('Anónimo não cria curso', () =>
    payload.create({
      collection: 'courses',
      overrideAccess: false,
      data: { ...base, slug: `anon-${suffix}` },
    }),
  )
  await denied('Editor não publica', () =>
    payload.update({
      collection: 'courses',
      id: hidden.id,
      user: e,
      overrideAccess: false,
      data: { _status: 'published' },
    }),
  )
  const editorDraft = await payload.update({
    collection: 'courses',
    id: hidden.id,
    user: e,
    overrideAccess: false,
    draft: true,
    data: {
      approval: 'approved',
      provenance: { approvalEvidence: 'forged' },
      summary: 'Preparado pelo editor',
    },
  })
  check(
    'Editor não aprova ou forja evidência',
    editorDraft.approval === 'pending' &&
      editorDraft.provenance?.approvalEvidence === base.provenance.approvalEvidence,
  )
  await payload.update({
    collection: 'courses',
    id: visible.id,
    user: e,
    overrideAccess: false,
    draft: true,
    data: { _status: 'draft', summary: 'PRIVATE-DRAFT' },
  })
  check(
    'Rascunho mantém versão pública anterior',
    (
      await payload.findByID({
        collection: 'courses',
        id: visible.id,
        overrideAccess: false,
        draft: false,
      })
    ).summary === base.summary,
  )
  await denied('Rascunho directo não é público', () =>
    payload.findByID({ collection: 'courses', id: visible.id, overrideAccess: false, draft: true }),
  )
  await denied('Slug é estável', () =>
    payload.update({
      collection: 'courses',
      id: visible.id,
      user: a,
      overrideAccess: false,
      data: { slug: `changed-${suffix}` },
    }),
  )
  await denied('Publicação exige aprovação', () =>
    payload.update({
      collection: 'courses',
      id: hidden.id,
      user: a,
      overrideAccess: false,
      data: { _status: 'published', approval: 'pending' },
    }),
  )
  const edBase = {
    name: 'TESTE SINTÉTICO — Edição online',
    course: visible.id,
    startsAt: date(10),
    endsAt: date(11),
    schedule: '09h00–12h00, Africa/Luanda',
    modality: 'online' as const,
    location: 'Plataforma de ensaio',
    registrationOpensAt: date(-1),
    registrationDeadline: date(9),
    investment: 0,
    registrationFee: 0,
    currency: 'AOA' as const,
    paymentTerms: 'Condições sintéticas',
    participationTerms: 'Participação sintética',
    cancellationPolicy: 'Cancelamento sintético',
    trainers: [{ name: 'Formador sintético' }],
    capacity: 10,
    confirmedSeats: 2,
    operationalState: 'open' as const,
    visibility: 'public' as const,
    approval: 'approved' as const,
    _status: 'published' as const,
    provenance: base.provenance,
    internalNotes: 'PRIVATE-EDITION',
  }
  const edition = async (data: Partial<CourseEdition> = {}) => {
    const ed = await payload.create({
      collection: 'course-editions',
      user: a,
      overrideAccess: false,
      data: { ...edBase, ...data },
    })
    editionIDs.push(ed.id)
    return ed
  }
  const ed = await edition()
  for (const depth of [0, 1, 2]) {
    const result = await payload.findByID({
      collection: 'course-editions',
      id: ed.id,
      overrideAccess: false,
      depth,
    })
    check(
      `Edição pública com disponibilidade calculada depth=${depth}`,
      result.availability === 'window',
    )
    check(
      `Condições públicas, contador e fontes privados depth=${depth}`,
      result.investment === 0 &&
        result.confirmedSeats === undefined &&
        !JSON.stringify(result).includes('PRIVATE-'),
    )
  }
  const full = await edition({ name: 'Lotada sintética', confirmedSeats: 10 })
  check(
    'Lotação efectiva mesmo com campo privado removido',
    (await payload.findByID({ collection: 'course-editions', id: full.id, overrideAccess: false }))
      .availability === 'full',
  )
  const past = await edition({
    operationalState: 'closed',
    startsAt: date(-2),
    endsAt: date(-1),
    registrationOpensAt: date(-10),
    registrationDeadline: date(-3),
  })
  check(
    'Estado temporal sobrepõe estado manual antigo',
    (await payload.findByID({ collection: 'course-editions', id: past.id, overrideAccess: false }))
      .availability === 'completed',
  )
  const closed = await edition({ registrationDeadline: date(-0.5) })
  check(
    'Prazo expirado encerra disponibilidade',
    (
      await payload.findByID({
        collection: 'course-editions',
        id: closed.id,
        overrideAccess: false,
      })
    ).availability === 'closed',
  )
  const cancelled = await edition({ operationalState: 'cancelled' })
  check(
    'Cancelamento prevalece',
    (
      await payload.findByID({
        collection: 'course-editions',
        id: cancelled.id,
        overrideAccess: false,
      })
    ).availability === 'cancelled',
  )
  await denied('Cancelamento é terminal', () =>
    payload.update({
      collection: 'course-editions',
      id: cancelled.id,
      user: a,
      overrideAccess: false,
      data: { operationalState: 'open' },
    }),
  )
  for (const [name, data] of [
    ['Datas invertidas', { endsAt: date(9) }],
    ['Prazo posterior ao início', { registrationDeadline: date(12) }],
    ['Abertura posterior ao prazo', { registrationOpensAt: date(10) }],
    ['Preço negativo', { investment: -1 }],
    ['Precisão monetária inválida', { investment: 1.123 }],
    ['Capacidade fraccionada', { capacity: 1.5 }],
    ['Confirmações acima da lotação', { confirmedSeats: 11 }],
    ['Condições incompletas', { paymentTerms: '' }],
    ['Estado concluído no futuro', { operationalState: 'completed' }],
    ['Estado em realização no futuro', { operationalState: 'running' }],
    ['Modalidade incompatível', { modality: 'presential' }],
    ['Curso privado', { course: privatePublished.id }],
  ] as [string, Partial<CourseEdition>][])
    await denied(name, () => edition(data))
  await denied('Editor não publica edição', () =>
    payload.update({
      collection: 'course-editions',
      id: ed.id,
      user: e,
      overrideAccess: false,
      data: { name: 'Alteração não autorizada' },
    }),
  )
  await denied('Histórico de edições privado', () =>
    payload.findVersions({ collection: 'course-editions', overrideAccess: false }),
  )
  const draftEd = await edition({ _status: 'draft', visibility: 'private', approval: 'pending' })
  await denied('Edição não publicada oculta', () =>
    payload.findByID({ collection: 'course-editions', id: draftEd.id, overrideAccess: false }),
  )
  await payload.update({
    collection: 'courses',
    id: visible.id,
    user: a,
    overrideAccess: false,
    data: { ...base, visibility: 'private' },
  })
  for (const depth of [0, 1, 2]) {
    await denied(`Edição desaparece com curso privado depth=${depth}`, () =>
      payload.findByID({ collection: 'course-editions', id: ed.id, overrideAccess: false, depth }),
    )
    check(
      `Lista não expõe edição de curso privado depth=${depth}`,
      (
        await payload.find({
          collection: 'course-editions',
          overrideAccess: false,
          depth,
          where: { id: { equals: ed.id } },
        })
      ).totalDocs === 0,
    )
  }
  await payload.update({
    collection: 'courses',
    id: visible.id,
    user: a,
    overrideAccess: false,
    data: { ...base },
  })
  const image = await sharp({ create: { width: 4, height: 4, channels: 4, background: '#fff' } })
    .png()
    .toBuffer()
  const photo = await payload.create({
    collection: 'media',
    user: a,
    overrideAccess: false,
    data: {
      alt: 'Imagem sintética de ensaio',
      credit: 'Ensaio',
      authorizationReference: 'PRIVATE-PHOTO',
      publicUseApproved: false,
    },
    file: {
      data: image,
      mimetype: 'image/png',
      name: `academy-test-${suffix}.png`,
      size: image.length,
    },
  })
  mediaIDs.push(photo.id)
  await payload.update({
    collection: 'courses',
    id: visible.id,
    user: a,
    overrideAccess: false,
    data: { images: [photo.id] },
  })
  for (const depth of [0, 1, 2])
    check(
      `Media privado sem IDs depth=${depth}`,
      (
        await payload.findByID({
          collection: 'courses',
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
  check(
    'Media autorizado e sem fonte privada',
    !JSON.stringify(
      await payload.findByID({
        collection: 'courses',
        id: visible.id,
        depth: 2,
        overrideAccess: false,
      }),
    ).includes('PRIVATE-'),
  )
  check(
    'Limite exacto do prazo encerra',
    effectiveAvailability(edBase, Date.parse(edBase.registrationDeadline)) === 'closed',
  )
  check(
    'Abertura futura mantém planeada',
    effectiveAvailability({ ...edBase, registrationOpensAt: date(1) }, now) === 'planned',
  )
  check(
    'Validação pura detecta valores não finitos',
    editionErrors({ investment: Infinity }).length > 0,
  )
  console.log(`${checks} verificações da Academia aprovadas.`)
} finally {
  for (const id of editionIDs.reverse()) await payload.delete({ collection: 'course-editions', id })
  for (const id of ids.reverse()) await payload.delete({ collection: 'courses', id })
  for (const id of mediaIDs) await payload.delete({ collection: 'media', id })
  for (const id of userIDs.reverse()) await payload.delete({ collection: 'users', id })
  await payload.destroy()
  await fs.writeFile(
    process.env.ACADEMY_CHECK_FILE || 'auditoria/2026-12-05-academia/verificacoes/regras-e-acessos.json',
    JSON.stringify({ checks, records }, null, 2),
  )
}
process.exit(0)
