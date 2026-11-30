/**
 * Diagnóstico real do aparelho do amigo: tudo aqui é lido do navegador,
 * nada é suposto.
 */

export interface DeviceCapabilities {
  webrtc: boolean
  dataChannels: boolean
  gamepadApi: boolean
  fullscreen: boolean
  wakeLock: boolean
  videoCodecs: string[]
  audioCodecs: string[]
  platform: string
  connection: string | null
}

function codecs(kind: 'video' | 'audio'): string[] {
  try {
    const caps = RTCRtpReceiver.getCapabilities?.(kind)
    if (!caps) return []
    const names = caps.codecs
      .map((c) => c.mimeType.split('/')[1])
      .filter((n) => !['rtx', 'red', 'ulpfec', 'flexfec-03', 'CN', 'telephone-event'].includes(n))
    return [...new Set(names)]
  } catch {
    return []
  }
}

export function detectCapabilities(): DeviceCapabilities {
  const hasRTC = typeof window !== 'undefined' && 'RTCPeerConnection' in window
  const nav = navigator as Navigator & {
    connection?: { effectiveType?: string; downlink?: number }
    userAgentData?: { platform?: string; mobile?: boolean }
  }
  const ua = navigator.userAgent
  const platform =
    nav.userAgentData?.platform ||
    (/Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Desconhecida')

  let connection: string | null = null
  if (nav.connection?.effectiveType) {
    connection = nav.connection.effectiveType.toUpperCase()
    if (nav.connection.downlink) connection += ` · ~${nav.connection.downlink} Mbps`
  }

  return {
    webrtc: hasRTC,
    dataChannels: hasRTC && 'createDataChannel' in RTCPeerConnection.prototype,
    gamepadApi: 'getGamepads' in navigator,
    fullscreen: Boolean(document.documentElement.requestFullscreen),
    wakeLock: 'wakeLock' in navigator,
    videoCodecs: hasRTC ? codecs('video') : [],
    audioCodecs: hasRTC ? codecs('audio') : [],
    platform,
    connection,
  }
}
