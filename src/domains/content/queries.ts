import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { homeFoundation } from '../institution/content'

export const getInstitutionContent = cache(async () => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    draft: false,
    depth: 1,
    limit: 1,
    where: { slug: { equals: 'sobre' } },
    select: { summary: true, institutional: true },
  })
  const page = result.docs[0]
  if (page?.institutional?.approval !== 'approved') return null
  // Lista explícita: referências privadas nunca atravessam a fronteira de apresentação.
  const i = page.institutional
  return {
    introduction: page.summary,
    legalName: i.legalName,
    nif: i.nif,
    registrationNumber: i.registrationNumber,
    slogan: i.slogan,
    shortPresentation: i.shortPresentation,
    foundingYear: i.foundingYear,
    history: i.history,
    mission: i.mission,
    vision: i.vision,
    values: i.values || [],
    qualityPolicy: i.qualityPolicy,
    indicators: i.indicators || [],
    laboratory: i.laboratory?.publicationApproved ? i.laboratory.description : null,
    photographs: (i.photographs || []).filter(
      (photo) =>
        typeof photo.image === 'object' && photo.image?.publicUseApproved && photo.image.url,
    ),
  }
})
export type InstitutionContent = NonNullable<Awaited<ReturnType<typeof getInstitutionContent>>>

export async function getHomeContent() {
  const payload = await getPayload({ config })
  // Toda leitura pública aplica controlo de acesso, incluindo operações internas.
  const result = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    depth: 0,
    limit: 1,
    where: { slug: { equals: 'inicio' } },
    select: { title: true, summary: true, sections: true },
  })
  const page = result.docs[0]
  const institution = await getInstitutionContent()
  return {
    title: page?.title || homeFoundation.title,
    summary: institution?.shortPresentation || page?.summary || homeFoundation.summary,
    introduction:
      institution?.introduction || page?.sections?.[0]?.body || homeFoundation.introduction,
    institution,
  }
}

export const getServices = cache(async () => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'services',
    overrideAccess: false,
    draft: false,
    depth: 1,
    limit: 100,
    sort: 'order',
  })
  // Projecção pública explícita, sem proveniência, notas ou estado administrativo.
  return result.docs.map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    summary: s.summary,
    scope: s.scope,
    description: s.description,
    needs: s.needs,
    interventions: s.interventions,
    benefits: s.benefits,
    methodology: s.methodology,
    editorial: s.editorial || [],
    composition: s.composition,
    order: s.order,
    seo: s.seo,
    related: (s.relatedServices || []).flatMap((r) =>
      typeof r === 'object' ? [{ id: r.id, name: r.name, slug: r.slug, summary: r.summary }] : [],
    ),
    images: (s.images || []).flatMap((m) =>
      typeof m === 'object' && m.publicUseApproved && m.url
        ? [{ id: m.id, url: m.url, alt: m.alt, credit: m.credit, width: m.width, height: m.height }]
        : [],
    ),
  }))
})
export type PublicService = Awaited<ReturnType<typeof getServices>>[number]
export const getService = cache(async (slug: string) =>
  (await getServices()).find((s) => s.slug === slug),
)
