import Link from 'next/link'
import { Brand } from './brand'
import { getInstitutionContent } from '@/domains/content/queries'
import { navigation } from '@/config/routes'

export async function SiteFooter() {
  const institution = await getInstitutionContent()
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
            <Link href="/#contactos">Contactos</Link>
          </nav>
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
