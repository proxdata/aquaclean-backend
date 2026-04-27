const router = require('express').Router()
const bcrypt = require('bcryptjs')
const { pool } = require('../db')
const auth = require('../middleware/auth')

// Listar todos os clientes (admin)
router.get('/', auth('admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, p.name as plan_name, p.price as plan_price, p.washes as plan_washes
      FROM clients c
      LEFT JOIN plans p ON c.plan_id = p.id
      ORDER BY c.id DESC
    `)
    res.json(result.rows.map(sanitize))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Buscar cliente logado
router.get('/me', auth('client'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, p.name as plan_name, p.price as plan_price, p.washes as plan_washes
      FROM clients c
      LEFT JOIN plans p ON c.plan_id = p.id
      WHERE c.id = $1
    `, [req.user.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Cliente não encontrado.' })
    res.json(sanitize(result.rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Cadastrar novo cliente (público)
router.post('/', async (req, res) => {
  const { name, email, phone, vehicle, plan_id, password } = req.body
  try {
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null
    const result = await pool.query(`
      INSERT INTO clients (name, email, phone, vehicle, plan_id, password)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [name, email, phone, vehicle, plan_id, hashedPassword])
    res.status(201).json(sanitize(result.rows[0]))
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'E-mail já cadastrado.' })
    res.status(500).json({ error: err.message })
  }
})

// Atualizar cliente (admin)
router.put('/:id', auth('admin'), async (req, res) => {
  const { name, phone, vehicle, plan_id, status } = req.body
  try {
    const result = await pool.query(`
      UPDATE clients SET name=$1, phone=$2, vehicle=$3, plan_id=$4, status=$5
      WHERE id=$6 RETURNING *
    `, [name, phone, vehicle, plan_id, status, req.params.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Cliente não encontrado.' })
    res.json(sanitize(result.rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Ativar/desativar cliente (admin)
router.patch('/:id/status', auth('admin'), async (req, res) => {
  const { status } = req.body
  try {
    const result = await pool.query(
      'UPDATE clients SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    )
    res.json(sanitize(result.rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Remover cliente (admin)
router.delete('/:id', auth('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM clients WHERE id=$1', [req.params.id])
    res.json({ message: 'Cliente removido.' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

function sanitize(c) {
  const { password, ...rest } = c
  return rest
}

module.exports = router
