import type { InstitutionContent } from '@/domains/content/queries'

export function InstitutionalNumbers({
  content,
  compact = false,
}: {
  content: InstitutionContent
  compact?: boolean
}) {
  if (!content.indicators.length && !content.laboratory) return null
  return (
    <div className={`institutional-numbers ${compact ? 'numbers-compact' : ''}`}>
      <div className="numbers-heading">
        <p className="eyebrow">Ges-Saúde em números</p>
        {!compact && (
          <h2>
            Conhecimento partilhado.
            <br />
            <em>Instituições envolvidas.</em>
          </h2>
        )}
      </div>
      <dl className="numbers-grid">
        {content.indicators.map((item) => (
          <div key={item.id || item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      {content.laboratory && (
        <aside
          className="laboratory-reference"
          aria-label="Referência de certificação do laboratório"
        >
          <p className="eyebrow">Qualidade em contexto institucional</p>
          <p>{content.laboratory}</p>
          <p>
            A certificação refere-se ao laboratório. A Ges-Saúde não é a entidade certificadora.
          </p>
        </aside>
      )}
    </div>
  )
}
