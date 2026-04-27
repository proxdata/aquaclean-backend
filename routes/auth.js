const router = require('express').Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { pool } = require('../db')

// Login do cliente (e-mail + senha)
router.post('/client/login', async (req, res) => {
  const { email, password } = req.body
  try {
    const result = await pool.query('SELECT * FROM clients WHERE email = $1', [email])
    const client = result.rows[0]

    if (!client) return res.status(401).json({ error: 'E-mail não encontrado.' })
    if (client.status !== 'active') return res.status(401).json({ error: 'Assinatura inativa.' })
    if (!client.password) return res.status(401).json({ error: 'Cadastro sem senha. Fale com o administrador.' })

    const ok = await bcrypt.compare(password, client.password)
    if (!ok) return res.status(401).json({ error: 'Senha incorreta.' })

    const token = jwt.sign({ id: client.id, role: 'client' }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, client: sanitizeClient(client) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Login do admin
router.post('/admin/login', async (req, res) => {
  const { password } = req.body
  try {
    const result = await pool.query('SELECT * FROM admins WHERE username = $1', ['admin'])
    const admin = result.rows[0]
    if (!admin) return res.status(401).json({ error: 'Admin não encontrado.' })

    const ok = await bcrypt.compare(password, admin.password)
    if (!ok) return res.status(401).json({ error: 'Senha incorreta.' })

    const token = jwt.sign({ id: admin.id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1d' })
    res.json({ token })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

function sanitizeClient(c) {
  const { password, ...rest } = c
  return rest
}

module.exports = router