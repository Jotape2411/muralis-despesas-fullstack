const { Pool } = require('pg');

/**
 * Aqui configuramos a conexão com o PostgreSQL.
 * Pool = "piscina" de conexões: mantém algumas abertas para reusar.
 */
let pool;

if (process.env.NODE_ENV === 'test') {
  // Configuração para testes
  pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'artemisiazapata',
    database: process.env.DB_NAME || 'muralis_despesas_test'
  });
} else {
  // Configuração para desenvolvimento/produção
  pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'artemisiazapata',
    database: process.env.DB_NAME || 'muralis_despesas'
  });
}

/**
 * Função auxiliar para executar queries.
 * Uso: const resultado = await db.query('SELECT * FROM despesas', []);
 */
const query = async (text, params) => {
  return await pool.query(text, params);
};

// Função para encerrar conexões (útil para testes)
const end = async () => {
  await pool.end();
};

// Exporta o pool, a função query e end
module.exports = {
  pool,
  query,
  end
};
