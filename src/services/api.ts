/**
 * Cliente da API do GUILI CLOUD.
 *
 * O backend (Marcos 2–4 do PLAN.md) ainda não existe. Estas funções fazem a
 * chamada real e, se o servidor não responder com JSON válido, devolvem um
 * erro honesto — nada é simulado como se funcionasse.
 */

export type ServerState = 'online' | 'offline' | 'verificando'

export interface ServerStatus {
  state: Exclude<ServerState, 'verificando'>
  hostOnline: boolean
  activeSessions: number | null
  reason: string
  checkedAt: Date
}

export class ServiceUnavailableError extends Error {
  constructor(message = 'O servidor da GUILI CLOUD ainda não está no ar.') {
    super(message)
    this.name = 'ServiceUnavailableError'
  }
}

async function requestJson<T>(path: string, init?: RequestInit, timeoutMs = 6000): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(path, {
      ...init,
      signal: controller.signal,
      headers: { accept: 'application/json', 'content-type': 'application/json', ...init?.headers },
    })
    const type = res.headers.get('content-type') ?? ''
    if (!type.includes('application/json')) throw new ServiceUnavailableError()
    const body = await res.json()
    if (!res.ok) throw new Error(body?.error ?? `Erro ${res.status}`)
    return body as T
  } catch (err) {
    if (err instanceof ServiceUnavailableError) throw err
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ServiceUnavailableError('O servidor demorou demais para responder.')
    }
    if (err instanceof TypeError) throw new ServiceUnavailableError('Sem conexão com o servidor.')
    throw err
  } finally {
    clearTimeout(timer)
  }
}

/** Verificação real de status: GET /api/status. */
export async function fetchServerStatus(): Promise<ServerStatus> {
  try {
    const data = await requestJson<{ online: boolean; hostOnline: boolean; activeSessions: number }>('/api/status')
    return {
      state: data.online ? 'online' : 'offline',
      hostOnline: Boolean(data.hostOnline),
      activeSessions: data.activeSessions ?? 0,
      reason: data.hostOnline ? 'Host conectado e pronto.' : 'Servidor no ar, mas o celular host está desconectado.',
      checkedAt: new Date(),
    }
  } catch (err) {
    return {
      state: 'offline',
      hostOnline: false,
      activeSessions: null,
      reason:
        err instanceof ServiceUnavailableError
          ? 'O servidor de sessões ainda não foi implantado.'
          : 'Não foi possível verificar o servidor.',
      checkedAt: new Date(),
    }
  }
}

export interface ConnectionRequestInput {
  gameSlug: string
  nickname: string
  roomCode?: string
  message?: string
}

/** POST /api/connection-requests — fila de aprovação do administrador. */
export function requestConnection(input: ConnectionRequestInput) {
  return requestJson<{ id: string; position: number }>('/api/connection-requests', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export interface RoomSummary {
  code: string
  name: string
  gameSlug: string
  hostOnline: boolean
  members: number
  maxMembers: number
}

/** GET /api/rooms/:code — valida o código de acesso no servidor. */
export function fetchRoom(code: string) {
  return requestJson<RoomSummary>(`/api/rooms?code=${encodeURIComponent(code)}`)

}
