globalThis.__guiliRooms = globalThis.__guiliRooms || new Map()

function generateCode() {
  const chars = '23456789'
  const pick = () => Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `${pick()}-${pick()}`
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
