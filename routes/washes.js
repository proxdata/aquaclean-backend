const router = require('express').Router()
const { pool } = require('../db')
const auth = require('../middleware/auth')

// Listar lavagens do cliente logado
router.get('/mine', auth('client'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM washes WHERE client_id=$1 ORDER BY date DESC, created_at DESC',
      [req.user.id]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Listar todas as lavagens (admin)
router.get('/', auth('admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT w.*, c.name as client_name, c.vehicle
      FROM washes w
      JOIN clients c ON w.client_id = c.id
      ORDER BY w.date DESC, w.created_at DESC
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Listar lavagens de um cliente específico (admin)
router.get('/client/:clientId', auth('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM washes WHERE client_id=$1 ORDER BY date DESC',
      [req.params.clientId]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Registrar lavagem (admin)
router.post('/', auth('admin'), async (req, res) => {
  const { client_id, type, attendant, notes } = req.body
  try {
    // Verifica se o cliente tem lavagens disponíveis
    const clientResult = await pool.query(`
      SELECT c.*, p.washes as plan_washes
      FROM clients c JOIN plans p ON c.plan_id = p.id
      WHERE c.id = $1
    `, [client_id])

    const client = clientResult.rows[0]
    if (!client) return res.status(404).json({ error: 'Cliente não encontrado.' })
    if (client.status !== 'active') return res.status(400).json({ error: 'Cliente com assinatura inativa.' })

    // Se não é ilimitado, verifica o limite
    if (client.plan_washes !== null && client.washes_used >= client.plan_washes) {
      return res.status(400).json({ error: 'Cliente atingiu o limite de lavagens do plano.' })
    }

    // Registra a lavagem e incrementa contador
    const wash = await pool.query(`
      INSERT INTO washes (client_id, type, attendant, notes)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [client_id, type, attendant, notes])

    await pool.query(
      'UPDATE clients SET washes_used = washes_used + 1 WHERE id = $1',
      [client_id]
    )

    res.status(201).json(wash.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
