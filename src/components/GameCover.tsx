import type { Game } from '../data/catalog'

/** Capa tipográfica original — sem logotipos ou artes do estúdio. */
export function GameCover({ game, className = '' }: { game: Game; className?: string }) {
  const { from, to, ink } = game.cover
  return (
    <div
      className={`relative overflow-hidden rounded-2xl [container-type:inline-size] ${className}`}
      style={{ background: `linear-gradient(160deg, ${from} 0%, ${to} 100%)`, color: ink }}
      aria-label={`Capa de ${game.title}`}
      role="img"
    >
      {/* Faixas de pôr do sol */}
      <div className="absolute inset-x-0 bottom-[22%] flex flex-col gap-[6%]" style={{ height: '34%' }} aria-hidden="true">
        {[0.95, 0.75, 0.55, 0.38, 0.22].map((o, i) => (
          <div key={i} className="w-full flex-1" style={{ background: ink, opacity: o * 0.16 }} />
        ))}
      </div>
      {/* Silhueta de cidade */}
      <svg className="absolute inset-x-0 bottom-0 h-[38%] w-full" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <path
          fill={ink}
          d="M0 120V82h18V64h14v18h10V50h22v32h8V70h16v12h12V36h6V22h6v14h8v46h14V58h20v24h10V44h26v38h8V66h18v16h14V28h12v54h10V72h20v10h12V54h24v28h10V62h18v20h14V48h20v34h8V76h14v44z"
        />
      </svg>
      <div className="relative flex h-full flex-col justify-between p-[7%]">
        <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.2em] opacity-70">
          {game.studio} · {game.year}
        </span>
        <span className="font-display text-[clamp(2.2rem,26cqw,6rem)] font-extrabold leading-[0.85] tracking-[-0.04em]">
          {game.shortTitle}
        </span>
      </div>
    </div>
  )
}
