import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('conteúdo institucional entregue pelo servidor sem depender de JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto(process.env.TEST_BASE_URL || 'http://localhost:3000')
    await expect(page.locator('#hero-title')).toBeVisible()
    await expect(page.locator('.hero-summary')).toBeVisible()
    await expect(page.locator('.service-description')).toHaveCount(7)
    await expect(page.getByText(/O acompanhamento não constitui certificação/)).toBeVisible()
    await page.getByRole('link', { name: 'Conhecer os nossos serviços', exact: true }).click()
    await expect(page).toHaveURL(/#servicos$/)
  } finally {
    await context.close()
  }
})

test('navegação real, serviços e ausência de contactos inventados', async ({ page, request }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  const broken: string[] = []
  page.on('response', (response) => {
    if (response.status() >= 400 && !response.url().includes('/favicon.ico'))
      broken.push(`${response.status()} ${new URL(response.url()).pathname}`)
  })
  await page.goto('/')
  await expect(page.locator('h1')).toHaveText(
    'Gestão, qualidade e segurança para transformar os serviços de saúde.',
  )
  await page.getByRole('link', { name: 'Conhecer os nossos serviços', exact: true }).click()
  await expect(page).toHaveURL(/#servicos$/)
  await expect(page.locator('#services-title')).toHaveText(
    'Competências que se ligam. Intervenções que se complementam.',
  )
  await expect(
    page.getByRole('heading', { name: 'Sistemas de Gestão da Qualidade', exact: true }),
  ).toBeVisible()
  await expect(page.getByText(/O acompanhamento não constitui certificação/)).toBeVisible()
  const links = await page
    .locator('a[href]')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLAnchorElement).getAttribute('href')!))
  for (const href of new Set(links)) {
    const url = new URL(href, page.url())
    if (url.origin !== new URL(page.url()).origin) continue
    if (url.hash)
      expect(
        await page.locator(`[id="${decodeURIComponent(url.hash.slice(1))}"]`).count(),
        href,
      ).toBe(1)
    if (url.pathname !== '/')
      expect((await request.get(url.pathname)).status(), href).toBeLessThan(400)
  }
  await expect(page.locator('form')).toHaveCount(0)
  await expect(page.locator('footer a[href="tel:+244932696664"]')).toHaveText('+244 932 696 664')
  await expect(page.locator('footer a[href="tel:+244922695094"]')).toHaveText('+244 922 695 094')
  await expect(page.locator('footer a[href="mailto:gessaude2022@gmail.com"]')).toHaveText('gessaude2022@gmail.com')
  expect(errors).toEqual([])
  expect(broken).toEqual([])
})

for (const width of [360, 768, 1920]) {
  test(`acessibilidade da composição e destinos de navegação a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/')
    await expect(page.locator('#hero-title')).toBeVisible()
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.length }))).toEqual([])
    await page.getByRole('link', { name: 'Explorar a formação', exact: true }).click()
    await expect(page).toHaveURL(/#formacao$/)
    await expect(page.locator('#training-title')).toBeInViewport()
    await expect
      .poll(async () =>
        page
          .locator('#training-title')
          .evaluate((node) => Math.round(node.getBoundingClientRect().top)),
      )
      .toBeGreaterThanOrEqual(78)
  })
}

test('reflow a 320px, texto ampliado e preferência por movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/')
  await expect(page.locator('#hero-title')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    'auto',
  )
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280)
  await expect(page.locator('.hero-actions a').first()).toBeVisible()
})

test('acessibilidade automática básica e acesso por teclado', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Saltar para o conteúdo' })).toBeFocused()
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.length }))).toEqual([])
})

test('menu móvel: foco, Escape e navegação', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const mobileAudit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(mobileAudit.violations.map((v) => v.id)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page
    .getByRole('navigation', { name: 'Navegação móvel' })
    .getByRole('link', { name: 'Formação', exact: true })
    .click()
  await expect(page).toHaveURL(/\/formacao$/)
  await expect(page.getByRole('dialog')).not.toBeVisible()
})

test('APIs privadas e bootstrap web não são públicos', async ({ request }) => {
  const deniedAccount = {
    name: 'Pedido sintético bloqueado',
    email: 'blocked@example.invalid',
    password: 'never-a-real-password',
    role: 'admin',
  }
  for (const route of ['/api/users%2Ffirst-register', '/api/users%252Ffirst-register']) {
    expect([400, 403, 404]).toContain((await request.post(route, { data: deniedAccount })).status())
  }
  for (const route of ['/api/users', '/api/globals/institution'])
    expect((await request.get(route)).status(), route).toBe(403)
  expect(
    (
      await request.post('/api/users/first-register', {
        data: deniedAccount,
      })
    ).status(),
  ).toBe(403)
  expect(
    (
      await request.post('/api/users', {
        data: deniedAccount,
      })
    ).status(),
  ).toBe(403)
  const response = await request.get('/')
  expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow')
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /')
  const missing = await request.get('/servico-inexistente')
  expect(missing.status()).toBe(404)
  expect(await missing.text()).toContain('Este endereço não está disponível.')
})
