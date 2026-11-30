import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start px-5 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-danger">Sinal perdido · 404</p>
      <h1 className="mt-3 font-display text-5xl font-extrabold tracking-[-0.04em]">Essa página não existe.</h1>
      <Link to="/" className="mt-8 rounded-xl bg-signal px-6 py-3.5 font-semibold text-ink">
        Voltar ao início
      </Link>
    </div>
  )
}
