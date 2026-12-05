import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'

const folder = 'auditoria/2026-12-04-servicos/capturas'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--disable-dev-shm-usage'],
})
try {
  for (const width of [1440, 768, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 } })
    try {
      const page = await context.newPage()
      const response = await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' })
      assert.equal(response.status(), 200)
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.locator('#servicos .service-item h3 a').count(), 7)
      // A captura isolada da secção omite a sobreposição do cabeçalho sticky.
      // O cabeçalho real é capturado separadamente, sem este estilo temporário.
      await page.locator('#servicos').screenshot({
        path: `${folder}/home-servicos-${width}.png`,
        style: '.site-header{visibility:hidden !important;}',
      })
      if (width === 1440) {
        await page.goto('http://localhost:3000/servicos', { waitUntil: 'networkidle' })
        assert.equal(
          await page.locator('.desktop-navigation a[aria-current="page"]').textContent(),
          'Serviços',
        )
        await page.locator('header').screenshot({ path: `${folder}/navegacao-servicos-1440.png` })
      }
    } finally {
      await context.close()
    }
  }
  console.log('Secção partilhada de serviços e navegação desktop capturadas no browser real.')
} finally {
  await browser.close()
}
