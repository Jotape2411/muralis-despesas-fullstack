import React, { useEffect, useState } from 'react';

function ExpensesTable({ onRegisterReload, onEdit, onDelete }) {
  // Estado para guardar os itens de despesa
  const [itens, setItens] = useState([]);
  // Estado para paginação
  const [pagina, setPagina] = useState(1);
  const [tamanho] = useState(10); // tamanho fixo por enquanto
  const [total, setTotal] = useState(0);
  // Estado para saber se está carregando
  const [carregando, setCarregando] = useState(false);
  // Estado para erro simples
  const [erro, setErro] = useState(null);

  // Função que busca as despesas na API
  async function carregarDespesas(paginaAtual) {
    try {
      setCarregando(true);
      setErro(null);

      const url = `http://localhost:3000/api/despesas?pagina=${paginaAtual}&tamanho=${tamanho}`;

      const resposta = await fetch(url);

      // Verifica se a resposta HTTP está OK
      if (!resposta.ok) {
        setErro('Erro de comunicação com a API.');
        setItens([]);
        setTotal(0);
        setCarregando(false);
        return;
      }

      const json = await resposta.json();

      // Se a resposta foi bem-sucedida (HTTP 200), processa os dados
      if (json.success) {
        // Limpa qualquer erro anterior
        setErro(null);
        // Atualiza os dados
        setItens(json.data.itens || []);
        setPagina(json.data.pagina || paginaAtual);
        setTotal(json.data.total || 0);
      } else {
        // Só define erro se success for false (erro retornado pela API)
        setErro(json.error || 'Erro ao carregar despesas.');
        setItens([]);
        setTotal(0);
      }
    } catch (e) {
      console.error('Erro na requisição:', e);
      setErro('Erro de comunicação com a API.');
      setItens([]);
      setTotal(0);
    } finally {
      setCarregando(false);
    }
  }
  // Quando o componente montar, registra a função carregarDespesas
  // no componente pai (App), se onRegisterReload foi fornecido.
  // Isso permite que o App peça para recarregar a lista.
  React.useEffect(() => {
    if (typeof onRegisterReload === 'function') {
      onRegisterReload(() => carregarDespesas(1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onRegisterReload]);

  // useEffect = executa quando o componente é montado
  // Aqui, vamos carregar a página 1 ao abrir a tela
  useEffect(() => {
    carregarDespesas(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cálculo simples do número de páginas
  const totalPaginas = Math.ceil(total / tamanho) || 1;

  function irParaPaginaAnterior() {
    if (pagina > 1) {
      const novaPagina = pagina - 1;
      carregarDespesas(novaPagina);
    }
  }

  function irParaProximaPagina() {
    if (pagina < totalPaginas) {
      const novaPagina = pagina + 1;
      carregarDespesas(novaPagina);
    }
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <h2>Despesas do mês vigente</h2>

      {carregando ? (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <p>Carregando despesas...</p>
        </div>
      ) : erro ? (
        // Caso de erro: mostra apenas a mensagem de erro
        <div style={{ color: '#d32f2f', marginBottom: '10px', padding: '12px', backgroundColor: '#ffebee', borderRadius: '4px', border: '1px solid #ffcdd2' }}>
          <strong>Erro:</strong> {erro}
        </div>
      ) : itens.length === 0 ? (
        // Caso sem erro mas sem dados: mostra apenas a mensagem de lista vazia
        <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
          <p>Nenhuma despesa encontrada para o mês atual.</p>
        </div>
      ) : (
        // Caso com dados: mostra tabela e paginação
        <>
          <div style={{ overflowX: 'auto', marginBottom: '10px' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: '800px'
              }}
            >
            <thead>
              <tr style={{ backgroundColor: '#00418f', color: '#fff' }}>
                <th style={{ border: '1px solid #ccc', padding: '8px' }}>Valor</th>
                <th style={{ border: '1px solid #ccc', padding: '8px' }}>Descrição</th>
                <th style={{ border: '1px solid #ccc', padding: '8px' }}>Data</th>
                <th style={{ border: '1px solid #ccc', padding: '8px' }}>Tipo Pagamento</th>
                <th style={{ border: '1px solid #ccc', padding: '8px' }}>Categoria</th>
                <th style={{ border: '1px solid #ccc', padding: '8px' }}>Endereço</th>
                <th style={{ border: '1px solid #ccc', padding: '8px' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item) => {
                // Formatar a data de forma simples (YYYY-MM-DD)
                const dataObj = new Date(item.data_compra);
                const dataFormatada = isNaN(dataObj.getTime())
                  ? item.data_compra
                  : dataObj.toISOString().slice(0, 10);

                // Formatar valor como moeda brasileira
                const valorNum = typeof item.valor === 'number' 
                  ? item.valor 
                  : parseFloat(item.valor) || 0;
                const valorFormatado = `R$ ${valorNum.toFixed(2).replace('.', ',')}`;

                // Concatenar endereço completo
                const enderecoCompleto = [
                  item.endereco.logradouro,
                  item.endereco.numero,
                  item.endereco.bairro,
                  item.endereco.municipio,
                  item.endereco.uf
                ].filter(Boolean).join(', ') + (item.endereco.complemento ? ` - ${item.endereco.complemento}` : '');

                return (
                  <tr key={item.id}>
                    <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                      {valorFormatado}
                    </td>
                    <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                      {item.descricao}
                    </td>
                    <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                      {dataFormatada}
                    </td>
                    <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                      {item.tipo_pagamento}
                    </td>
                    <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                      {item.categoria}
                    </td>
                    <td style={{ border: '1px solid #ccc', padding: '8px', maxWidth: '300px', wordWrap: 'break-word' }}>
                      {enderecoCompleto}
                    </td>
                    <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => onEdit && onEdit(item)}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#00418f',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => onDelete && onDelete(item.id)}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#dc3545',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>

          {/* Controles de paginação - só aparece quando há dados */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginTop: '20px' }}>
            <button
              onClick={irParaPaginaAnterior}
              disabled={pagina <= 1}
            >
              Anterior
            </button>
            <span>
              Página {pagina} de {totalPaginas}
            </span>
            <button
              onClick={irParaProximaPagina}
              disabled={pagina >= totalPaginas}
            >
              Próxima
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default ExpensesTable;
