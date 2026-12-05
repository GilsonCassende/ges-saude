import { test, expect } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'
test.use({ trace: 'off', screenshot: 'off' })
test('CMS serviços e dados legais: edição, rascunho protegido, publicação e histórico', async ({
  page,
  request,
}) => {
  test.setTimeout(360000)
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  const payload = await getPayload({ config, key: 'services-e2e' })
  const password = randomBytes(32).toString('hex')
  const admin = await payload.create({
    collection: 'users',
    data: {
      name: 'Ensaio administrativo temporário',
      email: `services-${randomBytes(8).toString('hex')}@example.invalid`,
      password,
      role: 'admin',
    },
  })
  const user = { ...admin, collection: 'users' as const }
  const service = (
    await payload.find({
      collection: 'services',
      sort: 'order',
      limit: 1,
      user,
      overrideAccess: false,
      depth: 0,
    })
  ).docs[0]
  const institution = (
    await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'sobre' } },
      user,
      overrideAccess: false,
      depth: 0,
    })
  ).docs[0]
  const folder = process.env.AUDIT_CAPTURE_DIR || 'auditoria/2026-12-04-servicos/capturas'
  const publicService = async () => await (await request.get(`/api/services/${service.id}`)).json()
  const publish = () =>
    page.getByRole('button', { name: /^Publicar(?: alterações)?$|^Publish(?: changes)?$/i }).click()
  try {
    await fs.mkdir(folder, { recursive: true })
    await page.goto('/admin/login')
    await page.locator('input[name="email"]').fill(admin.email)
    await page.locator('input[name="password"]').fill(password)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 60000 })
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/admin/collections/services')
    await expect(page.getByRole('heading', { name: 'Serviços', exact: true })).toBeVisible()
    await page.screenshot({ path: `${folder}/admin-servicos-lista-1440.png` })
    await page.goto(`/admin/collections/services/${service.id}`)
    await expect(page.getByLabel(/^Nome\s*\*?$/)).toHaveValue(service.name)
    await page.screenshot({ path: `${folder}/admin-servico-1440.png` })
    const temporary = 'Ensaio editorial temporário do serviço.'
    await page.getByLabel(/^Resumo\s*\*?$/).fill(temporary)
    await page.getByRole('button', { name: /Guardar rascunho|Salvar rascunho|Save Draft/i }).click()
    await expect
      .poll(
        async () =>
          (
            await payload.findByID({
              collection: 'services',
              id: service.id,
              user,
              overrideAccess: false,
              draft: true,
            })
          ).summary,
      )
      .toBe(temporary)
    expect((await publicService()).summary).toBe(service.summary)
    await publish()
    await expect.poll(async () => (await publicService()).summary).toBe(temporary)
    for (const route of ['/', '/servicos', `/servicos/${service.slug}`])
      expect(await (await request.get(route)).text()).toContain(temporary)
    await page.goto(`/admin/collections/services/${service.id}`)
    await page.getByLabel(/^Resumo\s*\*?$/).fill(service.summary)
    await publish()
    await expect.poll(async () => (await publicService()).summary).toBe(service.summary)
    const versions = await payload.findVersions({
      collection: 'services',
      user,
      overrideAccess: false,
      where: { parent: { equals: service.id } },
    })
    expect(versions.totalDocs).toBeGreaterThanOrEqual(4)
    for (const width of [768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.getByLabel(/^Nome\s*\*?$/).scrollIntoViewIfNeeded()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      await page.screenshot({ path: `${folder}/admin-servico-${width}.png` })
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`/admin/collections/pages/${institution.id}`)
    for (const [label, value, name] of [
      ['Denominação', institution.institutional!.legalName!, 'denominacao'],
      ['NIF', '5001317407', 'nif'],
      ['Número de matrícula', '54215-22/221226', 'matricula'],
    ] as const) {
      const field = page.getByLabel(label, { exact: true })
      await expect(field).toHaveValue(value)
      await field.scrollIntoViewIfNeeded()
      await field
        .locator('..')
        .locator('..')
        .screenshot({ path: `${folder}/admin-campo-${name}.png` })
    }
    await page.getByLabel('NIF', { exact: true }).fill('5001317408')
    await page.getByRole('button', { name: /Guardar rascunho|Salvar rascunho|Save Draft/i }).click()
    await expect
      .poll(
        async () =>
          (
            await payload.findByID({
              collection: 'pages',
              id: institution.id,
              user,
              overrideAccess: false,
              draft: true,
            })
          ).institutional?.nif,
      )
      .toBe('5001317408')
    expect(
      (await (await request.get('/api/pages?where[slug][equals]=sobre')).json()).docs[0]
        .institutional.nif,
    ).toBe('5001317407')
    await page.getByLabel('NIF', { exact: true }).fill('5001317407')
    await publish()
  } finally {
    const latestService = await payload.findByID({
      collection: 'services',
      id: service.id,
      draft: true,
      user,
      overrideAccess: false,
    })
    if (latestService.summary !== service.summary || latestService._status !== 'published')
      await payload.update({
        collection: 'services',
        id: service.id,
        user,
        overrideAccess: false,
        data: { summary: service.summary, _status: 'published' },
      })
    const latestInstitution = await payload.findByID({
      collection: 'pages',
      id: institution.id,
      draft: true,
      user,
      overrideAccess: false,
    })
    if (
      latestInstitution.institutional?.nif !== '5001317407' ||
      latestInstitution._status !== 'published'
    )
      await payload.update({
        collection: 'pages',
        id: institution.id,
        user,
        overrideAccess: false,
        data: { institutional: { nif: '5001317407' }, _status: 'published' },
      })
    await payload.delete({ collection: 'users', id: admin.id })
    await payload.destroy()
  }
})

test('rascunho novo fica ausente de HTML, API, relações, homepage e sitemap', async ({
  request,
}) => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  const payload = await getPayload({ config, key: 'services-draft-e2e' })
  const suffix = randomBytes(6).toString('hex')
  const admin = await payload.create({
    collection: 'users',
    data: {
      name: 'Ensaio de rascunho temporário',
      email: `draft-${suffix}@example.invalid`,
      password: randomBytes(32).toString('hex'),
      role: 'admin',
    },
  })
  const user = { ...admin, collection: 'users' as const }
  const service = (
    await payload.find({ collection: 'services', sort: 'order', limit: 1, depth: 0 })
  ).docs[0]
  let hiddenID: number | undefined
  try {
    const { relatedSlugs, ...data } = JSON.parse(
      await fs.readFile('scripts/services-source.json', 'utf8'),
    )[0]
    void relatedSlugs
    const draft = await payload.create({
      collection: 'services',
      draft: true,
      user,
      overrideAccess: false,
      data: {
        ...data,
        slug: `draft-${suffix}`,
        name: `PRIVATE-DRAFT-${suffix}`,
        _status: 'draft',
        relatedServices: [],
      },
    })
    hiddenID = draft.id
    await payload.update({
      collection: 'services',
      id: service.id,
      user,
      overrideAccess: false,
      data: { relatedServices: [draft.id] },
    })
    const route = `/servicos/${draft.slug}`
    expect((await request.get(route)).status()).toBe(404)
    for (const depth of [0, 1, 2]) {
      const publicDoc = await (
        await request.get(`/api/services/${service.id}?depth=${depth}`)
      ).json()
      expect(publicDoc.relatedServices).toEqual([])
      expect(publicDoc.provenance).toBeUndefined()
      for (const mode of ['', '&draft=true']) {
        const hidden = await (
          await request.get(`/api/services?where[slug][equals]=${draft.slug}&depth=${depth}${mode}`)
        ).json()
        expect(hidden.docs).toEqual([])
      }
    }
    for (const path of ['/', '/servicos', `/servicos/${service.slug}`, '/sitemap.xml']) {
      const html = await (await request.get(path)).text()
      expect(html).not.toContain(draft.name)
      expect(html).not.toContain(draft.slug)
    }
  } finally {
    await payload.update({
      collection: 'services',
      id: service.id,
      user,
      overrideAccess: false,
      data: {
        relatedServices: (service.relatedServices || []).map((r) =>
          typeof r === 'number' ? r : r.id,
        ),
      },
    })
    if (hiddenID) await payload.delete({ collection: 'services', id: hiddenID })
    await payload.delete({ collection: 'users', id: admin.id })
    await payload.destroy()
  }
})
