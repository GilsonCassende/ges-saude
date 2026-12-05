import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import config from '../src/payload.config'
export const historicalPrograms = [
  [
    'gestao-hospitalar-qualidade-e-seguranca-do-paciente',
    'Gestão Hospitalar, Qualidade e Segurança do Paciente',
    'management',
  ],
  [
    'seguranca-do-paciente-auditoria-clinica-e-auditoria-medica',
    'Segurança do Paciente, Auditoria Clínica e Auditoria Médica',
    'safety',
  ],
  [
    'sistema-de-gestao-da-qualidade-e-auditoria-em-saude',
    'Sistema de Gestão da Qualidade e Auditoria em Saúde',
    'quality',
  ],
  ['logistica-hospitalar', 'Logística Hospitalar', 'management'],
  [
    'gestao-de-servicos-hospitalares-e-equipamentos-medicos',
    'Gestão de Serviços Hospitalares e Equipamentos Médicos',
    'management',
  ],
  ['nanda-i-para-enfermagem', 'NANDA-I para Enfermagem', 'nursing'],
] as const
const payload = await getPayload({ config })
const transactionID = await payload.db.beginTransaction()
assert.ok(transactionID)
const req = { transactionID }
try {
  let created = 0
  for (const [slug, name, area] of historicalPrograms) {
    const key = `briefing-2026-academy:${slug}`
    const existing = await payload.find({
      collection: 'courses',
      draft: true,
      depth: 0,
      limit: 1,
      req,
      where: { or: [{ slug: { equals: slug } }, { 'provenance.importKey': { equals: key } }] },
    })
    if (existing.docs.length) {
      assert.equal(
        existing.docs[0].provenance?.importKey,
        key,
        'Conflito de origem; conteúdo preservado.',
      )
      continue
    }
    await payload.create({
      collection: 'courses',
      req,
      draft: true,
      data: {
        name,
        slug,
        area,
        visibility: 'private',
        approval: 'pending',
        _status: 'draft',
        provenance: {
          sourceReference:
            'Briefing institucional v1.0, secção 5, p. 4. Integração autorizada pelo utilizador/responsável em 05/12/2026. Referência histórica, sem aprovação da oferta comercial.',
          importKey: key,
        },
        internalNotes:
          'Validar nome, direitos e programa. Não há oferta comercial activa confirmada. Não publicar sem conteúdo oficial e aprovação. Nenhuma edição foi criada.',
      },
    })
    created++
  }
  await payload.db.commitTransaction(transactionID)
  console.log(
    JSON.stringify({
      historicalDraftsCreated: created,
      publishedAutomatically: 0,
      editionsCreated: 0,
    }),
  )
} catch (error) {
  await payload.db.rollbackTransaction(transactionID)
  throw error
} finally {
  await payload.destroy()
}
process.exit(0)
