import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { availabilityLabel, getGame } from '../data/catalog'
import { GameCover } from '../components/GameCover'
import { RequestConnectionDialog } from '../components/RequestConnectionDialog'
import { DeviceDiagnostics } from '../components/DeviceDiagnostics'
import { Notice } from '../components/Notice'
import { useServerStatus } from '../services/useServerStatus'
import { IconGamepad, IconSignal } from '../components/Icons'
import { NotFound } from './NotFound'

export function GameDetail() {
  const { slug } = useParams()
  const game = getGame(slug)
  const [open, setOpen] = useState(false)
  const { status } = useServerStatus()

  if (!game) return <NotFound />
  const online = status?.state === 'online'

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
      <Link to="/jogos" className="font-mono text-xs uppercase tracking-[0.18em] text-muted hover:text-fg">
        ← Catálogo
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12">
        <GameCover game={game} className="aspect-[4/5] md:sticky md:top-24 md:self-start" />

        <div>
          <span className="rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 font-mono text-[0.68rem] uppercase text-amber">
            {availabilityLabel[game.availability]}
          </span>
          <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-6xl">{game.title}</h1>
          <p className="mt-2 font-mono text-sm text-dim">
            {game.studio} · {game.year} · {game.genres.join(' · ')}
          </p>
          <p className="mt-6 text-lg leading-relaxed text-fg/80">{game.synopsis}</p>

          <div className="mt-8 rounded-2xl border border-line bg-panel/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold">Quer jogar?</p>
                <p className="text-sm text-muted">
                  {online ? 'O servidor está online. Peça sua vez ao administrador.' : 'O servidor está offline no momento.'}
                </p>
              </div>
              <button
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-signal px-6 py-3.5 font-semibold text-ink transition hover:brightness-105 active:scale-[0.98]"
              >
                <IconSignal width={18} height={18} />
                Solicitar conexão
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-muted">Modos</h2>
              <ul className="space-y-2 text-sm">
                {game.modes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-3 flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-muted">
                <IconGamepad width={14} height={14} /> Controles
              </h2>
              <ul className="space-y-2 text-sm">
                {game.controls.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Notas técnicas do host</h2>
            {game.hostNotes.map((n, i) => (
              <Notice key={i} title={i === 0 ? 'Compatibilidade' : i === 1 ? 'Modo de jogo' : 'Licença'} tone={i === 0 ? 'warn' : 'info'}>
                {n}
              </Notice>
            ))}
          </div>

          <div className="mt-8">
            <DeviceDiagnostics />
          </div>
        </div>
      </div>

      <RequestConnectionDialog game={game} open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
