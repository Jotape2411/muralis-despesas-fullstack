import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import App from './App'

// Mock dos componentes filhos para isolar os testes
vi.mock('./ExpensesTable', () => ({
  default: ({ onRegisterReload, onEdit, onDelete }) => (
    <div data-testid="expenses-table">
      <button onClick={() => onRegisterReload && onRegisterReload(() => {})}>
        Register Reload
      </button>
      <button onClick={() => onEdit && onEdit({ id: 1, descricao: 'Teste' })}>
        Edit
      </button>
      <button onClick={() => onDelete && onDelete(1)}>Delete</button>
    </div>
  ),
}))

vi.mock('./ExpensesForm', () => ({
  default: ({ editingExpense, onSaved, onCancelEdit }) => (
    <div data-testid="expenses-form">
      {editingExpense ? (
        <div data-testid="editing-mode">Editing: {editingExpense.descricao}</div>
      ) : (
        <div data-testid="creating-mode">Creating new expense</div>
      )}
      <button onClick={onSaved}>Save</button>
      {editingExpense && <button onClick={onCancelEdit}>Cancel</button>}
    </div>
  ),
}))

describe('App', () => {
  it('deve renderizar o componente principal', () => {
    render(<App />)
    
    // Verifica se o título está presente
    expect(screen.getByText(/Controle de Despesas – Muralis/i)).toBeInTheDocument()
    
    // Verifica se os componentes filhos estão presentes
    expect(screen.getByTestId('expenses-form')).toBeInTheDocument()
    expect(screen.getByTestId('expenses-table')).toBeInTheDocument()
  })

  it('deve exibir o logo da Muralis', () => {
    render(<App />)
    
    const logo = screen.getByAltText('Logo Muralis')
    expect(logo).toBeInTheDocument()
    expect(logo).toHaveAttribute('src')
  })

  it('deve renderizar o formulário em modo de criação inicialmente', () => {
    render(<App />)
    
    expect(screen.getByTestId('creating-mode')).toBeInTheDocument()
    expect(screen.queryByTestId('editing-mode')).not.toBeInTheDocument()
  })

  it('deve permitir editar uma despesa', async () => {
    render(<App />)
    
    // Simula clicar em editar
    const editButton = screen.getByText('Edit')
    
    await act(async () => {
      editButton.click()
    })
    
    // Verifica se o modo de edição foi ativado
    await waitFor(() => {
      expect(screen.getByTestId('editing-mode')).toBeInTheDocument()
    })
    expect(screen.getByText(/Editing: Teste/i)).toBeInTheDocument()
    expect(screen.queryByTestId('creating-mode')).not.toBeInTheDocument()
  })

  it('deve permitir cancelar a edição', async () => {
    render(<App />)
    
    // Ativa modo de edição
    const editButton = screen.getByText('Edit')
    
    await act(async () => {
      editButton.click()
    })
    
    await waitFor(() => {
      expect(screen.getByTestId('editing-mode')).toBeInTheDocument()
    })
    
    // Cancela edição
    const cancelButton = screen.getByText('Cancel')
    
    await act(async () => {
      cancelButton.click()
    })
    
    // Volta para modo de criação
    await waitFor(() => {
      expect(screen.getByTestId('creating-mode')).toBeInTheDocument()
    })
    expect(screen.queryByTestId('editing-mode')).not.toBeInTheDocument()
  })

  it('deve permitir salvar e voltar ao modo de criação', async () => {
    render(<App />)
    
    // Ativa modo de edição
    const editButton = screen.getByText('Edit')
    
    await act(async () => {
      editButton.click()
    })
    
    await waitFor(() => {
      expect(screen.getByTestId('editing-mode')).toBeInTheDocument()
    })
    
    // Salva
    const saveButton = screen.getByText('Save')
    
    await act(async () => {
      saveButton.click()
    })
    
    // Volta para modo de criação
    await waitFor(() => {
      expect(screen.getByTestId('creating-mode')).toBeInTheDocument()
    })
    expect(screen.queryByTestId('editing-mode')).not.toBeInTheDocument()
  })
})

