import { Hero } from '@/components/home/hero'
import { Contact, Introduction, Methodology, Services, Training } from '@/components/home/sections'
import { getHomeContent, getServices } from '@/domains/content/queries'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  // A página institucional é entregue completa: o conteúdo público não depende
  // de JavaScript para substituir um placeholder de Suspense após a leitura do CMS.
  const [content, services] = await Promise.all([getHomeContent(), getServices()])
  return (
    <>
      <Hero title={content.title} summary={content.summary} slogan={content.institution?.slogan} />
      <Introduction content={content.introduction} institution={content.institution} />
      <Services services={services} />
      <Methodology />
      <Training />
      <Contact />
    </>
  )
}
