import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ExpensesForm from './ExpensesForm'

// Mock do fetch global
global.fetch = vi.fn()

describe('ExpensesForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve renderizar o formulário em modo de criação', () => {
    render(<ExpensesForm />)
    
    expect(screen.getByText(/Cadastrar nova despesa/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Valor/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Descrição/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Data da compra/i)).toBeInTheDocument()
  })

  it('deve renderizar o formulário em modo de edição quando receber editingExpense', () => {
    const despesa = {
      id: 1,
      valor: '150.00',
      descricao: 'Supermercado',
      data_compra: '2025-01-15T10:00:00.000Z',
      tipo_pagamento: 'Débito',
      categoria: 'Mercado',
      endereco: {
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123',
        complemento: 'Apto 45'
      }
    }

    render(<ExpensesForm editingExpense={despesa} />)
    
    expect(screen.getByText(/Editar despesa/i)).toBeInTheDocument()
    expect(screen.getByDisplayValue('150.00')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Supermercado')).toBeInTheDocument()
  })

  it('deve permitir preencher os campos do formulário', async () => {
    const user = userEvent.setup()
    render(<ExpensesForm />)

    const valorInput = screen.getByLabelText(/Valor/i)
    const descricaoInput = screen.getByLabelText(/Descrição/i)

    await user.type(valorInput, '200.50')
    await user.type(descricaoInput, 'Restaurante')

    // Verifica se os campos foram preenchidos
    await waitFor(() => {
      const valor = screen.getByLabelText(/Valor/i)
      const descricao = screen.getByLabelText(/Descrição/i)
      expect(valor.value).toMatch(/200\.?5/)
      expect(descricao.value).toContain('Restaurante')
    })
  })

  it('deve buscar CEP e preencher endereço automaticamente', async () => {
    const user = userEvent.setup()
    
    // Mock da API ViaCEP
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        cep: '01310-100',
        logradouro: 'Avenida Paulista',
        bairro: 'Bela Vista',
        localidade: 'São Paulo',
        uf: 'SP'
      })
    })

    render(<ExpensesForm />)

    const cepInput = screen.getByLabelText(/CEP/i)
    
    await user.type(cepInput, '01310100')

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('viacep.com.br/ws/01310100/json/')
      )
    })

    await waitFor(() => {
      expect(screen.getByDisplayValue('Avenida Paulista')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Bela Vista')).toBeInTheDocument()
      expect(screen.getByDisplayValue('São Paulo')).toBeInTheDocument()
      expect(screen.getByDisplayValue('SP')).toBeInTheDocument()
    })
  })

  it('deve bloquear campos de endereço após buscar CEP', async () => {
    const user = userEvent.setup()
    
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        cep: '01310-100',
        logradouro: 'Avenida Paulista',
        bairro: 'Bela Vista',
        localidade: 'São Paulo',
        uf: 'SP'
      })
    })

    render(<ExpensesForm />)

    const cepInput = screen.getByLabelText(/CEP/i)
    await user.type(cepInput, '01310100')

    await waitFor(() => {
      const logradouroInput = screen.getByDisplayValue('Avenida Paulista')
      expect(logradouroInput).toHaveAttribute('readonly')
      expect(logradouroInput).toBeDisabled()
    })
  })

  it('deve permitir desbloquear campos de endereço', async () => {
    const user = userEvent.setup()
    
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        cep: '01310-100',
        logradouro: 'Avenida Paulista',
        bairro: 'Bela Vista',
        localidade: 'São Paulo',
        uf: 'SP'
      })
    })

    render(<ExpensesForm />)

    const cepInput = screen.getByLabelText(/CEP/i)
    await user.type(cepInput, '01310100')

    await waitFor(() => {
      expect(screen.getByText(/Desbloquear campos de endereço/i)).toBeInTheDocument()
    })

    const desbloquearButton = screen.getByText(/Desbloquear campos de endereço/i)
    await user.click(desbloquearButton)

    await waitFor(() => {
      const logradouroInput = screen.getByDisplayValue('Avenida Paulista')
      expect(logradouroInput).not.toHaveAttribute('readonly')
      expect(logradouroInput).not.toBeDisabled()
    })
  })

  it('deve cadastrar uma nova despesa com sucesso', async () => {
    const user = userEvent.setup()
    const mockOnSaved = vi.fn()

    // Configura os mocks ANTES de renderizar
    // Mock do ViaCEP (será chamado quando digitar o CEP)
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        cep: '01310-100',
        logradouro: 'Avenida Paulista',
        bairro: 'Bela Vista',
        localidade: 'São Paulo',
        uf: 'SP'
      })
    })

    // Mock da API do backend (será chamado ao submeter)
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { id: 1 }
      })
    })

    render(<ExpensesForm onSaved={mockOnSaved} />)

    // Preenche o formulário
    await user.type(screen.getByLabelText(/Valor/i), '150.50')
    await user.type(screen.getByLabelText(/Descrição/i), 'Supermercado')
    await user.type(screen.getByLabelText(/Data da compra/i), '2025-01-15')
    await user.type(screen.getByLabelText(/Número/i), '123')
    
    // Digita o CEP (isso vai disparar o fetch do ViaCEP)
    await user.type(screen.getByLabelText(/CEP/i), '01310100')

    // Aguarda o CEP ser preenchido
    await waitFor(() => {
      expect(screen.getByDisplayValue('Avenida Paulista')).toBeInTheDocument()
    }, { timeout: 5000 })

    // Submete o formulário
    const submitButton = screen.getByText(/Salvar despesa/i)
    await user.click(submitButton)

    // Aguarda a chamada ao backend
    await waitFor(() => {
      const calls = fetch.mock.calls
      const backendCall = calls.find(call => 
        call[0] === 'http://localhost:3000/api/despesas' && 
        call[1]?.method === 'POST'
      )
      expect(backendCall).toBeDefined()
    }, { timeout: 5000 })

    // Aguarda o callback ser chamado
    await waitFor(() => {
      expect(mockOnSaved).toHaveBeenCalled()
    }, { timeout: 5000 })
  })

  it('deve atualizar uma despesa existente', async () => {
    const user = userEvent.setup()
    const mockOnSaved = vi.fn()

    const despesa = {
      id: 1,
      valor: '150.00',
      descricao: 'Supermercado',
      data_compra: '2025-01-15T10:00:00.000Z',
      tipo_pagamento: 'Débito',
      categoria: 'Mercado',
      endereco: {
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123',
        complemento: null
      }
    }

    // Mock da API do backend (será chamado ao submeter)
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: despesa
      })
    })

    render(<ExpensesForm editingExpense={despesa} onSaved={mockOnSaved} />)

    // Aguarda o formulário ser preenchido com os dados da despesa
    await waitFor(() => {
      expect(screen.getByDisplayValue('Supermercado')).toBeInTheDocument()
    })

    // Altera a descrição
    const descricaoInput = screen.getByDisplayValue('Supermercado')
    await user.clear(descricaoInput)
    await user.type(descricaoInput, 'Supermercado Atualizado')

    // Submete o formulário
    const submitButton = screen.getByText(/Atualizar despesa/i)
    await user.click(submitButton)

    // Aguarda a chamada ao backend
    await waitFor(() => {
      const calls = fetch.mock.calls
      const backendCall = calls.find(call => 
        call[0] === 'http://localhost:3000/api/despesas/1' && 
        call[1]?.method === 'PUT'
      )
      expect(backendCall).toBeDefined()
    }, { timeout: 5000 })

    // Aguarda o callback ser chamado
    await waitFor(() => {
      expect(mockOnSaved).toHaveBeenCalled()
    }, { timeout: 5000 })
  })

  it('deve exibir mensagem de erro quando o cadastro falhar', async () => {
    const user = userEvent.setup()

    render(<ExpensesForm />)

    // Tenta submeter sem preencher campos obrigatórios
    const submitButton = screen.getByText(/Salvar despesa/i)
    await user.click(submitButton)

    // A validação do frontend deve mostrar erro antes de chamar a API
    await waitFor(() => {
      expect(screen.getByText(/Preencha pelo menos valor, descrição e data/i)).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('deve exibir botão Cancelar apenas em modo de edição', () => {
    const despesa = {
      id: 1,
      valor: '150.00',
      descricao: 'Teste',
      data_compra: '2025-01-15T10:00:00.000Z',
      tipo_pagamento: 'Débito',
      categoria: 'Mercado',
      endereco: {
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123',
        complemento: null
      }
    }

    const { rerender } = render(<ExpensesForm />)
    
    expect(screen.queryByText(/Cancelar/i)).not.toBeInTheDocument()

    rerender(<ExpensesForm editingExpense={despesa} />)
    
    expect(screen.getByText(/Cancelar/i)).toBeInTheDocument()
  })

  it('deve chamar onCancelEdit quando clicar em Cancelar', async () => {
    const user = userEvent.setup()
    const mockOnCancelEdit = vi.fn()

    const despesa = {
      id: 1,
      valor: '150.00',
      descricao: 'Teste',
      data_compra: '2025-01-15T10:00:00.000Z',
      tipo_pagamento: 'Débito',
      categoria: 'Mercado',
      endereco: {
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123',
        complemento: null
      }
    }

    render(<ExpensesForm editingExpense={despesa} onCancelEdit={mockOnCancelEdit} />)

    const cancelButton = screen.getByText(/Cancelar/i)
    await user.click(cancelButton)

    expect(mockOnCancelEdit).toHaveBeenCalled()
  })
})

