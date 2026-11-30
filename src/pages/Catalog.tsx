import { Link } from 'react-router-dom'
import { availabilityLabel, games } from '../data/catalog'
import { GameCover } from '../components/GameCover'
import { IconGrid } from '../components/Icons'

export function Catalog() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">Catálogo</p>
          <h1 className="mt-2 font-display text-5xl font-extrabold tracking-[-0.04em] sm:text-6xl">Jogos</h1>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          Cada título roda no Motorola Edge 40 do administrador. Você só recebe a imagem e o som.
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((g) => (
          <Link
            key={g.slug}
            to={`/jogos/${g.slug}`}
            className="group rounded-3xl border border-line bg-panel/60 p-3 transition hover:-translate-y-0.5 hover:border-fg/25"
          >
            <GameCover game={g} className="aspect-[4/5] transition-transform duration-500 group-hover:scale-[1.01]" />
            <div className="px-2 pb-2 pt-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-xl font-bold leading-tight">{g.title}</h2>
                <span className="shrink-0 rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 font-mono text-[0.66rem] uppercase text-amber">
                  {availabilityLabel[g.availability]}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-muted">{g.genres.join(' · ')}</p>
            </div>
          </Link>
        ))}

        <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-line p-8 text-center sm:col-span-1 lg:col-span-2">
          <IconGrid width={28} height={28} className="mb-3 text-dim" />
          <p className="font-display text-lg font-bold">Mais jogos em breve</p>
          <p className="mt-1.5 max-w-xs text-sm text-muted">
            Novos títulos entram aqui depois que o administrador instalar e testar no host.
          </p>
        </div>
      </div>
    </div>
  )
}
