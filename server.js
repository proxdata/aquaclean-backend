require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { setupDatabase } = require('./db')

const app = express()

// Middlewares
app.use(cors({ origin: ['http://localhost:5173', 'https://aquaclean-app.netlify.app'] }))
app.use(express.json())

// Rotas
app.use('/api/auth',    require('./routes/auth'))
app.use('/api/clients', require('./routes/clients'))
app.use('/api/washes',  require('./routes/washes'))
app.use('/api/plans',   require('./routes/plans'))
app.use('/api/stats',   require('./routes/stats'))

// Rota de health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }))

// Inicia o servidor
const PORT = process.env.PORT || 3001
setupDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`)
    console.log(`📋 Rotas disponíveis:`)
    console.log(`   POST /api/auth/client/login`)
    console.log(`   POST /api/auth/admin/login`)
    console.log(`   GET  /api/plans`)
    console.log(`   POST /api/clients`)
    console.log(`   GET  /api/clients (admin)`)
    console.log(`   GET  /api/clients/me (cliente)`)
    console.log(`   GET  /api/washes/mine (cliente)`)
    console.log(`   POST /api/washes (admin)`)
    console.log(`   GET  /api/stats (admin)`)
  })
})
