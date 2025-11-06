// /backend/src/database/initDB.ts

import { query } from './db';

// ----------------------------------------------------------------------
// 1. Definições SQL para Estrutura (CREATE TABLE)
// ----------------------------------------------------------------------

// A tabela 'usuario' é removida, pois não haverá login.

// Tabela de Registro de Ação (Refatorada para rastrear SESSAO_ID)
const CRIAR_TABELA_REGISTRO_ACAO = `
CREATE TABLE IF NOT EXISTS registro_acao (
    id SERIAL PRIMARY KEY,
    sessao_id VARCHAR(50) NOT NULL, -- NOVO CAMPO: Identificador único da sessão (UUID)
    tipo_acao VARCHAR(50) NOT NULL,
    detalhes TEXT,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;

// Tabela de Categoria (Mantida)
const CRIAR_TABELA_CATEGORIA = `
CREATE TABLE IF NOT EXISTS categoria (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) UNIQUE NOT NULL
);
`;

// Tabela de Produto (Mantida)
const CRIAR_TABELA_PRODUTO = `
CREATE TABLE IF NOT EXISTS produto (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    categoria_id INTEGER REFERENCES categoria(id) ON DELETE RESTRICT NOT NULL,
    preco NUMERIC(10, 2) NOT NULL,
    estoque INTEGER NOT NULL DEFAULT 0
);
`;


// ----------------------------------------------------------------------
// 2. Definições SQL para Dados de Teste (INSERT)
// ----------------------------------------------------------------------

// Os dados de usuário de teste (INSERIR_DADOS_USUARIO) foram removidos.

// Dados de Inventário de Teste (Mantidos)
const INSERIR_DADOS_INVENTARIO = `
DO $$
BEGIN
    -- Inserir categorias de teste
    IF NOT EXISTS (SELECT 1 FROM categoria WHERE nome = 'Eletrônicos') THEN
        INSERT INTO categoria (nome) VALUES ('Eletrônicos');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM categoria WHERE nome = 'Livros') THEN
        INSERT INTO categoria (nome) VALUES ('Livros');
    END IF;

    -- Inserir produtos de teste (usando subconsultas para categoria_id)
    IF NOT EXISTS (SELECT 1 FROM produto WHERE nome = 'Teclado') THEN
        INSERT INTO produto (nome, categoria_id, preco, estoque) 
        VALUES ('Teclado', (SELECT id FROM categoria WHERE nome = 'Eletrônicos'), 150.00, 15);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM produto WHERE nome = 'O Guia do Mochileiro') THEN
        INSERT INTO produto (nome, categoria_id, preco, estoque) 
        VALUES ('O Guia do Mochileiro', (SELECT id FROM categoria WHERE nome = 'Livros'), 45.90, 150);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM produto WHERE nome = 'Mouse Sem Fio') THEN
        INSERT INTO produto (nome, categoria_id, preco, estoque) 
        VALUES ('Mouse Sem Fio', (SELECT id FROM categoria WHERE nome = 'Eletrônicos'), 120.00, 50);
    END IF;
END
$$;
`;


// ----------------------------------------------------------------------
// 3. Função de Inicialização Principal
// ----------------------------------------------------------------------

export async function inicializarBancoDados() { 
    try {
        console.log('Iniciando a criação de tabelas...');
        
        // CRIAÇÃO DAS TABELAS (Ordem: Categoria -> Produto, Registro_Acao)
        
        // 1. Tabelas de Inventário
        await query(CRIAR_TABELA_CATEGORIA);
        console.log('Tabela "categoria" verificada/criada.');
        await query(CRIAR_TABELA_PRODUTO);
        console.log('Tabela "produto" verificada/criada.');

        // 2. Tabela de Rastreamento (sem usuário)
        await query(CRIAR_TABELA_REGISTRO_ACAO); // Tabela atualizada
        console.log('Tabela "registro_acao" verificada/criada (sem vinculo de usuário).');

        // Removido: await query(CRIAR_TABELA_USUARIO);
        // Removido: await query(INSERIR_DADOS_USUARIO);
        console.log('--- NOTA: Tabelas de Usuário removidas. ---');

        // INSERÇÃO DE DADOS DE TESTE
        
        // Dados de Inventário
        await query(INSERIR_DADOS_INVENTARIO);
        console.log('Dados de inventário de teste inseridos.');

        console.log('Inicialização do Banco de Dados concluída com sucesso.');

    } catch (error) {
        console.error('Erro crítico ao inicializar o banco de dados:', error);
        throw error;
    }
}