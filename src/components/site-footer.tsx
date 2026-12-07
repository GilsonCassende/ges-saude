import Link from 'next/link'
import { Brand } from './brand'
import { getInstitutionContent } from '@/domains/content/queries'
import { getPublicContacts } from '@/domains/relationship/public-contacts'
import { telephoneLink, whatsappLink } from '@/domains/relationship/contacts'
import { SocialIcon } from './contact-links'
import { navigation } from '@/config/routes'

export async function SiteFooter() {
  const [institution, contacts] = await Promise.all([getInstitutionContent(), getPublicContacts()])
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-identity">
            <Link href="/" aria-label="Ges-Saúde — início" className="brand-link">
              <Brand footer />
            </Link>
            <p>Consultoria, formação e desenvolvimento institucional em saúde.</p>
          </div>
          <p className="footer-positioning">
            {institution?.slogan || 'Gestão. Qualidade. Segurança.'}
            <span>Conhecimento aplicado a Angola.</span>
          </p>
          <nav aria-label="Navegação do rodapé">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-contacts" aria-label="Contactos oficiais">
          <div><p className="eyebrow">Contacte-nos</p>{[contacts?.phone,contacts?.secondaryPhone].filter(Boolean).map(p=><a key={p} href={telephoneLink(p)!}>{p}</a>)}{contacts?.email&&<a href={`mailto:${contacts.email}`}>{contacts.email}</a>}{contacts?.whatsapp&&<a href={whatsappLink(contacts.whatsapp)!} target="_blank" rel="noopener noreferrer">WhatsApp comercial ↗</a>}</div>
          <div><p className="eyebrow">Horário de funcionamento</p>{contacts?.schedule.map(s=><p key={s}>{s}</p>)}{contacts&&<p>{contacts.timezone} · UTC+1</p>}</div>
          <div className="footer-socials">{contacts?.socials.map(s=><a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer"><SocialIcon name={s.label}/>{s.label}</a>)}</div>
        </div>
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {institution?.legalName || 'Ges-Saúde.'}
          </p>
          <div className="footer-legal">
            {institution?.nif && <p>NIF: {institution.nif}</p>}
            {institution?.registrationNumber && (
              <p>Número de Matrícula n.º {institution.registrationNumber}</p>
            )}
          </div>
          <Link href="#top">Voltar ao início</Link>
        </div>
      </div>
    </footer>
  )
}
