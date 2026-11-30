import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchRoom, ServiceUnavailableError, type RoomSummary } from '../services/api'
import { formatRoomCode, normalizeRoomCode, validateRoomCode } from '../services/roomCode'
import { StreamStage } from '../components/StreamStage'
import { DeviceDiagnostics } from '../components/DeviceDiagnostics'
import { IconCopy, IconRefresh } from '../components/Icons'
import { ViewerConnection } from '../lib/streaming/viewer'
import type { HostCommandEvent } from '../lib/streaming/types'

type Lookup = { kind: 'loading' } | { kind: 'found'; room: RoomSummary } | { kind: 'unavailable'; message: string } | { kind: 'invalid'; message: string }

export function Room() {
  const params = useParams()
  const code = normalizeRoomCode(params.code ?? '')
  const [lookup, setLookup] = useState<Lookup>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [copied, setCopied] = useState(false)
  const viewerRef = useRef<ViewerConnection | null>(null)

  useEffect(() => {
    const onHostCmd = (e: Event) => {
      const action = (e as CustomEvent<{ action: HostCommandEvent['action'] }>).detail?.action
      if (action) viewerRef.current?.sendHostCommand(action)
    }
    window.addEventListener('guili-host-cmd', onHostCmd)
    return () => window.removeEventListener('guili-host-cmd', onHostCmd)
  }, [])

  useEffect(() => {
    const invalid = validateRoomCode(code)
    if (invalid) {
      setLookup({ kind: 'invalid', message: invalid })
      return
    }
    let alive = true
    setLookup({ kind: 'loading' })
    fetchRoom(code)
      .then((room) => alive && setLookup({ kind: 'found', room }))
      .catch((err) => {
        if (!alive) return
        if (err instanceof ServiceUnavailableError) setLookup({ kind: 'unavailable', message: err.message })
        else setLookup({ kind: 'invalid', message: 'Código não encontrado. Confira com o administrador.' })
      })
    return () => {
      alive = false
    }
  }, [code, attempt])

  const waitingReason =
    lookup.kind === 'loading'
      ? 'Verificando o código da sala…'
      : lookup.kind === 'found'
        ? lookup.room.hostOnline
          ? 'Aguardando o host iniciar a transmissão.'
          : 'O celular host está desconectado.'
        : lookup.kind === 'unavailable'
          ? 'Não foi possível verificar a sala porque o servidor de sessões está offline.'
          : lookup.message

  async function copy() {
    try {
      await navigator.clipboard.writeText(formatRoomCode(code))
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Área de transferência indisponível
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/salas" className="font-mono text-xs uppercase tracking-[0.18em] text-muted hover:text-fg">
            ← Salas
          </Link>
          <h1 className="mt-2 flex items-center gap-3 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Sala <span className="font-mono text-signal">{formatRoomCode(code) || '—'}</span>
            <button onClick={copy} className="rounded-md p-1.5 text-muted transition hover:bg-panel-2 hover:text-fg" aria-label="Copiar código">
              <IconCopy width={18} height={18} />
            </button>
            {copied && <span className="font-sans text-xs font-normal text-signal">Copiado</span>}
          </h1>
        </div>
        <RoomStateChip lookup={lookup} onRetry={() => setAttempt((a) => a + 1)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <StreamStage title={lookup.kind === 'found' ? lookup.room.name : 'sala privada'} waitingReason={waitingReason} />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { k: 'Jogo', v: lookup.kind === 'found' ? lookup.room.gameSlug : '—' },
              { k: 'Pessoas na sala', v: lookup.kind === 'found' ? `${lookup.room.members}/${lookup.room.maxMembers}` : '—' },
              { k: 'Seu papel', v: 'Espectador' },
            ].map((s) => (
              <div key={s.k} className="rounded-xl border border-line bg-panel/60 px-4 py-3">
                <p className="text-xs text-dim">{s.k}</p>
                <p className="mt-0.5 font-mono text-sm">{s.v}</p>
              </div>
            ))}
          </div>
          <button
            disabled
            className="w-full rounded-xl border border-line bg-panel-2 px-6 py-3.5 font-semibold text-dim sm:w-auto"
            title="Disponível quando a transmissão estiver ativa"
          >
            Pedir o controle
          </button>
        </div>
        <DeviceDiagnostics />
      </div>
    </div>
  )
}

function RoomStateChip({ lookup, onRetry }: { lookup: Lookup; onRetry: () => void }) {
  if (lookup.kind === 'loading') return <span className="h-8 w-40 animate-pulse rounded-full bg-panel-2" aria-label="Verificando" />
  const map = {
    found: { label: 'Código válido', cls: 'border-signal/30 bg-signal/10 text-signal' },
    unavailable: { label: 'Servidor offline', cls: 'border-danger/30 bg-danger/10 text-danger' },
    invalid: { label: 'Código inválido', cls: 'border-amber/30 bg-amber/10 text-amber' },
  }[lookup.kind]
  return (
    <div className="flex items-center gap-2">
      <span className={`rounded-full border px-3 py-1 font-mono text-xs uppercase ${map.cls}`}>{map.label}</span>
      {lookup.kind === 'unavailable' && (
        <button onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted hover:bg-panel-2 hover:text-fg">
          <IconRefresh width={14} height={14} /> Tentar de novo
        </button>
      )}
    </div>
  )
}
