# Frontend - Controle de Despesas

Frontend em React + Vite para controle de despesas do mês vigente.

## Tecnologias

- **React 19** - Biblioteca JavaScript para construção de interfaces
- **Vite** - Build tool e dev server
- **Fetch API** - Para comunicação com o backend

## Pré-requisitos

- Node.js (versão 18 ou superior)
- Backend rodando em `http://localhost:3000`

## Instalação

```bash
npm install
```

## Executando a aplicação

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173` (ou outra porta indicada no terminal).

## Funcionalidades

### 1. Listagem de Despesas
- Exibe apenas despesas do mês vigente (filtrado pelo backend)
- Não mostra despesas deletadas logicamente
- Paginação com controles "Anterior" e "Próxima"
- Formatação de valores em Real (R$)
- Endereço concatenado em uma única coluna

### 2. Cadastro de Despesas
- Formulário completo com todos os campos obrigatórios
- Validação de campos no frontend
- Integração com ViaCEP para preenchimento automático de endereço
- Campos de endereço bloqueados após preenchimento automático via CEP
- Botão para desbloquear campos se necessário

### 3. Edição de Despesas
- Reutiliza o mesmo formulário de cadastro
- Carrega dados da despesa selecionada
- Atualiza despesa e endereço no backend
- Botão "Cancelar" para voltar ao modo de cadastro

### 4. Exclusão Lógica
- Confirmação antes de excluir
- Deleção lógica (marca como deletado no backend)
- Despesa desaparece da listagem após exclusão

### 5. Busca de CEP (ViaCEP)
- Preenchimento automático de logradouro, bairro, município e UF
- Campos preenchidos automaticamente ficam bloqueados
- Tratamento de erros (CEP inválido ou não encontrado)
- Possibilidade de desbloquear campos para edição manual

## Estrutura do Projeto

```
frontend/
├── src/
│   ├── App.jsx           # Componente principal
│   ├── ExpensesForm.jsx  # Formulário de cadastro/edição
│   ├── ExpensesTable.jsx # Tabela de listagem
│   ├── main.jsx          # Ponto de entrada
│   └── index.css         # Estilos globais
├── public/               # Arquivos estáticos
└── index.html            # HTML principal
```

## Integração com Backend

A aplicação consome a API REST em `http://localhost:3000/api/despesas`:

- **GET** `/api/despesas?pagina=1&tamanho=10` - Lista despesas
- **POST** `/api/despesas` - Cria nova despesa
- **PUT** `/api/despesas/:id` - Atualiza despesa
- **DELETE** `/api/despesas/:id` - Exclui despesa logicamente

### Formato de Resposta

**Sucesso:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Erro:**
```json
{
  "success": false,
  "error": "CODIGO_DE_ERRO"
}
```

## Estilo

- Cor principal: `#00418f` (usada em botões, cabeçalhos e elementos interativos)
- Design responsivo com scroll horizontal na tabela quando necessário
- Mensagens de erro e sucesso com feedback visual claro

## Tratamento de Erros

- Erros de rede (backend offline)
- Erros de validação do backend
- Erros de CEP inválido
- Mensagens claras para o usuário

## Desenvolvimento

Para desenvolvimento, certifique-se de que:
1. O backend está rodando em `http://localhost:3000`
2. O CORS está configurado no backend para permitir requisições de `http://localhost:5173`
