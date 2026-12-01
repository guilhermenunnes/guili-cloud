import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Logo } from './Logo'
import { StatusBadge } from './StatusBadge'
import { IconGrid, IconHome, IconKey, IconShield } from './Icons'

const nav = [
  { to: '/', label: 'Início', icon: IconHome, end: true },
  { to: '/jogos', label: 'Jogos', icon: IconGrid },
  { to: '/salas', label: 'Salas', icon: IconKey },
  { to: '/admin', label: 'Admin', icon: IconShield },
]

export function Layout() {
  const { pathname } = useLocation()
  const isRoom = pathname.startsWith('/sala/')

  
  useEffect(() => window.scrollTo(0, 0), [pathname])

  return (
    <div className="grain flex min-h-dvh flex-col">
      {!isRoom && (
      <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <NavLink to="/" aria-label="GUILI CLOUD — início">
            <Logo />
          </NavLink>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-panel-2 text-fg' : 'text-muted hover:text-fg'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <StatusBadge />
        </div>
      </header>
     )}

      <main className={isRoom ? 'flex-1' : 'flex-1 pb-24 md:pb-0'}>

        <Outlet />
      </main>
{!isRoom && (
      <footer className="hidden border-t border-line/70 md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 font-mono text-xs text-dim">
          <span>GUILI CLOUD · host: Motorola Edge 40</span>
          <span>O acesso ao celular do host é sempre iniciado pelo próprio dono. Nunca pedimos acesso remoto.</span>
        </div>
      </footer>

      {/* Barra inferior estilo app Android */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink-2/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        aria-label="Navegação inferior"
      >
        <div className="grid grid-cols-4">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[0.7rem] font-medium transition-colors ${
                  isActive ? 'text-signal' : 'text-muted active:text-fg'
                }`
              }
            >
              <n.icon width={22} height={22} />
              {n.label}
            </NavLink>
          ))}
        </div>
      </nav>
      )}
    </div>
  )
}
