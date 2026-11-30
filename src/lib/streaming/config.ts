/**
 * Configuração de streaming lida de variáveis de ambiente do Vite.
 * Nada aqui está definido ainda: o servidor de sinalização e os servidores
 * TURN entram no Marco 4 do PLAN.md.
 */

const signalingUrl = import.meta.env.VITE_SIGNALING_URL as string | undefined

function parseIceServers(): RTCIceServer[] {
  const raw = import.meta.env.VITE_ICE_SERVERS as string | undefined
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as RTCIceServer[]
    } catch {
      console.warn('VITE_ICE_SERVERS inválido, usando STUN público.')
    }
  }
  return [{ urls: 'stun:stun.l.google.com:19302' }]
}

export const streamingConfig = {
  signalingUrl: signalingUrl ?? null,
  iceServers: parseIceServers(),
}

export function isStreamingConfigured(): boolean {
  return Boolean(streamingConfig.signalingUrl)
}
