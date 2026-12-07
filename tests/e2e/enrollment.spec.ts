import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import { cleanEnrollmentFixture, createEnrollmentFixture, syntheticActivation, isolated } from '../../scripts/enrollment-fixtures'
test.use({ trace: 'off', screenshot: 'off' })
test('V7: percurso público e gestão de vagas no CMS, exclusivamente sintéticos', async ({ page, request }) => {
  test.setTimeout(600000)
  page.setDefaultTimeout(30000)
  isolated()
  const folder = 'auditoria/2026-12-07-inscricoes/capturas'
  await fs.mkdir(folder, { recursive: true })
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const capture = async (name: string, synthetic = true) => {
    await page.waitForLoadState('networkidle')
    await page.evaluate(async () => {
      await document.fonts.ready
      for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(500, innerHeight - 150)) { window.scrollTo(0, y); await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))) }
      window.scrollTo(0, 0)
    })
    if (await page.locator('aside.nav').count()) await expect(page.locator('aside.nav')).toHaveClass(/nav--nav-hydrated/)
    if (synthetic) await page.evaluate(() => {
      const bar = document.createElement('div'); bar.id = 'synthetic-evidence'
      bar.textContent = 'AMBIENTE ISOLADO · DADOS EXCLUSIVAMENTE SINTÉTICOS · SEM OFERTA OU ENVIO EXTERNO'
      bar.style.cssText = 'padding:10px;background:#fff2ad;color:#172033;font:700 12px sans-serif;text-align:center;position:relative;z-index:10000'
      document.body.prepend(bar)
    })
    await page.screenshot({ path: `${folder}/${name}.png`, fullPage: true })
    if (synthetic) await page.locator('#synthetic-evidence').evaluate(el => el.remove())
  }
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/formacao')
    await expect(page.locator('.registration-form')).toHaveCount(0)
    await capture(`formacao-institucional-${width}`, false)
  }
  const p = await getPayload({ config, key: 'enrollment-browser' })
  const f = await createEnrollmentFixture(p)
  try {
    await p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: syntheticActivation(f.admin.id) })
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto(`/formacao/${f.course.slug}`)
      await page.getByText('Inscrever-me nesta edição', { exact: true }).focus()
      await page.keyboard.press('Enter')
      const form = page.locator('.registration-form')
      await expect(form).toBeVisible()
      await capture(`curso-e-formulario-sintetico-${width}`)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect(audit.violations.map(v => ({ id: v.id, nodes: v.nodes.length }))).toEqual([])
      const wa = page.getByRole('link', { name: /^Informações sobre esta edição/ })
      await expect(wa).toHaveAttribute('href', /^https:\/\/wa.me\/244932696664\?text=/)
      expect(new URL((await wa.getAttribute('href'))!).searchParams.get('text')).toContain(f.e.name)
    }
    await page.setViewportSize({ width: 390, height: 1000 })
    const form = page.locator('.registration-form')
    await form.locator('[name="name"]').fill('CANDIDATO SINTÉTICO DO BROWSER')
    await form.locator('[name="phone"]').fill('INVALIDO-SINTETICO')
    await form.locator('[name="acknowledged"]').check()
    await form.locator('[name="conditionsAcknowledged"]').check()
    await form.getByRole('button', { name: 'Submeter inscrição' }).click()
    await expect(form.locator('.form-feedback.error')).toContainText('Não foi possível')
    await expect(form.locator('[name="phone"]')).toHaveAttribute('aria-invalid', 'true')
    await capture('validacao-sintetica-mobile')
    await form.locator('[name="phone"]').fill('+244900000011')
    await page.route('**/api/enrollment-intake', async route => {
      if (route.request().method() === 'POST') await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ received: false, message: 'FALHA SINTÉTICA RECUPERÁVEL' }) })
      else await route.continue()
    })
    await form.getByRole('button', { name: 'Submeter inscrição' }).click()
    await expect(form.locator('.form-feedback.error')).toContainText('FALHA SINTÉTICA')
    await expect(form.locator('[name="phone"]')).toHaveValue('+244900000011')
    await capture('erro-recuperavel-sintetico-mobile')
    await page.unroute('**/api/enrollment-intake')
    await form.getByRole('button', { name: 'Submeter inscrição' }).click()
    await expect(form.getByRole('status')).toContainText('Inscrição recebida.')
    await expect(form.getByRole('status')).toContainText('A vaga depende de validação')
    await capture('recepcao-sintetica-mobile')
    const row = (await p.find({ collection: 'registrations', depth: 0, where: { edition: { equals: f.e.id } } })).docs[0]
    expect(row.status).toBe('received')
    expect((await p.findByID({ collection: 'course-editions', id: f.e.id, user: f.user })).registrationConfirmedSeats).toBe(0)
    for (const path of ['/api/registrations', `/api/registrations/${row.id}?depth=2`, '/api/enrollment-intake', '/api/globals/enrollment-intake']) {
      if (path === '/api/enrollment-intake') continue
      expect((await request.get(path)).status()).toBe(403)
    }
    await page.goto('/admin/login')
    await page.locator('input[name="email"]').fill(f.admin.email)
    await page.locator('input[name="password"]').fill(f.password)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 60000 })
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto('/admin/collections/registrations')
      await expect(page.getByRole('heading', { name: 'Inscrições', exact: true })).toBeVisible()
      await capture(`administracao-lista-sintetica-${width}`)
      await page.goto(`/admin/collections/registrations/${row.id}`)
      await capture(`administracao-detalhe-sintetico-${width}`)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.getByRole('button', { name: 'Tratamento', exact: true }).click()
    await page.locator('textarea[name="newNote"]').fill('NOTA SINTÉTICA GUARDADA NO FORMULÁRIO NATIVO')
    await page.getByRole('button', { name: 'Salvar', exact: true }).click()
    await expect.poll(async () => (await p.findByID({ collection: 'registrations', id: row.id })).notes?.length).toBe(1)
    // Transições pela API no browser autenticado usam o mesmo controlo servidor dos campos CMS.
    const transition = async (status: string, extra = {}) => page.evaluate(async ({ id, status, extra }) => {
      const r = await fetch(`/api/registrations/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, ...extra }) })
      return { status: r.status, body: await r.json() }
    }, { id: row.id, status, extra })
    expect((await transition('confirmed')).status).toBe(409)
    expect((await transition('reviewing', { newNote: 'ANÁLISE SINTÉTICA PELO BROWSER' })).status).toBe(200)
    expect((await transition('accepted')).status).toBe(200)
    await page.reload()
    await page.getByRole('button', { name: 'Tratamento', exact: true }).click()
    await capture('administracao-aceite-sintetica')
    await page.locator('#field-status').getByRole('combobox').click()
    await page.getByRole('option', { name: 'Vaga confirmada', exact: true }).click()
    await page.locator('textarea[name="decisionReason"]').fill('CONDIÇÕES VERIFICADAS — ENSAIO SINTÉTICO')
    await page.getByRole('checkbox', { name: /Verifiquei as regras de participação/ }).check()
    await page.getByRole('button', { name: 'Salvar', exact: true }).click()
    await expect.poll(async () => (await p.findByID({ collection: 'registrations', id: row.id })).status).toBe('confirmed')
    await page.reload()
    await page.getByRole('button', { name: 'Histórico', exact: true }).click()
    await capture('administracao-confirmacao-historico-sintetico')
    const confirmed = await p.findByID({ collection: 'registrations', id: row.id })
    expect(confirmed.status).toBe('confirmed')
    expect(confirmed.history?.some(h => h.action === 'seat-confirmed' && h.from === 'accepted' && h.to === 'confirmed')).toBe(true)
    await page.goto(`/admin/collections/course-editions/${f.e.id}`)
    await page.getByRole('button', { name: 'Participação', exact: true }).click()
    await capture('administracao-gestao-vagas-sintetica')
    await expect(page.locator('[name="registrationSummary"]')).toHaveValue(/Confirmadas: 1.*Vagas disponíveis: 0/)
    await page.goto(`/formacao/${f.course.slug}`)
    await expect(page.locator('.registration-form')).toHaveCount(0)
    await expect(page.getByText('Capacidade esgotada', { exact: true })).toBeVisible()
    await capture('edicao-indisponivel-sintetica')
    const manualEdition = await f.edition({ name: 'TESTE SINTÉTICO — Edição manual', capacity: null })
    await p.updateGlobal({ slug: 'enrollment-intake', user: f.user, data: { manualEnabled: true, manualApproval: 'AUTORIZAÇÃO EXCLUSIVAMENTE SINTÉTICA' } })
    await page.goto('/admin/collections/registrations/create')
    await page.locator('#field-edition').getByRole('combobox').click()
    await page.getByRole('option', { name: manualEdition.name, exact: true }).click()
    await page.locator('input[name="name"]').fill('CANDIDATO MANUAL SINTÉTICO DO BROWSER')
    await page.locator('input[name="phone"]').fill('+244900000012')
    await page.locator('textarea[name="externalAuthorization"]').fill('AUTORIZAÇÃO E APRESENTAÇÃO DE CONDIÇÕES — ENSAIO SINTÉTICO')
    await page.getByRole('checkbox', { name: /Registo manual: aviso actual/ }).check()
    await page.getByRole('checkbox', { name: /Registo manual: condições actuais/ }).check()
    await page.getByRole('button', { name: 'Salvar', exact: true }).click()
    await expect.poll(async () => (await p.count({ collection: 'registrations', where: { edition: { equals: manualEdition.id } } })).totalDocs).toBe(1)
    const manualDoc = (await p.find({ collection: 'registrations', depth: 0, where: { edition: { equals: manualEdition.id } } })).docs[0]
    expect(manualDoc.course).toBe(f.course.id)
    await page.goto(`/admin/collections/registrations/${manualDoc.id}`)
    await expect(page.locator('#field-edition')).toContainText(manualEdition.name)
    await expect(page.locator('#field-course')).toContainText(f.course.name)
    await capture('administracao-registo-manual-sintetico')
    // Mesmo um editor comercial autenticado não lê inscrições pela REST.
    const restricted = await p.create({ collection: 'users', data: { name: 'COMERCIAL SINTÉTICO', email: randomBytes(8).toString('hex') + '@example.invalid', password: f.password, role: 'editor', canHandleRequests: true } })
    try {
      const login = await request.post('/api/users/login', { data: { email: restricted.email, password: f.password } })
      expect(login.status()).toBe(200)
      const jwt = (await login.json()).token
      for (const path of ['/api/registrations', `/api/registrations/${row.id}?depth=2`, '/api/globals/enrollment-intake']) expect((await request.get(path, { headers: { Authorization: `JWT ${jwt}` } })).status()).toBe(403)
    } finally { await p.delete({ collection: 'users', id: restricted.id }) }
    expect(errors).toEqual([])
  } finally { await cleanEnrollmentFixture(p, f); await p.destroy() }
})
