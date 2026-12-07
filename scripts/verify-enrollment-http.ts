import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../src/payload.config'
assert.equal(new URL(process.env.DATABASE_URL!).pathname, '/ges_saude')
const folder = 'auditoria/2026-12-07-inscricoes'
const rows: { label: string; status: number; verified: boolean }[] = []
const base = 'http://localhost:3000'
for (const route of ['/', '/sobre', '/politica-da-qualidade', '/servicos', '/formacao', '/formacao/calendario', '/contactos']) {
  const r = await fetch(base + route), html = await r.text()
  assert.equal(r.status, 200); assert.ok(/noindex/i.test(html)); assert.ok(!html.includes('class="commercial-form') && !html.includes('class="commercial-form registration-form'))
  rows.push({ label: route, status: r.status, verified: true })
}
for (const route of ['/api/registrations', '/api/notification-outbox', '/api/commercial-requests', '/api/globals/enrollment-intake', '/api/globals/commercial-intake']) {
  const r = await fetch(base + route); assert.equal(r.status, 403); rows.push({ label: route, status: r.status, verified: true })
}
for (const route of ['/api/courses', '/api/course-editions']) { const r = await fetch(base + route); assert.equal(r.status, 200); assert.equal((await r.json()).totalDocs, 0); rows.push({ label: route, status: r.status, verified: true }) }
assert.ok(!(await (await fetch(base + '/sitemap.xml')).text()).includes('<loc>'))
const ready = await fetch(base + '/api/enrollment-intake')
const cookie = ready.headers.get('set-cookie')!.split(';')[0]
const disabled = await fetch(base + '/api/enrollment-intake', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json', Cookie: cookie }, body: '{}' })
assert.equal(disabled.status, 503); assert.equal((await disabled.json()).code, 'disabled')
rows.push({ label: 'Inscrições desligadas, sem dados pessoais enviados', status: disabled.status, verified: true })
const commercial = await fetch(base + '/api/commercial-intake', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{"kind":"general"}' })
assert.equal(commercial.status, 503)
const p = await getPayload({ config })
try {
  const draft = (await p.find({ collection: 'courses', depth: 0, limit: 1, select: { slug: true } })).docs[0]
  assert.ok(draft)
  const r = await fetch(base + '/formacao/' + draft.slug); assert.equal(r.status, 404)
  rows.push({ label: 'Referência histórica privada (designação omitida)', status: r.status, verified: true })
  assert.equal((await p.count({ collection: 'registrations' })).totalDocs, 0)
} finally { await p.destroy() }
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--disable-dev-shm-usage'] })
const images: string[] = [], errors: string[] = []
try {
  const page = await browser.newPage()
  page.on('pageerror', e => errors.push(e.message))
  for (const width of [1440, 390]) for (const route of ['/formacao', '/contactos']) {
    await page.setViewportSize({ width, height: 1000 }); await page.goto(base + route, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('form').count(), 0)
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= width)
    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    await page.waitForFunction(() => { const i = document.querySelector('.site-footer img') as HTMLImageElement | null; return !i || i.complete && i.naturalWidth > 0 })
    await page.evaluate(async () => { await document.fonts.ready; window.scrollTo(0, 0) })
    const name = `principal-${route.slice(1)}-${width}.png`
    await page.screenshot({ path: `${folder}/capturas/${name}`, fullPage: true }); images.push(name)
  }
  assert.deepEqual(errors, [])
} finally { await browser.close() }
await fs.writeFile(`${folder}/verificacoes/http-principal.json`, JSON.stringify({ mainDatabase: true, readOnlyChecks: true, piiSubmitted: false, routes: rows, indexationDisabled: true, activePublicForms: 0, screenshots: images, pageErrors: errors }, null, 2))
console.log('HTTP principal: páginas, privacidade, bloqueios e capturas verificados sem recolha de dados pessoais.')
