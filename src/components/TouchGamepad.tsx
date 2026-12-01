import { useRef, useState } from 'react'

export interface TouchAction {
  x1: number
  y1: number
  x2: number
  y2: number
  duration?: number
}

interface TouchGamepadProps {
  onCommand: (cmd: TouchAction) => void
}

function Stick({
  label,
  baseX,
  baseY,
  onCommand,
}: {
  label: string
  baseX: number
  baseY: number
  onCommand: (cmd: TouchAction) => void
}) {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const activeRef = useRef(false)

  function updateStick(clientX: number, clientY: number, commit: boolean) {
    const el = boxRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const maxR = rect.width * 0.36
    const dx = Math.max(-maxR, Math.min(maxR, clientX - cx))
    const dy = Math.max(-maxR, Math.min(maxR, clientY - cy))
    setOffset({ x: dx, y: dy })

    if (commit) {
      const nx = dx / maxR
      const ny = dy / maxR
      onCommand({
        x1: baseX,
        y1: baseY,
        x2: Math.min(0.98, Math.max(0.02, baseX + nx * 0.14)),
        y2: Math.min(0.98, Math.max(0.02, baseY + ny * 0.18)),
        duration: 280,
      })
    }
  }

  return (
    <div
      ref={boxRef}
      onPointerDown={(e) => {
        e.stopPropagation()
        activeRef.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        updateStick(e.clientX, e.clientY, true)
      }}
      onPointerMove={(e) => {
        if (!activeRef.current) return
        updateStick(e.clientX, e.clientY, false)
      }}
      onPointerUp={(e) => {
        if (!activeRef.current) return
        updateStick(e.clientX, e.clientY, true)
        activeRef.current = false
        setOffset({ x: 0, y: 0 })
      }}
      onPointerCancel={() => {
        activeRef.current = false
        setOffset({ x: 0, y: 0 })
      }}
      aria-label={label}
      className="pointer-events-auto relative flex h-24 w-24 touch-none select-none items-center justify-center rounded-full border border-white/35 bg-black/30 backdrop-blur-[2px]"
    >
      <div className="h-14 w-14 rounded-full border border-white/20" />
      <div
        style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
        className="absolute h-10 w-10 rounded-full border border-white/60 bg-white/20 shadow-inner transition-transform duration-75"
      />
    </div>
  )
}

export function TouchGamepad({ onCommand }: TouchGamepadProps) {
  const tap = (x: number, y: number, d = 80) => () =>
    onCommand({ x1: x, y1: y, x2: x, y2: y, duration: d })

  const btnRound =
    'pointer-events-auto flex h-10 w-10 touch-none select-none items-center justify-center rounded-full border border-white/40 bg-black/35 font-mono text-xs font-semibold text-white/90 backdrop-blur-[2px] active:scale-90 active:border-signal active:bg-signal/30'
  const btnShoulder =
    'pointer-events-auto flex h-8 w-14 touch-none select-none items-center justify-center rounded-lg border border-white/40 bg-black/35 font-mono text-[11px] font-semibold text-white/90 backdrop-blur-[2px] active:scale-95 active:border-signal active:bg-signal/30'

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 sm:p-4">
      {/* Gatilhos superiores LT/LB e RT/RB */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1.5">
          <button type="button" onPointerDown={tap(0.12, 0.25, 140)} className={btnShoulder}>
            LT
          </button>
          <button type="button" onPointerDown={tap(0.12, 0.36, 90)} className={btnShoulder}>
            LB
          </button>
          <button type="button" onPointerDown={tap(0.16, 0.55, 80)} className={`${btnRound} mt-1 h-8 w-8 text-[10px]`}>
            L3
          </button>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <button type="button" onPointerDown={tap(0.88, 0.25, 140)} className={btnShoulder}>
            RT
          </button>
          <button type="button" onPointerDown={tap(0.88, 0.36, 90)} className={btnShoulder}>
            RB
          </button>
          <button type="button" onPointerDown={tap(0.84, 0.55, 80)} className={`${btnRound} mt-1 h-8 w-8 text-[10px]`}>
            R3
          </button>
        </div>
      </div>

      {/* Parte inferior: Analógico Esq + D-Pad + Start/Select + Analógico Dir + Y/X/B/A */}
      <div className="flex items-end justify-between gap-2">
        {/* Esquerda: Analógico + Cruz D-Pad */}
        <div className="flex items-end gap-3">
          <Stick label="Analógico Esquerdo" baseX={0.18} baseY={0.74} onCommand={onCommand} />

          <div className="pointer-events-auto relative hidden h-20 w-20 sm:block">
            <button
              type="button"
              onPointerDown={() => onCommand({ x1: 0.28, y1: 0.72, x2: 0.28, y2: 0.62, duration: 150 })}
              className="absolute left-1/2 top-0 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-t-md border border-white/40 bg-black/35 text-[10px] text-white active:bg-signal/30"
            >
              ▲
            </button>
            <button
              type="button"
              onPointerDown={() => onCommand({ x1: 0.28, y1: 0.72, x2: 0.28, y2: 0.82, duration: 150 })}
              className="absolute bottom-0 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-b-md border border-white/40 bg-black/35 text-[10px] text-white active:bg-signal/30"
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => onCommand({ x1: 0.28, y1: 0.72, x2: 0.2, y2: 0.72, duration: 150 })}
              className="absolute left-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-l-md border border-white/40 bg-black/35 text-[10px] text-white active:bg-signal/30"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => onCommand({ x1: 0.28, y1: 0.72, x2: 0.36, y2: 0.72, duration: 150 })}
              className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-r-md border border-white/40 bg-black/35 text-[10px] text-white active:bg-signal/30"
            >
              ▶
            </button>
          </div>
        </div>

        {/* Centro: Select / Start */}
        <div className="mb-1 flex items-center gap-2">
          <button
            type="button"
            onPointerDown={tap(0.45, 0.12, 80)}
            aria-label="Select"
            className="pointer-events-auto flex h-7 w-9 items-center justify-center rounded-full border border-white/40 bg-black/35 text-[10px] text-white/90 active:bg-signal/30"
          >
            ⧉
          </button>
          <button
            type="button"
            onPointerDown={tap(0.55, 0.12, 80)}
            aria-label="Start"
            className="pointer-events-auto flex h-7 w-9 items-center justify-center rounded-full border border-white/40 bg-black/35 text-[10px] text-white/90 active:bg-signal/30"
          >
            ≡
          </button>
        </div>

        {/* Direita: Analógico Direito + Losango Y/X/B/A */}
        <div className="flex items-end gap-3">
          <div className="hidden sm:block">
            <Stick label="Analógico Direito" baseX={0.62} baseY={0.62} onCommand={onCommand} />
          </div>

          <div className="pointer-events-auto relative h-28 w-28">
            <button type="button" onPointerDown={tap(0.86, 0.56, 80)} className={`${btnRound} absolute left-1/2 top-0 -translate-x-1/2`}>
              Y
            </button>
            <button type="button" onPointerDown={tap(0.8, 0.68, 80)} className={`${btnRound} absolute left-0 top-1/2 -translate-y-1/2`}>
              X
            </button>
            <button type="button" onPointerDown={tap(0.92, 0.68, 80)} className={`${btnRound} absolute right-0 top-1/2 -translate-y-1/2`}>
              B
            </button>
            <button type="button" onPointerDown={tap(0.86, 0.82, 110)} className={`${btnRound} absolute bottom-0 left-1/2 -translate-x-1/2`}>
              A
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
