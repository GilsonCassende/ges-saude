'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container page-state" role="alert">
      <p className="eyebrow">Não foi possível carregar a página</p>
      <h1>O conteúdo está temporariamente indisponível.</h1>
      <p>Tente novamente dentro de instantes.</p>
      <button type="button" className="button" onClick={reset}>
        Tentar novamente
      </button>
    </div>
  )
}
