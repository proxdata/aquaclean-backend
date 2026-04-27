const router = require('express').Router()
const { pool } = require('../db')

// Listar todos os planos (público)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM plans ORDER BY price ASC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
