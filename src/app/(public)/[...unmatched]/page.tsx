import { notFound } from 'next/navigation'

// Rotas não implementadas recebem o 404 institucional, sem páginas fictícias.
export default function UnmatchedPage() {
  notFound()
}
