# API de Despesas - Backend

API REST em Node.js + Express + PostgreSQL para controle de despesas.

## Configuração

### Instalação de dependências

```bash
npm install
```

### Configuração do banco de dados

Configure as variáveis de ambiente ou ajuste o arquivo `src/db.js` com as credenciais do seu banco PostgreSQL.

Para desenvolvimento:
- Database: `muralis_despesas`

Para testes:
- Database: `muralis_despesas_test`

Você pode configurar via variáveis de ambiente:
```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_USER=postgres
export DB_PASSWORD=sua_senha
export DB_NAME=muralis_despesas  # ou muralis_despesas_test para testes
```

## Executando a aplicação

```bash
npm start
```

O servidor estará disponível em `http://localhost:3000`

## Testes

### Configuração do banco de testes

Antes de rodar os testes, certifique-se de que:

1. O banco de dados de teste existe:
```sql
CREATE DATABASE muralis_despesas_test;
```

2. O banco de teste tem a mesma estrutura do banco de desenvolvimento (mesmas tabelas: `despesas`, `endereco`, `tipos_pagamento`, `categorias`).

3. As variáveis de ambiente estão configuradas para apontar para o banco de teste quando `NODE_ENV=test`.

### Executando os testes

```bash
npm test
```

Os testes são executados automaticamente com `NODE_ENV=test`, que configura o banco de dados para usar `muralis_despesas_test`.

### Cobertura de testes

A suíte de testes cobre as seguintes operações da API:

#### 1. Cadastro de despesas (POST /api/despesas)
- ✅ Cadastro bem-sucedido de despesa válida
- ✅ Rejeição de despesa com campos obrigatórios faltando

#### 2. Listagem de despesas (GET /api/despesas)
- ✅ Listagem apenas de despesas do mês vigente
- ✅ Exclusão de despesas deletadas logicamente da listagem

#### 3. Edição de despesas (PUT /api/despesas/:id)
- ✅ Edição bem-sucedida de despesa existente
- ✅ Retorno de erro ao editar ID inexistente
- ✅ Retorno de erro ao editar com ID inválido

#### 4. Deleção lógica (DELETE /api/despesas/:id)
- ✅ Deleção lógica: despesa não aparece mais na listagem
- ✅ Verificação no banco: registro mantido com `deletado = true`
- ✅ Retorno de erro ao deletar ID inexistente
- ✅ Retorno de erro ao deletar com ID inválido

### Estrutura dos testes

Os testes estão organizados em `tests/despesas.test.js` e utilizam:
- **Jest** como framework de testes
- **Supertest** para testes de integração da API
- **beforeEach**: Limpa as tabelas antes de cada teste
- **afterAll**: Encerra conexões com o banco ao final da suíte

### Formato de resposta da API

#### Sucesso:
```json
{
  "data": { ... },
  "success": true
}
```

#### Erro:
```json
{
  "error": "CODIGO_DE_ERRO",
  "success": false
}
```

## Estrutura do projeto

```
backend/
├── src/
│   ├── app.js          # Configuração do Express (exportável)
│   ├── server.js       # Inicialização do servidor
│   ├── db.js           # Configuração do banco de dados
│   └── routes/
│       └── despesas.js # Rotas da API de despesas
├── tests/
│   └── despesas.test.js # Testes automatizados
├── jest.config.cjs     # Configuração do Jest
└── package.json
```

