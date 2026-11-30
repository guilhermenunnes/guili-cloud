import type { ReactNode } from 'react'
import { IconInfo } from './Icons'

export function Notice({ title, children, tone = 'info' }: { title: string; children: ReactNode; tone?: 'info' | 'warn' }) {
  const ring = tone === 'warn' ? 'border-amber/30 bg-amber/[0.06]' : 'border-line bg-panel/70'
  const icon = tone === 'warn' ? 'text-amber' : 'text-signal'
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${ring}`} role="note">
      <IconInfo className={`mt-0.5 shrink-0 ${icon}`} />
      <div className="text-sm leading-relaxed text-muted">
        <p className="mb-0.5 font-semibold text-fg">{title}</p>
        {children}
      </div>
    </div>
  )
}
