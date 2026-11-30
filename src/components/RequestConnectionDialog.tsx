import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Game } from '../data/catalog'
import { requestConnection, ServiceUnavailableError } from '../services/api'
import { useServerStatus } from '../services/useServerStatus'
import { formatRoomCode, normalizeRoomCode } from '../services/roomCode'
import { IconCheck, IconX } from './Icons'

type Phase = { kind: 'form' } | { kind: 'sending' } | { kind: 'sent'; position: number } | { kind: 'error'; message: string }

export function RequestConnectionDialog({ game, open, onClose }: { game: Game; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { status } = useServerStatus()
  const offline = status?.state !== 'online'
  const [nickname, setNickname] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [message, setMessage] = useState('')
  const [phase, setPhase] = useState<Phase>({ kind: 'form' })

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setPhase({ kind: 'form' })
      d.showModal()
    } else if (!open && d.open) d.close()
  }, [open])

  const nickError = nickname.trim().length > 0 && nickname.trim().length < 2 ? 'Use pelo menos 2 caracteres.' : null

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (nickname.trim().length < 2) return
    setPhase({ kind: 'sending' })
    try {
      const res = await requestConnection({
        gameSlug: game.slug,
        nickname: nickname.trim(),
        roomCode: roomCode ? normalizeRoomCode(roomCode) : undefined,
        message: message.trim() || undefined,
      })
      setPhase({ kind: 'sent', position: res.position })
    } catch (err) {
      setPhase({
        kind: 'error',
        message: err instanceof ServiceUnavailableError ? `${err.message} Sua solicitação não foi enviada.` : 'Algo deu errado. Tente de novo.',
      })
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-0 text-fg backdrop:bg-ink/80 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">Solicitar conexão</p>
            <h2 className="mt-1 font-display text-2xl font-bold">{game.title}</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-panel-2 hover:text-fg" aria-label="Fechar">
            <IconX />
          </button>
        </div>

        {phase.kind === 'sent' ? (
          <div className="rounded-xl border border-signal/30 bg-signal/[0.06] p-5 text-sm">
            <IconCheck className="mb-2 text-signal" />
            <p className="font-semibold">Solicitação enviada.</p>
            <p className="mt-1 text-muted">Você é o nº {phase.position} na fila. O administrador precisa aprovar antes de a transmissão começar.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {offline && (
              <p className="rounded-lg border border-danger/30 bg-danger/[0.07] px-3.5 py-2.5 text-sm text-danger">
                Servidor offline. O envio fica liberado quando o servidor de sessões estiver no ar.
              </p>
            )}
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Seu apelido</span>
              <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value.slice(0, 24))}
                placeholder="ex.: tavinho_gp"
                autoComplete="nickname"
                required
                aria-invalid={Boolean(nickError)}
                className="w-full rounded-lg border border-line bg-ink-2 px-3.5 py-3 text-base outline-none transition placeholder:text-dim focus:border-signal/60"
              />
              {nickError && <span className="mt-1 block text-xs text-danger">{nickError}</span>}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Código da sala <span className="font-normal text-dim">(opcional)</span>
              </span>
              <input
                value={formatRoomCode(roomCode)}
                onChange={(e) => setRoomCode(normalizeRoomCode(e.target.value))}
                placeholder="ABC-234"
                inputMode="text"
                autoCapitalize="characters"
                className="w-full rounded-lg border border-line bg-ink-2 px-3.5 py-3 font-mono text-base uppercase tracking-[0.2em] outline-none transition placeholder:text-dim placeholder:tracking-[0.2em] focus:border-signal/60"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Recado para o admin <span className="font-normal text-dim">(opcional)</span>
              </span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 200))}
                rows={2}
                placeholder="Tô livre depois das 21h"
                className="w-full resize-none rounded-lg border border-line bg-ink-2 px-3.5 py-3 text-base outline-none transition placeholder:text-dim focus:border-signal/60"
              />
            </label>
            {phase.kind === 'error' && <p className="text-sm text-danger" role="alert">{phase.message}</p>}
            <button
              type="submit"
              disabled={offline || phase.kind === 'sending' || nickname.trim().length < 2}
              className="w-full rounded-xl bg-signal px-5 py-3.5 font-semibold text-ink transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-panel-2 disabled:text-dim"
            >
              {phase.kind === 'sending' ? 'Enviando…' : offline ? 'Indisponível: servidor offline' : 'Enviar solicitação'}
            </button>
            <p className="text-xs leading-relaxed text-dim">
              A solicitação vai para a fila do administrador. Nada é instalado no seu aparelho, e o celular do host nunca fica acessível remotamente.
            </p>
          </form>
        )}
      </div>
    </dialog>
  )
}
