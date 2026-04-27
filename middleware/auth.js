const jwt = require('jsonwebtoken')

function authMiddleware(role) {
  return (req, res, next) => {
    const auth = req.headers.authorization
    if (!auth || !auth.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token não fornecido.' })
    }
    const token = auth.split(' ')[1]
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET)
      if (role && payload.role !== role) {
        return res.status(403).json({ error: 'Acesso negado.' })
      }
      req.user = payload
      next()
    } catch {
      return res.status(401).json({ error: 'Token inválido ou expirado.' })
    }
  }
}

module.exports = authMiddleware
