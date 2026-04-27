const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
})

// Cria as tabelas se não existirem
async function setupDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS plans (
        id VARCHAR(20) PRIMARY KEY,
        name VARCHAR(50) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        washes INTEGER, -- NULL = ilimitado
        description TEXT
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20),
        vehicle VARCHAR(100),
        plan_id VARCHAR(20) REFERENCES plans(id),
        status VARCHAR(20) DEFAULT 'active',
        join_date DATE DEFAULT CURRENT_DATE,
        washes_used INTEGER DEFAULT 0,
        password VARCHAR(200)
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS washes (
        id SERIAL PRIMARY KEY,
        client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
        date DATE DEFAULT CURRENT_DATE,
        type VARCHAR(50),
        attendant VARCHAR(50),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(200) NOT NULL
      );
    `)

    // Insere os planos padrão se não existirem
    await pool.query(`
      INSERT INTO plans (id, name, price, washes, description) VALUES
        ('basic',    'Basic',    49.90,  1,    'Ideal para quem usa pouco o carro'),
        ('standard', 'Standard', 129.90, 4,    'O equilíbrio perfeito para o dia a dia'),
        ('premium',  'Premium',  249.90, NULL, 'Sem limites para quem exige o melhor')
      ON CONFLICT (id) DO NOTHING;
    `)

    // Cria admin padrão se não existir
    const bcrypt = require('bcryptjs')
    const hash = await bcrypt.hash('admin123', 10)
    await pool.query(`
      INSERT INTO admins (username, password) VALUES ('admin', $1)
      ON CONFLICT (username) DO NOTHING;
    `, [hash])

    console.log('✅ Banco de dados configurado com sucesso!')
  } catch (err) {
    console.error('❌ Erro ao configurar banco de dados:', err.message)
    process.exit(1)
  }
}

module.exports = { pool, setupDatabase }
