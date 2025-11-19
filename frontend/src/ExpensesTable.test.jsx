import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import ExpensesTable from './ExpensesTable'

// Mock do fetch global
global.fetch = vi.fn()

describe('ExpensesTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve renderizar o componente', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          itens: [],
          pagina: 1,
          tamanho: 10,
          total: 0
        }
      })
    })

    render(<ExpensesTable />)
    
    expect(screen.getByText(/Despesas do mês vigente/i)).toBeInTheDocument()
    
    await waitFor(() => {
      expect(screen.getByText(/Nenhuma despesa encontrada/i)).toBeInTheDocument()
    })
  })

  it('deve exibir mensagem de carregamento inicialmente', () => {
    fetch.mockImplementation(() => 
      new Promise(() => {}) // Promise que nunca resolve
    )

    render(<ExpensesTable />)
    
    expect(screen.getByText(/Carregando despesas/i)).toBeInTheDocument()
  })

  it('deve exibir lista vazia quando não há despesas', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          itens: [],
          pagina: 1,
          tamanho: 10,
          total: 0
        }
      })
    })

    render(<ExpensesTable />)

    await waitFor(() => {
      expect(screen.getByText(/Nenhuma despesa encontrada para o mês atual/i)).toBeInTheDocument()
    })
  })

  it('deve exibir despesas quando a API retorna dados', async () => {
    const mockDespesas = [
      {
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
      },
      {
        id: 2,
        valor: '80.50',
        descricao: 'Farmácia',
        data_compra: '2025-01-16T14:00:00.000Z',
        tipo_pagamento: 'Crédito',
        categoria: 'Outros',
        endereco: {
          uf: 'SP',
          municipio: 'São Paulo',
          bairro: 'Vila Nova',
          logradouro: 'Av. Principal',
          numero: '456',
          complemento: null
        }
      }
    ]

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          itens: mockDespesas,
          pagina: 1,
          tamanho: 10,
          total: 2
        }
      })
    })

    const mockOnEdit = vi.fn()
    const mockOnDelete = vi.fn()

    render(
      <ExpensesTable 
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('Supermercado')).toBeInTheDocument()
      expect(screen.getByText('Farmácia')).toBeInTheDocument()
    })

    // Verifica se os valores estão formatados
    expect(screen.getByText(/R\$ 150,00/i)).toBeInTheDocument()
    expect(screen.getByText(/R\$ 80,50/i)).toBeInTheDocument()

    // Verifica se os botões de ação estão presentes
    const editButtons = screen.getAllByText('Editar')
    const deleteButtons = screen.getAllByText('Excluir')
    
    expect(editButtons).toHaveLength(2)
    expect(deleteButtons).toHaveLength(2)
  })

  it('deve exibir erro quando a API retorna erro', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500
    })

    render(<ExpensesTable />)

    await waitFor(() => {
      expect(screen.getByText(/Erro de comunicação com a API/i)).toBeInTheDocument()
    })
  })

  it('deve exibir erro quando a API retorna success: false', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: false,
        error: 'ERR_LISTAGEM_DESPESAS'
      })
    })

    render(<ExpensesTable />)

    await waitFor(() => {
      expect(screen.getByText(/ERR_LISTAGEM_DESPESAS/i)).toBeInTheDocument()
    })
  })

  it('deve chamar onEdit quando clicar no botão Editar', async () => {
    const mockDespesa = {
      id: 1,
      valor: '100.00',
      descricao: 'Teste',
      data_compra: '2025-01-15T10:00:00.000Z',
      tipo_pagamento: 'Pix',
      categoria: 'Transporte',
      endereco: {
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123',
        complemento: null
      }
    }

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          itens: [mockDespesa],
          pagina: 1,
          tamanho: 10,
          total: 1
        }
      })
    })

    const mockOnEdit = vi.fn()

    render(<ExpensesTable onEdit={mockOnEdit} />)

    await waitFor(() => {
      expect(screen.getByText('Teste')).toBeInTheDocument()
    })

    const editButton = screen.getByText('Editar')
    editButton.click()

    expect(mockOnEdit).toHaveBeenCalledWith(mockDespesa)
  })

  it('deve chamar onDelete quando clicar no botão Excluir', async () => {
    const mockDespesa = {
      id: 1,
      valor: '100.00',
      descricao: 'Teste',
      data_compra: '2025-01-15T10:00:00.000Z',
      tipo_pagamento: 'Pix',
      categoria: 'Transporte',
      endereco: {
        uf: 'SP',
        municipio: 'São Paulo',
        bairro: 'Centro',
        logradouro: 'Rua Teste',
        numero: '123',
        complemento: null
      }
    }

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          itens: [mockDespesa],
          pagina: 1,
          tamanho: 10,
          total: 1
        }
      })
    })

    const mockOnDelete = vi.fn()

    render(<ExpensesTable onDelete={mockOnDelete} />)

    await waitFor(() => {
      expect(screen.getByText('Teste')).toBeInTheDocument()
    })

    const deleteButton = screen.getByText('Excluir')
    deleteButton.click()

    expect(mockOnDelete).toHaveBeenCalledWith(1)
  })

  it('deve exibir paginação quando há múltiplas páginas', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          itens: [{ id: 1, valor: '100.00', descricao: 'Teste', data_compra: '2025-01-15T10:00:00.000Z', tipo_pagamento: 'Pix', categoria: 'Transporte', endereco: { uf: 'SP', municipio: 'São Paulo', bairro: 'Centro', logradouro: 'Rua Teste', numero: '123', complemento: null } }],
          pagina: 1,
          tamanho: 10,
          total: 25
        }
      })
    })

    render(<ExpensesTable />)

    await waitFor(() => {
      expect(screen.getByText(/Página 1 de 3/i)).toBeInTheDocument()
    })

    expect(screen.getByText('Anterior')).toBeInTheDocument()
    expect(screen.getByText('Próxima')).toBeInTheDocument()
  })
})

