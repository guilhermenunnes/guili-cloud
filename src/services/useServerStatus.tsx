import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchServerStatus, type ServerStatus } from './api'

const POLL_MS = 30_000

interface StatusCtx {
  status: ServerStatus | null
  checking: boolean
  refresh: () => Promise<void>
}

const Ctx = createContext<StatusCtx | null>(null)

/** Consulta GET /api/status ao abrir o app e a cada 30 s, compartilhado entre telas. */
export function ServerStatusProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ServerStatus | null>(null)
  const [checking, setChecking] = useState(true)

  const refresh = useCallback(async () => {
    setChecking(true)
    setStatus(await fetchServerStatus())
    setChecking(false)
  }, [])

  useEffect(() => {
    void refresh()
    const id = setInterval(() => void refresh(), POLL_MS)
    return () => clearInterval(id)
  }, [refresh])

  return <Ctx.Provider value={{ status, checking, refresh }}>{children}</Ctx.Provider>
}

export function useServerStatus() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useServerStatus precisa do ServerStatusProvider')
  return ctx
}
