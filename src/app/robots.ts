import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots {
  const allowed = process.env.ALLOW_INDEXING === 'true'
  return {
    rules: {
      userAgent: '*',
      allow: allowed ? '/' : undefined,
      disallow: allowed ? ['/admin', '/api'] : '/',
    },
    ...(allowed
      ? { sitemap: new URL('/sitemap.xml', process.env.NEXT_PUBLIC_SERVER_URL).href }
      : {}),
  }
}
