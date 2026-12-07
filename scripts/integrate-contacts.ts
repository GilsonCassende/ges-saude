import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import config from '../src/payload.config'
const payload = await getPayload({ config })
try {
  const d = await payload.findGlobal({ slug: 'institution', draft: true, depth: 0 })
  const key = 'official-contacts:2026-12-06'
  if (d.contactImportKey === key)
    console.log('Contactos já integrados; conteúdo e histórico preservados.')
  else {
    assert.ok(!d.contactImportKey, 'Conflito de proveniência; integração abortada.')
    const base = { phone: '+244 932 696 664', secondaryPhone: '+244 922 695 094', whatsapp: '+244 932 696 664', email: 'gessaude2022@gmail.com' }
    for (const [k, v] of Object.entries(base))
      assert.ok(!d[k as keyof typeof d] || d[k as keyof typeof d] === v, 'Contacto existente divergente; intervenção manual necessária.')
    assert.ok(!d.socialLinks?.length && !d.hours?.length, 'Dados administrativos existentes; preservar e reconciliar manualmente.')
    await payload.updateGlobal({
      slug: 'institution', draft: false, data: {
        ...base, contactApproval: 'approved', _status: 'published', timezone: 'Africa/Luanda', socialLinks: [
          { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ges-saúde-prestação-de-serviços-lda-053326296' },
          { label: 'Facebook', url: 'https://www.facebook.com/share/1QKxS9r1b7/' },
          { label: 'Instagram', url: 'https://www.instagram.com/ges.saude' },
        ], hours: (['1', '2', '3', '4', '5', '6', '7'] as const).map((day, i) => ({ day, regular: i < 6, ...(i < 6 ? { opens: '08:00', closes: '20:00' } : {}) })), contactImportKey: key, contactProvenance: 'Contactos oficiais fornecidos pelo utilizador/responsável no pedido V6, recebido em 06/12/2026, Africa/Luanda. Fonte: referencias/CONTACTOS-OFICIAIS-2026-12-06.md.'
      }
    })
    console.log('Contactos oficiais integrados. Nenhum formulário ou envio activado.')
  }
}
finally {
  await payload.destroy()
}
