import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getService } from '@/domains/content/queries'
import {
  ServiceAreas,
  ServiceBenefits,
  ServiceBreadcrumb,
  ServiceContact,
  ServiceMethod,
} from '@/components/service-editorial'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getService((await params).slug)
  if (!service) return { title: 'Serviço não disponível', robots: { index: false, follow: false } }
  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: `/servicos/${service.slug}` },
    openGraph: {
      title: service.seo.title,
      description: service.seo.description,
      url: `/servicos/${service.slug}`,
      type: 'website',
    },
  }
}
export default async function ServicePage({ params }: Props) {
  const service = await getService((await params).slug)
  if (!service) notFound()
  return (
    <article className={`service-detail service-${service.composition}`}>
      <header className="section service-opening">
        <div className="container">
          <ServiceBreadcrumb name={service.name} />
          <div className="service-opening-grid">
            <div>
              <p className="eyebrow">
                Serviços especializados{' '}
                <span aria-hidden="true">/ {String(service.order).padStart(2, '0')}</span>
              </p>
              <h1>{service.name}</h1>
            </div>
            <div className="service-opening-aside">
              <p>{service.summary}</p>
              <a href="#contexto" className="text-link">
                Compreender a intervenção
              </a>
            </div>
          </div>
          <p className="service-scope-line">{service.scope}</p>
        </div>
      </header>
      <section id="contexto" className="section service-context" aria-labelledby="context-title">
        <div className="container service-context-grid">
          <div>
            <p className="eyebrow">Contexto institucional</p>
            <h2 id="context-title">
              {service.composition === 'learning' ? (
                <>
                  Conhecimento para
                  <br />
                  <em>desenvolver pessoas.</em>
                </>
              ) : service.composition === 'system' ? (
                <>
                  Estruturar a prática.
                  <br />
                  <em>Acompanhar a melhoria.</em>
                </>
              ) : (
                <>
                  Compreender o contexto.
                  <br />
                  <em>Orientar a resposta.</em>
                </>
              )}
            </h2>
            <div className="service-description-long">
              {service.description.split(/\n\n/).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <aside className="service-needs">
            <p className="eyebrow">Necessidades a que responde</p>
            <p>{service.needs}</p>
          </aside>
        </div>
      </section>
      {service.images.length > 0 && (
        <div className="container service-photographs">
          {service.images.map((m) => (
            <figure key={m.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.url}
                alt={m.alt}
                width={m.width || 1600}
                height={m.height || 1067}
                loading="lazy"
              />
              <figcaption>{m.credit}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {service.composition === 'learning' ? (
        <>
          <ServiceBenefits service={service} />
          <ServiceAreas service={service} />
        </>
      ) : (
        <>
          <ServiceAreas service={service} />
          <ServiceBenefits service={service} />
        </>
      )}
      <ServiceMethod service={service} />
      {service.editorial.length > 0 && (
        <section className="section service-editorial" aria-label="Informação sobre o serviço">
          <div className="container">
            {service.editorial.map((block) => (
              <div className="service-editorial-block" key={block.heading}>
                <h2>{block.heading}</h2>
                <p>{block.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {service.related.length > 0 && (
        <section className="section service-related" aria-labelledby="related-title">
          <div className="container">
            <p className="eyebrow">Competências que se ligam</p>
            <h2 id="related-title">
              Intervenções <em>complementares.</em>
            </h2>
            <div>
              {service.related.map((r) => (
                <Link href={`/servicos/${r.slug}`} key={r.slug}>
                  <h3>
                    {r.name}
                    <span aria-hidden="true">{'\u00a0↗'}</span>
                  </h3>
                  <p>{r.summary}</p>
                </Link>
              ))}
            </div>
            <Link href="/servicos" className="text-link">
              Explorar todos os serviços
            </Link>
          </div>
        </section>
      )}
      {service.slug === 'formacao-e-capacitacao' && <section className="section"><div className="container"><p className="eyebrow">Academia Ges-Saúde</p><h2>Conheça a nossa área de formação.</h2><Link className="text-link" href="/formacao">Programas e calendário de formações ↗</Link></div></section>}
      <ServiceContact name={service.name} />
    </article>
  )
}
