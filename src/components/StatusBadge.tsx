import { useServerStatus } from '../services/useServerStatus'

export function StatusBadge({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const { status, checking } = useServerStatus()
  const online = status?.state === 'online'
  const label = !status ? 'Verificando' : online ? 'Online' : 'Offline'
  const color = !status ? 'bg-muted' : online ? 'bg-signal' : 'bg-danger'
  const text = !status ? 'text-muted' : online ? 'text-signal' : 'text-danger'

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-line bg-ink-2/80 font-mono uppercase tracking-wider ${
        size === 'lg' ? 'px-3.5 py-1.5 text-xs' : 'px-2.5 py-1 text-[0.68rem]'
      }`}
      aria-live="polite"
    >
      <span className="relative flex h-2 w-2">
        {online && <span className={`pulse-ring absolute inset-0 rounded-full ${color}`} />}
        <span className={`relative h-2 w-2 rounded-full ${color} ${checking && !status ? 'animate-pulse' : ''}`} />
      </span>
      <span className={text}>Servidor {label}</span>
    </span>
  )
}
