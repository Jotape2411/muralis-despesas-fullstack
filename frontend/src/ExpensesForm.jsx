import React, { useState, useEffect } from 'react';

function ExpenseForm({ editingExpense, onSaved, onCancelEdit }) {
  // Estados para cada campo do formulário
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataCompra, setDataCompra] = useState('');
  const [idTipoPagamento, setIdTipoPagamento] = useState('1'); // default
  const [idCategoria, setIdCategoria] = useState('1'); // default

  const [cep, setCep] = useState('');
  const [uf, setUf] = useState('SP');
  const [municipio, setMunicipio] = useState('São Paulo');
  const [bairro, setBairro] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [erroCep, setErroCep] = useState(null);
  const [sucesso, setSucesso] = useState(null);
  const [buscandoCep, setBuscandoCep] = useState(false);
  
  // Estados para controlar quais campos estão bloqueados (preenchidos automaticamente)
  const [camposBloqueados, setCamposBloqueados] = useState({
    uf: false,
    municipio: false,
    bairro: false,
    logradouro: false
  });

  // Função auxiliar para mapear nome de tipo de pagamento para ID
  function getTipoPagamentoId(nome) {
    const map = {
      'Dinheiro': '1',
      'Débito': '2',
      'Crédito': '3',
      'Pix': '4'
    };
    return map[nome] || '1';
  }

  // Função auxiliar para mapear nome de categoria para ID
  function getCategoriaId(nome) {
    const map = {
      'Mercado': '2',
      'Transporte': '1',
      'Lazer': '3',
      'Outros': '4'
    };
    return map[nome] || '1';
  }

  // Quando receber uma despesa para editar, preenche os campos
  useEffect(() => {
    if (editingExpense) {
      setValor(editingExpense.valor || '');
      setDescricao(editingExpense.descricao || '');
      // Formata a data para o formato do input date (YYYY-MM-DD)
      if (editingExpense.data_compra) {
        const dataObj = new Date(editingExpense.data_compra);
        if (!isNaN(dataObj.getTime())) {
          setDataCompra(dataObj.toISOString().slice(0, 10));
        }
      }
      // Mapeia os nomes para IDs
      if (editingExpense.tipo_pagamento) {
        setIdTipoPagamento(getTipoPagamentoId(editingExpense.tipo_pagamento));
      }
      if (editingExpense.categoria) {
        setIdCategoria(getCategoriaId(editingExpense.categoria));
      }
      
      if (editingExpense.endereco) {
        setUf(editingExpense.endereco.uf || '');
        setMunicipio(editingExpense.endereco.municipio || '');
        setBairro(editingExpense.endereco.bairro || '');
        setLogradouro(editingExpense.endereco.logradouro || '');
        setNumero(editingExpense.endereco.numero || '');
        setComplemento(editingExpense.endereco.complemento || '');
      }
      // Ao editar, os campos não estão bloqueados (podem ser editados)
      setCamposBloqueados({
        uf: false,
        municipio: false,
        bairro: false,
        logradouro: false
      });
    } else {
      // Limpa os campos quando não está editando
      setValor('');
      setDescricao('');
      setDataCompra('');
      setCep('');
      setUf('SP');
      setMunicipio('São Paulo');
      setBairro('');
      setLogradouro('');
      setNumero('');
      setComplemento('');
      // Desbloqueia todos os campos
      setCamposBloqueados({
        uf: false,
        municipio: false,
        bairro: false,
        logradouro: false
      });
    }
    setErroCep(null);
  }, [editingExpense]);

  // Função para buscar CEP via API ViaCEP
  async function buscarCep(cepValue) {
    // Remove caracteres não numéricos
    const cepLimpo = cepValue.replace(/\D/g, '');
    
    if (cepLimpo.length !== 8) {
      setErroCep('CEP deve ter 8 dígitos.');
      // Desbloqueia campos em caso de CEP inválido
      setCamposBloqueados({
        uf: false,
        municipio: false,
        bairro: false,
        logradouro: false
      });
      return;
    }

    try {
      setBuscandoCep(true);
      setErroCep(null);
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await resposta.json();

      if (!dados.erro && dados.cep) {
        // Preenche os campos automaticamente
        setLogradouro(dados.logradouro || '');
        setBairro(dados.bairro || '');
        setMunicipio(dados.localidade || '');
        setUf(dados.uf || '');
        
        // Bloqueia os campos que foram preenchidos automaticamente
        setCamposBloqueados({
          uf: !!dados.uf,
          municipio: !!dados.localidade,
          bairro: !!dados.bairro,
          logradouro: !!dados.logradouro
        });
        
        setErroCep(null);
      } else {
        setErroCep('CEP_INVALIDO');
        // Desbloqueia campos para permitir edição manual
        setCamposBloqueados({
          uf: false,
          municipio: false,
          bairro: false,
          logradouro: false
        });
      }
    } catch (e) {
      console.error('Erro ao buscar CEP:', e);
      setErroCep('Erro ao buscar CEP. Tente novamente ou preencha manualmente.');
      // Desbloqueia campos em caso de erro
      setCamposBloqueados({
        uf: false,
        municipio: false,
        bairro: false,
        logradouro: false
      });
    } finally {
      setBuscandoCep(false);
    }
  }

  // Handler para mudança do CEP com formatação
  function handleCepChange(e) {
    let valor = e.target.value.replace(/\D/g, ''); // Remove tudo que não é dígito
    
    // Formata como 00000-000
    if (valor.length > 5) {
      valor = valor.slice(0, 5) + '-' + valor.slice(5, 8);
    }
    
    setCep(valor);
    setErroCep(null);
    
    // Se o CEP foi alterado, desbloqueia os campos para permitir nova busca
    if (valor.replace(/\D/g, '').length < 8) {
      setCamposBloqueados({
        uf: false,
        municipio: false,
        bairro: false,
        logradouro: false
      });
    }
    
    // Busca automaticamente quando o CEP tiver 8 dígitos
    if (valor.replace(/\D/g, '').length === 8) {
      buscarCep(valor);
    }
  }
  
  // Função para desbloquear campos manualmente (botão de desbloquear)
  function desbloquearCampos() {
    setCamposBloqueados({
      uf: false,
      municipio: false,
      bairro: false,
      logradouro: false
    });
  }

  async function handleSubmit(event) {
    event.preventDefault(); // impede recarregar a página

    setErro(null);
    setSucesso(null);

    // Validações bem simples no front (o back já valida também)
    if (!valor || !descricao || !dataCompra) {
      setErro('Preencha pelo menos valor, descrição e data.');
      return;
    }

    const payload = {
      valor: parseFloat(valor),
      descricao,
      data_compra: dataCompra, // formato AAAA-MM-DD
      id_tipo_pagamento: parseInt(idTipoPagamento, 10),
      id_categoria: parseInt(idCategoria, 10),
      uf,
      municipio,
      bairro,
      logradouro,
      numero,
      complemento: complemento || null
    };

    try {
      setCarregando(true);

      const url = editingExpense
        ? `http://localhost:3000/api/despesas/${editingExpense.id}`
        : 'http://localhost:3000/api/despesas';
      
      const method = editingExpense ? 'PUT' : 'POST';

      const resposta = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const json = await resposta.json();

      if (json.success) {
        if (editingExpense) {
          setSucesso('Despesa atualizada com sucesso!');
        } else {
          setSucesso('Despesa cadastrada com sucesso!');
        }

        // Limpa os campos
        setValor('');
        setDescricao('');
        setDataCompra('');
        setCep('');
        setUf('SP');
        setMunicipio('São Paulo');
        setBairro('');
        setLogradouro('');
        setNumero('');
        setComplemento('');
        setErroCep(null);
        // Desbloqueia todos os campos
        setCamposBloqueados({
          uf: false,
          municipio: false,
          bairro: false,
          logradouro: false
        });

        // Chama a função de callback
        if (typeof onSaved === 'function') {
          onSaved();
        }
      } else {
        // Mapeia códigos de erro para mensagens amigáveis
        const mensagensErro = {
          'ERR_VALIDACAO_CAMPOS_OBRIGATORIOS': 'Por favor, preencha todos os campos obrigatórios.',
          'ERR_CADASTRO_DESPESA': 'Erro ao cadastrar despesa. Verifique os dados e tente novamente.',
          'ERR_EDITAR_DESPESA': 'Erro ao atualizar despesa. Verifique os dados e tente novamente.',
          'DESPESA_NAO_ENCONTRADA': 'Despesa não encontrada.',
          'ERR_ID_INVALIDO': 'ID inválido.'
        };
        
        const mensagem = mensagensErro[json.error] || json.error || (editingExpense ? 'Erro ao atualizar despesa.' : 'Erro ao cadastrar despesa.');
        setErro(mensagem);
        
        // Se houver detalhes de validação, mostra também
        if (json.detalhes && Array.isArray(json.detalhes)) {
          setErro(mensagem + ' ' + json.detalhes.join(', '));
        }
      }
    } catch (e) {
      console.error('Erro ao enviar despesa:', e);
      setErro('Erro de comunicação com a API.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div
      style={{
        marginTop: '20px',
        marginBottom: '20px',
        padding: '16px',
        border: '1px solid #ccc',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        {editingExpense ? 'Editar despesa' : 'Cadastrar nova despesa'}
      </h2>

      {erro && (
        <div style={{ color: '#d32f2f', marginBottom: '8px', padding: '8px', backgroundColor: '#ffebee', borderRadius: '4px', border: '1px solid #ffcdd2' }}>
          {erro}
        </div>
      )}

      {sucesso && (
        <div style={{ color: '#2e7d32', marginBottom: '8px', padding: '8px', backgroundColor: '#e8f5e9', borderRadius: '4px', border: '1px solid #c8e6c9' }}>
          {sucesso}
        </div>
      )}

      {erroCep && (
        <div style={{ color: '#d32f2f', marginBottom: '8px', padding: '8px', backgroundColor: '#ffebee', borderRadius: '4px', border: '1px solid #ffcdd2' }}>
          {erroCep === 'CEP_INVALIDO' 
            ? 'CEP inválido ou não encontrado. Verifique o CEP ou preencha os campos manualmente.' 
            : erroCep}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {/* Valor */}
          <div style={{ flex: '1 1 150px' }}>
            <label>
              Valor<br />
              <input
                type="number"
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                style={{ width: '100%' }}
              />
            </label>
          </div>

          {/* Data */}
          <div style={{ flex: '1 1 150px' }}>
            <label>
              Data da compra<br />
              <input
                type="date"
                value={dataCompra}
                onChange={(e) => setDataCompra(e.target.value)}
                style={{ width: '100%' }}
              />
            </label>
          </div>

          {/* Tipo de pagamento */}
          <div style={{ flex: '1 1 150px' }}>
            <label>
              Tipo de pagamento<br />
              <select
                value={idTipoPagamento}
                onChange={(e) => setIdTipoPagamento(e.target.value)}
                style={{ width: '100%' }}
              >
                {/* Por enquanto estamos usando IDs fixos.
                   Idealmente isso viria do backend (tabela tipos_pagamento) */}
                <option value="1">Dinheiro</option>
                <option value="2">Débito</option>
                <option value="3">Crédito</option>
                <option value="4">Pix</option>
              </select>
            </label>
          </div>

          {/* Categoria */}
          <div style={{ flex: '1 1 200px' }}>
            <label>
              Categoria<br />
              <select
                value={idCategoria}
                onChange={(e) => setIdCategoria(e.target.value)}
                style={{ width: '100%' }}
              >
                {/* Idem: idealmente deveria vir do backend */}
                <option value="2">Mercado</option>
                <option value="1">Transporte</option>
                <option value="3">Lazer</option>
                <option value="4">Outros</option>
              </select>
            </label>
          </div>
        </div>

        {/* Descrição (linha separada) */}
        <div style={{ marginTop: '12px' }}>
          <label>
            Descrição<br />
            <input
              type="text"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              style={{ width: '100%' }}
            />
          </label>
        </div>

        {/* Endereço */}
        <h3 style={{ marginTop: '16px' }}>Endereço (local da despesa)</h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ flex: '1 1 150px' }}>
            <label>
              CEP<br />
              <input
                type="text"
                value={cep}
                onChange={handleCepChange}
                placeholder="00000-000"
                maxLength={9}
                style={{ width: '100%' }}
                disabled={buscandoCep}
              />
              {buscandoCep && <small style={{ color: '#666' }}>Buscando...</small>}
            </label>
          </div>

          <div style={{ flex: '1 1 80px' }}>
            <label>
              UF<br />
              <input
                type="text"
                value={uf}
                onChange={(e) => setUf(e.target.value)}
                maxLength={2}
                style={{ 
                  width: '100%',
                  backgroundColor: camposBloqueados.uf ? '#f0f0f0' : 'white',
                  cursor: camposBloqueados.uf ? 'not-allowed' : 'text'
                }}
                readOnly={camposBloqueados.uf}
                disabled={camposBloqueados.uf}
              />
            </label>
          </div>

          <div style={{ flex: '1 1 200px' }}>
            <label>
              Município<br />
              <input
                type="text"
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                style={{ 
                  width: '100%',
                  backgroundColor: camposBloqueados.municipio ? '#f0f0f0' : 'white',
                  cursor: camposBloqueados.municipio ? 'not-allowed' : 'text'
                }}
                readOnly={camposBloqueados.municipio}
                disabled={camposBloqueados.municipio}
              />
            </label>
          </div>

          <div style={{ flex: '1 1 200px' }}>
            <label>
              Bairro<br />
              <input
                type="text"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                style={{ 
                  width: '100%',
                  backgroundColor: camposBloqueados.bairro ? '#f0f0f0' : 'white',
                  cursor: camposBloqueados.bairro ? 'not-allowed' : 'text'
                }}
                readOnly={camposBloqueados.bairro}
                disabled={camposBloqueados.bairro}
              />
            </label>
          </div>

          <div style={{ flex: '2 1 250px' }}>
            <label>
              Logradouro<br />
              <input
                type="text"
                value={logradouro}
                onChange={(e) => setLogradouro(e.target.value)}
                style={{ 
                  width: '100%',
                  backgroundColor: camposBloqueados.logradouro ? '#f0f0f0' : 'white',
                  cursor: camposBloqueados.logradouro ? 'not-allowed' : 'text'
                }}
                readOnly={camposBloqueados.logradouro}
                disabled={camposBloqueados.logradouro}
              />
            </label>
          </div>

          <div style={{ flex: '1 1 100px' }}>
            <label>
              Número<br />
              <input
                type="text"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                style={{ width: '100%' }}
              />
            </label>
          </div>

          <div style={{ flex: '2 1 200px' }}>
            <label>
              Complemento<br />
              <input
                type="text"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                style={{ width: '100%' }}
              />
            </label>
          </div>
        </div>

        {/* Botão para desbloquear campos se algum estiver bloqueado */}
        {(camposBloqueados.uf || camposBloqueados.municipio || camposBloqueados.bairro || camposBloqueados.logradouro) && (
          <div style={{ marginTop: '8px' }}>
            <button
              type="button"
              onClick={desbloquearCampos}
              style={{
                padding: '6px 12px',
                backgroundColor: '#6c757d',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Desbloquear campos de endereço para edição manual
            </button>
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
          <button
            type="submit"
            disabled={carregando}
            style={{
              padding: '8px 16px',
              backgroundColor: '#00418f',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {carregando ? 'Salvando...' : editingExpense ? 'Atualizar despesa' : 'Salvar despesa'}
          </button>
          
          {editingExpense && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={carregando}
              style={{
                padding: '8px 16px',
                backgroundColor: '#6c757d',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default ExpenseForm;
