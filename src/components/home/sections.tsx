import Link from 'next/link'
import { WhatsAppContact } from '../contact-links'
import { InstitutionalNumbers } from '../institutional-numbers'
import type { InstitutionContent, PublicService } from '@/domains/content/queries'
import { methodology } from '@/domains/institution/content'
import { ActionLink, SectionHeading } from '../ui'

export function Introduction({
  content,
  institution,
}: {
  content: string
  institution: InstitutionContent | null
}) {
  return (
    <section id="sobre" className="section about-section" aria-labelledby="about-title">
      <div className="container about-grid">
        <div className="about-title">
          <p className="eyebrow">A Ges-Saúde</p>
          <h2 id="about-title">
            Conhecimento técnico.
            <br /> <em>Contexto angolano.</em>
          </h2>
        </div>
        <div className="about-copy">
          <p className="large-copy">{content}</p>
          <Link className="text-link" href="/sobre">
            Conheça a nossa história e o nosso compromisso
          </Link>
        </div>
        {institution ? (
          <InstitutionalNumbers content={institution} compact />
        ) : (
          <div className="about-principles" role="group" aria-label="Focos da intervenção">
            <p>Organizar a gestão.</p>
            <p>Fortalecer a qualidade.</p>
            <p>Desenvolver pessoas.</p>
          </div>
        )}
      </div>
    </section>
  )
}

export function Services({ services }: { services: PublicService[] }) {
  return (
    <section id="servicos" className="section services-section" aria-labelledby="services-title">
      <div className="container">
        <div className="section-header services-header">
          <div>
            <p className="eyebrow">Serviços especializados</p>
            <h2 id="services-title">
              Competências que se ligam.
              <br /> Intervenções que se complementam.
            </h2>
          </div>
          <p>
            Da estratégia à prática, sete áreas de actuação para responder às necessidades das
            instituições de saúde.
          </p>
        </div>
        <div className="service-list">
          {services.map((service) => (
            <article className="service-item" key={service.slug}>
              <h3>
                <Link href={`/servicos/${service.slug}`}>{service.name}</Link>
              </h3>
              <p className="service-description">{service.summary}</p>
              <p className="service-scope">{service.scope}</p>
            </article>
          ))}
        </div>
        <div className="services-end">
          <p>Cada instituição tem um contexto. A intervenção começa por compreendê-lo.</p>
          <Link className="text-link" href="/servicos">
            Todas as áreas de intervenção
          </Link>
        </div>
      </div>
    </section>
  )
}

export function Methodology() {
  return (
    <section
      id="metodologia"
      className="section methodology-section"
      aria-labelledby="methodology-title"
    >
      <div className="container">
        <div className="section-header methodology-header">
          <div>
            <p className="eyebrow">Metodologia de intervenção</p>
            <h2 id="methodology-title">
              Compreender. Aplicar.
              <br /> <em>Dar continuidade.</em>
            </h2>
          </div>
          <p>
            Uma intervenção em cinco etapas, que parte do contexto de cada instituição e acompanha a
            aplicação das melhorias.
          </p>
        </div>
        <ol className="methodology-list">
          {methodology.map((step, index) => (
            <li key={step.title}>
              <span className="step-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="methodology-end">
          O acompanhamento permite rever prioridades, avaliar resultados e dar continuidade à
          melhoria.
        </p>
      </div>
    </section>
  )
}

const trainingAreas = [
  {
    title: 'Gestão em saúde',
    body: 'Organização dos serviços, planeamento e desempenho institucional.',
  },
  {
    title: 'Qualidade e auditoria',
    body: 'Sistemas de gestão, avaliação de processos e melhoria contínua.',
  },
  {
    title: 'Segurança do paciente',
    body: 'Gestão de riscos, práticas seguras e qualidade assistencial.',
  },
  {
    title: 'Desenvolvimento organizacional',
    body: 'Competências de gestão, liderança e desenvolvimento de equipas.',
  },
]

export function Training() {
  return (
    <section id="formacao" className="section training-section" aria-labelledby="training-title">
      <div className="container training-grid">
        <div className="training-title">
          <p className="eyebrow">Formação profissional</p>
          <h2 id="training-title">
            Capacitar quem
            <br /> <em>organiza, gere e cuida.</em>
          </h2>
          <p>
            Conhecimento aplicado aos desafios da gestão e da prática em saúde. Formação para
            profissionais e equipas, com atenção às necessidades de cada instituição.
          </p>
          <ActionLink href="/formacao" secondary>
            Conhecer a Academia
          </ActionLink>
        </div>
        <div className="training-content">
          <p className="training-list-label">Áreas de formação</p>
          <dl className="training-topics">
            {trainingAreas.map((area) => (
              <div key={area.title}>
                <dt>{area.title}</dt>
                <dd>{area.body}</dd>
              </div>
            ))}
          </dl>
          <p className="training-availability">
            O calendário e as condições de participação serão disponibilizados após confirmação das
            próximas edições.
          </p>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contactos" className="section contact-section" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact-header">
          <SectionHeading
            id="contact-title"
            label="Contacto institucional"
            title="O primeiro passo é compreender a necessidade."
          />
          <p className="contact-status">
            Fale connosco por telefone, e-mail ou WhatsApp. Escolha o canal mais adequado à sua necessidade.
          </p>
        </div>
        <div className="contact-pathways">
          <div>
            <p className="eyebrow">Instituições</p>
            <h3>Consultoria e formação à medida</h3>
            <p>
              Identifique a área de intervenção, os desafios da instituição e o acompanhamento
              pretendido.
            </p>
            <WhatsAppContact purpose="consulting">Solicitar uma proposta</WhatsAppContact>
            <Link className="text-link" href="/contactos">Todos os contactos</Link>
          </div>
          <div>
            <p className="eyebrow">Profissionais</p>
            <h3>Desenvolvimento de competências</h3>
            <p>
              Conheça as áreas de formação e encontre os temas relevantes para a sua prática
              profissional.
            </p>
            <Link className="text-link" href="/formacao">
              Conhecer as áreas de formação
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
