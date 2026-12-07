import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'
const folder = process.env.RELATIONSHIP_CAPTURE_DIR ? `${process.env.RELATIONSHIP_CAPTURE_DIR}/publicas` : 'auditoria/2026-12-06-relacionamento/capturas/publicas'
for (const width of [360, 390, 768, 1024, 1280, 1440, 1920])
  test(`Contactos oficiais e composição a ${width}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/contactos')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('h1')).toHaveText('A próxima conversa começa aqui.')
    const main = page.locator('main')
    await expect(main.locator('a[href="tel:+244932696664"]')).toHaveText('+244 932 696 664')
    await expect(main.locator('a[href="tel:+244922695094"]')).toHaveText('+244 922 695 094')
    await expect(main.locator('a[href="mailto:gessaude2022@gmail.com"]')).toHaveText('gessaude2022@gmail.com')
    await expect(main.getByText('Segunda-feira a sábado — 08h00 às 20h00.', { exact: true })).toBeVisible()
    for (const label of ['LinkedIn', 'Facebook', 'Instagram'])
      await expect(main.getByRole('link', { name: new RegExp(label) })).toBeVisible()
    const officialSocials = { LinkedIn: 'https://www.linkedin.com/in/ges-saúde-prestação-de-serviços-lda-053326296', Facebook: 'https://www.facebook.com/share/1QKxS9r1b7/', Instagram: 'https://www.instagram.com/ges.saude' }
    for (const [name, href] of Object.entries(officialSocials))
      await expect(main.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', href)
    const links = await main.locator('a[href^="https://wa.me/"]').evaluateAll(nodes => nodes.map(n => (n as HTMLAnchorElement).href))
    expect(links.length).toBeGreaterThanOrEqual(7)
    for (const href of links) {
      const url = new URL(href)
      expect(url.pathname).toBe('/244932696664')
      expect(url.searchParams.get('text')).toMatch(/^Olá, Ges-Saúde!/)
      expect([...url.searchParams.keys()]).toEqual(['text'])
    }
    await expect(main.locator('form')).toHaveCount(0)
    await expect(main).not.toContainText(/Morada por confirmar|Localização em breve|PRIVATE-|canais oficiais.*disponibilizados/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect((await request.get('/contactos')).headers()['x-robots-tag']).toBe('noindex, nofollow')
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(axe.violations.map(v => ({ id: v.id, nodes: v.nodes.length }))).toEqual([])
    await fs.mkdir(folder, { recursive: true })
    await page.screenshot({ path: `${folder}/contactos-${width}.png`, fullPage: true })
    await page.screenshot({ path: `${folder}/contactos-abertura-${width}.png` })
    if(width===390||width===1440){
      const quickContact=page.locator('.contact-primary a')
      for(let step=0;step<20;step++){if(await quickContact.evaluate(el=>el===document.activeElement))break;await page.keyboard.press('Tab')}
      await expect(quickContact).toBeFocused()
      expect(await quickContact.evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none')
      await page.screenshot({path:`${folder}/whatsapp-foco-${width}.png`})
    }
    if (width === 390) {
      await page.getByRole('button', { name: 'Menu', exact: true }).click()
      await expect(page.getByRole('dialog').getByRole('link', { name: 'Contactos', exact: true })).toBeVisible()
      await page.screenshot({ path: `${folder}/menu-mobile.png` })
      await page.keyboard.press('Escape')
    }
  })
test('Percursos contextuais, rodapé, SEO e bloqueios públicos', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('#contactos')).not.toContainText('serão disponibilizados')
  await expect(page.locator('#contactos a[href^="https://wa.me/"]')).toContainText('Solicitar uma proposta')
  await page.screenshot({ path: `${folder}/homepage-1440.png`, fullPage: true })
  await page.locator('footer').screenshot({ path: `${folder}/rodape-1440.png` })
  const services = await (await request.get('/api/services?limit=100')).json()
  for (const s of services.docs) {
    await page.goto(`/servicos/${s.slug}`)
    const link = page.locator('.service-contact a[href^="https://wa.me/"]')
    await expect(link).toBeVisible()
    expect(new URL((await link.getAttribute('href'))!).searchParams.get('text')).toContain(s.name)
  }
  await page.locator('.service-contact').screenshot({ path: `${folder}/consultoria-contextual.png` })
  await page.goto('/formacao')
  await expect(page.locator('#a-medida a[href^="https://wa.me/"]')).toBeVisible()
  await page.locator('#a-medida').screenshot({ path: `${folder}/formacao-a-medida.png` })
  for (const path of ['/api/commercial-requests', '/api/notification-outbox', '/api/globals/commercial-intake', '/api/globals/institution'])
    expect((await request.get(path)).status()).toBe(403)
  const body = { kind: 'general', name: 'SINTÉTICO', email: 'synthetic@example.invalid', subject: 'Teste', message: 'SINTÉTICO SEM PERSISTÊNCIA', acknowledged: true, idempotencyKey: 'synthetic-idempotence-key' }
  const disabled = await request.post('/api/commercial-intake', { headers: { Origin: 'http://localhost:3000' }, data: body })
  expect(disabled.status()).toBe(503)
  expect((await disabled.json()).received).toBe(false)
  expect((await request.post('/api/commercial-requests', { data: body })).status()).toBe(403)
  expect((await request.post('/api/commercial-intake', { headers: { Origin: 'https://evil.invalid' }, data: body })).status()).toBe(403)
  await page.goto('/contactos')
  expect(await page.title()).toBe('Contactos | Ges-Saúde')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Saltar para o conteúdo' })).toBeFocused()
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.addStyleTag({ content: 'html {font-size:200% !important}' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280)
  await page.screenshot({ path: `${folder}/contactos-texto-200.png`, fullPage: true })
})
