import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--disable-dev-shm-usage'],
})
const result = []
const proposed = `.desktop-navigation { flex-wrap:wrap; row-gap:0; min-width:0; } .numbers-compact .numbers-grid { grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr)); } @media(max-width:1100px) {.numbers-compact .numbers-grid {grid-template-columns:repeat(3,minmax(0,1fr));}} @media(max-width:540px) {.numbers-compact .numbers-grid {grid-template-columns:repeat(2,minmax(0,1fr));}}`
try {
  for (const route of ['/', '/sobre', '/politica-da-qualidade']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
    await page.goto(`http://localhost:3000${route}`)
    await page.addStyleTag({ content: 'html{font-size:200% !important;}' })
    await page.evaluate(() => document.fonts.ready)
    const inspect = () =>
      page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        offenders: [...document.querySelectorAll('body *')]
          .filter(
            (n) =>
              n.getBoundingClientRect().right > innerWidth + 1 &&
              getComputedStyle(n).position !== 'fixed',
          )
          .map((n) => ({
            tag: n.tagName,
            class: n.className,
            text: n.textContent?.slice(0, 55),
            right: Math.round(n.getBoundingClientRect().right),
          }))
          .slice(0, 12),
      }))
    const before = await inspect()
    await page.addStyleTag({ content: proposed })
    const after = await inspect()
    result.push({ route, before, after })
    await page.screenshot({
      path: `/tmp/ges-reflow-${route === '/' ? 'inicio' : route.slice(1)}.png`,
      fullPage: true,
    })
    await page.close()
  }
} finally {
  await browser.close()
}
await fs.writeFile(
  'auditoria/2026-12-03-conteudos-institucionais/verificacoes/diagnostico-reflow.json',
  JSON.stringify(result, null, 2),
)
console.log(JSON.stringify(result, null, 2))
