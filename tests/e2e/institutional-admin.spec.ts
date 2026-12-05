import { test, expect } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'
import { isDeepStrictEqual } from 'node:util'

// Nenhuma password, cookie ou request autenticado em traces/capturas.
test.use({ trace: 'off', screenshot: 'off' })
test('CMS: rascunho, publicação real e propagação partilhada', async ({ page, request }) => {
  test.setTimeout(240000)
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  const payload = await getPayload({ config, key: 'institutional-e2e' })
  const password = randomBytes(32).toString('hex')
  const admin = await payload.create({
    collection: 'users',
    data: {
      name: 'Ensaio administrativo temporário',
      email: `audit-${randomBytes(8).toString('hex')}@example.invalid`,
      password,
      role: 'admin',
    },
  })
  const user = { ...admin, collection: 'users' as const }
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'sobre' } },
    limit: 1,
    draft: true,
    user,
    overrideAccess: false,
  })
  const original = existing.docs[0]
  expect(original.institutional?.provenance?.importKey).toBe('director-2026-12-03-v1')
  const slogan = original.institutional!.slogan!
  const temporary = 'GES-SAÚDE – Ensaio editorial temporário.'
  const folder =
    process.env.AUDIT_CAPTURE_DIR || 'auditoria/2026-12-03-conteudos-institucionais/capturas'
  try {
    await page.goto('/admin/login')
    await page.locator('input[name="email"]').fill(admin.email)
    await page.locator('input[name="password"]').fill(password)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 60000 })
    await page.goto(`/admin/collections/pages/${original.id}`)
    await page.setViewportSize({ width: 1440, height: 1000 })
    await expect(page.getByLabel('Slogan', { exact: true })).toHaveValue(slogan)
    await fs.mkdir(folder, { recursive: true })
    // Captura do primeiro ecrã: não inclui as áreas privadas inferiores.
    await page.screenshot({ path: `${folder}/admin-institucional-1440.png` })
    await page.getByLabel('Slogan', { exact: true }).fill(temporary)
    await page.getByRole('button', { name: /Guardar rascunho|Salvar rascunho|Save Draft/i }).click()
    await expect
      .poll(async () => {
        const draft = await payload.findByID({
          collection: 'pages',
          id: original.id,
          user,
          overrideAccess: false,
          draft: true,
        })
        return draft.institutional?.slogan
      })
      .toBe(temporary)
    const read = async () =>
      (await (await request.get('/api/pages?where[slug][equals]=sobre')).json()).docs[0]
    expect((await read()).institutional.slogan).toBe(slogan)
    await page
      .getByRole('button', { name: /^Publicar(?: alterações)?$|^Publish(?: changes)?$/i })
      .click()
    await expect.poll(async () => (await read()).institutional.slogan).toBe(temporary)
    for (const route of ['/', '/sobre', '/politica-da-qualidade']) {
      const html = await (await request.get(route)).text()
      expect(html).toContain(temporary)
    }
    await page.goto(`/admin/collections/pages/${original.id}`)
    await page.getByLabel('Slogan', { exact: true }).fill(slogan)
    await page
      .getByRole('button', { name: /^Publicar(?: alterações)?$|^Publish(?: changes)?$/i })
      .click()
    await expect.poll(async () => (await read()).institutional.slogan).toBe(slogan)
    // Campos novos; sem capturar proveniência nem referência privada ao laboratório.
    for (const [label, name] of [
      ['Missão', 'missao'],
      ['Política da Qualidade — texto oficial integral', 'politica'],
    ] as const) {
      const field = page.getByLabel(label, { exact: true })
      await field.scrollIntoViewIfNeeded()
      await field
        .locator('..')
        .locator('..')
        .screenshot({ path: `${folder}/admin-campo-${name}.png` })
    }
    for (const width of [768, 390, 360]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 })
      await page.getByLabel('Denominação', { exact: true }).scrollIntoViewIfNeeded()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      await page.screenshot({ path: `${folder}/admin-institucional-${width}.png` })
    }
  } finally {
    // Repõe todos os campos da fonte importada; preserva o histórico de edição.
    const { id, createdAt, updatedAt, ...data } = original
    void createdAt
    void updatedAt
    const latest = await payload.findByID({
      collection: 'pages',
      id,
      draft: true,
      user,
      overrideAccess: false,
    })
    if (
      latest._status !== 'published' ||
      !isDeepStrictEqual(latest.institutional, original.institutional)
    ) {
      await payload.update({
        collection: 'pages',
        id,
        user,
        overrideAccess: false,
        data: { ...data, _status: 'published' },
      })
    }
    await payload.delete({ collection: 'users', id: admin.id, overrideAccess: true })
    await payload.destroy()
  }
})
