import type { SignalingMessage } from './types'

type Listener = (msg: SignalingMessage) => void

/** Transporte de sinalização. A implementação padrão usa WebSocket. */
export interface SignalingTransport {
  connect(): Promise<void>
  send(msg: SignalingMessage): void
  onMessage(listener: Listener): () => void
  close(): void
  readonly connected: boolean
}

export class WebSocketSignaling implements SignalingTransport {
  private ws: WebSocket | null = null
  private listeners = new Set<Listener>()

  constructor(private readonly url: string) {}

  get connected() {
    return this.ws?.readyState === WebSocket.OPEN
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.url)
      this.ws = ws
      ws.onopen = () => resolve()
      ws.onerror = () => reject(new Error('Falha ao conectar ao servidor de sinalização.'))
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as SignalingMessage
          this.listeners.forEach((l) => l(msg))
        } catch {
          // Mensagem malformada: ignorada.
        }
      }
    })
  }

  send(msg: SignalingMessage) {
    if (!this.connected) throw new Error('Sinalização desconectada.')
    this.ws!.send(JSON.stringify(msg))
  }

  onMessage(listener: Listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  close() {
    this.ws?.close()
    this.ws = null
    this.listeners.clear()
  }
}
