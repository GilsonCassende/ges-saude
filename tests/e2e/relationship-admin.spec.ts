import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'
import { requestTypes } from '../../src/domains/relationship/rules'
import { processTestNotification } from '../../src/domains/relationship/notifications'
test.use({ trace: 'off', screenshot: 'off' })
test('V6: CMS, propagação, formulários e estados exclusivamente sintéticos', async ({ page, request }) => {
  test.setTimeout(480000)
  expect(['/ges_saude_relationship_test', '/ges_saude_enrollment_test']).toContain(new URL(process.env.DATABASE_URL!).pathname)
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  const payload = await getPayload({ config, key: 'relationship-e2e' })
  const password = randomBytes(32).toString('hex')
  const admin = await payload.create({ collection: 'users', data: { name: 'ADMINISTRADOR SINTÉTICO', email: `v6-${randomBytes(8).toString('hex')}@example.invalid`, password, role: 'admin' } })
  const a = { ...admin, collection: 'users' as const }
  const initial = await payload.findGlobal({ slug: 'institution', draft: true, depth: 0 })
  const folder = process.env.RELATIONSHIP_CAPTURE_DIR || 'auditoria/2026-12-06-relacionamento/capturas'
  const banner = async () => {
    await page.evaluate(() => {
      if (document.querySelector('#synthetic-proof'))
        return
      const d = document.createElement('div')
      d.id = 'synthetic-proof'
      d.textContent = 'AMBIENTE ISOLADO · DADOS EXCLUSIVAMENTE SINTÉTICOS · SEM ENVIO EXTERNO'
      d.style.cssText = 'padding:10px;background:#fff2ad;color:#172033;font:700 12px sans-serif;position:relative;z-index:10000;text-align:center'
      document.body.prepend(d)
    })
  }
  const capture = async (name: string, type = 'sinteticas') => {
    await expect(page.locator('aside.nav')).toHaveClass(/nav--nav-hydrated/)
    await page.waitForLoadState('networkidle')
    await page.evaluate(async()=>{await document.fonts.ready;for(let y=0;y<document.documentElement.scrollHeight;y+=Math.max(500,innerHeight-150)){window.scrollTo(0,y);await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))}})
    await page.waitForLoadState('networkidle')
    await page.evaluate(()=>window.scrollTo(0,0))
    await banner()
    await page.screenshot({path:`${folder}/${type}/${name}.png`,fullPage:true})
  }
  try {
    await fs.mkdir(`${folder}/sinteticas`, { recursive: true })
    await fs.mkdir(`${folder}/administracao`, { recursive: true })
    await page.goto('/admin/login')
    await page.locator('input[name="email"]').fill(admin.email)
    await page.locator('input[name="password"]').fill(password)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 60000 })
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/admin/globals/institution')
    await expect(page.getByRole('heading', { name: 'Configuração institucional', exact: true })).toBeVisible()
    await capture('configuracao-contactos-horario', 'administracao')
    await payload.updateGlobal({ slug: 'institution', user: a, overrideAccess: false, data: { phone: '+244 999 999 999', whatsapp: '+244 999 999 999', email: 'published-synthetic@example.invalid' }, draft: false })
    const text = await (await request.get('/contactos')).text()
    expect(text).toContain('tel:+244999999999')
    expect(text).toContain('wa.me/244999999999')
    expect(text).toContain('mailto:published-synthetic@example.invalid')
    expect(text).not.toContain('contactProvenance')
    expect(text).not.toContain('contactImportKey')
    const homeChanged = await (await request.get('/')).text()
    expect(homeChanged).toContain('tel:+244999999999')
    expect(homeChanged).toContain('mailto:published-synthetic@example.invalid')
    await payload.updateGlobal({ slug: 'institution', user: a, overrideAccess: false, draft: false, data: { hours: initial.hours?.map(h => h.day === '1' ? { ...h, opens: '09:00', closes: '17:00' } : h) } })
    for (const route of ['/', '/contactos'])
      expect(await (await request.get(route)).text()).toContain('Segunda-feira — 09h00 às 17h00.')
    await payload.updateGlobal({ slug: 'institution', data: { ...initial, _status: 'published' }, draft: false })
    const approved = { enabled: true, purposeApproval: 'APROVAÇÃO SINTÉTICA', privacyNotice: 'AVISO SINTÉTICO PARA TESTE ISOLADO. Não constitui política institucional aprovada. Os dados deste ensaio não são contactos reais.', privacyVersion: 'SYNTHETIC-V1', retentionPolicy: 'POLÍTICA SINTÉTICA — remoção no fim do ensaio.', operationalOwner: admin.id, approvedChannel: 'Painel isolado', securityApproved: true, operationsApproved: true }
    for (const t of requestTypes)
      await payload.updateGlobal({ slug: 'commercial-intake', user: a, overrideAccess: false, data: { [t.value]: approved } })
    await page.goto('/admin/globals/commercial-intake')
    await capture('activacao-sintetica', 'administracao')
    const browserErrors: string[] = []
    page.on('pageerror', error => browserErrors.push(error.message))
    // Política e contactos permanecem projecções independentes dos dados privados.
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto('/contactos', { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      for (const t of requestTypes) {
        const form = page.locator(`form:has(#${t.value}-title)`)
        await expect(form).toBeVisible()
        const height = Math.ceil(await form.evaluate(el => el.getBoundingClientRect().height)) + 240
        await page.setViewportSize({ width, height: Math.max(1200, height) })
        await form.scrollIntoViewIfNeeded()
        await form.screenshot({ path: `${folder}/sinteticas/formulario-${t.value}-${width}.png` })
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect(audit.violations.map(v => ({ id: v.id, nodes: v.nodes.length }))).toEqual([])
    }
    await page.setViewportSize({ width: 1440, height: 1400 })
    const form = page.locator('form:has(#general-title)')
    await form.locator('[name="name"]').fill('VISITANTE SINTÉTICO')
    await form.locator('[name="subject"]').fill('Ensaio de contacto')
    await form.locator('[name="message"]').fill('Mensagem exclusivamente sintética para testar recepção.')
    await form.locator('[name="acknowledged"]').check()
    await form.getByRole('button', { name: 'Enviar pedido' }).click()
    await expect(form.getByRole('alert')).toContainText('Indique um e-mail ou um telefone')
    await form.screenshot({ path: `${folder}/sinteticas/validacao-canal.png` })
    await form.locator('[name="email"]').fill('visitor@example.invalid')
    await page.route('**/api/commercial-intake', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ received: false, message: 'FALHA SINTÉTICA — tente novamente.' }) }))
    await form.getByRole('button', { name: 'Enviar pedido' }).click()
    await expect(form.getByRole('alert')).toContainText('FALHA SINTÉTICA')
    await form.screenshot({ path: `${folder}/sinteticas/falha-recuperavel.png` })
    await expect(form.locator('[name="email"]')).toHaveValue('visitor@example.invalid')
    await page.unroute('**/api/commercial-intake')
    await page.route('**/api/commercial-intake', async (route) => { await new Promise(resolve => setTimeout(resolve, 2000)); await route.continue() })
    await form.getByRole('button', { name: 'Enviar pedido' }).click()
    await expect(form.getByRole('button', { name: 'A receber…' })).toBeDisabled()
    await form.screenshot({ path: `${folder}/sinteticas/processamento.png` })
    await expect(form.getByRole('status')).toContainText('Pedido recebido.')
    await form.screenshot({ path: `${folder}/sinteticas/recepcao-confirmada.png` })
    await page.unroute('**/api/commercial-intake')
    for (const t of requestTypes.filter(t => t.value !== 'general')) {
      const f = page.locator(`form:has(#${t.value}-title)`)
      await f.locator('[name="name"]').fill('VISITANTE SINTÉTICO')
      await f.locator('[name="institution"]').fill('ENTIDADE SINTÉTICA')
      await f.locator('[name="phone"]').fill('+244 900 000 001')
      await f.locator('[name="message"]').fill('Necessidade exclusivamente sintética para teste.')
      await f.locator('[name="acknowledged"]').check()
      if (t.value === 'partnership')
        await f.locator('[name="partnershipType"]').fill('Parceria sintética')
      else
        await f.locator('[name="area"]').fill('Área sintética')
      await f.getByRole('button', { name: 'Enviar pedido' }).click()
      await expect(f.getByRole('status')).toContainText('Pedido recebido.')
    }
    expect(browserErrors).toEqual([])
    const outdated=await request.post('/api/commercial-intake',{headers:{Origin:'http://localhost:3000'},data:{kind:'general',name:'VISITANTE SINTÉTICO',email:'obsolete@example.invalid',subject:'AVISO ANTIGO',message:'Pedido sintético bloqueado por versão antiga.',origin:'/contactos',acknowledged:true,privacyVersion:'OBSOLETE',idempotencyKey:randomBytes(20).toString('hex')}})
    expect(outdated.status()).toBe(409)
    expect((await outdated.json()).code).toBe('notice-updated')
    const docs = await payload.find({ collection: 'commercial-requests', depth: 0, limit: 100 })
    expect(docs.totalDocs).toBe(4)
    // Login REST e APIs autorizadas/negadas sem persistir a sessão no pacote.
    const editor = await payload.create({ collection: 'users', data: { name: 'EDITOR SINTÉTICO', email: `blocked-${randomBytes(6).toString('hex')}@example.invalid`, password, role: 'editor' } })
    try {
      const login = await request.post('/api/users/login', { data: { email: editor.email, password } })
      expect(login.status()).toBe(200)
      const token = (await login.json()).token
      for (const path of ['/api/commercial-requests', `/api/commercial-requests/${docs.docs[0].id}?depth=2`, '/api/notification-outbox'])
        expect((await request.get(path, { headers: { Authorization: `JWT ${token}` } })).status()).toBe(403)
    }
    finally {
      await payload.delete({ collection: 'users', id: editor.id })
    }
    const first = docs.docs[0]
    await payload.update({ collection: 'commercial-requests', id: first.id, user: a, overrideAccess: false, data: { status: 'reviewing', assignedTo: admin.id, newNote: 'NOTA SINTÉTICA PRIVADA' } })
    const out = (await payload.find({ collection: 'notification-outbox', where: { request: { equals: first.id } }, depth: 0 })).docs[0]
    await processTestNotification(payload, out.id, { deliver: async () => { throw new Error('synthetic') } })
    const restStatus = await page.evaluate(async (id) => { const response = await fetch(`/api/commercial-requests/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'following', newNote: 'NOTA SINTÉTICA POR API AUTORIZADA' }) }); return response.status }, first.id)
    expect(restStatus).toBe(200)
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto('/admin/collections/commercial-requests')
      await expect(page.getByRole('heading', { name: 'Pedidos comerciais', exact: true })).toBeVisible()
      await capture(`pedidos-lista-${width}`, 'administracao')
      await page.goto(`/admin/collections/commercial-requests/${first.id}`)
      await capture(`pedido-detalhe-${width}`, 'administracao')
      const bounds=await page.evaluate(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,elements:Array.from(document.querySelectorAll('*')).map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className:'svg',left:r.left,right:r.right,width:r.width}}).filter(r=>r.right>innerWidth+1&&r.width>0).sort((a,b)=>b.right-a.right).slice(0,60)}))
      await fs.writeFile(`${process.env.RELATIONSHIP_VERIFY_DIR || 'auditoria/2026-12-06-relacionamento/verificacoes'}/painel-largura-${width}.json`,JSON.stringify(bounds,null,2))

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/admin/collections/commercial-requests?where[status][equals]=following')
    await capture('pedidos-filtro-estado', 'administracao')
    await page.goto('/admin/collections/notification-outbox')
    await capture('notificacoes-sem-envio-real', 'administracao')
    expect(browserErrors).toEqual([])
  }
  finally {
    const docs = await payload.find({ collection: 'commercial-requests', limit: 100, depth: 0 })
    for (const d of docs.docs) {
      await payload.update({ collection: 'commercial-requests', id: d.id, user: a, data: { deletionApproved: true, deletionReason: 'ELIMINAÇÃO SINTÉTICA AUTORIZADA NO ENSAIO' } })
      await payload.delete({ collection: 'commercial-requests', id: d.id, user: a })
    }
    await payload.updateGlobal({ slug: 'commercial-intake', data: Object.fromEntries(requestTypes.map(t => [t.value, { enabled: false, operationalOwner: null }])) })
    await payload.updateGlobal({ slug: 'institution', data: { ...initial, _status: 'published' }, draft: false })
    await payload.delete({ collection: 'users', id: admin.id })
    await payload.db.pool.query('DELETE FROM commercial_rate_limits')
    await payload.destroy()
  }
})
