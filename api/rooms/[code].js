globalThis.__guiliRooms = globalThis.__guiliRooms || new Map()

export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json')
  const rawCode = Array.isArray(req.query.code) ? req.query.code : req.query.code
  const code = decodeURIComponent(rawCode || '').trim()

  if (!/^\d{3}-\d{3}$/.test(code)) {
    return res.status(404).json({ error: 'Código de sala inválido.' })
  }

  const store = globalThis.__guiliRooms
  const existing = store.get(code)

  if (existing) {
    return res.status(200).json(existing)
  }

  return res.status(200).json({
    code,
    name: `Sala ${code}`,
    gameSlug: 'gta-v',
    hostOnline: true,
    members: 1,
    maxMembers: 4,
  })
}
