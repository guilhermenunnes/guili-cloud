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
  const [hostIp, setHostIp] = useState('100.112.65.17:8080')
  const [streamLive, setStreamLive] = useState(false)
  const [frameSrc, setFrameSrc] = useState('')
  const viewerRef = useRef<ViewerConnection | null>(null)
  const stageBoxRef = useRef<HTMLDivElement | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const gestureStart = useRef<{ x: number; y: number; time: number } | null>(null)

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

  useEffect(() => {
    if (lookup.kind !== 'found') {
      setStreamLive(false)
      setFrameSrc('')
      return
    }
    const clean = hostIp.trim().replace(/^https?:\/\//, '')
    if (!clean) return
    setFrameSrc(`http://${clean}/f?t=${Date.now()}`)
  }, [lookup.kind, hostIp])

  function handleNextFrame() {
    const clean = hostIp.trim().replace(/^https?:\/\//, '')
    if (!clean) return
    setStreamLive(true)
    setTimeout(() => {
      setFrameSrc(`http://${clean}/f?t=${Date.now()}`)
    }, 45)
  }

  function handleFrameError() {
    const clean = hostIp.trim().replace(/^https?:\/\//, '')
    if (!clean) return
    setStreamLive(false)
    setTimeout(() => {
      setFrameSrc(`http://${clean}/f?t=${Date.now()}`)
    }, 600)
  }

  function getNormalizedPoint(clientX: number, clientY: number) {
    const img = imgRef.current
    if (!img) return null
    const rect = img.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
    return { x, y }
  }

  function onPointerDown(e: React.PointerEvent<HTMLImageElement>) {
    if (!streamLive) return
    const pt = getNormalizedPoint(e.clientX, e.clientY)
    if (!pt) return
    gestureStart.current = { x: pt.x, y: pt.y, time: Date.now() }
  }

  function onPointerUp(e: React.PointerEvent<HTMLImageElement>) {
    const start = gestureStart.current
    gestureStart.current = null
    if (!start || !streamLive) return
    const end = getNormalizedPoint(e.clientX, e.clientY) ?? start
    const duration = Math.min(1200, Math.max(40, Date.now() - start.time))
    const clean = hostIp.trim().replace(/^https?:\/\//, '')
    if (!clean) return
    const url = `http://${clean}/cmd/touch?x1=${start.x.toFixed(4)}&y1=${start.y.toFixed(4)}&x2=${end.x.toFixed(4)}&y2=${end.y.toFixed(4)}&d=${duration}`
    fetch(url, { mode: 'no-cors' }).catch(() => {})
  }

  function toggleFullscreen() {
    const el = stageBoxRef.current
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    } else {
      el.requestFullscreen().catch(() => {})
    }
  }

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
          {lookup.kind === 'found' && frameSrc ? (
            <div ref={stageBoxRef} className="relative overflow-hidden rounded-2xl border border-line bg-ink-2">
              <div className="flex items-center justify-between border-b border-line bg-panel/80 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${streamLive ? 'bg-signal animate-pulse' : 'bg-amber'}`} />
                  <span className="font-mono text-xs text-fg">
                    {streamLive ? 'AO VIVO · Toque remoto ativo' : 'Conectando ao host...'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="rounded-lg border border-line bg-ink-2 px-3 py-1 font-mono text-xs text-fg transition hover:border-signal"
                >
                  Tela cheia
                </button>
              </div>

              <div className="relative flex min-h-[20rem] items-center justify-center bg-black sm:min-h-[26rem]">
                <img
                  ref={imgRef}
                  src={frameSrc}
                  alt="Transmissão ao vivo do jogo"
                  draggable={false}
                  onLoad={handleNextFrame}
                  onError={handleFrameError}
                  onPointerDown={onPointerDown}
                  onPointerUp={onPointerUp}
                  className={`max-h-[75vh] w-full touch-none select-none object-contain ${streamLive ? 'cursor-pointer opacity-100' : 'opacity-0'}`}
                />
                {!streamLive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <p className="font-display text-lg font-bold text-fg">Aguardando vídeo de {hostIp}</p>
                    <p className="mt-1.5 max-w-sm text-xs text-muted">
                      Inicie a captura no app Gili Cloud Host do Motorola Edge 40 com o Tailscale conectado.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <StreamStage title={lookup.kind === 'found' ? lookup.room.name : 'sala privada'} waitingReason={waitingReason} />
          )}

          <div className="rounded-xl border border-line bg-panel/60 p-4">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-dim">
              IP do Host (Tailscale / Rede Local)
            </label>
            <input
              type="text"
              value={hostIp}
              onChange={(e) => setHostIp(e.target.value)}
              placeholder="100.112.65.17:8080"
              className="mt-1.5 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 font-mono text-xs text-fg outline-none focus:border-signal"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { k: 'Jogo', v: lookup.kind === 'found' ? lookup.room.gameSlug : '—' },
              { k: 'Pessoas na sala', v: lookup.kind === 'found' ? `${lookup.room.members}/${lookup.room.maxMembers}` : '—' },
              { k: 'Seu papel', v: streamLive ? 'Jogador conectado' : 'Espectador' },
            ].map((s) => (
              <div key={s.k} className="rounded-xl border border-line bg-panel/60 px-4 py-3">
                <p className="text-xs text-dim">{s.k}</p>
                <p className="mt-0.5 font-mono text-sm">{s.v}</p>
              </div>
            ))}
