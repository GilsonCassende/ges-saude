import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getInstitutionContent } from '@/domains/content/queries'
import { InstitutionalNumbers } from '@/components/institutional-numbers'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Sobre nós',
  description:
    'Conheça a GES-SAÚDE: história, missão, visão, valores e compromisso com a qualidade dos serviços de saúde em Angola.',
}

export default async function AboutPage() {
  const content = await getInstitutionContent()
  if (!content) notFound()
  return (
    <>
      <section className="institution-opening section" aria-labelledby="institution-title">
        <div className="container">
          <nav className="breadcrumb" aria-label="Localização">
            <Link href="/">Início</Link>
            <span aria-current="page">Sobre nós</span>
          </nav>
          <div className="institution-opening-grid">
            <div>
              <p className="eyebrow">Sobre nós · GES-SAÚDE</p>
              <h1 id="institution-title">{content.slogan?.replace(/^GES-SAÚDE – /, '')}</h1>
            </div>
            <p className="institution-opening-copy">{content.introduction}</p>
          </div>
          <nav className="institution-index" aria-label="Nesta página">
            <a href="#historia">A nossa história</a>
            <a href="#proposito">Missão e visão</a>
            <a href="#valores">Os nossos valores</a>
            <a href="#impacto">Em números</a>
          </nav>
        </div>
      </section>
      <section id="historia" className="section history-section" aria-labelledby="history-title">
        <div className="container history-grid">
          <div className="founding-year">
            <span>Fundada em</span>
            <strong>{content.foundingYear}</strong>
            <span>Angola</span>
          </div>
          <div>
            <p className="eyebrow">A nossa história</p>
            <h2 id="history-title">
              Fortalecer instituições.
              <br />
              <em>Desenvolver competências.</em>
            </h2>
            <div className="institution-legal">
              <p>{content.legalName}</p>
              <p>NIF: {content.nif}</p>
              <p>Número de Matrícula n.º {content.registrationNumber}</p>
            </div>
            <div className="history-copy">
              {content.history?.split(/\n\n/).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <Link href="/servicos" className="text-link">
              Conhecer as áreas de competência
            </Link>
          </div>
        </div>
        {content.photographs.length > 0 && (
          <div className="container institutional-photographs">
            {content.photographs.map(
              (photo) =>
                typeof photo.image === 'object' && (
                  <figure key={photo.id}>
                    {/* A imagem só chega aqui após controlo de acesso do media. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.image.url!}
                      alt={photo.image.alt}
                      width={photo.image.width || 1600}
                      height={photo.image.height || 1067}
                      loading="lazy"
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ),
            )}
          </div>
        )}
      </section>
      <section id="proposito" className="section purpose-section" aria-labelledby="purpose-title">
        <div className="container">
          <p className="eyebrow">O nosso propósito</p>
          <h2 id="purpose-title">
            Transformar com conhecimento.
            <br />
            <em>Construir com rigor.</em>
          </h2>
          <div className="purpose-grid">
            <article>
              <h3>Missão</h3>
              <p>{content.mission}</p>
            </article>
            <article>
              <h3>Visão</h3>
              <p>{content.vision}</p>
            </article>
          </div>
        </div>
      </section>
      <section id="valores" className="section values-section" aria-labelledby="values-title">
        <div className="container values-layout">
          <div>
            <p className="eyebrow">Os nossos valores</p>
            <h2 id="values-title">
              Princípios que orientam
              <br />
              <em>a nossa actuação.</em>
            </h2>
          </div>
          <ol className="values-list">
            {content.values.map((value, index) => (
              <li key={value.id || value.title}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{value.title}</h3>
                  <p>{value.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section
        id="impacto"
        className="section impact-section"
        aria-label="Indicadores institucionais"
      >
        <div className="container">
          <InstitutionalNumbers content={content} />
        </div>
      </section>
      <section className="section quality-commitment" aria-labelledby="quality-title">
        <div className="container quality-grid">
          <p className="eyebrow">Compromisso com a qualidade</p>
          <div>
            <h2 id="quality-title">
              Competência, ética
              <br />e <em>melhoria contínua.</em>
            </h2>
            <p>
              Compreender as necessidades das partes interessadas, desenvolver pessoas e melhorar
              continuamente os processos e serviços.
            </p>
            <Link className="text-link" href="/politica-da-qualidade">
              Ler a Política da Qualidade
            </Link>
          </div>
          <Link className="text-link" href="/servicos">
            Explorar os nossos serviços
          </Link>
        </div>
      </section>
    </>
  )
}
