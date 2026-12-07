import Link from 'next/link'
import { WhatsAppContact } from './contact-links'
import { serviceMessage } from '@/domains/relationship/contacts'
import type { PublicService } from '@/domains/content/queries'

export function ServiceBreadcrumb({ name }: { name?: string }) {
  return (
    <nav className="breadcrumb" aria-label="Localização">
      <Link href="/">Início</Link>
      {name ? (
        <>
          <Link href="/servicos">Serviços</Link>
          <span aria-current="page">{name}</span>
        </>
      ) : (
        <span aria-current="page">Serviços</span>
      )}
    </nav>
  )
}
export function ServiceContact({name}:{name?:string}) {
  return (
    <section className="section service-contact" aria-labelledby="service-contact-title">
      <div className="container service-contact-grid">
        <div>
          <p className="eyebrow">O contexto define a intervenção</p>
          <h2 id="service-contact-title">
            Da necessidade à<br />
            <em>próxima conversa.</em>
          </h2>
        </div>
        <div>
          <p>
            Identifique a área de interesse, os desafios da instituição e o acompanhamento
            pretendido.
          </p>
          <p className="service-contact-status">
            Apresente a sua necessidade através dos nossos canais oficiais.
          </p>
          <WhatsAppContact purpose="consulting" message={name ? serviceMessage(name) : undefined}>Solicitar uma proposta</WhatsAppContact>
          <Link href="/contactos" className="text-link">
            Consultar a informação de contacto
          </Link>
        </div>
      </div>
    </section>
  )
}
export function ServiceAreas({ service }: { service: PublicService }) {
  return (
    <section className="section service-interventions" aria-labelledby="interventions-title">
      <div className="container service-section-grid">
        <div>
          <p className="eyebrow">Âmbito da intervenção</p>
          <h2 id="interventions-title">
            Onde podemos
            <br />
            <em>intervir.</em>
          </h2>
        </div>
        <dl className="intervention-list">
          {service.interventions.map((area, i) => (
            <div key={area.title}>
              <dt>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {area.title}
              </dt>
              <dd>{area.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
export function ServiceBenefits({ service }: { service: PublicService }) {
  return (
    <section className="section service-benefits" aria-labelledby="benefits-title">
      <div className="container">
        <div className="service-benefits-header">
          <p className="eyebrow">Contributos possíveis</p>
          <h2 id="benefits-title">
            O que a intervenção
            <br />
            pode <em>favorecer.</em>
          </h2>
          <p>
            Os benefícios dependem do contexto, da aplicação e do acompanhamento pela instituição.
          </p>
        </div>
        <div className="benefit-columns">
          {service.benefits.map((b) => (
            <div key={b.title}>
              <h3>{b.title}</h3>
              <p>{b.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
export function ServiceMethod({ service }: { service: PublicService }) {
  return (
    <section className="section service-method" aria-labelledby="method-title">
      <div className="container service-section-grid">
        <div>
          <p className="eyebrow">Método e continuidade</p>
          <h2 id="method-title">
            Um percurso
            <br />
            <em>com propósito.</em>
          </h2>
          <p className="method-context">
            A abordagem é ajustada às necessidades identificadas. As etapas descrevem a lógica de
            intervenção, sem fixar duração ou condições contratuais.
          </p>
        </div>
        <ol>
          {service.methodology.map((step, i) => (
            <li key={step.title}>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
