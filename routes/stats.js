const router = require('express').Router()
const { pool } = require('../db')
const auth = require('../middleware/auth')

router.get('/', auth('admin'), async (req, res) => {
  try {
    const [total, active, totalWashes, monthWashes, revenue, byPlan] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM clients'),
      pool.query("SELECT COUNT(*) FROM clients WHERE status='active'"),
      pool.query('SELECT COUNT(*) FROM washes'),
      pool.query(`SELECT COUNT(*) FROM washes WHERE date >= date_trunc('month', CURRENT_DATE)`),
      pool.query(`SELECT COALESCE(SUM(p.price),0) as total FROM clients c JOIN plans p ON c.plan_id=p.id WHERE c.status='active'`),
      pool.query(`
        SELECT p.id, p.name, p.price, COUNT(c.id) as count
        FROM plans p
        LEFT JOIN clients c ON c.plan_id=p.id AND c.status='active'
        GROUP BY p.id, p.name, p.price
        ORDER BY p.price ASC
      `)
    ])

    res.json({
      totalClients: parseInt(total.rows[0].count),
      activeClients: parseInt(active.rows[0].count),
      totalWashes: parseInt(totalWashes.rows[0].count),
      monthWashes: parseInt(monthWashes.rows[0].count),
      revenue: parseFloat(revenue.rows[0].total),
      byPlan: byPlan.rows,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
