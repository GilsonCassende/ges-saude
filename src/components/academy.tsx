import { getPublicEnrollmentOffer } from '@/domains/enrollment/public-offer'
import { RegistrationForm } from './registration-form'
import Link from 'next/link'
import { WhatsAppContact } from './contact-links'
import { courseMessage } from '@/domains/relationship/contacts'
import { areas, modalities, availabilityLabels, label } from '@/domains/academy/rules'
import type { AcademyFilters, PublicEdition } from '@/domains/academy/queries'
export function AcademyBreadcrumb({ name }: { name: string }) {
  return (
    <nav className="breadcrumb" aria-label="Percurso">
      <Link href="/">Início</Link>
      <Link href="/formacao">Formação</Link>
      <span aria-current="page">{name}</span>
    </nav>
  )
}
export function AcademyFiltersForm({
  filters,
  calendar = false,
}: {
  filters: AcademyFilters
  calendar?: boolean
}) {
  return (
    <form
      className="academy-filters"
      action={calendar ? '/formacao/calendario' : '/formacao'}
      role="search"
      aria-label="Pesquisar formações"
    >
      <div className="academy-search">
        <label htmlFor="academy-q">Pesquisar por palavras-chave</label>
        <input
          id="academy-q"
          type="search"
          name="q"
          defaultValue={filters.q}
          maxLength={120}
          placeholder="Nome ou tema do programa"
        />
      </div>
      <div>
        <label htmlFor="academy-area">Área</label>
        <select id="academy-area" name="area" defaultValue={filters.area}>
          <option value="">Todas as áreas</option>
          {areas.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="academy-modality">Modalidade</label>
        <select id="academy-modality" name="modality" defaultValue={filters.modality}>
          <option value="">Todas as modalidades</option>
          {modalities.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="academy-availability">Disponibilidade</label>
        <select id="academy-availability" name="availability" defaultValue={filters.availability}>
          <option value="">{calendar ? 'Todas as edições' : 'Todos os programas'}</option>
          <option value="upcoming">Próximas edições / em realização</option>
          <option value="past">Edições anteriores</option>
          <option value="cancelled">Edições canceladas</option>
        </select>
      </div>
      <button className="button button-primary" type="submit">
        Aplicar filtros
      </button>
      <Link className="text-link" href={calendar ? '/formacao/calendario' : '/formacao'}>
        Limpar filtros
      </Link>
    </form>
  )
}
export function Pagination({
  page,
  totalPages,
  filters,
  base,
}: {
  page: number
  totalPages: number
  filters: AcademyFilters
  base: string
}) {
  if (totalPages < 2) return null
  const url = (n: number) => {
    const p = new URLSearchParams()
    for (const [k, v] of Object.entries(filters)) if (v) p.set(k, String(v))
    p.set('page', String(n))
    return `${base}?${p}`
  }
  return (
    <nav className="academy-pagination" aria-label="Paginação">
      {page > 1 && (
        <Link className="text-link" href={url(page - 1)}>
          Página anterior
        </Link>
      )}
      <span>
        Página {page} de {totalPages}
      </span>
      {page < totalPages && (
        <Link className="text-link" href={url(page + 1)}>
          Página seguinte
        </Link>
      )}
    </nav>
  )
}
export const formatDate = (date?: string | null) =>
  date
    ? new Intl.DateTimeFormat('pt-AO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'Africa/Luanda',
      }).format(new Date(date))
    : ''
const formatDeadline = (date: string) =>
  new Intl.DateTimeFormat('pt-AO', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Africa/Luanda',
  }).format(new Date(date))
export async function EditionList({
  editions,
  coursePage = false,
}: {
  editions: PublicEdition[]
  coursePage?: boolean
}) {
  const money = (value: number, currency: string) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency }).format(value)
  const offers = await Promise.all(editions.map(e => getPublicEnrollmentOffer(e)))
  return (
    <ol className="academy-editions">
      {editions.map((e, index) => {
        const course = typeof e.course === 'object' ? e.course : null
        const state = e.availability as keyof typeof availabilityLabels
        return (
          <li key={e.id} className="academy-edition">
            <div className="academy-edition-date">
              <time dateTime={e.startsAt!}>{formatDate(e.startsAt)}</time>
              <span>até {formatDate(e.endsAt)}</span>
              <span>{label(modalities, e.modality)}</span>
            </div>
            <div className="academy-edition-main">
              {!coursePage && course && (
                <h2>
                  <Link href={`/formacao/${course.slug}`}>{course.name}</Link>
                </h2>
              )}
              <h3>{e.name}</h3>
              {course && <WhatsAppContact message={courseMessage(course.name,e.name)}>Informações sobre esta edição</WhatsAppContact>}
              <p className="academy-state">{availabilityLabels[state] || 'Planeada'}</p>
              <p>{e.schedule}</p>
              <p>{e.location}</p>
              {e.registrationDeadline && (
                <p>
                  Prazo de inscrição:{' '}
                  <time dateTime={e.registrationDeadline}>
                    {formatDeadline(e.registrationDeadline)} (hora de Angola)
                  </time>
                </p>
              )}
              {(e.investment != null && e.currency) ||
              e.paymentTerms ||
              e.participationTerms ||
              e.cancellationPolicy ||
              e.trainers?.length ? (
                <details className="academy-conditions">
                  <summary>Consultar condições e equipa formadora</summary>
                  <div>
                    {e.investment != null && e.currency && (
                      <p>
                        <strong>Investimento:</strong> {money(e.investment, e.currency)}
                      </p>
                    )}
                    {e.registrationFee != null && e.currency && (
                      <p>
                        <strong>Taxa de inscrição:</strong> {money(e.registrationFee, e.currency)}
                      </p>
                    )}
                    {e.capacity != null && (
                      <p>
                        <strong>Capacidade:</strong> {e.capacity} participantes
                      </p>
                    )}
                    {e.paymentTerms && (
                      <p>
                        <strong>Pagamento:</strong> {e.paymentTerms}
                      </p>
                    )}
                    {e.participationTerms && (
                      <p>
                        <strong>Participação:</strong> {e.participationTerms}
                      </p>
                    )}
                    {e.cancellationPolicy && (
                      <p>
                        <strong>Cancelamento:</strong> {e.cancellationPolicy}
                      </p>
                    )}
                    {e.trainers?.map((t) => (
                      <p key={t.id || t.name}>
                        <strong>{t.name}</strong>
                        {t.biography && ` — ${t.biography}`}
                      </p>
                    ))}
                  </div>
                </details>
              ) : null}
              {offers[index] && <details className="registration-panel"><summary>Inscrever-me nesta edição</summary><RegistrationForm offer={{ ...offers[index]!, editionName: e.name }} /></details>}
              {state === 'window' && !offers[index] && (
                <p className="academy-channel">
                  O canal público de inscrição ainda não está disponível. A apresentação desta
                  edição não confirma uma vaga.
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
export function AcademyContact() {
  return (
    <section id="a-medida" className="section academy-tailored" aria-labelledby="tailored-title">
      <div className="container academy-two-columns">
        <div>
          <p className="eyebrow">Formação à medida</p>
          <h2 id="tailored-title">
            O ponto de partida
            <br />
            <em>é a sua instituição.</em>
          </h2>
        </div>
        <div>
          <p className="large-copy">
            Do levantamento de necessidades ao desenho do programa, a formação pode ser orientada
            para os desafios de cada equipa e organização.
          </p>
          <p>Conheça a abordagem da Ges-Saúde à capacitação e à avaliação da aprendizagem.</p>
          <Link className="text-link" href="/servicos/formacao-e-capacitacao">
            Formação e Capacitação — o nosso serviço
          </Link>
          <WhatsAppContact purpose="tailored">Falar sobre formação à medida</WhatsAppContact>
          <Link className="text-link" href="/contactos">
            Informação de contacto institucional
          </Link>
        </div>
      </div>
    </section>
  )
}
