import type { Metadata } from 'next'
import Link from 'next/link'
import { getServices } from '@/domains/content/queries'
import { ServiceBreadcrumb, ServiceContact } from '@/components/service-editorial'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Serviços especializados',
  description:
    'Sete áreas de consultoria, qualidade, auditoria, segurança do paciente, formação, processos e eventos para instituições de saúde em Angola.',
  alternates: { canonical: '/servicos' },
}
export default async function ServicesPage() {
  const services = await getServices()
  return (
    <>
      <section className="section services-opening">
        <div className="container">
          <ServiceBreadcrumb />
          <div className="services-opening-grid">
            <div>
              <p className="eyebrow">Serviços especializados</p>
              <h1>
                Conhecimento que organiza.
                <br />
                <em>Intervenção que desenvolve.</em>
              </h1>
            </div>
            <div className="services-opening-copy">
              <p>
                Consultoria, formação e desenvolvimento institucional para os desafios da saúde em
                Angola.
              </p>
              <a href="#areas" className="text-link">
                Explorar as áreas de intervenção
              </a>
            </div>
          </div>
          <div className="competence-line">
            <span>Gestão e estratégia</span>
            <span>Qualidade e segurança</span>
            <span>Conhecimento e capacitação</span>
          </div>
        </div>
      </section>
      <section id="areas" className="section service-directory" aria-labelledby="directory-title">
        <div className="container">
          <div className="directory-heading">
            <p className="eyebrow">Competências complementares</p>
            <h2 id="directory-title">
              Cada desafio tem
              <br />
              <em>um ponto de partida.</em>
            </h2>
            <p>
              Da organização da gestão ao desenvolvimento de pessoas, as áreas articulam-se de
              acordo com as necessidades de cada instituição.
            </p>
          </div>
          <div className="directory-list">
            {services.map((s) => (
              <article className={`directory-item directory-${s.composition}`} key={s.slug}>
                <span className="directory-number" aria-hidden="true">
                  {String(s.order).padStart(2, '0')}
                </span>
                <div>
                  <p className="directory-scope">{s.scope}</p>
                  <h3>
                    <Link href={`/servicos/${s.slug}`}>
                      {s.name}
                      <span aria-hidden="true">{'\u00a0↗'}</span>
                    </Link>
                  </h3>
                </div>
                <p>{s.summary}</p>
              </article>
            ))}
          </div>
          {services.length === 0 && (
            <p>
              Os conteúdos dos serviços estão em revisão editorial.{' '}
              <Link href="/sobre">Conhecer a Ges-Saúde</Link>.
            </p>
          )}
        </div>
      </section>
      <section className="section service-overview-method" aria-labelledby="approach-title">
        <div className="container service-section-grid">
          <div>
            <p className="eyebrow">Abordagem de trabalho</p>
            <h2 id="approach-title">
              Compreender antes
              <br />
              <em>de intervir.</em>
            </h2>
          </div>
          <div>
            <p className="large-copy">
              O diagnóstico ajuda a identificar prioridades. O planeamento organiza a resposta. A
              capacitação, a implementação e a monitorização dão continuidade à melhoria.
            </p>
            <Link href="/#metodologia" className="text-link">
              Conhecer a metodologia de intervenção
            </Link>
          </div>
        </div>
      </section>
      <ServiceContact />
    </>
  )
}
