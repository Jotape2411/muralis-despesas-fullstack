// tests/despesas.test.js
const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');

beforeEach(async () => {
  // Limpa as tabelas antes de cada teste (ordem importante devido às foreign keys)
  await db.query('DELETE FROM despesas');
  await db.query('DELETE FROM endereco');
  // Reseta sequências se necessário (opcional, mas ajuda a manter IDs consistentes)
  await db.query('ALTER SEQUENCE IF EXISTS despesas_id_seq RESTART WITH 1');
  await db.query('ALTER SEQUENCE IF EXISTS endereco_id_seq RESTART WITH 1');
});

afterAll(async () => {
  // Encerra conexão com o banco ao final da suíte
  await db.end();
});

describe('POST /api/despesas - Cadastro de despesas', () => {
  it('deve cadastrar uma despesa válida', async () => {
    const novaDespesa = {
      valor: 100.5,
      descricao: 'Supermercado',
      data_compra: '2025-11-01',
      id_tipo_pagamento: 2, // Débito
      id_categoria: 2, // Mercado
      uf: 'SP',
      municipio: 'São Paulo',
      bairro: 'Centro',
      logradouro: 'Rua Teste',
      numero: '123',
      complemento: 'Apto 45'
    };

    const response = await request(app)
      .post('/api/despesas')
      .send(novaDespesa);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('id');
    expect(typeof response.body.data.id).toBe('number');
  });

  it('deve rejeitar despesa com campos obrigatórios faltando', async () => {
    const novaDespesa = {
      valor: 50,
      // descricao faltando
      data_compra: '2025-11-02',
      id_tipo_pagamento: 1,
      id_categoria: 1,
      uf: 'SP',
      municipio: 'São Paulo',
      bairro: 'Centro',
      logradouro: 'Rua Teste',
      numero: '123'
    };

    const response = await request(app)
      .post('/api/despesas')
      .send(novaDespesa);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('ERR_VALIDACAO_CAMPOS_OBRIGATORIOS');
  });
});

describe('GET /api/despesas - Listagem de despesas', () => {
  it('deve listar apenas despesas do mês vigente e ativas', async () => {
    // Cria despesa do mês atual
    const despesaMesAtual = {
      valor: 80,
      descricao: 'Farmácia',
      data_compra: new Date().toISOString().slice(0, 10), // Data de hoje
      id_tipo_pagamento: 3, // Crédito
      id_categoria: 4, // Outros
      uf: 'SP',
      municipio: 'São Paulo',
      bairro: 'Centro',
      logradouro: 'Rua Teste',
      numero: '123'
    };

    // Cria despesa do mês passado
    const dataMesPassado = new Date();
    dataMesPassado.setMonth(dataMesPassado.getMonth() - 1);
    const despesaMesPassado = {
      valor: 60,
      descricao: 'Cinema',
      data_compra: dataMesPassado.toISOString().slice(0, 10),
      id_tipo_pagamento: 2, // Débito
      id_categoria: 3, // Lazer
      uf: 'SP',
      municipio: 'São Paulo',
      bairro: 'Centro',
      logradouro: 'Rua Teste',
      numero: '123'
    };

    await request(app).post('/api/despesas').send(despesaMesAtual);
    await request(app).post('/api/despesas').send(despesaMesPassado);

    const response = await request(app).get('/api/despesas');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('itens');
    expect(response.body.data).toHaveProperty('pagina');
    expect(response.body.data).toHaveProperty('tamanho');
    expect(response.body.data).toHaveProperty('total');

    const itens = response.body.data.itens;
    expect(Array.isArray(itens)).toBe(true);

    // Verifica que todas as despesas retornadas são do mês atual
    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();
    
    for (const despesa of itens) {
      const dataDespesa = new Date(despesa.data_compra);
      expect(dataDespesa.getMonth()).toBe(mesAtual);
      expect(dataDespesa.getFullYear()).toBe(anoAtual);
    }
  });

  it('não deve listar despesas deletadas logicamente', async () => {
    // Cria uma despesa
    const criarResponse = await request(app)
      .post('/api/despesas')
      .send({
        valor: 75,
        descricao: 'Posto de gasolina',
        data_compra: new Date().toISOString().slice(0, 10),
        id_tipo_pagamento: 3, // Crédito
        id_categoria: 1, // Transporte
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123'
      });

    const id = criarResponse.body.data.id;

    // Deleta logicamente
    await request(app).delete(`/api/despesas/${id}`);

    // Lista despesas
    const listarResponse = await request(app).get('/api/despesas');
    const itens = listarResponse.body.data.itens;

    // Verifica que a despesa deletada não aparece na lista
    const aindaExisteNaLista = itens.some(d => d.id === id);
    expect(aindaExisteNaLista).toBe(false);
  });
});

describe('PUT /api/despesas/:id - Edição de despesas', () => {
  it('deve editar uma despesa existente', async () => {
    // Cria uma despesa
    const criarResponse = await request(app)
      .post('/api/despesas')
      .send({
        valor: 120,
        descricao: 'Restaurante',
        data_compra: new Date().toISOString().slice(0, 10),
        id_tipo_pagamento: 4, // Pix
        id_categoria: 2, // Mercado
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123'
      });

    const id = criarResponse.body.data.id;

    // Edita a despesa
    const response = await request(app)
      .put(`/api/despesas/${id}`)
      .send({
        valor: 150,
        descricao: 'Restaurante (ajustado)',
        data_compra: new Date().toISOString().slice(0, 10),
        id_tipo_pagamento: 4, // Pix
        id_categoria: 2, // Mercado
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste Atualizada',
        numero: '456'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('id');
    expect(response.body.data.id).toBe(id);

    // Verifica na listagem
    const listarResponse = await request(app).get('/api/despesas');
    const itens = listarResponse.body.data.itens;
    const despesaEditada = itens.find(d => d.id === id);

    expect(despesaEditada).toBeDefined();
    expect(parseFloat(despesaEditada.valor)).toBe(150);
    expect(despesaEditada.descricao).toBe('Restaurante (ajustado)');
  });

  it('deve retornar erro ao editar ID inexistente', async () => {
    const response = await request(app)
      .put('/api/despesas/999999')
      .send({
        valor: 200,
        descricao: 'Teste',
        data_compra: new Date().toISOString().slice(0, 10),
        id_tipo_pagamento: 4, // Pix
        id_categoria: 2, // Mercado
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123'
      });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('DESPESA_NAO_ENCONTRADA');
  });

  it('deve retornar erro ao editar com ID inválido', async () => {
    const response = await request(app)
      .put('/api/despesas/abc')
      .send({
        valor: 200,
        descricao: 'Teste',
        data_compra: new Date().toISOString().slice(0, 10),
        id_tipo_pagamento: 4,
        id_categoria: 2,
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123'
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('ERR_ID_INVALIDO');
  });
});

describe('DELETE /api/despesas/:id - Deleção lógica', () => {
  it('deve realizar deleção lógica: não listar a despesa após delete', async () => {
    // Cria uma despesa
    const criarResponse = await request(app)
      .post('/api/despesas')
      .send({
        valor: 75,
        descricao: 'Posto de gasolina',
        data_compra: new Date().toISOString().slice(0, 10),
        id_tipo_pagamento: 3, // Crédito
        id_categoria: 1, // Transporte
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123'
      });

    const id = criarResponse.body.data.id;

    // Deleta logicamente
    const deletarResponse = await request(app).delete(`/api/despesas/${id}`);

    expect(deletarResponse.status).toBe(200);
    expect(deletarResponse.body.success).toBe(true);
    expect(deletarResponse.body.data).toHaveProperty('id');
    expect(deletarResponse.body.data.id).toBe(id);

    // Verifica que não aparece mais na listagem
    const listarResponse = await request(app).get('/api/despesas');
    const itens = listarResponse.body.data.itens;

    const aindaExisteNaLista = itens.some(d => d.id === id);
    expect(aindaExisteNaLista).toBe(false);
  });

  it('deve manter o registro no banco com deletado = true após deleção lógica', async () => {
    // Cria uma despesa
    const criarResponse = await request(app)
      .post('/api/despesas')
      .send({
        valor: 60,
        descricao: 'Livraria',
        data_compra: new Date().toISOString().slice(0, 10),
        id_tipo_pagamento: 1, // Dinheiro
        id_categoria: 4, // Outros
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123'
      });

    const id = criarResponse.body.data.id;

    // Deleta logicamente
    await request(app).delete(`/api/despesas/${id}`);

    // Verifica no banco que o registro ainda existe com deletado = true
    const resultado = await db.query('SELECT deletado FROM despesas WHERE id = $1', [id]);

    expect(resultado.rows.length).toBe(1);
    expect(resultado.rows[0].deletado).toBe(true);
  });

  it('deve retornar erro ao deletar ID inexistente', async () => {
    const response = await request(app).delete('/api/despesas/999999');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('ERR_DESPESA_NAO_ENCONTRADA');
  });

  it('deve retornar erro ao deletar com ID inválido', async () => {
    const response = await request(app).delete('/api/despesas/abc');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('ERR_ID_INVALIDO');
  });
});

