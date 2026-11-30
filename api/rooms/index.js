globalThis.__guiliRooms = globalThis.__guiliRooms || new Map()

function generateCode() {
  const part1 = Math.floor(100 + Math.random() * 900)
  const part2 = Math.floor(100 + Math.random() * 900)
  return `${part1}-${part2}`
}

export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json')
  const store = globalThis.__guiliRooms

  if (req.method === 'GET') {
    return res.status(200).json({ rooms: Array.from(store.values()) })
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
    const code = generateCode()
    const room = {
      code,
      name: body.name || 'Sala Privada',
      gameSlug: body.gameSlug || 'gta-v',
      hostOnline: true,
      members: 1,
      maxMembers: Number(body.maxMembers) || 4,
      createdAt: new Date().toISOString(),
    }
    store.set(code, room)
    return res.status(201).json(room)
  }

  return res.status(405).json({ error: 'Método não permitido' })
}
