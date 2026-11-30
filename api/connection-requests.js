export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json')
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' })
  }
  const id = 'req-' + Date.now().toString(36)
  return res.status(201).json({
    id,
    position: 1,
    status: 'approved',
  })
}
