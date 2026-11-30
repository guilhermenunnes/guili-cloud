import { useRef } from 'react'
import { isStreamingConfigured } from '../lib/streaming'
import { IconMaximize, IconSignal } from './Icons'

/**
 * Área do vídeo da transmissão. O <video> já existe e recebe o MediaStream
 * da ViewerConnection quando a sinalização estiver pronta (Marco 4).
 */
export function StreamStage({ title, waitingReason }: { title: string; waitingReason: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const configured = isStreamingConfigured()

  return (
    <div ref={wrapRef} className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-ink-2">
      <video ref={videoRef} className="absolute inset-0 h-full w-full object-contain" playsInline autoPlay muted={false} aria-label={`Transmissão de ${title}`} />
      <div className="scanlines grid-dots absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-line bg-panel">
          <IconSignal className="text-dim" width={26} height={26} />
        </div>
        <p className="font-display text-lg font-bold sm:text-xl">Sem transmissão</p>
        <p className="max-w-sm text-sm text-muted">{waitingReason}</p>
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-dim">
          WebRTC · sinalização {configured ? 'configurada' : 'não configurada'}
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-ink/90 to-transparent px-4 py-3">
        <span className="font-mono text-xs text-dim">— fps · — ms · —</span>
        <button
          onClick={() => wrapRef.current?.requestFullscreen?.()}
          className="rounded-md p-1.5 text-muted transition hover:bg-panel-2 hover:text-fg"
          aria-label="Tela cheia"
        >
          <IconMaximize width={18} height={18} />
        </button>
      </div>
    </div>
  )
}
