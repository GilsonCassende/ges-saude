import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const phase = process.argv[2]
if (!['antes', 'depois'].includes(phase)) throw new Error('Use antes ou depois.')
const baseURL = process.env.TEST_BASE_URL || 'http://localhost:3000'
const folder = process.env.AUDIT_VERIFY_DIR || 'auditoria/2026-12-02-direccao-artistica/verificacoes'
await fs.mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  headless: true,
  args: ['--disable-dev-shm-usage'],
})
const results = []
try {
  // Contexto novo por repetição: cache de browser vazio, sem throttling.
  for (const width of [1440, 390]) {
    for (let run = 1; run <= 5; run++) {
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 844 : 1000 },
      })
      const page = await context.newPage()
      await page.addInitScript(() => {
        window.__gesMetrics = { lcp: null, layoutShiftSum: 0 }
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) window.__gesMetrics.lcp = entry.startTime
        }).observe({ type: 'largest-contentful-paint', buffered: true })
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            if (!entry.hadRecentInput) window.__gesMetrics.layoutShiftSum += entry.value
        }).observe({ type: 'layout-shift', buffered: true })
      })
      await page.goto(baseURL, { waitUntil: 'networkidle', timeout: 60000 })
      await page.locator('#hero-title').waitFor()
      await page.evaluate(() => document.fonts.ready)
      // Janela de observação idêntica, sem interacção ou deslocação da página.
      await page.waitForTimeout(1000)
      results.push(
        await page.evaluate(
          ({ width, run }) => {
            const navigation = performance.getEntriesByType('navigation')[0]
            return {
              width,
              run,
              ttfbMs: navigation.responseStart,
              domReadyMs: navigation.domContentLoadedEventEnd,
              loadMs: navigation.loadEventEnd,
              ...window.__gesMetrics,
              transferredBytes: performance
                .getEntriesByType('resource')
                .reduce((sum, entry) => sum + entry.transferSize, 0),
              pageHeight: document.documentElement.scrollHeight,
              heroBottom: document.querySelector('.hero').getBoundingClientRect().bottom,
            }
          },
          { width, run },
        ),
      )
      await context.close()
    }
  }
} finally {
  await browser.close()
}
await fs.writeFile(
  `${folder}/performance-${phase}.json`,
  JSON.stringify(
    {
      phase,
      conditions:
        'Build de produção local, Chrome headless, loopback, sem throttling; 5 contextos novos por largura, cache vazio; métricas de laboratório, sem INP/campo. layoutShiftSum é a soma dos eventos observados, sem normalização por janelas de sessão CLS. transferredBytes inclui recursos secundários e exclui o documento HTML.',
      results,
    },
    null,
    2,
  ),
)
console.log(`${phase}: ${results.length} amostras guardadas.`)
