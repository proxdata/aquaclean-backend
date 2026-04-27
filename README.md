# 🔧 AquaClean — Backend

API REST em Node.js + Express + PostgreSQL.

## 🚀 Como rodar

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor (modo desenvolvimento)
npm run dev

# O servidor vai rodar em http://localhost:3001
```

## 📁 Estrutura

```
carwash-backend/
├── server.js          ← Arquivo principal
├── db.js              ← Conexão com banco + criação das tabelas
├── .env               ← Configurações (senha do banco, etc)
├── middleware/
│   └── auth.js        ← Validação do token JWT
└── routes/
    ├── auth.js        ← Login cliente e admin
    ├── clients.js     ← CRUD de clientes
    ├── washes.js      ← Registro de lavagens
    ├── plans.js       ← Listagem de planos
    └── stats.js       ← Estatísticas do admin
```

## 🔑 Autenticação

O sistema usa **JWT (Token)**. Após o login, o frontend recebe um token e deve enviá-lo em todas as requisições protegidas:

```
Authorization: Bearer <token>
```

## 📋 Rotas

| Método | Rota | Quem acessa |
|--------|------|------------|
| POST | /api/auth/client/login | Público |
| POST | /api/auth/admin/login | Público |
| GET | /api/plans | Público |
| POST | /api/clients | Público (cadastro) |
| GET | /api/clients | Admin |
| GET | /api/clients/me | Cliente logado |
| PATCH | /api/clients/:id/status | Admin |
| DELETE | /api/clients/:id | Admin |
| GET | /api/washes/mine | Cliente logado |
| GET | /api/washes | Admin |
| POST | /api/washes | Admin |
| GET | /api/stats | Admin |

## 🔐 Credenciais padrão

- **Admin:** senha `admin123`
- **Clientes:** login por e-mail (sem senha obrigatória inicialmente)
