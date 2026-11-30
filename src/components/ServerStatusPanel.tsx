import { useServerStatus } from '../services/useServerStatus'
import { IconPhone, IconRefresh, IconSignal, IconUsers } from './Icons'

export function ServerStatusPanel() {
  const { status, checking, refresh } = useServerStatus()
  const online = status?.state === 'online'

  const rows = [
    {
      icon: IconSignal,
      label: 'Servidor de sessões',
      value: !status ? 'Verificando…' : online ? 'Online' : 'Offline',
      tone: !status ? 'text-muted' : online ? 'text-signal' : 'text-danger',
    },
    {
      icon: IconPhone,
      label: 'Host · Motorola Edge 40',
      value: !status ? '—' : status.hostOnline ? 'Conectado' : 'Desconectado',
      tone: status?.hostOnline ? 'text-signal' : 'text-muted',
    },
    {
      icon: IconUsers,
      label: 'Sessões ativas',
      value: status?.activeSessions == null ? 'Indisponível' : String(status.activeSessions),
      tone: 'text-muted',
    },
  ]

  return (
    <section className="rounded-2xl border border-line bg-panel/80 p-5" aria-labelledby="status-title">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="status-title" className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
          Status em tempo real
        </h2>
        <button
          onClick={() => void refresh()}
          disabled={checking}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition hover:bg-panel-2 hover:text-fg disabled:opacity-50"
        >
          <IconRefresh width={14} height={14} className={checking ? 'animate-spin' : ''} />
          Verificar
        </button>
      </div>
      <ul className="divide-y divide-line/70">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-3 py-3">
            <span className="flex items-center gap-2.5 text-sm text-fg/90">
              <r.icon width={17} height={17} className="text-dim" />
              {r.label}
            </span>
            <span className={`font-mono text-sm ${r.tone}`}>{r.value}</span>
          </li>
        ))}
      </ul>
      {status && (
        <p className="mt-3 border-t border-line/70 pt-3 text-xs leading-relaxed text-dim">
          {status.reason} Última verificação às{' '}
          {status.checkedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}.
        </p>
      )}
    </section>
  )
}
