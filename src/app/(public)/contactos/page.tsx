import type { Metadata } from 'next'
import Link from 'next/link'
import { getPublicContacts } from '@/domains/relationship/public-contacts'
import { getInstitutionContent } from '@/domains/content/queries'
import { contactMessages, telephoneLink, whatsappLink, type ContactPurpose } from '@/domains/relationship/contacts'
import { SocialIcon } from '@/components/contact-links'
import { getPublicFormSettings } from '@/domains/relationship/public-forms'
import { CommercialForm } from '@/components/commercial-form'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Contactos', description: 'Fale com a Ges-Saúde sobre consultoria, diagnóstico institucional, formação e parcerias. Contactos oficiais e horário de funcionamento.' }
const pathways: {
  purpose: ContactPurpose
  title: string
  body: string
  action: string
}[] = [
    { purpose: 'consulting', title: 'Consultoria e diagnóstico institucional', body: 'Partilhe o contexto da instituição, a área de intervenção e os desafios que pretende abordar.', action: 'Solicitar uma proposta' },
    { purpose: 'training', title: 'Formação profissional', body: 'Peça informações sobre os programas divulgados e as condições de participação.', action: 'Informações sobre formação' },
    { purpose: 'tailored', title: 'Formação à medida', body: 'Converse connosco sobre as necessidades de capacitação da sua equipa.', action: 'Falar sobre formação à medida' },
    { purpose: 'partnership', title: 'Parcerias institucionais', body: 'Apresente a sua entidade e a oportunidade de cooperação que gostaria de desenvolver.', action: 'Propor uma parceria' },
    { purpose: 'general', title: 'Contactos gerais', body: 'Para outras questões institucionais, ajudamos a identificar o encaminhamento adequado.', action: 'Falar com a Ges-Saúde' },
  ]
export default async function ContactsPage() {
  const [c, i, forms] = await Promise.all([getPublicContacts(), getInstitutionContent(), getPublicFormSettings()])
  return <article className="contacts-page">
    <section className="contacts-opening">
      <div className="container">
        <nav className="breadcrumb" aria-label="Percurso">
          <Link href="/">Início</Link>
          <span aria-current="page">Contactos</span>
        </nav>
        <div className="contacts-intro">
          <div>
            <p className="eyebrow">Relacionamento institucional</p>
            <h1>A próxima conversa<br /> começa <em>aqui.</em>
            </h1>
          </div>
          <p>Consultoria, formação ou uma oportunidade de cooperação. Escolha o canal e conte-nos o que a sua instituição precisa.</p>
        </div>
        <div className="contact-channel-grid">
          <div className="contact-primary">
            <p className="eyebrow">WhatsApp comercial</p>
            <h2>Uma ligação directa<br />à Ges-Saúde.</h2>{c?.whatsapp && <>
              <p className="channel-number">{c.whatsapp}</p>
              <a className="button button-primary" href={whatsappLink(c.whatsapp)!} target="_blank" rel="noopener noreferrer">Conversar no WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </>}<p className="channel-note">A mensagem abre na aplicação. Confirme o envio quando estiver pronto.</p>
          </div>
          <div className="contact-directory">
            <div>
              <h2>Por telefone</h2>{[c?.phone, c?.secondaryPhone].filter(Boolean).map(p => <a key={p} href={telephoneLink(p)!}>{p}</a>)}</div>
            <div>
              <h2>Por e-mail</h2>{c?.email && <a href={`mailto:${c.email}`}>{c.email}</a>}{c?.departmentEmails.map(e => <p key={e.email}>{e.label}: <a href={`mailto:${e.email}`}>{e.email}</a>
              </p>)}</div>
            <div>
              <h2>Horário de funcionamento</h2>{c?.schedule.map(s => <p key={s}>{s}</p>)}<p className="channel-note">{c?.timezone} · UTC+1. Pode enviar uma mensagem fora do horário regular; a resposta será dada no âmbito do atendimento.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="section contacts-paths" aria-labelledby="paths-title">
      <div className="container">
        <div className="contacts-section-heading">
          <p className="eyebrow">O seu ponto de partida</p>
          <h2 id="paths-title">Cada necessidade,<br />
            <em>uma conversa com propósito.</em>
          </h2>
          <p>Escolha o assunto para abrir uma mensagem contextualizada no WhatsApp. Um pedido de informação não confirma serviços, inscrições ou vagas.</p>
        </div>
        <ol>{pathways.map((p, n) => <li key={p.purpose}>
          <span className="path-index" aria-hidden="true">0{n + 1}</span>
          <div>
            <h3>{p.title}</h3>
            <p>{p.body}</p>{p.purpose === 'training' && <Link className="text-link" href="/formacao">Consultar a Academia</Link>}</div>{c?.whatsapp && <a className="text-link" href={whatsappLink(c.whatsapp, contactMessages[p.purpose])!} target="_blank" rel="noopener noreferrer">{p.action}<span aria-hidden="true"> ↗</span>
            </a>}{p.purpose === 'consulting' && c?.whatsapp && <a className="text-link diagnosis-link" href={whatsappLink(c.whatsapp, contactMessages.diagnosis)!} target="_blank" rel="noopener noreferrer">Solicitar diagnóstico ↗</a>}</li>)}</ol>
      </div>
    </section>
    {forms.map(f => <section className="section" key={f.kind}>
      <div className="container">
        <CommercialForm {...f} />
      </div>
    </section>)}
    <section className="section contacts-institution" aria-labelledby="institution-contact-title">
      <div className="container contacts-institution-grid">
        <div>
          <p className="eyebrow">Presença institucional</p>
          <h2 id="institution-contact-title">Acompanhe<br />
            <em>a Ges-Saúde.</em>
          </h2>
          <div className="social-links">{c?.socials.map(s => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
            <SocialIcon name={s.label} />{s.label}<span aria-hidden="true">↗</span>
          </a>)}</div>
        </div>
        <div className="contact-legal">
          <p>{i?.legalName}</p>
          <p>{i?.slogan}</p>{i?.nif && <p>NIF: {i.nif}</p>}{i?.registrationNumber && <p>Número de Matrícula n.º {i.registrationNumber}</p>}{c?.address && <address>{c.address}{c.locationURL && <a href={c.locationURL} target="_blank" rel="noopener noreferrer">Consultar localização ↗</a>}</address>}</div>
      </div>
    </section>
  </article>
}
