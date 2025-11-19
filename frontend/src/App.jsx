import React, { useRef, useState, useCallback } from 'react';
import ExpensesTable from './ExpensesTable';
import ExpenseForm from './ExpensesForm';
import muralisLogo from './assets/muralis-logo.png';

function App() {
  // Truque simples: vamos guardar uma referência para uma função
  // de "recarregar despesas" que vem de ExpensesTable.
  const reloadRef = useRef(null);
  const [editingExpense, setEditingExpense] = useState(null);

  // Tabela registra aqui uma função para recarregar a lista
  const registerReload = useCallback((fn) => {
    reloadRef.current = fn;
  }, []);

  // Chamado depois de salvar (criação ou edição)
  function handleSaved() {
    // Primeiro limpa o estado de edição
    setEditingExpense(null);
    // Depois recarrega a tabela para mostrar os dados atualizados
    if (reloadRef.current) {
      reloadRef.current();
    }
  }

  // Quando clica em "Editar" na tabela
  function handleEdit(expense) {
    setEditingExpense(expense);
  }

  // Exclusão lógica
  async function handleDelete(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir esta despesa?'
    );
    if (!confirmar) return;

    try {
      const resp = await fetch(`http://localhost:3000/api/despesas/${id}`, {
        method: 'DELETE',
      });
      
      if (!resp.ok) {
        alert('Erro de comunicação com a API ao excluir.');
        return;
      }
      
      const json = await resp.json();

      if (json.success) {
        // Recarrega a lista para remover a despesa excluída
        if (reloadRef.current) {
          reloadRef.current();
        }
      } else {
        const mensagensErro = {
          'ERR_DESPESA_NAO_ENCONTRADA': 'Despesa não encontrada.',
          'ERR_ID_INVALIDO': 'ID inválido.',
          'ERR_EXCLUSAO_DESPESA': 'Erro ao excluir despesa. Tente novamente.'
        };
        const mensagem = mensagensErro[json.error] || json.error || 'Erro desconhecido';
        alert('Erro ao excluir: ' + mensagem);
      }
    } catch (e) {
      console.error(e);
      alert('Erro de comunicação com a API ao excluir. Verifique se o backend está rodando.');
    }
  }

  function handleCancelEdit() {
    setEditingExpense(null);
  }

  return (
    <div
      style={{
        fontFamily: 'Arial, sans-serif',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5'
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 24px',
          backgroundColor: '#00418f',
          color: '#ffffff',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          marginBottom: '16px',
          flexWrap: 'wrap',
        }}
      >
        <img
          src={muralisLogo}
          alt="Logo Muralis"
          style={{
            height: '40px',
            width: 'auto',
            flexShrink: 0,
          }}
        />
        <h1 style={{ 
          fontSize: '1.4rem', 
          margin: 0,
          flex: '1 1 auto',
          minWidth: '200px',
        }}>
          Controle de Despesas – Muralis
        </h1>
      </header>

      <div
        style={{
          padding: '20px',
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        <p style={{ marginBottom: '20px' }}>Aplicação full stack para controle de despesas do mês vigente.</p>

        <ExpenseForm
          editingExpense={editingExpense}
          onSaved={handleSaved}
          onCancelEdit={handleCancelEdit}
        />

        <ExpensesTable
          onRegisterReload={registerReload}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

export default App;
