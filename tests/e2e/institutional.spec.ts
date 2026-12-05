import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'

const folder =
  process.env.AUDIT_CAPTURE_DIR || 'auditoria/2026-12-03-conteudos-institucionais/capturas'
const routes = [
  ['/', 'inicio'],
  ['/sobre', 'sobre'],
  ['/politica-da-qualidade', 'politica-da-qualidade'],
] as const
for (const width of [1440, 768, 390, 360]) {
  for (const [route, name] of routes) {
    test(`${name}: leitura, links, acessibilidade e captura a ${width}px`, async ({
      page,
      request,
    }) => {
      const errors: string[] = [],
        broken: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      page.on('response', (r) => {
        if (r.status() >= 400) broken.push(`${r.status()} ${new URL(r.url()).pathname}`)
      })
      await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 })
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.locator('main')).not.toContainText(
        /Santa Cecília|MSECB|laboratório certificado|Icolo e Bengo|47 turmas/,
      )
      if (route !== '/politica-da-qualidade') {
        await expect(page.locator('.numbers-grid > div')).toHaveCount(6)
        expect(await page.locator('.numbers-grid dd').allTextContents()).toEqual([
          '50',
          '459',
          '16',
          '13',
          '6',
          '5',
        ])
        await expect(page.locator('.laboratory-reference')).toHaveCount(0)
      }
      if (route === '/sobre') {
        await expect(page.locator('.values-list li')).toHaveCount(6)
        await expect(page.locator('.founding-year strong')).toHaveText('2022')
        if (width >= 1024)
          await expect(page.locator('.desktop-navigation a[aria-current="page"]')).toHaveText(
            'Sobre nós',
          )
      }
      if (route === '/politica-da-qualidade') {
        await expect(page.locator('h1')).toHaveText('Política da Qualidade.')
        const source = {
          ...JSON.parse(await fs.readFile('scripts/institutional-source.json', 'utf8')),
          ...JSON.parse(await fs.readFile('scripts/institutional-update-2026-12-04.json', 'utf8')),
        }
        await expect(page.locator('.official-policy')).toHaveText(
          source.qualityPolicy.replace(/\n\n/g, ''),
        )
      }
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(
        result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
      ).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      const links = await page
        .locator('a[href]')
        .evaluateAll((nodes) => nodes.map((n) => (n as HTMLAnchorElement).getAttribute('href')!))
      for (const href of new Set(links)) {
        const url = new URL(href, page.url())
        if (url.origin !== new URL(page.url()).origin) continue
        const response = await request.get(url.pathname)
        expect(response.status(), href).toBe(200)
        if (url.hash)
          expect(await response.text(), href).toContain(
            `id="${decodeURIComponent(url.hash.slice(1))}"`,
          )
      }
      await page.locator('footer').scrollIntoViewIfNeeded()
      await page.locator('footer img').evaluate((img) => (img as HTMLImageElement).decode())
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await fs.mkdir(folder, { recursive: true })
      await page.screenshot({
        path: `${folder}/${name}-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      })
      if (route === '/')
        await page
          .locator('.institutional-numbers')
          .screenshot({ path: `${folder}/indicadores-${width}.png`, animations: 'disabled' })
      expect(errors).toEqual([])
      expect(broken).toEqual([])
    })
  }
}

for (const width of [768, 390, 360]) {
  test(`navegação institucional móvel, destinos e estados activos a ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page
      .getByRole('navigation', { name: 'Navegação móvel' })
      .getByRole('link', { name: 'Sobre nós', exact: true })
      .click()
    await expect(page).toHaveURL(/\/sobre$/)
    await expect(page.getByRole('dialog')).not.toBeVisible()
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await expect(page.locator('.mobile-menu a[aria-current="page"]')).toHaveText('Sobre nós')
    await page
      .getByRole('navigation', { name: 'Navegação móvel' })
      .getByRole('link', { name: 'Política da Qualidade', exact: true })
      .click()
    await expect(page).toHaveURL(/\/politica-da-qualidade$/)
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await expect(page.locator('.mobile-menu a[aria-current="page"]')).toHaveText(
      'Política da Qualidade',
    )
    await page.screenshot({ path: `${folder}/menu-institucional-${width}.png` })
    const audit = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(audit.violations.map((v) => v.id)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused()
  })
}

test('APIs anónimas não expõem notas, proveniência, laboratório ou versões', async ({
  request,
}) => {
  for (const suffix of ['', '&draft=true', '&depth=2']) {
    const response = await request.get(`/api/pages?where[slug][equals]=sobre${suffix}`)
    expect(response.status()).toBe(200)
    const data = await response.json()
    expect(data.docs).toHaveLength(1)
    const i = data.docs[0].institutional
    expect(i.provenance).toBeUndefined()
    expect(i.laboratory).toBeUndefined()
    expect(
      i.indicators.every(
        (item: Record<string, unknown>) => !item.sourceReference && item.publicationApproved,
      ),
    ).toBe(true)
    expect(data.docs[0].internalNotes).toBeUndefined()
    expect(JSON.stringify(data)).not.toMatch(
      /Santa Cecília|MSECB|originalHistory|pendingProposal|approvalEvidence/,
    )
  }
  expect((await request.get('/api/pages/versions')).status()).toBe(403)
})

test('conteúdos oficiais completos e novas páginas disponíveis sem JavaScript', async ({
  browser,
  request,
}) => {
  const source = {
    ...JSON.parse(await fs.readFile('scripts/institutional-source.json', 'utf8')),
    ...JSON.parse(await fs.readFile('scripts/institutional-update-2026-12-04.json', 'utf8')),
  }
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto('/sobre')
    await expect(page.locator('.institution-opening-copy')).toHaveText(source.summary)
    await expect(page.locator('.history-copy')).toHaveText(source.history.replace(/\n\n/g, ''))
    await expect(page.locator('.purpose-grid article').nth(0).locator('p')).toHaveText(
      source.mission,
    )
    await expect(page.locator('.purpose-grid article').nth(1).locator('p')).toHaveText(
      source.vision,
    )
    for (const [index, value] of source.values.entries()) {
      await expect(page.locator('.values-list li').nth(index).locator('h3')).toHaveText(value.title)
      await expect(page.locator('.values-list li').nth(index).locator('p')).toHaveText(value.body)
    }
    await expect(page.locator('main img')).toHaveCount(0)
    await page.getByRole('link', { name: 'Ler a Política da Qualidade', exact: true }).click()
    await expect(page.locator('.official-policy')).toHaveText(
      source.qualityPolicy.replace(/\n\n/g, ''),
    )
    for (const path of ['/sobre', '/politica-da-qualidade']) {
      const response = await request.get(path)
      expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow')
    }
  } finally {
    await context.close()
  }
})

test('novas páginas: reflow com texto ampliado a 200%', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  for (const route of ['/sobre', '/politica-da-qualidade']) {
    await page.goto(route)
    await page.addStyleTag({ content: 'html{font-size:200% !important;}' })
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      1280,
    )
    await page.screenshot({ path: `${folder}/zoom-${route.slice(1)}-200.png` })
  }
})
