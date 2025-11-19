const express = require('express');
const db = require('../db');

const router = express.Router();

/**
 * Função auxiliar para validar o corpo (body) da requisição de despesa.
 */
function validarDespesa(body) {
  const erros = [];

  // Campos obrigatórios principais
  if (!body.valor) {
    erros.push('Campo "valor" é obrigatório.');
  }
  if (!body.descricao) {
    erros.push('Campo "descricao" é obrigatório.');
  }
  if (!body.data_compra) {
    erros.push('Campo "data_compra" é obrigatório.');
  }
  if (!body.id_tipo_pagamento) {
    erros.push('Campo "id_tipo_pagamento" é obrigatório.');
  }
  if (!body.id_categoria) {
    erros.push('Campo "id_categoria" é obrigatório.');
  }

  // Campos de endereço
  if (!body.uf) {
    erros.push('Campo "uf" é obrigatório.');
  }
  if (!body.municipio) {
    erros.push('Campo "municipio" é obrigatório.');
  }
  if (!body.bairro) {
    erros.push('Campo "bairro" é obrigatório.');
  }
  if (!body.logradouro) {
    erros.push('Campo "logradouro" é obrigatório.');
  }
  if (!body.numero) {
    erros.push('Campo "numero" é obrigatório.');
  }

  if (erros.length > 0) {
    return {
      valido: false,
      erros
    };
  }

  return {
    valido: true,
    erros: []
  };
}

/**
 * POST /api/despesas
 * Cadastrar nova despesa.
 */
router.post('/', async (req, res) => {
  const body = req.body;
  const resultadoValidacao = validarDespesa(body);

  if (!resultadoValidacao.valido) {
    return res.json({
      error: 'ERR_VALIDACAO_CAMPOS_OBRIGATORIOS',
      success: false,
      detalhes: resultadoValidacao.erros
    });
  }

  const valor = parseFloat(body.valor);
  const dataCompra = body.data_compra;
  const descricao = body.descricao;
  const idTipoPagamento = parseInt(body.id_tipo_pagamento, 10);
  const idCategoria = parseInt(body.id_categoria, 10);

  const uf = body.uf;
  const municipio = body.municipio;
  const bairro = body.bairro;
  const logradouro = body.logradouro;
  const numero = body.numero;
  const complemento = body.complemento || null;

  try {
    // Primeiro insere o endereço
    const resultadoEndereco = await db.query(
      `
      INSERT INTO endereco (uf, municipio, bairro, logradouro, numero, complemento)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
      `,
      [uf, municipio, bairro, logradouro, numero, complemento]
    );

    const idLocal = resultadoEndereco.rows[0].id;

    // Depois insere a despesa
    const resultadoDespesa = await db.query(
      `
      INSERT INTO despesas (valor, data_compra, descricao, id_tipo_pagamento, id_categoria, id_local)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
      `,
      [valor, dataCompra, descricao, idTipoPagamento, idCategoria, idLocal]
    );

    const idDespesa = resultadoDespesa.rows[0].id;

    return res.json({
      data: {
        id: idDespesa
      },
      success: true
    });
  } catch (err) {
    console.error('Erro ao cadastrar despesa:', err);
    return res.json({
      error: 'ERR_CADASTRO_DESPESA',
      success: false
    });
  }
});

/**
 * GET /api/despesas
 * Listar despesas do mês vigente com paginação.
 * Query params: ?pagina=1&tamanho=10
 */
router.get('/', async (req, res) => {
  try {
    // Paginacao
    const pagina = parseInt(req.query.pagina || '1', 10);
    const tamanho = parseInt(req.query.tamanho || '10', 10);

    if (
      isNaN(pagina) || pagina < 1 ||
      isNaN(tamanho) || tamanho < 1 || tamanho > 100
    ) {
      return res.json({
        error: 'ERR_PAGINACAO_INVALIDA',
        success: false
      });
    }
    const offset = (pagina - 1) * tamanho;

    // TOTAL de registros para esse mês (sem deletados)
    const countResult = await db.query(
      `
      SELECT COUNT(*) AS total
      FROM despesas d
      WHERE d.deletado = FALSE
        AND date_trunc('month', d.data_compra) = date_trunc('month', CURRENT_DATE)
      `,
      []
    );

    const total = parseInt(countResult.rows[0].total, 10);

    // Consulta paginada, juntando com tabelas relacionadas
    const listaResult = await db.query(
      `
      SELECT
        d.id,
        d.valor,
        d.data_compra,
        d.descricao,
        tp.tipo AS tipo_pagamento,
        c.nome AS categoria,
        e.uf,
        e.municipio,
        e.bairro,
        e.logradouro,
        e.numero,
        e.complemento
      FROM despesas d
      JOIN tipos_pagamento tp ON tp.id = d.id_tipo_pagamento
      JOIN categorias c       ON c.id  = d.id_categoria
      JOIN endereco e         ON e.id  = d.id_local
      WHERE d.deletado = FALSE
        AND date_trunc('month', d.data_compra) = date_trunc('month', CURRENT_DATE)
      ORDER BY d.data_compra DESC
      LIMIT $1 OFFSET $2
      `,
      [tamanho, offset]
    );

    const itens = listaResult.rows.map(row => ({
      id: row.id,
      valor: row.valor,
      descricao: row.descricao,
      data_compra: row.data_compra,
      tipo_pagamento: row.tipo_pagamento,
      categoria: row.categoria,
      endereco: {
        uf: row.uf,
        municipio: row.municipio,
        bairro: row.bairro,
        logradouro: row.logradouro,
        numero: row.numero,
        complemento: row.complemento
      }
    }));

    return res.json({
      data: {
        itens,
        pagina,
        tamanho,
        total
      },
      success: true
    });
  } catch (err) {
    console.error('Erro ao listar despesas:', err);
    return res.json({
      error: 'ERR_LISTAGEM_DESPESAS',
      success: false
    });
  }
});

/**
 * PUT /api/despesas/:id
 * Editar uma despesa existente.
 */
router.put('/:id', async (req, res) => {
  const idDespesa = parseInt(req.params.id, 10);

  if (isNaN(idDespesa) || idDespesa <= 0) {
    return res.status(400).json({
      error: 'ERR_ID_INVALIDO',
      success: false
    });
  }

  const body = req.body;
  const resultadoValidacao = validarDespesa(body);

  if (!resultadoValidacao.valido) {
    return res.status(400).json({
      error: 'ERR_VALIDACAO_CAMPOS_OBRIGATORIOS',
      success: false,
      detalhes: resultadoValidacao.erros
    });
  }

  const valor = parseFloat(body.valor);
  const dataCompra = body.data_compra;
  const descricao = body.descricao;
  const idTipoPagamento = parseInt(body.id_tipo_pagamento, 10);
  const idCategoria = parseInt(body.id_categoria, 10);

  const uf = body.uf;
  const municipio = body.municipio;
  const bairro = body.bairro;
  const logradouro = body.logradouro;
  const numero = body.numero;
  const complemento = body.complemento || null;

  try {
    const despesaResult = await db.query(
      `
      SELECT id_local
      FROM despesas
      WHERE id = $1
        AND deletado = FALSE
      `,
      [idDespesa]
    );

    if (despesaResult.rowCount === 0) {
      return res.status(404).json({
        error: 'DESPESA_NAO_ENCONTRADA',
        success: false
      });
    }

    const idLocal = despesaResult.rows[0].id_local;

    await db.query(
      `
      UPDATE despesas
      SET valor = $1,
          data_compra = $2,
          descricao = $3,
          id_tipo_pagamento = $4,
          id_categoria = $5
      WHERE id = $6
      `,
      [valor, dataCompra, descricao, idTipoPagamento, idCategoria, idDespesa]
    );

    await db.query(
      `
      UPDATE endereco
      SET uf = $1,
          municipio = $2,
          bairro = $3,
          logradouro = $4,
          numero = $5,
          complemento = $6
      WHERE id = $7
      `,
      [uf, municipio, bairro, logradouro, numero, complemento, idLocal]
    );

    const detalheResult = await db.query(
      `
      SELECT
        d.id,
        d.valor,
        d.data_compra,
        d.descricao,
        tp.tipo AS tipo_pagamento,
        c.nome AS categoria,
        e.uf,
        e.municipio,
        e.bairro,
        e.logradouro,
        e.numero,
        e.complemento
      FROM despesas d
      JOIN tipos_pagamento tp ON tp.id = d.id_tipo_pagamento
      JOIN categorias c       ON c.id  = d.id_categoria
      JOIN endereco e         ON e.id  = d.id_local
      WHERE d.id = $1
      `,
      [idDespesa]
    );

    if (detalheResult.rowCount === 0) {
      return res.status(404).json({
        error: 'DESPESA_NAO_ENCONTRADA',
        success: false
      });
    }

    const row = detalheResult.rows[0];

    const despesaFormatada = {
      id: row.id,
      valor: row.valor,
      descricao: row.descricao,
      data_compra: row.data_compra,
      tipo_pagamento: row.tipo_pagamento,
      categoria: row.categoria,
      endereco: {
        uf: row.uf,
        municipio: row.municipio,
        bairro: row.bairro,
        logradouro: row.logradouro,
        numero: row.numero,
        complemento: row.complemento
      }
    };

    return res.json({
      data: despesaFormatada,
      success: true
    });
  } catch (err) {
    console.error('Erro ao editar despesa:', err);
    return res.status(500).json({
      error: 'ERR_EDITAR_DESPESA',
      success: false
    });
  }
});

/**
 * DELETE /api/despesas/:id
 * Exclusão LÓGICA da despesa (marca deletado = TRUE).
 */
router.delete('/:id', async (req, res) => {
  const idDespesa = parseInt(req.params.id, 10);

  if (isNaN(idDespesa) || idDespesa <= 0) {
    return res.json({
      error: 'ERR_ID_INVALIDO',
      success: false
    });
  }

  try {
    // 1) Verifica se a despesa existe e não está deletada
    const despesaResult = await db.query(
      `
      SELECT id
      FROM despesas
      WHERE id = $1
        AND deletado = FALSE
      `,
      [idDespesa]
    );

    if (despesaResult.rowCount === 0) {
      return res.json({
        error: 'ERR_DESPESA_NAO_ENCONTRADA',
        success: false
      });
    }

    // 2) Marca como deletado
    await db.query(
      `
      UPDATE despesas
      SET deletado = TRUE
      WHERE id = $1
      `,
      [idDespesa]
    );

    return res.json({
      data: {
        id: idDespesa
      },
      success: true
    });
  } catch (err) {
    console.error('Erro ao excluir despesa:', err);
    return res.json({
      error: 'ERR_EXCLUSAO_DESPESA',
      success: false
    });
  }
});

module.exports = router;
