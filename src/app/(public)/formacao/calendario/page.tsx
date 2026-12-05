import type { Metadata } from 'next'
import Link from 'next/link'
import { getCalendar, calendarCount, type AcademyFilters } from '@/domains/academy/queries'
import {
  AcademyBreadcrumb,
  AcademyFiltersForm,
  EditionList,
  Pagination,
} from '@/components/academy'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Calendário de formações',
  description: 'Datas, modalidades e informação das edições publicadas da Academia Ges-Saúde.',
  alternates: { canonical: '/formacao/calendario' },
}
export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<AcademyFilters>
}) {
  const input = await searchParams
  const result = await getCalendar(input)
  const total = Object.values(result.filters).some((v) => typeof v === 'string' && v)
    ? await calendarCount()
    : result.totalDocs
  return (
    <>
      <header className="section academy-calendar-opening">
        <div className="container">
          <AcademyBreadcrumb name="Calendário" />
          <p className="eyebrow">Agenda da Academia</p>
          <h1>
            Tempo para aprender.
            <br />
            <em>Datas para planear.</em>
          </h1>
          <p>
            Consulte as edições publicadas e as suas condições. As datas são apresentadas no fuso de
            Angola; confirme o horário e o fuso indicados em cada edição.
          </p>
        </div>
      </header>
      <section className="section" aria-labelledby="calendar-title">
        <div className="container">
          <div className="academy-section-heading">
            <h2 id="calendar-title">Calendário de formações</h2>
            <Link className="text-link" href="/formacao#programas">
              Explorar programas ↗
            </Link>
          </div>
          {total > 0 && (
            <AcademyFiltersForm
              filters={{ ...result.filters, page: String(result.page) }}
              calendar
            />
          )}
          {result.docs.length > 0 ? (
            <>
              <p className="academy-result-count" role="status">
                {result.totalDocs}{' '}
                {result.totalDocs === 1 ? 'edição publicada' : 'edições publicadas'}
              </p>
              <EditionList editions={result.docs} />
              <Pagination
                page={result.page!}
                totalPages={result.totalPages}
                filters={{ ...result.filters, page: String(result.page) }}
                base="/formacao/calendario"
              />
            </>
          ) : (
            <div className="academy-empty">
              <h3>
                {total
                  ? 'Sem edições para estes filtros.'
                  : 'Ainda não existem edições confirmadas para divulgação.'}
              </h3>
              <p>
                {total
                  ? 'Altere a pesquisa ou consulte o calendário completo.'
                  : 'As próximas datas serão disponibilizadas após confirmação dos programas, horários e condições de participação.'}
              </p>
              <Link className="text-link" href={total ? '/formacao/calendario' : '/formacao'}>
                {total ? 'Limpar filtros' : 'Conhecer a Academia'}
              </Link>
            </div>
          )}
          <p className="academy-registration-note">
            A recolha pública de inscrições ainda não está disponível. A consulta de uma edição não
            constitui inscrição nem confirmação de vaga.
          </p>
        </div>
      </section>
    </>
  )
}
