import type { MetadataRoute } from 'next'
import { getServices } from '@/domains/content/queries'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.ALLOW_INDEXING !== 'true') return []
  const services = await getServices()
  return [
    '/',
    '/sobre',
    '/politica-da-qualidade',
    '/servicos',
    ...services.map((s) => `/servicos/${s.slug}`),
  ].map((path) => ({
    url: new URL(path, process.env.NEXT_PUBLIC_SERVER_URL).href,
    changeFrequency: 'monthly' as const,
    priority: path === '/' ? 1 : 0.6,
  }))
}
