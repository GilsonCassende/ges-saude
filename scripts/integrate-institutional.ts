import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import type { Page } from '../src/payload-types'

// Não altera documentos existentes: cria apenas a fonte ainda inexistente.
// Uma repetição valida a identidade da integração e termina sem nova escrita/versão.
const payload = await getPayload({ config })
const importKey = 'director-2026-12-03-v1'
try {
  const source = JSON.parse(
    await fs.readFile(new URL('./institutional-source.json', import.meta.url), 'utf8'),
  )
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'sobre' } },
    draft: true,
    limit: 1,
    overrideAccess: true,
  })
  if (existing.docs.length) {
    assert.equal(
      existing.docs[0].institutional?.provenance?.importKey,
      importKey,
      'Já existe /sobre de outra origem. Preservado; reconciliar antes de integrar.',
    )
    console.log('Integração já registada. Nenhum documento ou versão alterado.')
  } else {
    const { originalHistory, pendingProposal, summary, ...publicSource } = source
    const data: Partial<Page> = {
      title: 'Sobre nós',
      slug: 'sobre',
      summary,
      _status: 'published',
      institutional: {
        ...publicSource,
        approval: 'approved',
        foundingYear: 2022,
        provenance: {
          sourceReference:
            'referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-03.md; Director da Ges-Saúde, transmissão de 03/12/2026.',
          approvalEvidence:
            'Utilizador/responsável pelo projecto, 03/12/2026: pedido «INTEGRAÇÃO DE CONTEÚDOS INSTITUCIONAIS OFICIAIS E EXPANSÃO DO WEBSITE», autoriza integração real local e comunica aprovação V2; sem publicação comercial. Laboratório excluído até prova e autorização.',
          originalHistory,
          pendingProposal,
          importKey,
        },
      },
    }
    // Operação de manutenção expressamente autorizada, sem criar conta ou credenciais.
    await payload.create({
      collection: 'pages',
      overrideAccess: true,
      context: { trustedInstitutionalImport: true },
      data: data as Omit<Page, 'id' | 'createdAt' | 'updatedAt'>,
    })
    console.log(
      'Fonte institucional criada e publicada editorialmente no ambiente local; restantes documentos preservados.',
    )
  }
} finally {
  await payload.destroy()
}
process.exit(0)
