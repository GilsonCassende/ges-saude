import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'
const source = JSON.parse(await fs.readFile('scripts/services-source.json', 'utf8')) as {
  slug: string
  name: string
  summary: string
  description: string
  seo: { title: string; description: string }
}[]
const legal = JSON.parse(await fs.readFile('scripts/institutional-update-2026-12-04.json', 'utf8'))
const folder = process.env.AUDIT_CAPTURE_DIR || 'auditoria/2026-12-04-servicos/capturas'
for (const width of [1440, 768, 390]) {
  for (const item of [{ slug: '', name: 'Serviços especializados' }, ...source]) {
    const route = `/servicos${item.slug ? '/' + item.slug : ''}`
    test(`${route}: conteúdo, SEO, acessibilidade e captura ${width}px`, async ({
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
      const response = await page.goto(route)
      expect(response?.status()).toBe(200)
      expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow')
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page).toHaveTitle(`${item.name} | Ges-Saúde`)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        new URL(route, 'http://localhost:3000').href,
      )
      if (item.slug) {
        const official = source.find((s) => s.slug === item.slug)!
        await expect(page.locator('h1')).toHaveText(official.name)
        await expect(page.locator('.service-opening-aside > p')).toHaveText(official.summary)
        await expect(page.locator('.service-description-long')).toHaveText(
          official.description.replace(/\n\n/g, ''),
        )
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          'content',
          official.seo.description,
        )
        await expect(page.locator('.intervention-list > div')).toHaveCount(3)
        await expect(page.locator('.benefit-columns > div')).toHaveCount(3)
        await expect(page.locator('.service-method li')).toHaveCount(3)
        await expect(page.locator('.service-related h3')).toHaveCount(2)
      } else await expect(page.locator('.directory-item')).toHaveCount(7)
      await expect(page.locator('footer')).toContainText(legal.legalName)
      await expect(page.locator('.footer-legal')).toContainText('NIF: 5001317407')
      await expect(page.locator('.footer-legal')).toContainText(
        'Número de Matrícula n.º 54215-22/221226',
      )
      await expect(page.locator('main')).not.toContainText(
        /PRIVATE-|resultados garantidos|inscrições abertas em|Santa Cecília|MSECB/,
      )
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
        const r = await request.get(url.pathname)
        expect(r.status(), href).toBe(200)
        if (url.hash)
          expect(await r.text(), href).toContain(`id="${decodeURIComponent(url.hash.slice(1))}"`)
      }
      await page.locator('footer').scrollIntoViewIfNeeded()
      await page.locator('footer img').evaluate((img) => (img as HTMLImageElement).decode())
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await fs.mkdir(folder, { recursive: true })
      await page.screenshot({
        path: `${folder}/servicos${item.slug ? '-' + item.slug : ''}-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      })
      expect(errors).toEqual([])
      expect(broken).toEqual([])
    })
  }
}

test('política integral actualizada, sete compromissos e dados legais consistentes', async ({
  page,
  request,
}) => {
  await page.goto('/politica-da-qualidade')
  await expect(page.locator('.official-policy')).toHaveText(
    legal.qualityPolicy.replace(/\n\n/g, ''),
  )
  await expect(page.locator('.policy-commitments li')).toHaveCount(7)
  const paragraphs = legal.qualityPolicy.split(/\n\n/)
  expect(await page.locator('.policy-commitments li').allTextContents()).toEqual(
    paragraphs.slice(1),
  )
  await expect(page.locator('.official-policy')).not.toContainText(
    'prestar serviços de consultoria e formação com competência, rigor',
  )
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/sobre')
    await expect(page.locator('.institution-legal')).toContainText(legal.legalName)
    await expect(page.locator('.institution-legal')).toContainText(legal.nif)
    await expect(page.locator('.institution-legal')).toContainText(legal.registrationNumber)
    await page.locator('footer').scrollIntoViewIfNeeded()
    await page.locator('footer img').evaluate((img) => (img as HTMLImageElement).decode())
    await page.locator('footer').screenshot({ path: `${folder}/rodape-${width}.png` })
  }
  const api = await (await request.get('/api/pages?where[slug][equals]=sobre')).json()
  expect(api.docs[0].institutional.updateKey).toBeUndefined()
  expect(api.docs[0].institutional.provenance).toBeUndefined()
  expect((await request.get('/api/globals/institution')).status()).toBe(403)
})

test('navegação de serviços, teclado, mobile, reflow e ampliação', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.service-item h3 a')).toHaveCount(7)
  await page.locator('.service-item h3 a').first().click()
  await expect(page).toHaveURL(/\/servicos\/gestao-e-administracao-em-saude$/)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await expect(page.locator('.mobile-menu a[aria-current="page"]')).toHaveText('Serviços')
  await page.screenshot({ path: `${folder}/menu-servicos-390.png` })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const route of ['/servicos', ...source.map((s) => `/servicos/${s.slug}`)]) {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.goto(route)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(320)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.addStyleTag({ content: 'html{font-size:200% !important;}' })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(1280)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/servicos/formacao-e-capacitacao')
  const focusLink = page.locator('.service-opening .text-link')
  for (let step = 0; step < 14; step++) {
    await page.keyboard.press('Tab')
    if (await focusLink.evaluate((node) => node === document.activeElement)) break
  }
  await expect(focusLink).toBeFocused()
  expect(await focusLink.evaluate((node) => getComputedStyle(node).outlineColor)).toBe(
    'rgb(117, 225, 206)',
  )
  await page.screenshot({ path: `${folder}/foco-formacao-390.png` })
})

test('API pública, sitemap sem indexação, 404 e leitura sem JavaScript', async ({
  request,
  browser,
}) => {
  const api = await (await request.get('/api/services?depth=2')).json()
  expect(api.docs).toHaveLength(7)
  for (const d of api.docs) {
    expect(d.provenance).toBeUndefined()
    expect(d.internalNotes).toBeUndefined()
    expect(
      d.relatedServices.every(
        (s: { _status: string; approval: string }) =>
          s._status === 'published' && s.approval === 'approved',
      ),
    ).toBe(true)
  }
  expect((await request.get('/api/services/versions')).status()).toBe(403)
  expect((await request.get('/servicos/inexistente')).status()).toBe(404)
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('<loc>')
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const p = await context.newPage()
    await p.goto('/servicos')
    await p.locator('.directory-item h3 a').first().click()
    await expect(p.locator('.service-description-long')).toBeVisible()
    await expect(p.locator('.service-method li')).toHaveCount(3)
  } finally {
    await context.close()
  }
})
