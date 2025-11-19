# Controle de Despesas – Desafio Full Stack Muralis

Este projeto é a solução completa do desafio Full Stack da Muralis, desenvolvida com uma API REST em Node.js + Express + PostgreSQL e uma interface web em React.

O sistema permite gerenciar despesas domésticas de forma simples e organizada. Você pode cadastrar novas despesas, visualizar apenas as despesas do mês atual, editar informações existentes e excluir despesas (de forma lógica, mantendo os dados no banco). Além disso, o sistema integra com a API ViaCEP para preencher automaticamente os dados de endereço a partir do CEP informado.

## O que é preciso ter instalado

Antes de começar, você precisa ter instalado no seu computador:

- **Node.js** – versão 18 ou superior (para executar o código JavaScript do backend e frontend)
- **PostgreSQL** – banco de dados relacional usado para armazenar as despesas
- **Git** (opcional) – apenas se você for clonar o repositório do GitHub; se recebeu o projeto em um arquivo .zip, não é necessário

Essas são as únicas ferramentas necessárias para rodar o projeto localmente.

## Como obter o projeto

### Se recebeu um arquivo .zip

Extraia o arquivo .zip em uma pasta qualquer do seu computador. Depois, abra um terminal (ou prompt de comando) e navegue até a pasta extraída.

### Se estiver usando GitHub

Clone o repositório com o comando:

```bash
git clone [URL_DO_REPOSITORIO]
```

Depois, entre na pasta do projeto:

```bash
cd despesas_muralis
```

## Preparar o banco de dados

O projeto usa o PostgreSQL para armazenar as despesas. Você precisa criar o banco de dados antes de rodar a aplicação.

### Banco de dados principal

O banco de dados principal se chama `muralis_despesas`. Para criá-lo:

1. Abra o cliente do PostgreSQL (por exemplo, o `psql` no terminal ou uma ferramenta gráfica como pgAdmin).

2. Execute o comando SQL:

```sql
CREATE DATABASE muralis_despesas;
```

3. O banco será criado. O projeto criará automaticamente as tabelas necessárias (`despesas`, `endereco`, `tipos_pagamento`, `categorias`) na primeira execução ou quando você cadastrar a primeira despesa.

### Banco de dados de testes (opcional)

Se você quiser rodar os testes automatizados, também precisa criar o banco de testes:

```sql
CREATE DATABASE muralis_despesas_test;
```

**Importante:** O banco de testes precisa ter a mesma estrutura do banco principal (as mesmas tabelas). Os testes criam e limpam dados automaticamente, mas as tabelas precisam existir.

### Configuração de conexão

O projeto está configurado para conectar ao PostgreSQL usando as seguintes credenciais padrão:

- **Host:** localhost
- **Porta:** 5432
- **Usuário:** postgres
- **Senha:** artemisiazapata
- **Banco principal:** muralis_despesas
- **Banco de testes:** muralis_despesas_test

Se suas credenciais forem diferentes, você pode configurar variáveis de ambiente no terminal antes de rodar o backend:

```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_USER=seu_usuario
export DB_PASSWORD=sua_senha
export DB_NAME=muralis_despesas
```

Ou edite diretamente o arquivo `backend/src/db.js` com suas credenciais.

## Como rodar o backend (API)

O backend é a API que fornece os dados para a interface web. Siga estes passos:

1. **Abra um terminal** e navegue até a pasta `backend` do projeto:

```bash
cd backend
```

2. **Instale as dependências** (bibliotecas necessárias):

```bash
npm install
```

Este comando pode levar alguns minutos na primeira vez.

3. **Inicie o servidor**:

```bash
npm start
```

Você verá uma mensagem no terminal informando que o servidor está rodando.

4. **Verifique a porta**: O backend ficará disponível em:

```
http://localhost:3000/api/despesas
```

**Importante:** Mantenha este terminal aberto e o servidor rodando enquanto você usar o frontend. Se fechar o terminal ou parar o servidor (pressionando Ctrl+C), a interface web não conseguirá se comunicar com a API.

## Como rodar o frontend (interface web)

O frontend é a interface visual que você verá no navegador. Siga estes passos:

1. **Abra um novo terminal** (deixe o terminal do backend aberto) e navegue até a pasta `frontend`:

```bash
cd frontend
```

2. **Instale as dependências**:

```bash
npm install
```

3. **Inicie o servidor de desenvolvimento**:

```bash
npm run dev
```

4. **Acesse no navegador**: O frontend ficará disponível em:

```
http://localhost:5173
```

O Vite (ferramenta que gerencia o frontend) abrirá automaticamente no seu navegador padrão, ou você pode copiar o endereço acima e colar na barra de endereços.

**Importante:** Certifique-se de que o backend está rodando antes de acessar o frontend, caso contrário você verá erros de conexão.

## O que o avaliador consegue testar

Com o backend e frontend rodando, você pode testar todas as funcionalidades do sistema:

### Cadastrar uma nova despesa

1. No formulário no topo da página, preencha:
   - **Valor:** ex: 150.50
   - **Descrição:** ex: "Supermercado"
   - **Data da compra:** selecione uma data do mês atual
   - **Tipo de pagamento:** escolha entre Dinheiro, Débito, Crédito ou Pix
   - **Categoria:** escolha entre Transporte, Mercado, Lazer ou Outros
   - **CEP:** digite um CEP válido (ex: 01310-100)

2. Ao informar o CEP, o sistema buscará automaticamente os dados de endereço (logradouro, bairro, município, UF) e preencherá esses campos. Eles ficarão bloqueados para edição, mas você pode clicar no botão "Desbloquear campos de endereço" se precisar ajustar manualmente.

3. Preencha o **Número** do endereço e, se quiser, o **Complemento**.

4. Clique em **"Salvar despesa"**.

5. A despesa aparecerá imediatamente na tabela abaixo, mostrando todas as informações cadastradas.

### Editar uma despesa existente

1. Na tabela de despesas, localize a despesa que deseja editar.

2. Clique no botão **"Editar"** na coluna "Ações".

3. O formulário será preenchido com os dados da despesa selecionada.

4. Faça as alterações desejadas.

5. Clique em **"Atualizar despesa"**.

6. A tabela será atualizada automaticamente com os novos dados.

### Excluir logicamente uma despesa

1. Na tabela, localize a despesa que deseja excluir.

2. Clique no botão **"Excluir"** na coluna "Ações".

3. Confirme a exclusão na janela de confirmação.

4. A despesa desaparecerá da tabela imediatamente.

**Importante:** A exclusão é lógica, ou seja, a despesa não é removida do banco de dados, apenas marcada como deletada. Ela não aparecerá mais na listagem, mas os dados permanecem armazenados.

### Listagem do mês atual

A tabela mostra automaticamente apenas as despesas do mês vigente (mês atual). Despesas de meses anteriores não aparecem na listagem, mesmo que existam no banco de dados.

### Busca de CEP

1. No formulário, digite um CEP válido no campo "CEP" (formato: 00000-000).

2. Ao sair do campo (ou quando completar 8 dígitos), o sistema buscará automaticamente os dados na API ViaCEP.

3. Os campos de endereço (Logradouro, Bairro, Município, UF) serão preenchidos automaticamente e ficarão bloqueados para edição.

4. Se o CEP for inválido ou não encontrado, uma mensagem de erro será exibida e você poderá preencher os campos manualmente.

5. Você pode clicar no botão "Desbloquear campos de endereço para edição manual" se precisar fazer ajustes.

## Como rodar os testes automatizados

O projeto inclui uma suíte de testes automatizados para o backend, que verifica se todas as funcionalidades estão funcionando corretamente.

### Pré-requisitos

Antes de rodar os testes, certifique-se de que:

1. O banco de testes `muralis_despesas_test` foi criado (veja a seção "Preparar o banco de dados").

2. O banco de testes tem a mesma estrutura do banco principal (as mesmas tabelas: `despesas`, `endereco`, `tipos_pagamento`, `categorias`).

### Executando os testes

1. No terminal, navegue até a pasta `backend`:

```bash
cd backend
```

2. Execute o comando:

```bash
npm test
```

Os testes serão executados automaticamente. O comando usa Jest (framework de testes) e Supertest (para testar as rotas da API).

### O que os testes verificam

A suíte de testes cobre:

- ✅ Cadastro de despesas válidas
- ✅ Rejeição de despesas com campos obrigatórios faltando
- ✅ Listagem apenas de despesas do mês vigente
- ✅ Exclusão de despesas deletadas logicamente da listagem
- ✅ Edição bem-sucedida de despesas existentes
- ✅ Tratamento de erros (ID inexistente, ID inválido, etc.)
- ✅ Deleção lógica (verifica que o registro permanece no banco com `deletado = true`)

Se todos os testes passarem, você verá uma mensagem de sucesso. Se algum teste falhar, o terminal mostrará detalhes sobre o que deu errado.

## Estrutura das pastas

O projeto está organizado em duas partes principais:

```
.
├── backend/              # API REST (Node.js + Express + PostgreSQL)
│   ├── src/
│   │   ├── app.js       # Configuração do Express
│   │   ├── server.js    # Inicialização do servidor
│   │   ├── db.js        # Configuração do banco de dados
│   │   └── routes/
│   │       └── despesas.js  # Rotas da API
│   ├── tests/
│   │   └── despesas.test.js # Testes automatizados
│   ├── jest.config.cjs  # Configuração do Jest
│   ├── package.json
│   └── README.md        # Documentação do backend
│
└── frontend/            # Interface web (React + Vite)
    ├── src/
    │   ├── App.jsx      # Componente principal
    │   ├── ExpensesForm.jsx    # Formulário de cadastro/edição
    │   ├── ExpensesTable.jsx   # Tabela de listagem
    │   └── assets/
    │       └── muralis-logo.png  # Logo da aplicação
    ├── package.json
    └── README.md        # Documentação do frontend
```

## Problemas comuns e soluções rápidas

### Erro de conexão com o banco de dados

**Sintoma:** Ao rodar o backend, aparece uma mensagem de erro sobre conexão com PostgreSQL.

**Solução:**
- Verifique se o PostgreSQL está instalado e rodando.
- Confirme se o banco `muralis_despesas` foi criado.
- Verifique se o usuário e senha no arquivo `backend/src/db.js` estão corretos (ou configure as variáveis de ambiente).

### Porta já está em uso

**Sintoma:** Ao tentar rodar o backend ou frontend, aparece erro dizendo que a porta 3000 ou 5173 já está em uso.

**Solução:**
- Feche outros programas que possam estar usando essas portas.
- Ou altere a porta no código: no backend, edite `backend/src/server.js` e mude o número da porta; no frontend, o Vite geralmente sugere outra porta automaticamente.

### Página não abre no navegador

**Sintoma:** Ao acessar `http://localhost:5173`, a página não carrega ou mostra erro.

**Solução:**
- Verifique se o comando `npm run dev` está rodando no terminal do frontend.
- Verifique se o backend também está rodando (o frontend precisa do backend para funcionar).
- Tente acessar `http://localhost:3000/api/health` no navegador para verificar se o backend está respondendo.

### Erro "Cannot find module" ao rodar npm install

**Sintoma:** Ao executar `npm install`, aparecem erros sobre módulos não encontrados.

**Solução:**
- Certifique-se de estar na pasta correta (`backend` ou `frontend`) antes de rodar o comando.
- Tente deletar a pasta `node_modules` e o arquivo `package-lock.json`, depois execute `npm install` novamente.

### Despesas não aparecem na tabela

**Sintoma:** Você cadastrou uma despesa, mas ela não aparece na tabela.

**Solução:**
- Verifique se a data da despesa é do mês atual (a tabela mostra apenas despesas do mês vigente).
- Verifique se a despesa não foi deletada logicamente.
- Recarregue a página no navegador (F5).

---

Este projeto foi desenvolvido como solução do desafio Full Stack da Muralis.

