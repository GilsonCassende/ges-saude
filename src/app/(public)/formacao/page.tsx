import type { Metadata } from 'next'
import Link from 'next/link'
import { academyCount, getCatalogue, type AcademyFilters } from '@/domains/academy/queries'
import { areas, label, modalities } from '@/domains/academy/rules'
import { AcademyContact, AcademyFiltersForm, Pagination } from '@/components/academy'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Formação | Academia Ges-Saúde',
  description:
    'Formação profissional em gestão, qualidade, auditoria e segurança do paciente. Programas e calendário da Academia Ges-Saúde.',
  alternates: { canonical: '/formacao' },
}
export default async function TrainingPage({
  searchParams,
}: {
  searchParams: Promise<AcademyFilters>
}) {
  const total = await academyCount()
  const catalogue = total ? await getCatalogue(await searchParams) : null
  return (
    <>
      <header className="section academy-opening">
        <div className="container">
          <p className="eyebrow">Academia Ges-Saúde / Formação profissional</p>
          <div className="academy-opening-grid">
            <h1>
              Conhecimento para
              <br />
              <em>transformar a prática.</em>
            </h1>
            <div>
              <p>
                Capacitar quem organiza, gere e cuida. Formação profissional ligada aos desafios da
                gestão e da qualidade dos serviços de saúde em Angola.
              </p>
              <a className="text-link" href={total ? '#programas' : '#areas'}>
                {total ? 'Explorar os programas' : 'Conhecer as áreas de capacitação'}
              </a>
            </div>
          </div>
          <nav className="academy-index" aria-label="Explorar a Academia">
            <a href="#areas">Áreas de capacitação</a>
            {total > 0 && <a href="#programas">Programas</a>}
            <Link href="/formacao/calendario">Calendário de formações</Link>
            <a href="#a-medida">Formação à medida</a>
          </nav>
        </div>
      </header>
      <section id="areas" className="section academy-areas" aria-labelledby="areas-title">
        <div className="container academy-two-columns">
          <div>
            <p className="eyebrow">Desenvolvimento de competências</p>
            <h2 id="areas-title">
              Da gestão à qualidade.
              <br />
              <em>Das pessoas à prática.</em>
            </h2>
            <p>
              Formação para profissionais e equipas, com atenção ao contexto de cada instituição.
            </p>
          </div>
          <dl className="academy-area-list">
            <div>
              <dt>Gestão em saúde</dt>
              <dd>Organização de serviços, planeamento e desempenho institucional.</dd>
            </div>
            <div>
              <dt>Qualidade e auditoria</dt>
              <dd>Sistemas de gestão, avaliação de processos e melhoria contínua.</dd>
            </div>
            <div>
              <dt>Segurança do paciente</dt>
              <dd>Gestão de riscos, práticas seguras e qualidade assistencial.</dd>
            </div>
            <div>
              <dt>Desenvolvimento organizacional</dt>
              <dd>Competências de gestão, liderança e desenvolvimento de equipas.</dd>
            </div>
          </dl>
        </div>
      </section>
      <section
        id="programas"
        className="section academy-catalogue"
        aria-labelledby="catalogue-title"
      >
        <div className="container">
          <div className="academy-section-heading">
            <div>
              <p className="eyebrow">Oferta formativa</p>
              <h2 id="catalogue-title">
                {total ? (
                  'Programas de formação.'
                ) : (
                  <>
                    A próxima etapa
                    <br />
                    <em>começa com informação.</em>
                  </>
                )}
              </h2>
            </div>
            <Link className="text-link" href="/formacao/calendario">
              Consultar calendário ↗
            </Link>
          </div>
          {catalogue ? (
            <>
              <AcademyFiltersForm
                filters={{ ...catalogue.filters, page: String(catalogue.page) }}
              />
              <p className="academy-result-count" role="status">
                {catalogue.totalDocs}{' '}
                {catalogue.totalDocs === 1 ? 'programa encontrado' : 'programas encontrados'}
              </p>
              <div className="academy-programmes">
                {catalogue.docs.map((c) => (
                  <article key={c.id}>
                    <p className="eyebrow">{label(areas, c.area)}</p>
                    <div>
                      <h3>
                        <Link href={`/formacao/${c.slug}`}>
                          {c.name} <span aria-hidden="true">↗</span>
                        </Link>
                      </h3>
                      <p>{c.summary}</p>
                    </div>
                    <p className="academy-programme-meta">
                      {c.hours ? `${c.hours} horas` : ''}
                      {c.hours && c.modalities?.length ? ' · ' : ''}
                      {c.modalities?.map((m) => label(modalities, m)).join(' / ')}
                    </p>
                  </article>
                ))}
              </div>
              {!catalogue.docs.length && (
                <div className="academy-empty">
                  <h3>Sem programas para esta pesquisa.</h3>
                  <p>
                    Experimente outro termo ou retire os filtros para explorar os programas
                    publicados.
                  </p>
                  <Link className="text-link" href="/formacao#programas">
                    Ver todos os programas
                  </Link>
                </div>
              )}
              <Pagination
                page={catalogue.page!}
                totalPages={catalogue.totalPages}
                filters={{ ...catalogue.filters, page: String(catalogue.page) }}
                base="/formacao"
              />
            </>
          ) : (
            <div className="academy-empty">
              <h3>Os próximos programas serão apresentados após confirmação.</h3>
              <p>
                Não existe, neste momento, oferta comercial de formação confirmada para divulgação.
                Aqui poderá consultar os programas, as edições e as respectivas condições quando
                estiverem disponíveis.
              </p>
              <p>
                Para uma necessidade específica da sua equipa, conheça a nossa abordagem à formação
                à medida.
              </p>
              <a className="text-link" href="#a-medida">
                Explorar a formação à medida
              </a>
            </div>
          )}
        </div>
      </section>
      <AcademyContact />
    </>
  )
}
