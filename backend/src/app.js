// Importa o express
const express = require('express');
const cors = require('cors');
const db = require('./db');
const despesasRouter = require('./routes/despesas');

// Cria a aplicação express
const app = express();

// Configura CORS para permitir requisições do frontend
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Middleware para permitir JSON no corpo das requisições
app.use(express.json());

// Rota base para as DESPESAS
app.use('/api/despesas', despesasRouter);

// Rota de teste para ver se a API está de pé
app.get('/api/health', (req, res) => {
  res.json({
    data: 'ok',
    success: true
  });
});

// Rota para testar conexão com o banco de dados
app.get('/api/db-health', async (req, res) => {
  try {
    // Faz uma consulta simples: COUNT(*) em despesas
    const result = await db.query('SELECT COUNT(*) AS total FROM despesas', []);
    
    res.json({
      data: {
        total_despesas: parseInt(result.rows[0].total, 10)
      },
      success: true
    });
  } catch (err) {
    console.error('Erro ao conectar no banco:', err);
    res.json({
      error: 'ERR_CONEXAO_BANCO',
      success: false
    });
  }
});

module.exports = app;

