/**
 * Contrato de sinalização entre host (Motorola Edge 40), servidor e espectadores.
 *
 * O servidor de sinalização (Marco 4 do PLAN.md) só repassa estas mensagens.
 * Vídeo, áudio e comandos trafegam direto entre os pares via WebRTC.
 */

export type PeerRole = 'host' | 'player' | 'spectator'

export interface SessionDescriptionPayload {
  type: 'offer' | 'answer'
  sdp: string
}

export interface IceCandidatePayload {
  candidate: string
  sdpMid: string | null
  sdpMLineIndex: number | null
}

export type SignalingMessage =
  | { kind: 'join'; roomCode: string; role: PeerRole; nickname: string }
  | { kind: 'joined'; peerId: string; hostOnline: boolean }
  | { kind: 'rejected'; reason: 'codigo-invalido' | 'sala-cheia' | 'nao-aprovado' | 'host-offline' }
  | { kind: 'description'; from: string; to: string; description: SessionDescriptionPayload }
  | { kind: 'ice'; from: string; to: string; candidate: IceCandidatePayload }
  | { kind: 'host-status'; online: boolean; gameSlug: string | null }
  | { kind: 'leave'; peerId: string }
  | { kind: 'kicked'; reason: string }

/** Comandos enviados do jogador para o host pelo canal de dados "input". */
export type InputEvent =
  | { t: 'gamepad'; buttons: number[]; axes: number[]; ts: number }
  | { t: 'key'; code: string; down: boolean; ts: number }
  | { t: 'pointer'; x: number; y: number; buttons: number; ts: number }

/** Comandos remotos de controle do aparelho enviados pelo administrador para o host. */
export type HostCommandEvent =

  | { t: 'admin-cmd'; action: 'lock-screen' | 'unlock-screen' | 'mute-local' | 'unmute-local' | 'stop-stream'; ts: number }

export interface StreamStats {
  bitrateKbps: number | null
  fps: number | null
  rttMs: number | null
  packetsLostPct: number | null
  resolution: string | null
}

export type ViewerState =
  | 'idle'
  | 'signaling'
  | 'negotiating'
  | 'streaming'
  | 'reconnecting'
  | 'reconnecting'
  | 'closed'
  | 'failed'
