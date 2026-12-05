import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getInstitutionContent } from '@/domains/content/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Política da Qualidade',
  description:
    'Política da Qualidade da Ges-Saúde: liderança, recursos e sete compromissos com a qualidade na formação, consultoria e eventos.',
}

export default async function QualityPolicyPage() {
  const content = await getInstitutionContent()
  if (!content?.qualityPolicy) notFound()
  const [introduction, ...commitments] = content.qualityPolicy.split(/\n\n/)
  return (
    <article className="quality-document section">
      <div className="container">
        <nav className="breadcrumb" aria-label="Localização">
          <Link href="/">Início</Link>
          <Link href="/sobre">Sobre nós</Link>
          <span aria-current="page">Política da Qualidade</span>
        </nav>
        <div className="quality-document-grid">
          <header>
            <p className="eyebrow">Compromisso institucional</p>
            <h1>
              Política da <br />
              <em>Qualidade.</em>
            </h1>
          </header>
          <div className="quality-document-body">
            <p className="document-entity">{content.legalName}</p>
            <div className="official-policy">
              <p>{introduction}</p>
              <ol className="policy-commitments">
                {commitments.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ol>
            </div>
            <p className="document-slogan">{content.slogan}</p>
            <Link href="/sobre" className="text-link">
              Conhecer a Ges-Saúde
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
