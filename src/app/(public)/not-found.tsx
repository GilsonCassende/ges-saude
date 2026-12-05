import { ActionLink } from '@/components/ui'
export default function NotFound() {
  return (
    <div className="container page-state">
      <p className="eyebrow">Página não encontrada</p>
      <h1>Este endereço não está disponível.</h1>
      <p>Consulte a apresentação da Ges-Saúde e as nossas áreas de intervenção.</p>
      <ActionLink href="/">Regressar ao início</ActionLink>
    </div>
  )
}
