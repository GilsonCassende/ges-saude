import type { Metadata } from 'next'
import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'
import { AdminLogo } from '@/components/admin-brand'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}
export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams })
export default async function AdminPage({ params, searchParams }: Args) {
  const { segments } = await params
  if (segments?.[0] === 'create-first-user' || segments?.[0] === 'forgot') {
    return (
      <div style={{ maxWidth: '32rem', margin: '12vh auto', padding: '2rem' }}>
        <AdminLogo />
        <h1 style={{ marginTop: '3rem', fontSize: '2rem' }}>
          {segments[0] === 'forgot' ? 'Recuperação de acesso' : 'Acesso administrativo'}
        </h1>
        <p>
          {segments[0] === 'forgot'
            ? 'A recuperação por e-mail ainda não está disponível. Contacte o responsável técnico pela plataforma.'
            : 'A inicialização administrativa é realizada pelo responsável técnico. Após a configuração, o acesso será disponibilizado neste endereço.'}
        </p>
      </div>
    )
  }
  return RootPage({ config, params, searchParams, importMap })
}
