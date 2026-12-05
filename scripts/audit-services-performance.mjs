import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const folder = 'auditoria/2026-12-04-servicos/verificacoes'
const baseURL = process.env.TEST_BASE_URL || 'http://localhost:3000'
const routes = ['/', '/servicos', '/servicos/gestao-e-administracao-em-saude']
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--disable-dev-shm-usage'],
})
const results = []
try {
  for (const route of routes)
    for (const width of [1440, 390])
      for (let run = 1; run <= 3; run++) {
        const context = await browser.newContext({
          viewport: { width, height: width === 390 ? 844 : 1000 },
        })
        try {
          const page = await context.newPage()
          await page.addInitScript(() => {
            window.__gesServiceMetrics = { lcpMs: null, layoutShiftSum: 0 }
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries())
                window.__gesServiceMetrics.lcpMs = entry.startTime
            }).observe({ type: 'largest-contentful-paint', buffered: true })
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries())
                if (!entry.hadRecentInput) window.__gesServiceMetrics.layoutShiftSum += entry.value
            }).observe({ type: 'layout-shift', buffered: true })
          })
          const response = await page.goto(new URL(route, baseURL).href, {
            waitUntil: 'networkidle',
            timeout: 60000,
          })
          if (response.status() !== 200) throw new Error('Página de medição indisponível.')
          await page.locator('h1').waitFor()
          await page.evaluate(() => document.fonts.ready)
          await page.waitForTimeout(1000)
          results.push(
            await page.evaluate(
              ({ route, width, run }) => {
                const n = performance.getEntriesByType('navigation')[0]
                return {
                  route,
                  width,
                  run,
                  ttfbMs: n.responseStart,
                  loadMs: n.loadEventEnd,
                  ...window.__gesServiceMetrics,
                  secondaryTransferBytes: performance
                    .getEntriesByType('resource')
                    .reduce((sum, r) => sum + r.transferSize, 0),
                  htmlTransferBytes: n.transferSize,
                  documentHeight: document.documentElement.scrollHeight,
                }
              },
              { route, width, run },
            ),
          )
        } finally {
          await context.close()
        }
      }
  const median = (values) => {
    const sorted = values.filter((v) => v !== null).sort((a, b) => a - b)
    if (!sorted.length) return null
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
  }
  const summary = routes.flatMap((route) =>
    [1440, 390].map((width) => {
      const samples = results.filter((r) => r.route === route && r.width === width)
      return {
        route,
        width,
        samples: samples.length,
        validLcpSamples: samples.filter((r) => r.lcpMs !== null).length,
        medianLcpMs: median(samples.map((r) => r.lcpMs)),
        medianTtfbMs: median(samples.map((r) => r.ttfbMs)),
        medianSecondaryTransferBytes: median(samples.map((r) => r.secondaryTransferBytes)),
        maximumObservedShiftSum: Math.max(...samples.map((r) => r.layoutShiftSum)),
      }
    }),
  )
  await fs.writeFile(
    `${folder}/performance-final.json`,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        browser: browser.version(),
        node: process.version,
        conditions:
          'Build de produção local, Chrome headless, loopback, sem throttling. Servidor previamente exercitado. Três contextos novos por rota/largura, cache de browser vazio, observação de 1 segundo após fontes/networkidle, sem interacção ou scroll. Sem baseline comparável, dados de campo ou INP. layoutShiftSum soma eventos sem normalização CLS. Recursos secundários excluem HTML. Carga do computador não controlada; não representa capacidade de produção.',
        results,
        summary,
      },
      null,
      2,
    ) + '\n',
  )
  console.log(
    `${results.length} amostras de desempenho local guardadas; medianas e condições registadas.`,
  )
} finally {
  await browser.close()
}
