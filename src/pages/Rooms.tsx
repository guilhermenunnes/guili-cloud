import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatRoomCode, normalizeRoomCode, ROOM_CODE_LENGTH, validateRoomCode } from '../services/roomCode'
import { IconKey, IconLock, IconUsers } from '../components/Icons'

export function Rooms() {
  const [code, setCode] = useState('')
  const [touched, setTouched] = useState(false)
  const navigate = useNavigate()
  const error = touched ? validateRoomCode(code) : null

  function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (validateRoomCode(code)) return
    navigate(`/sala/${normalizeRoomCode(code)}`)
  }

  const slots = Array.from({ length: ROOM_CODE_LENGTH }, (_, i) => code[i] ?? '')

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.1fr_0.9fr] md:py-20">
      <section>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">Salas privadas</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-6xl">
          Entre com o
          <br />
          código da sala.
        </h1>
        <p className="mt-5 max-w-md leading-relaxed text-muted">
          O administrador cria a sala e passa o código só para quem vai jogar. Sem o código, ninguém vê a transmissão.
        </p>

        <form onSubmit={submit} className="mt-10 max-w-md" noValidate>
          <label htmlFor="room-code" className="mb-3 block text-sm font-medium">
            Código de acesso
          </label>
          <div className="relative">
            <input
              id="room-code"
              value={code}
              onChange={(e) => setCode(normalizeRoomCode(e.target.value))}
              onBlur={() => code && setTouched(true)}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
              maxLength={ROOM_CODE_LENGTH + 1}
              aria-invalid={Boolean(error)}
              aria-describedby="room-code-help"
              className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
            />
            <div className="grid grid-cols-[repeat(3,1fr)_auto_repeat(3,1fr)] items-center gap-2" aria-hidden="true">
              {slots.slice(0, 3).map((ch, i) => (
                <Slot key={i} ch={ch} active={code.length === i} error={Boolean(error)} />
              ))}
              <span className="px-1 font-mono text-2xl text-dim">–</span>
              {slots.slice(3).map((ch, i) => (
                <Slot key={i + 3} ch={ch} active={code.length === i + 3} error={Boolean(error)} />
              ))}
            </div>
          </div>
          <p id="room-code-help" className={`mt-3 min-h-5 text-sm ${error ? 'text-danger' : 'text-dim'}`} role={error ? 'alert' : undefined}>
            {error ?? (code.length ? formatRoomCode(code) : 'Ex.: KTR-482')}
          </p>
          <button
            type="submit"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-signal px-6 py-4 font-semibold text-ink transition hover:brightness-105 active:scale-[0.99] sm:w-auto"
          >
            <IconKey width={18} height={18} />
            Entrar na sala
          </button>
        </form>
      </section>

      <aside className="space-y-4 md:pt-10">
        {[
          { icon: IconLock, title: 'Só com convite', body: 'Cada sala tem um código único de 6 caracteres gerado no servidor. O admin pode trocar o código a qualquer momento.' },
          { icon: IconUsers, title: 'Um joga, os outros assistem', body: 'O controle fica com um jogador por vez. Os demais entram como espectadores e o admin passa a vez.' },
          { icon: IconKey, title: 'Aprovação do admin', body: 'Entrar com o código coloca você na sala, mas assumir o controle depende da aprovação do administrador.' },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-line bg-panel/60 p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <c.icon width={18} height={18} className="text-signal" />
              {c.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.body}</p>
          </div>
        ))}
      </aside>
    </div>
  )
}

function Slot({ ch, active, error }: { ch: string; active: boolean; error: boolean }) {
  return (
    <div
      className={`flex aspect-[4/5] items-center justify-center rounded-xl border bg-ink-2 font-mono text-2xl font-medium uppercase transition sm:text-3xl ${
        error ? 'border-danger/60' : active ? 'border-signal shadow-[inset_0_-2px_0_var(--color-signal)]' : ch ? 'border-fg/25' : 'border-line'
      }`}
    >
      {ch}
    </div>
  )
}
