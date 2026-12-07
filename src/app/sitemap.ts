import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getServices } from '@/domains/content/queries'

export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.ALLOW_INDEXING !== 'true') return []
  const services = await getServices()
  const payload = await getPayload({ config })
  const courses: string[] = []
  let page = 1
  let hasNext = true
  while (hasNext) {
    const result = await payload.find({ collection: 'courses', overrideAccess: false, draft: false, depth: 0, limit: 100, page, select: { slug: true } })
    courses.push(...result.docs.map(c => `/formacao/${c.slug}`))
    page++
    hasNext = result.hasNextPage
  }
  return [
    '/',
    '/sobre',
    '/politica-da-qualidade',
    '/servicos',
    '/contactos',
    '/formacao',
    '/formacao/calendario',
    ...courses,
    ...services.map((s) => `/servicos/${s.slug}`),
  ].map((path) => ({
    url: new URL(path, process.env.NEXT_PUBLIC_SERVER_URL).href,
    changeFrequency: 'monthly' as const,
    priority: path === '/' ? 1 : 0.6,
  }))
}
