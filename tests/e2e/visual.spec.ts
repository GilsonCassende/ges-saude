import { expect, test } from '@playwright/test'
import fs from 'node:fs/promises'

const folder = process.env.AUDIT_CAPTURE_DIR || 'auditoria/2026-12-02-direccao-artistica/capturas'
for (const width of [1920, 1440, 1280, 1024, 768, 390, 360]) {
  test(`página completa ${width}px sem overflow`, async ({ page }) => {
    await fs.mkdir(folder, { recursive: true })
    await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 })
    await page.goto('/')
    await expect(page.locator('#hero-title')).toBeVisible({ timeout: 60000 })
    await page.evaluate(async () => {
      await document.fonts.ready
    })
    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    const footerImageWidth = await page.locator('.site-footer img').evaluate(async (node) => {
      const image = node as HTMLImageElement
      await image.decode()
      return image.naturalWidth
    })
    expect(footerImageWidth).toBeGreaterThan(0)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const overflow = await page.evaluate(() => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }))
    expect(overflow.document).toBeLessThanOrEqual(width)
    expect(overflow.body).toBeLessThanOrEqual(width)
    // Critérios do novo hero: texto e acções distintos, CTA acessível no primeiro ecrã.
    const positions = await page.evaluate(() => ({
      titleBottom: document.querySelector('h1')!.getBoundingClientRect().bottom,
      summaryTop: document.querySelector('.hero-summary')!.getBoundingClientRect().top,
      actionsTop: document.querySelector('.hero-actions')!.getBoundingClientRect().top,
      summaryBottom: document.querySelector('.hero-summary')!.getBoundingClientRect().bottom,
      primaryBottom: document.querySelector('.hero-actions a')!.getBoundingClientRect().bottom,
      viewportHeight: innerHeight,
    }))
    expect(positions.titleBottom).toBeLessThan(positions.summaryTop)
    expect(positions.summaryBottom).toBeLessThan(positions.actionsTop)
    expect(positions.primaryBottom).toBeLessThan(positions.viewportHeight)
    await expect(page.locator('.service-item')).toHaveCount(7)
    for (const description of await page.locator('.service-description').all())
      await expect(description).toBeVisible()
    await expect(page.locator('.methodology-list > li')).toHaveCount(5)
    await page.screenshot({
      path: `${folder}/inicio-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    })
    await page.screenshot({ path: `${folder}/primeiro-ecra-${width}.png`, animations: 'disabled' })
    await expect(page.locator('h1')).toBeVisible()
  })
}

test('menu móvel aberto e acessível', async ({ page }) => {
  await fs.mkdir(folder, { recursive: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.screenshot({ path: `${folder}/menu-mobile-390.png` })
})

test('entrada administrativa operacional', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/admin')
  await expect(page.locator('body')).toContainText(
    /Payload|Ges-Saúde|E-mail|Email|Acesso administrativo/i,
  )
  await page.screenshot({ path: `${folder}/admin-entrada-1440.png`, fullPage: true })
  expect(errors).toEqual([])
})
