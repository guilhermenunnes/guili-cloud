import type { SignalingTransport } from './signaling'
import type { HostCommandEvent, InputEvent, SignalingMessage, StreamStats, ViewerState } from './types'


interface ViewerOptions {
  signaling: SignalingTransport
  iceServers: RTCIceServer[]
  onStream: (stream: MediaStream) => void
  onState: (state: ViewerState) => void
}

/**
 * Lado do amigo (jogador ou espectador).
 *
 * Fluxo: o host envia a oferta SDP com vídeo + áudio; o espectador responde
 * com a resposta SDP e troca candidatos ICE. O host cria o canal de dados
 * "input", usado só pelo jogador com controle.
 *
 * Ainda não é usado pela interface: depende do servidor de sinalização.
 */
export class ViewerConnection {
  private pc: RTCPeerConnection
  private hostId: string | null = null
  private input: RTCDataChannel | null = null
  private unsubscribe: () => void

  constructor(private readonly opts: ViewerOptions) {
    this.pc = new RTCPeerConnection({ iceServers: opts.iceServers })
    this.pc.addTransceiver('video', { direction: 'recvonly' })
    this.pc.addTransceiver('audio', { direction: 'recvonly' })

    this.pc.ontrack = (event) => {
      const [stream] = event.streams
      if (stream) opts.onStream(stream)
    }
    this.pc.onicecandidate = (event) => {
      if (!event.candidate || !this.hostId) return
      const c = event.candidate
      opts.signaling.send({
        kind: 'ice',
        from: 'self',
        to: this.hostId,
        candidate: { candidate: c.candidate, sdpMid: c.sdpMid, sdpMLineIndex: c.sdpMLineIndex },
      })
    }
    this.pc.ondatachannel = (event) => {
      if (event.channel.label === 'input') this.input = event.channel
    }
    this.pc.onconnectionstatechange = () => {
      const s = this.pc.connectionState
      if (s === 'connected') opts.onState('streaming')
      else if (s === 'disconnected') opts.onState('reconnecting')
      else if (s === 'failed') opts.onState('failed')
      else if (s === 'closed') opts.onState('closed')
    }

    this.unsubscribe = opts.signaling.onMessage((msg) => void this.handle(msg))
  }

  private async handle(msg: SignalingMessage) {
    if (msg.kind === 'description' && msg.description.type === 'offer') {
      this.hostId = msg.from
      this.opts.onState('negotiating')
      await this.pc.setRemoteDescription(msg.description)
      const answer = await this.pc.createAnswer()
      await this.pc.setLocalDescription(answer)
      this.opts.signaling.send({
        kind: 'description',
        from: 'self',
        to: msg.from,
        description: { type: 'answer', sdp: answer.sdp ?? '' },
      })
    } else if (msg.kind === 'ice') {
      await this.pc.addIceCandidate(msg.candidate)
    } else if (msg.kind === 'kicked') {
      this.close()
    }
  }

    sendInput(event: InputEvent) {
    if (this.input?.readyState === 'open') this.input.send(JSON.stringify(event))
  }

  sendHostCommand(action: HostCommandEvent['action']) {
    if (this.input?.readyState === 'open') {
      const cmd: HostCommandEvent = { t: 'admin-cmd', action, ts: Date.now() }
      this.input.send(JSON.stringify(cmd))
    }
  }
  async getStats(): Promise<StreamStats> {

    const stats: StreamStats = { bitrateKbps: null, fps: null, rttMs: null, packetsLostPct: null, resolution: null }
    const report = await this.pc.getStats()
    report.forEach((r) => {
      if (r.type === 'inbound-rtp' && r.kind === 'video') {
        stats.fps = r.framesPerSecond ?? null
        if (r.frameWidth && r.frameHeight) stats.resolution = `${r.frameWidth}×${r.frameHeight}`
        const total = (r.packetsReceived ?? 0) + (r.packetsLost ?? 0)
        if (total > 0) stats.packetsLostPct = ((r.packetsLost ?? 0) / total) * 100
      }
      if (r.type === 'candidate-pair' && r.state === 'succeeded' && r.currentRoundTripTime != null) {
        stats.rttMs = r.currentRoundTripTime * 1000
      }
    })
    return stats
  }

  close() {
    this.unsubscribe()
    this.input?.close()
    this.pc.close()
    this.opts.onState('closed')
  }
}
