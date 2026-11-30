import { Link } from 'react-router-dom'
import { games } from '../data/catalog'
import { GameCover } from '../components/GameCover'
import { ServerStatusPanel } from '../components/ServerStatusPanel'
import { StatusBadge } from '../components/StatusBadge'
import { IconArrow, IconKey, IconPhone, IconSignal } from '../components/Icons'

const steps = [
  {
    n: '01',
    icon: IconPhone,
    title: 'O host liga a transmissão',
    body: 'O administrador abre o app host no próprio Motorola Edge 40 e escolhe o jogo. É ele quem inicia a conexão, ninguém acessa o celular de fora.',
  },
  {
    n: '02',
    icon: IconKey,
    title: 'Você pede para entrar',
    body: 'Solicite conexão pelo catálogo ou use o código de uma sala privada que o admin te passou.',
  },
  {
    n: '03',
    icon: IconSignal,
    title: 'O jogo chega por streaming',
    body: 'Vídeo e áudio vêm direto do celular por WebRTC. Seus comandos voltam pelo mesmo canal. Nenhum arquivo do jogo é baixado.',
  },
]

export function Home() {
  const featured = games[0]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line/70">
        <img
          src="/.netlify/images?url=/img/hero-signal.png&w=1600&fm=webp&q=72"
          srcSet="/.netlify/images?url=/img/hero-signal.png&w=800&fm=webp&q=70 800w, /.netlify/images?url=/img/hero-signal.png&w=1600&fm=webp&q=72 1600w"
          sizes="100vw"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-70 md:opacity-90"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24 md:pb-32 md:pt-32">
          <div className="rise mb-6" style={{ animationDelay: '40ms' }}>
            <StatusBadge size="lg" />
          </div>
          <h1 className="rise font-display text-[clamp(3.6rem,13vw,9.5rem)] font-extrabold leading-[0.82] tracking-[-0.05em]" style={{ animationDelay: '120ms' }}>
            GUILI
            <br />
            <span className="text-signal">CLOUD</span>
          </h1>
          <p className="rise mt-7 max-w-md text-lg leading-relaxed text-fg/80 sm:text-xl" style={{ animationDelay: '220ms' }}>
            Os jogos ficam no meu Motorola Edge 40. Você joga pelo navegador, sem baixar nada.
          </p>
          <div className="rise mt-9 flex flex-wrap gap-3" style={{ animationDelay: '320ms' }}>
            <Link
              to="/jogos"
              className="group inline-flex items-center gap-2 rounded-xl bg-signal px-6 py-3.5 font-semibold text-ink transition hover:brightness-105 active:scale-[0.98]"
            >
              Ver catálogo
              <IconArrow width={18} height={18} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/salas"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-ink/60 px-6 py-3.5 font-semibold backdrop-blur transition hover:border-fg/30 active:scale-[0.98]"
            >
              <IconKey width={18} height={18} />
              Tenho um código
            </Link>
          </div>
        </div>
      </section>

      {/* Destaque + status */}
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-14 md:grid-cols-[1.35fr_1fr] md:py-20">
        <Link
          to={`/jogos/${featured.slug}`}
          className="group relative grid overflow-hidden rounded-3xl border border-line bg-panel/60 transition hover:border-fg/25 sm:grid-cols-[0.9fr_1.1fr]"
        >
          <GameCover game={featured} className="m-3 aspect-[3/4] rounded-2xl sm:m-4" />
          <div className="flex flex-col justify-between gap-6 p-6 sm:pl-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">Primeiro do catálogo</p>
              <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{featured.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{featured.synopsis}</p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-fg">
              Detalhes e solicitação
              <IconArrow width={16} height={16} className="transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
        <div className="flex flex-col gap-6">
          <ServerStatusPanel />
          <div className="rounded-2xl border border-dashed border-line p-5 text-sm leading-relaxed text-muted">
            <p className="mb-1 font-semibold text-fg">Primeira versão</p>
            As telas já estão prontas. A transmissão ao vivo e o servidor de sessões entram nas próximas etapas, e o status acima mostra o estado real do servidor.
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="border-t border-line/70 bg-ink-2/60">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <h2 className="max-w-xl font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
            Do celular do host para a sua tela.
          </h2>
          <ol className="mt-12 space-y-4">
            {steps.map((s, i) => (
              <li
                key={s.n}
                className={`grid items-start gap-4 rounded-2xl border border-line bg-panel/50 p-6 sm:grid-cols-[5rem_1fr] md:w-[78%] ${i === 1 ? 'md:ml-auto' : i === 2 ? 'md:ml-[11%]' : ''}`}
              >
                <span className="font-mono text-3xl font-medium text-dim">{s.n}</span>
                <div>
                  <h3 className="flex items-center gap-2 font-display text-xl font-bold">
                    <s.icon width={20} height={20} className="text-signal" />
                    {s.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
