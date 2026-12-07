import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'
import type { Payload } from 'payload'
import type { Course, CourseEdition, User } from '../../src/payload-types'
test.use({ trace: 'off', screenshot: 'off' })
test.setTimeout(240000)
const folder = process.env.AUDIT_CAPTURE_DIR || 'auditoria/2026-12-05-academia/capturas'
const capture = async (page: import('@playwright/test').Page, name: string, synthetic = false) => {
  await fs.mkdir(folder, { recursive: true })
  if (await page.locator('.site-footer').count()) {
    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    await page.waitForFunction(() => {
      const img = document.querySelector('.site-footer img') as HTMLImageElement | null
      return !img || (img.complete && img.naturalWidth > 0)
    })
  }
  await page.evaluate(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    return document.fonts.ready
  })
  if (synthetic)
    await page.evaluate(() => {
      const bar = document.createElement('div')
      bar.id = 'test-evidence-label'
      bar.textContent =
        'EVIDÊNCIA DE TESTE · DADOS EXCLUSIVAMENTE SINTÉTICOS · SEM OFERTA COMERCIAL'
      bar.style.cssText =
        'padding:10px;background:#172033;color:white;font:12px sans-serif;text-align:center'
      document.body.prepend(bar)
    })
  await page.screenshot({ path: `${folder}/${name}.png`, fullPage: true })
  if (synthetic) await page.locator('#test-evidence-label').evaluate((el) => el.remove())
}
test('Academia vazia: informação institucional, calendário e menu sem filtros inúteis', async ({
  page,
  request,
}) => {
  expect(['/ges_saude_academy_test','/ges_saude_relationship_test','/ges_saude_enrollment_test']).toContain(new URL(process.env.DATABASE_URL!).pathname)
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/formacao')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Conhecimento')
    await expect(
      page.getByText('Os próximos programas serão apresentados após confirmação.'),
    ).toBeVisible()
    await expect(page.getByRole('search')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await capture(page, `formacao-sem-oferta-${width}`)
  }
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await expect(
    page
      .getByRole('navigation', { name: 'Navegação móvel' })
      .getByRole('link', { name: 'Formação', exact: true }),
  ).toHaveAttribute('href', '/formacao')
  await capture(page, 'menu-mobile-academia-390')
  await page.keyboard.press('Escape')
  await page.goto('/formacao/calendario')
  await expect(
    page.getByRole('heading', { name: 'Ainda não existem edições confirmadas para divulgação.' }),
  ).toBeVisible()
  await expect(page.getByRole('search')).toHaveCount(0)
  await capture(page, 'calendario-sem-edicoes-390')
  for (const slug of ['logistica-hospitalar', 'nao-existe'])
    expect((await request.get(`/formacao/${slug}`)).status()).toBe(404)
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/formacao/')
})
test.describe.serial('Catálogo e calendário exclusivamente sintéticos', () => {
  let payload: Payload,
    admin: User,
    password: string,
    course: Course,
    second: Course,
    hidden: Course,
    edition: CourseEdition
  const courseIDs: number[] = [],
    editionIDs: number[] = []
  let suffix: string
  test.beforeAll(async () => {
    expect(['/ges_saude_academy_test','/ges_saude_relationship_test','/ges_saude_enrollment_test']).toContain(new URL(process.env.DATABASE_URL!).pathname)
    const { getPayload } = await import('payload')
    const { default: config } = await import('../../src/payload.config')
    payload = await getPayload({ config, key: 'academy-e2e' })
    suffix = randomBytes(6).toString('hex')
    password = randomBytes(32).toString('hex')
    admin = await payload.create({
      collection: 'users',
      data: {
        name: 'Administrador sintético temporário',
        email: `academy-e2e-${suffix}@example.invalid`,
        password,
        role: 'admin',
      },
    })
    const user = { ...admin, collection: 'users' as const }
    const base = {
      name: 'TESTE SINTÉTICO — Qualidade em Saúde',
      slug: `sintetico-qualidade-${suffix}`,
      area: 'quality' as const,
      summary:
        'Programa exclusivamente sintético para testar o catálogo. Não representa oferta da Ges-Saúde.',
      description: 'Conteúdo de teste para verificar apresentação e leitura do programa.',
      objectives: 'Objectivos exclusivamente sintéticos para ensaio.',
      competencies: 'Competências de teste.',
      audience: 'Participantes sintéticos.',
      prerequisites: 'Requisito de teste.',
      modules: [
        { title: 'Módulo sintético I', content: 'Conteúdo exclusivamente de teste.' },
        { title: 'Módulo sintético II', content: 'Segundo conteúdo de teste.' },
      ],
      hours: 12,
      modalities: ['online' as const],
      methodology: 'Metodologia sintética para ensaio.',
      certification: 'Declaração sintética, sem validade e sem acreditação.',
      trainingEntity: 'Entidade sintética de teste',
      faqs: [
        {
          question: 'Este curso constitui oferta real?',
          answer: 'Não. Estes dados são exclusivamente sintéticos para teste.',
        },
      ],
      visibility: 'public' as const,
      approval: 'approved' as const,
      _status: 'published' as const,
      provenance: {
        sourceReference: 'PRIVATE-SYNTHETIC-SOURCE',
        approvalEvidence: 'PRIVATE-TEST-ONLY',
      },
      internalNotes: 'PRIVATE-INTERNAL-NOTES',
    }
    const makeCourse = async (data: Partial<Course>) => {
      const c = await payload.create({
        collection: 'courses',
        user,
        overrideAccess: false,
        data: { ...base, ...data },
      })
      courseIDs.push(c.id)
      return c
    }
    course = await makeCourse({})
    second = await makeCourse({
      name: 'TESTE SINTÉTICO — Gestão e Organização',
      slug: `sintetico-gestao-${suffix}`,
      area: 'management',
      modalities: ['presential'],
      modules: [],
      faqs: [],
      objectives: '',
      competencies: '',
      audience: '',
      prerequisites: '',
      certification: '',
      hours: null,
      trainingEntity: '',
      methodology: '',
    })
    hidden = await makeCourse({
      name: 'PRIVATE-HIDDEN-COURSE',
      slug: `privado-${suffix}`,
      visibility: 'private',
      approval: 'pending',
      _status: 'draft',
    })
    for (let i = 1; i <= 12; i++)
      await makeCourse({
        name: `TESTE SINTÉTICO — Programa ${String(i).padStart(2, '0')}`,
        slug: `sintetico-programa-${i}-${suffix}`,
        area: 'organization',
      })
    const now = Date.now(),
      date = (d: number) => new Date(now + d * 86400000).toISOString()
    const edBase = {
      name: 'TESTE SINTÉTICO — Edição futura',
      course: course.id,
      startsAt: date(30),
      endsAt: date(31),
      schedule: '09h00–12h00, Africa/Luanda (UTC+1)',
      modality: 'online' as const,
      location: 'Plataforma sintética de ensaio',
      trainers: [{ name: 'Formador sintético de teste' }],
      registrationOpensAt: date(-10),
      registrationDeadline: date(29),
      investment: 25000,
      registrationFee: 0,
      currency: 'AOA' as const,
      paymentTerms: 'Condições de pagamento sintéticas.',
      participationTerms: 'Condições de participação sintéticas.',
      cancellationPolicy: 'Política exclusivamente sintética.',
      capacity: 20,
      confirmedSeats: 0,
      operationalState: 'open' as const,
      approval: 'approved' as const,
      visibility: 'public' as const,
      _status: 'published' as const,
      provenance: base.provenance,
      internalNotes: 'PRIVATE-EDITION-NOTES',
    }
    const makeEdition = async (data: Partial<CourseEdition>) => {
      const e = await payload.create({
        collection: 'course-editions',
        user,
        overrideAccess: false,
        data: { ...edBase, ...data },
      })
      editionIDs.push(e.id)
      return e
    }
    edition = await makeEdition({})
    await makeEdition({ name: 'TESTE SINTÉTICO — Prazo encerrado', registrationDeadline: date(-1) })
    await makeEdition({ name: 'TESTE SINTÉTICO — Cancelada', operationalState: 'cancelled' })
    await makeEdition({
      name: 'TESTE SINTÉTICO — Anterior',
      operationalState: 'completed',
      startsAt: date(-20),
      endsAt: date(-19),
      registrationOpensAt: date(-40),
      registrationDeadline: date(-21),
    })
    await makeEdition({
      name: 'TESTE SINTÉTICO — Em realização',
      operationalState: 'running',
      startsAt: date(-1),
      endsAt: date(1),
      registrationOpensAt: date(-10),
      registrationDeadline: date(-2),
    })
    await makeEdition({
      name: 'TESTE SINTÉTICO — Planeada presencial',
      course: second.id,
      modality: 'presential',
      operationalState: 'planned',
      location: 'Local sintético de teste',
    })
    await makeEdition({
      name: 'PRIVATE-EDITION-DRAFT',
      _status: 'draft',
      approval: 'pending',
      visibility: 'private',
    })
  })
  test.afterAll(async () => {
    if (!payload) return
    for (const id of editionIDs.reverse())
      await payload.delete({ collection: 'course-editions', id })
    for (const id of courseIDs.reverse()) await payload.delete({ collection: 'courses', id })
    if (admin) await payload.delete({ collection: 'users', id: admin.id })
    await payload.destroy()
  })
  test('Catálogo: pesquisa, filtros combinados, paginação e ausência de resultados', async ({
    page,
  }) => {
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto('/formacao')
      await expect(page.getByRole('status')).toHaveText('14 programas encontrados')
      await expect(page.locator('.academy-programmes article')).toHaveCount(12)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await capture(page, `catalogo-sintetico-${width}`, true)
    }
    await page.getByRole('link', { name: 'Página seguinte' }).click()
    await expect(page.locator('.academy-programmes article')).toHaveCount(2)
    await page.goto('/formacao')
    await page.getByLabel('Pesquisar por palavras-chave').fill('Qualidade')
    await page.getByLabel('Área', { exact: true }).selectOption('quality')
    await page.getByLabel('Modalidade', { exact: true }).selectOption('online')
    await page.getByLabel('Disponibilidade').selectOption('upcoming')
    await page.getByRole('button', { name: 'Aplicar filtros' }).click()
    await expect(page.getByRole('status')).toHaveText('1 programa encontrado')
    await expect(page.locator('.academy-programmes')).toContainText(course.name)
    await capture(page, 'pesquisa-filtros-sinteticos-390', true)
    await page.getByLabel('Pesquisar por palavras-chave').fill('sem-resultado-impossivel')
    await page.getByRole('button', { name: 'Aplicar filtros' }).click()
    await expect(
      page.getByRole('heading', { name: 'Sem programas para esta pesquisa.' }),
    ).toBeVisible()
    await page.getByRole('link', { name: 'Ver todos os programas' }).click()
    await expect(page.getByRole('status')).toHaveText('14 programas encontrados')
    await page.goto('/formacao?availability=past')
    await expect(page.getByRole('status')).toHaveText('1 programa encontrado')
    await page.goto('/formacao?area=invalid&modality=invalid&page=-8')
    await expect(page.getByRole('status')).toHaveText('14 programas encontrados')
  })
  test('Curso: ficha, programa, condições, FAQ, campos opcionais e responsividade', async ({
    page,
    request,
  }) => {
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto(`/formacao/${course.slug}`)
      const courseContact = page.getByRole('link', { name: /Informações sobre este curso/ })
      await expect(courseContact).toBeVisible()
      expect(new URL((await courseContact.getAttribute('href'))!).searchParams.get('text')).toContain(course.name)
      const editionContact = page.getByRole('link', { name: /Informações sobre esta edição/ }).first()
      await expect(editionContact).toBeVisible()
      expect(new URL((await editionContact.getAttribute('href'))!).searchParams.get('text')).toContain('TESTE SINTÉTICO')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(course.name)
      await expect(
        page.getByRole('heading', { name: 'Módulo sintético I', exact: true }),
      ).toBeVisible()
      await expect(page.getByText('PRIVATE-', { exact: false })).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await capture(page, `curso-sintetico-${width}`, true)
    }
    await page.getByText('Consultar condições e equipa formadora', { exact: true }).first().click()
    await expect(
      page.getByText('Condições de pagamento sintéticas.', { exact: false }).first(),
    ).toBeVisible()
    await page.getByText('Este curso constitui oferta real?', { exact: true }).click()
    await expect(
      page.getByText('Não. Estes dados são exclusivamente sintéticos para teste.'),
    ).toBeVisible()
    await expect(page.locator('input[type="email"], input[type="tel"]')).toHaveCount(0)
    await page.goto(`/formacao/${second.slug}`)
    await expect(page.getByRole('heading', { name: 'Pré-requisitos', exact: true })).toHaveCount(0)
    await expect(page.locator('#programa')).toHaveCount(0)
    expect((await request.get(`/formacao/${hidden.slug}`)).status()).toBe(404)
    for (const depth of [0, 1, 2]) {
      const doc = await (await request.get(`/api/courses/${course.id}?depth=${depth}`)).json()
      expect(JSON.stringify(doc)).not.toContain('PRIVATE-')
      const ed = await (
        await request.get(`/api/course-editions/${edition.id}?depth=${depth}`)
      ).json()
      expect(JSON.stringify(ed)).not.toContain('PRIVATE-')
      expect(ed.confirmedSeats).toBeUndefined()
      expect((await request.get(`/api/courses/${hidden.id}?depth=${depth}`)).status()).toBe(404)
      expect(
        (
          await (
            await request.get(
              `/api/course-editions?where[name][equals]=PRIVATE-EDITION-DRAFT&depth=${depth}`,
            )
          ).json()
        ).docs,
      ).toEqual([])
    }
    expect([401, 403]).toContain((await request.get('/api/courses/versions')).status())
    expect(
      (await request.post('/api/registrations', { data: {} })).status(),
    ).toBeGreaterThanOrEqual(400)
  })
  test('Calendário: ordem cronológica, estados efectivos e filtros', async ({ page }) => {
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto('/formacao/calendario')
      await expect(page.getByRole('status')).toHaveText('6 edições publicadas')
      await expect(page.locator('.academy-edition').first()).toContainText(
        'TESTE SINTÉTICO — Anterior',
      )
      await expect(
        page.locator('.academy-state', { hasText: 'Inscrições encerradas' }),
      ).toHaveCount(1)
      await expect(page.locator('.academy-state', { hasText: 'Cancelada' })).toHaveCount(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await capture(page, `calendario-sintetico-${width}`, true)
    }
    await page.getByLabel('Disponibilidade').selectOption('cancelled')
    await page.getByRole('button', { name: 'Aplicar filtros' }).click()
    await expect(page.getByRole('status')).toHaveText('1 edição publicada')
    await expect(page.locator('.academy-state')).toHaveText('Cancelada')
    await page.goto('/formacao/calendario?area=management&modality=presential')
    await expect(page.getByRole('status')).toHaveText('1 edição publicada')
    await expect(page.locator('.academy-editions')).toContainText(second.name)
    await page.goto('/formacao/calendario?q=impossivel')
    await expect(
      page.getByRole('heading', { name: 'Sem edições para estes filtros.' }),
    ).toBeVisible()
  })
  test('CMS: criar rascunho, editar curso/edição, publicar e consultar histórico', async ({
    page,
    request,
  }) => {
    test.setTimeout(480000)
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/admin/login')
    await page.locator('input[name="email"]').fill(admin.email)
    await page.locator('input[name="password"]').fill(password)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 60000 })
    await page.goto('/admin/collections/courses/create')
    await page.getByLabel(/^Nome oficial\s*\*?$/).fill('TESTE SINTÉTICO — Criado no painel')
    await page.getByLabel(/^Slug estável\s*\*?$/).fill(`criado-no-painel-${suffix}`)
    await page.getByRole('button', { name: /Guardar rascunho|Salvar rascunho|Save Draft/i }).click()
    await expect(page).toHaveURL(/\/admin\/collections\/courses\/\d+/, { timeout: 30000 })
    const createdID = Number(page.url().split('/').pop())
    courseIDs.push(createdID)
    expect((await request.get(`/formacao/criado-no-painel-${suffix}`)).status()).toBe(404)
    await page.goto(`/admin/collections/courses/${course.id}`)
    await page
      .getByLabel('Resumo', { exact: true })
      .fill('TESTE SINTÉTICO — Resumo editado pelo painel.')
    await page.getByRole('button', { name: /Guardar rascunho|Salvar rascunho|Save Draft/i }).click()
    await expect
      .poll(
        async () =>
          (await payload.findByID({ collection: 'courses', id: course.id, draft: true })).summary,
      )
      .toContain('editado pelo painel')
    expect((await (await request.get(`/api/courses/${course.id}`)).json()).summary).toBe(
      course.summary,
    )
    await page
      .getByRole('button', { name: /^Publicar(?: alterações)?$|^Publish(?: changes)?$/i })
      .click()
    await expect
      .poll(async () => (await (await request.get(`/api/courses/${course.id}`)).json()).summary)
      .toContain('editado pelo painel')
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await capture(page, `admin-curso-sintetico-${width}`, true)
    }
    await page.getByRole('button', { name: 'Programa', exact: true }).click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await capture(page, 'admin-curso-programa-sintetico-390', true)
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/admin/collections/course-editions')
    await expect(
      page.getByRole('heading', { name: 'Edições de cursos', exact: true }),
    ).toBeVisible()
    await capture(page, 'admin-edicoes-lista-sintetica-1440', true)
    await page.goto(`/admin/collections/course-editions/${edition.id}`)
    await page
      .getByLabel(/^Designação da edição\s*\*?$/)
      .fill('TESTE SINTÉTICO — Edição editada no painel')
    await page.getByRole('button', { name: /Guardar rascunho|Salvar rascunho|Save Draft/i }).click()
    await expect
      .poll(
        async () =>
          (await payload.findByID({ collection: 'course-editions', id: edition.id, draft: true }))
            .name,
      )
      .toContain('editada no painel')
    expect((await (await request.get(`/api/course-editions/${edition.id}`)).json()).name).toBe(
      edition.name,
    )
    await page
      .getByRole('button', { name: /^Publicar(?: alterações)?$|^Publish(?: changes)?$/i })
      .click()
    await expect
      .poll(
        async () => (await (await request.get(`/api/course-editions/${edition.id}`)).json()).name,
      )
      .toContain('editada no painel')
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      await capture(page, `admin-edicao-sintetica-${width}`, true)
    }
    for (const [label, name] of [['Participação', 'participacao'], ['Publicação', 'publicacao']]) {
      await page.getByRole('button', { name: label, exact: true }).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
      await capture(page, `admin-edicao-${name}-sintetica-390`, true)
    }
    expect(
      (
        await payload.findVersions({
          collection: 'courses',
          where: { parent: { equals: course.id } },
        })
      ).totalDocs,
    ).toBeGreaterThanOrEqual(3)
    expect(
      (
        await payload.findVersions({
          collection: 'course-editions',
          where: { parent: { equals: edition.id } },
        })
      ).totalDocs,
    ).toBeGreaterThanOrEqual(3)
  })
  test('Medição local de impacto no build de produção', async ({ browser }) => {
    test.setTimeout(360000)
    const samples: {
      route: string
      width: number
      ttfb: number
      lcp: number | null
      transferred: number
      dom: number
    }[] = []
    for (const width of [1440, 390])
      for (const route of ['/', '/formacao', '/formacao/calendario', `/formacao/${course.slug}`])
        for (let run = 0; run < 3; run++) {
          const context = await browser.newContext({ viewport: { width, height: 1000 } })
          const page = await context.newPage()
          await page.addInitScript(() => {
            ;(window as Window & { testLCP?: number }).testLCP = 0
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries())
                (window as Window & { testLCP?: number }).testLCP = entry.startTime
            }).observe({ type: 'largest-contentful-paint', buffered: true })
          })
          await page.goto(route)
          await page.waitForLoadState('networkidle')
          await page.evaluate(() => document.fonts.ready)
          await page.waitForTimeout(500)
          const measured = await page.evaluate(() => {
            const n = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
            const resources = performance.getEntriesByType(
              'resource',
            ) as PerformanceResourceTiming[]
            return {
              ttfb: n.responseStart - n.requestStart,
              lcp: (window as Window & { testLCP?: number }).testLCP || null,
              transferred: n.transferSize + resources.reduce((sum, r) => sum + r.transferSize, 0),
              dom: n.domContentLoadedEventEnd,
            }
          })
          samples.push({
            route: route.includes(course.slug) ? '/formacao/{curso-sintetico}' : route,
            width,
            ...measured,
          })
          await context.close()
        }
    await fs.writeFile(
      process.env.ACADEMY_PERFORMANCE_FILE || 'auditoria/2026-12-05-academia/verificacoes/performance.json',
      JSON.stringify(
        {
          conditions:
            'Produção local; loopback; sem throttling; 3 contextos novos por rota/largura; sem scroll; leitura após networkidle, fontes e 500ms; conteúdos sintéticos no catálogo; não representa dados de campo.',
          browser: browser.version(),
          samples,
        },
        null,
        2,
      ),
    )
    expect(samples).toHaveLength(24)
    expect(samples.every((s) => s.ttfb > 0 && s.transferred > 0)).toBeTruthy()
  })
  test('Navegação, leitura sem JavaScript, teclado e recursos', async ({ page, browser }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/')
    await page
      .getByRole('navigation', { name: 'Navegação principal' })
      .getByRole('link', { name: 'Formação', exact: true })
      .click()
    await expect(page).toHaveURL(/\/formacao$/)
    await expect(
      page
        .getByRole('navigation', { name: 'Navegação principal' })
        .getByRole('link', { name: 'Formação', exact: true }),
    ).toHaveAttribute('aria-current', 'page')
    await page.goto('/servicos/formacao-e-capacitacao')
    await page.getByRole('link', { name: 'Programas e calendário de formações' }).click()
    await expect(page).toHaveURL(/\/formacao$/)
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY')
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const noJS = await ctx.newPage()
    await noJS.goto('/formacao?q=Qualidade')
    await expect(noJS.locator('.academy-programmes')).toContainText(course.name)
    await ctx.close()
    expect(errors).toEqual([])
  })
})
