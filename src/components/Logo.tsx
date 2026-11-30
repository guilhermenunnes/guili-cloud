export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#1c211f" />
        <path d="M20 40a12 12 0 0 1 0-24h1m23 24a12 12 0 0 0 0-24h-1" fill="none" stroke="#c8f560" strokeWidth="5" strokeLinecap="round" />
        <circle cx="32" cy="28" r="5" fill="#c8f560" />
      </svg>
      {!compact && (
        <span className="font-display text-[1.05rem] font-extrabold tracking-[-0.01em]">
          GUILI <span className="text-signal">CLOUD</span>
        </span>
      )}
    </span>
  )
}
