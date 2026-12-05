import { expect, test } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'
import { homeFoundation } from '../../src/domains/institution/content'

// Evita conservar requests de login com passwords temporárias em traces de falha.
test.use({ trace: 'off', screenshot: 'off' })

test('autenticação administrativa e compatibilidade com a fonte institucional partilhada', async ({ page }) => {
  test.setTimeout(180000)
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  const payload = await getPayload({ config })
  const suffix = randomBytes(8).toString('hex')
  const password = randomBytes(32).toString('hex')
  const admin = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: {
      name: 'Auditoria técnica temporária',
      email: `audit-${suffix}@example.invalid`,
      password,
      role: 'admin',
    },
  })
  const user = { ...admin, collection: 'users' as const }
  let createdPage: number | undefined
  try {
    await page.goto('/admin/login')
    await page.locator('input[name="email"]').fill(admin.email)
    await page.locator('input[name="password"]').fill(password)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 60000 })
    await expect(page.getByRole('link', { name: 'Páginas', exact: true }).first()).toBeVisible()
    const captureFolder =
      process.env.AUDIT_CAPTURE_DIR || 'auditoria/2026-12-02-direccao-artistica/capturas'
    await fs.mkdir(captureFolder, { recursive: true })
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.screenshot({
      path: `${captureFolder}/admin-painel-1440.png`,
      fullPage: true,
    })
    const existing = await payload.count({
      collection: 'pages',
      overrideAccess: false,
      user,
      where: { slug: { equals: 'inicio' } },
    })
    // Não sobrescrever conteúdos pré-existentes do responsável institucional.
    const institution = await payload.count({
      collection: 'pages',
      overrideAccess: true,
      where: { slug: { equals: 'sobre' } },
    })
    if (existing.totalDocs === 0 && institution.totalDocs === 0) {
      const content = await payload.create({
        collection: 'pages',
        overrideAccess: false,
        user,
        data: {
          slug: 'inicio',
          title: homeFoundation.title,
          summary: 'Verificação editorial temporária.',
          _status: 'published',
        },
      })
      createdPage = content.id
      await page.goto('/')
      await expect(page.locator('.hero-summary')).toHaveText('Verificação editorial temporária.')
      await payload.update({
        collection: 'pages',
        id: content.id,
        overrideAccess: false,
        user,
        data: { summary: homeFoundation.summary },
      })
      await page.reload()
      await expect(page.locator('.hero-summary')).toHaveText(homeFoundation.summary)
    }
    const logoutStatus = await page.evaluate(async () => {
      const response = await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'same-origin',
      })
      await response.text()
      return response.status
    })
    expect(logoutStatus).toBe(200)
  } finally {
    if (createdPage)
      await payload.delete({ collection: 'pages', id: createdPage, overrideAccess: true })
    await payload.delete({ collection: 'users', id: admin.id, overrideAccess: true })
    await payload.destroy()
  }
})
