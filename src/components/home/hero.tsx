import { ActionLink } from '../ui'

// Composição gráfica, não uma variante do logótipo. Uma fotografia institucional
// autorizada poderá ocupar esta área sem alterar a grelha ou o conteúdo do hero.
function InterventionGraphic() {
  return (
    <figure className="hero-visual">
      <svg className="intervention-graphic" viewBox="0 0 480 440" fill="none" aria-hidden="true">
        <path d="M40 330 176 72 438 72 302 330Z" fill="#F0F2F9" />
        <g stroke="#4654A3" strokeWidth="1.2">
          <path d="M40 330 176 72 438 72 302 330 40 330Z" />
          <path d="M40 330 438 72M176 72l126 258M40 330l270-129M310 201l128-129" />
          <path d="M176 72 310 201 302 330M40 330 176 72" />
        </g>
        <path d="M76 388 212 130 458 130 322 388 76 388Z" stroke="#0AC5A8" strokeWidth="2" />
        <path d="M76 388 458 130M212 130l110 258" stroke="#0AC5A8" strokeWidth="2" />
        <g fill="#4654A3">
          <circle cx="176" cy="72" r="4" />
          <circle cx="438" cy="72" r="4" />
          <circle cx="40" cy="330" r="4" />
        </g>
      </svg>
      <div className="graphic-label graphic-label-top">Instituições</div>
      <div className="graphic-label graphic-label-right">Processos</div>
      <div className="graphic-label graphic-label-bottom">Pessoas</div>
      <figcaption>Uma perspectiva integrada da gestão em saúde.</figcaption>
    </figure>
  )
}

export function Hero({
  title,
  summary,
  slogan,
}: {
  title: string
  summary: string
  slogan?: string | null
}) {
  const separator = title.indexOf(' para ')
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-topline">
          <p className="eyebrow">Consultoria especializada em saúde</p>
          <p className="hero-location">
            {slogan || 'Angola · Gestão e desenvolvimento institucional'}
          </p>
        </div>
        <div className="hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">
              {separator > 0 ? (
                <>
                  <span className="hero-title-focus">{title.slice(0, separator)}</span>
                  {title.slice(separator)}
                </>
              ) : (
                title
              )}
            </h1>
            <p className="hero-summary">{summary}</p>
            <div className="hero-actions">
              <ActionLink href="#servicos">Conhecer os nossos serviços</ActionLink>
              <ActionLink href="#formacao" secondary>
                Explorar a formação
              </ActionLink>
            </div>
          </div>
          <InterventionGraphic />
        </div>
        <nav className="hero-pathways" aria-label="Percursos de exploração">
          <a href="#servicos">
            <span>Para instituições</span>
            <strong>Consultoria e acompanhamento técnico</strong>
          </a>
          <a href="#formacao">
            <span>Para profissionais e equipas</span>
            <strong>Formação e desenvolvimento de competências</strong>
          </a>
        </nav>
      </div>
    </section>
  )
}
