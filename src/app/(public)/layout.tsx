import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Brand } from '@/components/brand'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import './styles.css'

const manrope = localFont({
  src: '../../../public/fonts/manrope-variable.woff2',
  variable: '--font-sans',
  weight: '200 800',
  display: 'swap',
})
const instrument = localFont({
  src: [
    {
      path: '../../../public/fonts/instrument-serif-regular.woff2',
      weight: '400',
      style: 'normal',
    },
    { path: '../../../public/fonts/instrument-serif-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-editorial',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
  title: { default: 'Ges-Saúde | Consultoria e Formação em Saúde', template: '%s | Ges-Saúde' },
  description:
    'Consultoria, formação e desenvolvimento institucional em saúde em Angola. Gestão, qualidade e segurança do paciente.',
  robots: {
    index: process.env.ALLOW_INDEXING === 'true',
    follow: process.env.ALLOW_INDEXING === 'true',
  },
  openGraph: {
    type: 'website',
    locale: 'pt_AO',
    siteName: 'Ges-Saúde',
    title: 'Ges-Saúde | Gestão, Qualidade e Segurança',
    description: 'Consultoria, formação e desenvolvimento institucional em saúde em Angola.',
    images: [
      {
        url: '/brand/open-graph.png',
        width: 1200,
        height: 630,
        alt: 'Ges-Saúde — Gestão da Qualidade em Saúde',
      },
    ],
  },
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO" className={`${manrope.variable} ${instrument.variable}`}>
      <body id="top">
        <a href="#conteudo" className="skip-link">
          Saltar para o conteúdo
        </a>
        <SiteHeader brand={<Brand />} />
        <main id="conteudo">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
