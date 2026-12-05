import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import sharp from 'sharp'

const folder = 'auditoria/2026-12-02-direccao-artistica'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  headless: true,
  args: ['--disable-dev-shm-usage'],
})
const observations = []
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 1000 } })
    const errors = [],
      broken = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('response', (response) => {
      if (response.status() >= 400)
        broken.push({ status: response.status(), path: new URL(response.url()).pathname })
    })
    await page.goto(process.env.TEST_BASE_URL || 'http://localhost:3000', {
      waitUntil: 'networkidle',
    })
    await page.locator('#hero-title').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.locator('footer').scrollIntoViewIfNeeded()
    await page.locator('footer img').evaluate((image) => image.decode())
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const measurements = await page.evaluate(() => ({
      width: innerWidth,
      height: document.documentElement.scrollHeight,
      heroBottom: document.querySelector('.hero').getBoundingClientRect().bottom,
      sections: Array.from(document.querySelectorAll('main > section, main section[id]')).map(
        (node) => ({
          section: node.id || 'hero',
          height: Math.round(node.getBoundingClientRect().height),
        }),
      ),
      missingImages: Array.from(document.images)
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => new URL(image.currentSrc).pathname),
    }))
    // Recortes exactos de uma captura real completa, feita no topo. Evita que o
    // header sticky tape o título quando o browser tenta enquadrar uma secção alta.
    const complete = await page.screenshot({ fullPage: true, animations: 'disabled' })
    const imageHeight = (await sharp(complete).metadata()).height
    for (const id of ['sobre', 'servicos', 'metodologia', 'formacao', 'contactos', 'rodape']) {
      const topAndHeight = await page
        .locator(id === 'rodape' ? 'footer' : `#${id}`)
        .evaluate((node) => {
          const box = node.getBoundingClientRect()
          return { top: Math.floor(box.top + scrollY), height: Math.ceil(box.height) }
        })
      const name = id === 'rodape' ? `rodape-${width}` : `seccao-${id}-${width}`
      await sharp(complete)
        .extract({
          left: 0,
          top: topAndHeight.top,
          width,
          height: Math.min(topAndHeight.height, imageHeight - topAndHeight.top),
        })
        .png()
        .toFile(`${folder}/capturas/${name}.png`)
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const primary = page.locator('.hero-actions a').first()
    await page.keyboard.press('Tab')
    await primary.focus()
    await page.screenshot({ path: `${folder}/capturas/foco-cta-${width}.png` })
    if (width === 1440) {
      await primary.blur()
      await primary.hover()
      await page.screenshot({ path: `${folder}/capturas/hover-cta-${width}.png` })
      await page.locator('.desktop-navigation a[href="/#servicos"]').click()
      await page.waitForFunction(
        () =>
          document
            .querySelector('.desktop-navigation a[href="/#servicos"]')
            ?.getAttribute('aria-current') === 'location',
      )
      await page.waitForFunction(() => {
        const sectionTop = document.querySelector('#servicos').getBoundingClientRect().top
        const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
        return Math.abs(sectionTop - inset) < 2
      })
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      await page.screenshot({ path: `${folder}/capturas/navegacao-activa-${width}.png` })
    } else {
      await page.getByRole('button', { name: 'Menu', exact: true }).focus()
      await page.keyboard.press('Enter')
      await page.keyboard.press('Tab')
      await page.getByRole('button', { name: 'Fechar menu' }).focus()
      await page.screenshot({ path: `${folder}/capturas/menu-foco-${width}.png` })
    }
    observations.push({ ...measurements, errors, broken })
    await page.close()
  }
} finally {
  await browser.close()
}
await fs.writeFile(`${folder}/verificacoes/observacoes.json`, JSON.stringify(observations, null, 2))
if (
  observations.some(
    (result) => result.errors.length || result.broken.length || result.missingImages.length,
  )
)
  process.exitCode = 1
console.log(JSON.stringify(observations))
