import { useState, type ReactNode } from 'react'
import { games } from '../data/catalog'
import { useServerStatus } from '../services/useServerStatus'
import { ServerStatusPanel } from '../components/ServerStatusPanel'
import { Notice } from '../components/Notice'
import { IconKey, IconLock, IconPhone, IconSignal, IconUsers } from '../components/Icons'
import type { HostCommandEvent } from '../lib/streaming/types'

const tabs = [
  { id: 'sessoes', label: 'Sessões', icon: IconSignal },
  { id: 'solicitacoes', label: 'Solicitações', icon: IconUsers },
  { id: 'salas', label: 'Salas', icon: IconKey },
  { id: 'host', label: 'Host', icon: IconPhone },
] as const
type TabId = (typeof tabs)[number]['id']

export function Admin() {
  const [tab, setTab] = useState<TabId>('sessoes')
  const { status } = useServerStatus()
  const online = status?.state === 'online'

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-signal">
            <IconLock width={13} height={13} /> Administrador
          </p>
          <h1 className="mt-2 font-display text-5xl font-extrabold tracking-[-0.04em] sm:text-6xl">Painel de sessões</h1>
        </div>
      </header>

      <div className="mb-8">
        <Notice title="Os controles ainda não estão ativos" tone="warn">
          Esta é a estrutura do painel. O login do administrador e as ações (aprovar, passar o controle, encerrar) entram junto com o servidor de sessões. Até lá, nenhum botão aqui altera nada.
        </Notice>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-line bg-ink-2 p-1" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  tab === t.id ? 'bg-panel-2 text-fg' : 'text-muted hover:text-fg'
                }`}
              >
                <t.icon width={16} height={16} />
                {t.label}
              </button>
            ))}
          </div>

          <div role="tabpanel">
            {tab === 'sessoes' && <SessionsTab online={online} />}
            {tab === 'solicitacoes' && <RequestsTab online={online} />}
            {tab === 'salas' && <RoomsTab online={online} />}
            {tab === 'host' && <HostTab />}
          </div>
        </div>
        <aside className="space-y-6">
          <ServerStatusPanel />
        </aside>
      </div>
    </div>
  )
}

function Table({ cols, empty }: { cols: string[]; empty: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel/60">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="border-b border-line bg-ink-2/60 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-dim">
            <tr>
              {cols.map((c) => (
                <th key={c} className="px-4 py-3 font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>
      <div className="flex flex-col items-center px-6 py-14 text-center">{empty}</div>
    </div>
  )
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <>
      <p className="font-display text-lg font-bold">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{body}</p>
    </>
  )
}

function SessionsTab({ online }: { online: boolean }) {
  return (
    <div className="space-y-4">
      <Table
        cols={['Jogador', 'Jogo', 'Sala', 'Início', 'Latência', 'Ações']}
        empty={
          <Empty
            title="Nenhuma sessão ativa"
            body={online ? 'Quando alguém entrar numa sala aprovada, a sessão aparece aqui com latência e controles.' : 'Nenhuma sessão pode ser iniciada enquanto o servidor estiver offline.'}
          />
        }
      />
      <div className="flex flex-wrap gap-2">
        {['Passar o controle', 'Pausar transmissão', 'Encerrar'].map((a) => (
          <button key={a} disabled className="rounded-lg border border-line bg-ink-2 px-3.5 py-2 text-xs text-dim">
            {a}
          </button>
        ))}
      </div>
    </div>
  )
}

function RequestsTab({ online }: { online: boolean }) {
  return (
    <Table
      cols={['Apelido', 'Jogo', 'Código', 'Recado', 'Ações']}
      empty={
        <Empty
          title="Fila vazia"
          body={online ? 'Pedidos de conexão feitos pelo catálogo chegam aqui para você aprovar ou recusar.' : 'Os pedidos só podem ser enviados com o servidor online.'}
        />
      }
    />
  )
}

interface CreatedRoom {
  code: string
  name: string
  gameSlug: string
  members: number
  maxMembers: number
}

function RoomsTab({ online }: { online: boolean }) {
  const [name, setName] = useState('')
  const [gameSlug, setGameSlug] = useState(games[0]?.slug ?? 'gta-v')
  const [maxMembers, setMaxMembers] = useState(4)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rooms, setRooms] = useState<CreatedRoom[]>([])
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault()
    if (!online || creating) return
    setCreating(true)
    setError(null)
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Sala Privada',
          gameSlug,
          maxMembers,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Erro ao criar sala')
      setRooms((prev) => [data, ...prev])
      setName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao criar sala no servidor.')
    } finally {
      setCreating(false)
    }
  }

  function copyCode(code: string) {
    navigator.clipboard?.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
      <form className="rounded-2xl border border-line bg-panel/60 p-5" onSubmit={handleCreateRoom}>
        <h2 className="font-display text-xl font-bold">Nova sala privada</h2>
        <p className="mt-1 text-sm text-muted">O código de acesso é gerado pelo servidor ao criar a sala.</p>
        <fieldset disabled={!online || creating} className="mt-5 space-y-4 disabled:opacity-60">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Nome da sala</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sexta do assalto"
              className="w-full rounded-lg border border-line bg-ink-2 px-3.5 py-3 outline-none placeholder:text-dim focus:border-signal/60"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Jogo</span>
            <select
              value={gameSlug}
              onChange={(e) => setGameSlug(e.target.value)}
              className="w-full rounded-lg border border-line bg-ink-2 px-3.5 py-3 outline-none focus:border-signal/60"
            >
              {games.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Máximo de pessoas</span>
            <input
              type="number"
              min={1}
              max={8}
              value={maxMembers}
              onChange={(e) => setMaxMembers(Number(e.target.value) || 4)}
              className="w-full rounded-lg border border-line bg-ink-2 px-3.5 py-3 outline-none focus:border-signal/60"
            />
          </label>
          {error && <p className="font-mono text-xs text-danger">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-signal px-5 py-3.5 font-semibold text-ink transition hover:brightness-105 disabled:bg-panel-2 disabled:text-dim"
          >
            {!online ? 'Requer servidor online' : creating ? 'Gerando código...' : 'Criar sala'}
          </button>
        </fieldset>
      </form>

      {rooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line p-8 text-center">
          <IconKey width={26} height={26} className="mb-3 text-dim" />
          <Empty title="Nenhuma sala criada" body="Salas criadas aparecem aqui com o código, quem está dentro e a opção de gerar um novo código." />
        </div>
      ) : (
        <div className="space-y-3">
          {rooms.map((r) => {
            const gameTitle = games.find((g) => g.slug === r.gameSlug)?.title ?? r.gameSlug
            return (
              <div key={r.code} className="rounded-2xl border border-signal/40 bg-panel/80 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-fg">{r.name}</p>
                    <p className="text-xs text-muted">{gameTitle} · {r.members}/{r.maxMembers} vagas</p>
                  </div>
                  <span className="rounded-full bg-signal/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-signal">
                    ATIVA
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-dim">Código da sala</p>
                    <p className="font-mono text-2xl font-bold tracking-widest text-signal">{r.code}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(r.code)}
                    className="rounded-lg border border-line bg-panel px-3.5 py-2 font-mono text-xs font-medium text-fg transition hover:border-signal"
                  >
                    {copiedCode === r.code ? 'Copiado!' : 'Copiar'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}


function HostTab() {
  const [hostIp, setHostIp] = useState('100.112.65.17:8080')
  const [screenLocked, setScreenLocked] = useState(false)
  const [localMuted, setLocalMuted] = useState(false)
  const [lastCommand, setLastCommand] = useState<string | null>(null)

  const triggerCommand = async (action: HostCommandEvent['action'], label: string) => {
    window.dispatchEvent(new CustomEvent('guili-host-cmd', { detail: { action } }))
    const cleanHost = hostIp.trim().replace(/^https?:\/\//, '')
    if (cleanHost) {
      try {
        await fetch(`http://${cleanHost}/cmd/${action}`, { mode: 'no-cors' })
        setLastCommand(`Comando enviado (${cleanHost}): ${label}`)
        return
      } catch {
        setLastCommand(`Falha ao alcançar ${cleanHost} (libere conteúdo não seguro no Chrome)`)
        return
      }
    }
    setLastCommand(`Comando enviado: ${label}`)
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-panel/60 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-ink-2">
              <IconPhone className="text-signal" />
            </span>
            <div>
              <p className="font-semibold">Motorola Edge 40</p>
              <p className="font-mono text-xs text-signal">Pronto para comandos remotos</p>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted">
            IP do Host (Tailscale / Rede Local)
          </label>
          <input
            type="text"
            value={hostIp}
            onChange={(e) => setHostIp(e.target.value)}
            placeholder="100.112.65.17:8080"
            className="w-full rounded-xl border border-line bg-ink-2 px-3.5 py-2 font-mono text-xs text-fg outline-none focus:border-signal"
          />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              const next = !screenLocked
              setScreenLocked(next)
              triggerCommand(next ? 'lock-screen' : 'unlock-screen', next ? 'Tela travada no jogo' : 'Tela destravada')
            }}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
              screenLocked
                ? 'border-signal bg-signal/15 text-signal'
                : 'border-line bg-ink-2 text-fg hover:border-signal/50'
            }`}
          >
            <IconLock width={16} height={16} />
            {screenLocked ? 'Destravar Tela' : 'Travar Tela no Jogo'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !localMuted
              setLocalMuted(next)
              triggerCommand(next ? 'mute-local' : 'unmute-local', next ? 'Som local mutado' : 'Som local ativado')
            }}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
              localMuted
                ? 'border-signal bg-signal/15 text-signal'
                : 'border-line bg-ink-2 text-fg hover:border-signal/50'
            }`}
          >
            <IconSignal width={16} height={16} />
            {localMuted ? 'Ativar Som Local' : 'Mutar Som Local'}
          </button>

          <button
            type="button"
            onClick={() => triggerCommand('stop-stream', 'Sessão encerrada')}
            className="sm:col-span-2 flex items-center justify-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger transition hover:bg-danger/20"
          >
            Encerrar Transmissão Agora
          </button>
        </div>

        {lastCommand && (
          <p className="mt-4 rounded-lg border border-line bg-ink-2 px-3 py-2 font-mono text-xs text-muted">
            {lastCommand}
          </p>
        )}
      </div>

      <Notice title="Isolamento ativo">
        Ao travar a tela no jogo, os toques enviados pelo jogador ficam restritos à janela da partida, impedindo acesso às suas notificações ou arquivos pessoais.
      </Notice>
    </div>
  )
}
