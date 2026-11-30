import { useEffect, useState } from 'react'
import { detectCapabilities, type DeviceCapabilities } from '../lib/streaming'
import { IconCheck, IconGamepad, IconX } from './Icons'

/** Checagem real do navegador do amigo — útil antes da primeira sessão. */
export function DeviceDiagnostics() {
  const [caps, setCaps] = useState<DeviceCapabilities | null>(null)
  const [pads, setPads] = useState<string[]>([])

  useEffect(() => {
    setCaps(detectCapabilities())
    const read = () => setPads([...(navigator.getGamepads?.() ?? [])].filter((g): g is Gamepad => Boolean(g)).map((g) => g.id))
    read()
    window.addEventListener('gamepadconnected', read)
    window.addEventListener('gamepaddisconnected', read)
    return () => {
      window.removeEventListener('gamepadconnected', read)
      window.removeEventListener('gamepaddisconnected', read)
    }
  }, [])

  if (!caps) {
    return <div className="h-64 animate-pulse rounded-2xl border border-line bg-panel/60" aria-label="Carregando diagnóstico" />
  }

  const checks = [
    { label: 'WebRTC (vídeo e áudio)', ok: caps.webrtc, required: true },
    { label: 'Canal de dados (comandos)', ok: caps.dataChannels, required: true },
    { label: 'API de controles', ok: caps.gamepadApi, required: false },
    { label: 'Tela cheia', ok: caps.fullscreen, required: false },
    { label: 'Manter tela ligada', ok: caps.wakeLock, required: false },
  ]
  const ready = checks.filter((c) => c.required).every((c) => c.ok)

  return (
    <section className="rounded-2xl border border-line bg-panel/80 p-5" aria-labelledby="diag-title">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="diag-title" className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Seu aparelho</h2>
        <span className={`rounded-full px-2.5 py-0.5 font-mono text-[0.68rem] uppercase ${ready ? 'bg-signal/10 text-signal' : 'bg-danger/10 text-danger'}`}>
          {ready ? 'Compatível' : 'Incompatível'}
        </span>
      </div>
      <ul className="space-y-2.5">
        {checks.map((c) => (
          <li key={c.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="text-fg/90">
              {c.label}
              {!c.required && <span className="ml-1.5 text-xs text-dim">opcional</span>}
            </span>
            {c.ok ? <IconCheck width={18} height={18} className="text-signal" /> : <IconX width={18} height={18} className={c.required ? 'text-danger' : 'text-dim'} />}
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line/70 pt-4 text-xs">
        <div>
          <dt className="text-dim">Plataforma</dt>
          <dd className="mt-0.5 font-mono text-fg/90">{caps.platform}</dd>
        </div>
        <div>
          <dt className="text-dim">Rede</dt>
          <dd className="mt-0.5 font-mono text-fg/90">{caps.connection ?? 'Não informada'}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-dim">Codecs de vídeo</dt>
          <dd className="mt-0.5 font-mono text-fg/90">{caps.videoCodecs.join(' · ') || 'Nenhum detectado'}</dd>
        </div>
        <div className="col-span-2">
          <dt className="flex items-center gap-1.5 text-dim">
            <IconGamepad width={14} height={14} /> Controles conectados
          </dt>
          <dd className="mt-0.5 font-mono text-fg/90">{pads.length ? pads.join(', ') : 'Nenhum. Conecte um e aperte um botão.'}</dd>
        </div>
      </dl>
    </section>
  )
}
