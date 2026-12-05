import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import config from '../src/payload.config'
const payload = await getPayload({ config })
try {
  const result = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    draft: false,
    depth: 1,
    limit: 1,
    where: { slug: { equals: 'sobre' } },
    select: { summary: true, institutional: true },
  })
  assert.equal(result.docs[0]?.institutional?.approval, 'approved')
  assert.equal(result.docs[0]?.institutional?.indicators?.length, 6)
  assert.equal(result.docs[0]?.institutional?.provenance, undefined)
  assert.equal(result.docs[0]?.institutional?.laboratory, undefined)
  console.log(
    'Consulta pública usada pela apresentação aprovada: fonte publicada, seis indicadores, sem proveniência ou laboratório privados.',
  )
} finally {
  await payload.destroy()
}
process.exit(0)
