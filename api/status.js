export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json')
  res.status(200).json({
    online: true,
    hostOnline: true,
    activeSessions: 0,
  })
}
