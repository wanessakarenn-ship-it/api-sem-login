# Projeto: API de Rastreamento de Sessão e Métricas (Node.js/Express/PostgreSQL)

Este projeto demonstra uma arquitetura web simples focada em **Rastreamento de Sessão Anônima** e **Métricas de Grupo**, em vez de autenticação de usuário tradicional (login JWT).

O objetivo é medir o tráfego e a frequência de certas ações (como gerar relatórios) em um sistema, usando um ID de Sessão (UUID) gerado no Front-end para agrupar as ações de um único visitante.

---

## 📦 Estrutura do Projeto

O projeto é dividido em dois diretórios principais:

```
├── backend/
│   ├── src/
│   │   ├── database/    # Configuração e Inicialização do PostgreSQL
│   │   ├── middleware/  # Lógica para extrair o Session ID
│   │   ├── routes/      # Endpoints da API (Relatórios)
│   │   └── services/    # Lógica de log e BD
├── frontend/
│   ├── index.html       # Interface de teste
│   └── script.js        # Lógica de rastreamento e requisições
└── .gitignore
└── README.md
```

---

## 🚀 Como Configurar e Rodar o Projeto

Para executar o projeto, você precisará ter o Node.js/npm e uma instância do PostgreSQL rodando.

### 1. Pré-requisitos

* **Node.js** (v18+)
* **npm** ou **yarn**
* **PostgreSQL** (Rodando localmente ou via Docker)

### 2. Configuração do Backend

**a. Instalação de Dependências:**
```bash
cd backend
npm install
```

**b. Variáveis de Ambiente (.env):**
Crie um arquivo chamado `.env` na raiz do diretório `backend` e configure a conexão com seu PostgreSQL.
```
# Exemplo de .env
PG_HOST=localhost
PG_USER=seu_usuario
PG_PASSWORD=sua_senha
PG_DATABASE=seu_banco_de_dados_de_rastreamento
PG_PORT=5432
PORT=3000
```

**c. Execução:**
O script de inicialização (`initDB.ts`) irá criar a tabela `registro_acao` e os dados de inventário automaticamente.
```bash
npm start
```
*O servidor estará rodando em `http://localhost:3000`.*

### 3. Configuração do Frontend

**a. Execução:**
O Front-end é um HTML/JS estático. Basta abrir o arquivo `frontend/index.html` diretamente no seu navegador.
*Observação: Devido às restrições CORS, você pode precisar de uma extensão como "Live Server" (VS Code) para rodá-lo localmente via `http://`.*

---

## 🔬 Endpoints Principais (API)

O rastreamento de sessão é gerenciado pelo Front-end que envia o cabeçalho `X-Session-ID`.

| Método | Endpoint | Descrição | Middleware Necessário |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reports/generateA` | Gera o relatório de inventário e rastreia a ação (registra o `sessionId`). | `sessionMiddleware` |
| `GET` | `/api/reports/metrics` | **NOVO:** Retorna métricas globais de tráfego (contagem de todas as ações por `tipo_acao`). | `sessionMiddleware` |