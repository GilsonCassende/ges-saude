import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import type { Service } from '../src/payload-types'

const payload = await getPayload({ config })
const key = 'services-director-2026-12-04-v1'
const transactionID = await payload.db.beginTransaction()
assert.ok(transactionID, 'É necessária uma transacção para a integração controlada.')
const req = { transactionID }
try {
  const source = JSON.parse(
    await fs.readFile(new URL('./services-source.json', import.meta.url), 'utf8'),
  ) as (Omit<Service, 'id' | 'createdAt' | 'updatedAt' | 'relatedServices'> & {
    relatedSlugs: string[]
  })[]
  const update = JSON.parse(
    await fs.readFile(new URL('./institutional-update-2026-12-04.json', import.meta.url), 'utf8'),
  )
  const previous = JSON.parse(
    await fs.readFile(new URL('./institutional-source.json', import.meta.url), 'utf8'),
  )
  const page = (
    await payload.find({
      req,
      collection: 'pages',
      where: { slug: { equals: 'sobre' } },
      draft: false,
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  assert.ok(page?.institutional, 'Integrar primeiro a fonte institucional de 03/12/2026.')
  if (page.institutional.updateKey !== key) {
    const draft = await payload.findByID({
      req,
      collection: 'pages',
      id: page.id,
      draft: true,
      depth: 0,
    })
    const clean = (value: unknown) =>
      JSON.stringify(value, (k, v) => (k === 'updatedAt' ? undefined : v))
    assert.equal(
      clean(draft),
      clean(page),
      'Há um rascunho editorial diferente. Preservado; reconciliar antes da actualização oficial.',
    )
    assert.equal(
      page.institutional.qualityPolicy,
      previous.qualityPolicy,
      'Política alterada editorialmente; preservada para reconciliação.',
    )
    assert.equal(
      page.institutional.legalName,
      previous.legalName,
      'Denominação alterada editorialmente; preservada para reconciliação.',
    )
    await payload.update({
      req,
      collection: 'pages',
      id: page.id,
      context: { trustedInstitutionalImport: true },
      data: {
        _status: 'published',
        institutional: {
          ...page.institutional,
          ...update,
          updateKey: key,
          provenance: {
            ...page.institutional.provenance,
            sourceReference: `${page.institutional.provenance?.sourceReference}\nreferencias/CONTEUDOS-INSTITUCIONAIS-2026-12-04.md: denominação, NIF, matrícula e política substituídos por instrução expressa.`,
            approvalEvidence: `${page.institutional.provenance?.approvalEvidence}\nUtilizador/responsável, 04/12/2026: adenda atribuída ao Director, autoriza exclusivamente estes campos, em aplicação local. Sem verificação externa do registo ou autorização comercial.`,
          },
        },
      },
    })
    console.log('Adenda integrada exclusivamente nos campos autorizados; histórico preservado.')
  } else console.log('Adenda já integrada; nenhuma escrita institucional.')
  // Pré-valida todos os conflitos antes de criar qualquer serviço.
  const existing = await payload.find({
    req,
    collection: 'services',
    limit: 100,
    depth: 0,
    draft: true,
  })
  const bySlug = new Map(existing.docs.map((d) => [d.slug, d]))
  for (const item of source) {
    const found = bySlug.get(item.slug)
    if (found)
      assert.equal(
        found.provenance?.importKey,
        key,
        `Serviço ${item.slug} de outra origem: preservado.`,
      )
  }
  const created: Service[] = []
  for (const item of source) {
    if (bySlug.has(item.slug)) continue
    const { relatedSlugs, ...content } = item
    void relatedSlugs
    const service = await payload.create({
      req,
      collection: 'services',
      context: { trustedServicesImport: true },
      data: {
        ...content,
        _status: 'published',
        approval: 'approved',
        provenance: {
          importKey: key,
          sourceReference:
            'Briefing institucional v1.0, secção 4, p. 3; metodologia secção 6, p. 4. Pedido de 04/12/2026, secções 5–6. Adaptação editorial fiel, sem novos compromissos contratuais.',
          approvalEvidence:
            'Utilizador/responsável, 04/12/2026: autoriza integração dos sete serviços no ambiente local. Não constitui aprovação comercial definitiva nem validação dos restantes dados do briefing.',
        },
      },
    })
    created.push(service)
    bySlug.set(service.slug, service)
  }
  // Só relaciona documentos acabados de criar; nunca reescreve relações editadas.
  for (const service of created) {
    const item = source.find((s) => s.slug === service.slug)!
    await payload.update({
      req,
      collection: 'services',
      id: service.id,
      context: { trustedServicesImport: true },
      data: { relatedServices: item.relatedSlugs.map((slug) => bySlug.get(slug)!.id) },
    })
  }
  console.log(
    `${created.length} serviços criados. Existentes preservados; repetição não cria versões.`,
  )
  await payload.db.commitTransaction(transactionID)
} catch (error) {
  await payload.db.rollbackTransaction(transactionID)
  throw error
} finally {
  await payload.destroy()
}
process.exit(0)
