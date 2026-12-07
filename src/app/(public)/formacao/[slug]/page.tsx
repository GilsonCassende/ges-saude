import { getPublicEnrollmentSettings } from '@/domains/enrollment/public-offer'
import { WhatsAppContact } from '@/components/contact-links'
import { courseMessage } from '@/domains/relationship/contacts'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCourse, getCalendar } from '@/domains/academy/queries'
import { areas, modalities, label } from '@/domains/academy/rules'
import { AcademyBreadcrumb, AcademyContact, EditionList, Pagination } from '@/components/academy'
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCourse((await params).slug)
  return c
    ? {
        title: c.seo?.title || c.name,
        description: c.seo?.description || c.summary || undefined,
        alternates: { canonical: `/formacao/${c.slug}` },
      }
    : { title: 'Curso não disponível', robots: { index: false, follow: false } }
}
export default async function CoursePage({ params, searchParams }: Props) {
  const c = await getCourse((await params).slug)
  if (!c) notFound()
  const editions = await getCalendar({ page: (await searchParams).page }, c.id)
  const textBlocks = [
    ['Objectivos', c.objectives],
    ['Competências', c.competencies],
    ['Destinatários', c.audience],
    ['Pré-requisitos', c.prerequisites],
    ['Metodologia', c.methodology],
    ['Certificação ou declaração', c.certification],
  ]
  const registrationSettings = await getPublicEnrollmentSettings()
  return (
    <article>
      <header className="section academy-course-opening">
        <div className="container">
          <AcademyBreadcrumb name={c.name} />
          <p className="eyebrow">Academia / {label(areas, c.area)}</p>
          <div className="academy-opening-grid">
            <h1>{c.name}</h1>
            <p>{c.summary}</p>
          </div>
          <dl className="academy-course-facts">
            {c.hours && (
              <div>
                <dt>Carga horária</dt>
                <dd>{c.hours} horas</dd>
              </div>
            )}
            {!!c.modalities?.length && (
              <div>
                <dt>Modalidades aplicáveis</dt>
                <dd>{c.modalities.map((m) => label(modalities, m)).join(' / ')}</dd>
              </div>
            )}
            {c.trainingEntity && (
              <div>
                <dt>Entidade formadora</dt>
                <dd>{c.trainingEntity}</dd>
              </div>
            )}
          </dl>
          <a className="text-link" href="#edicoes">
            Consultar edições e condições
          </a>
        </div>
      </header>
      <section className="section academy-course-body" aria-label="Apresentação e programa">
        <div className="container academy-course-grid">
          <aside>
            <p className="eyebrow">O programa</p>
            <nav aria-label="Nesta página">
              <a href="#apresentacao">Apresentação</a>
              {c.modules?.length ? <a href="#programa">Conteúdo programático</a> : null}
              <a href="#edicoes">Edições e condições</a>
              {c.faqs?.length ? <a href="#perguntas">Perguntas frequentes</a> : null}
            </nav>
          </aside>
          <div>
            <div id="apresentacao" className="academy-course-text">
              <h2>Apresentação</h2>
              {c.description?.split(/\n\n/).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {c.images?.map((m) =>
              typeof m === 'object' && m?.publicUseApproved && m.url ? (
                <figure className="academy-photo" key={m.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.url}
                    alt={m.alt}
                    width={m.width || 1200}
                    height={m.height || 800}
                    loading="lazy"
                  />
                  <figcaption>{m.credit}</figcaption>
                </figure>
              ) : null,
            )}
            {textBlocks.map(([title, body]) =>
              body ? (
                <section className="academy-course-text" key={title}>
                  <h2>{title}</h2>
                  <p>{body}</p>
                </section>
              ) : null,
            )}
            {!!c.modules?.length && (
              <section id="programa" className="academy-course-text">
                <p className="eyebrow">Conteúdo programático</p>
                <h2>Um percurso estruturado.</h2>
                <ol className="academy-modules">
                  {c.modules.map((m, i) => (
                    <li key={m.id || m.title}>
                      <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                      <div>
                        <h3>{m.title}</h3>
                        {m.content && <p>{m.content}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </div>
      </section>
      <section
        id="edicoes"
        className="section academy-course-editions"
        aria-labelledby="editions-title"
      >
        <div className="container">
          <div className="academy-section-heading">
            <div>
              <p className="eyebrow">Calendário e participação</p>
              <h2 id="editions-title">Edições e condições.</h2>
            </div>
            <Link className="text-link" href="/formacao/calendario">
              Calendário completo ↗
            </Link>
          </div>
          {editions.docs.length ? (
            <>
              <EditionList editions={editions.docs} coursePage />
              <Pagination
                page={editions.page!}
                totalPages={editions.totalPages}
                filters={{}}
                base={`/formacao/${c.slug}`}
              />
            </>
          ) : (
            <p>Ainda não existem edições confirmadas para divulgação deste programa.</p>
          )}
          <p className="academy-registration-note">
            {registrationSettings ? 'A recepção da inscrição não confirma uma vaga. A confirmação depende de validação administrativa.' : 'A recolha pública de inscrições ainda não está disponível. Nenhuma vaga é confirmada através desta página.'}
          </p>
        </div>
      </section>
      {!!c.faqs?.length && (
        <section id="perguntas" className="section" aria-labelledby="faq-title">
          <div className="container academy-two-columns">
            <h2 id="faq-title">Perguntas frequentes.</h2>
            <div className="academy-faq">
              {c.faqs.map((f) => (
                <details key={f.id || f.question}>
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
      <div className="container"><WhatsAppContact message={courseMessage(c.name)}>Informações sobre este curso</WhatsAppContact></div>
      <AcademyContact />
    </article>
  )
}
