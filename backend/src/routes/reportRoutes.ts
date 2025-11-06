import { Router, Request, Response } from 'express';
// 🛑 ATENÇÃO: Mudança de nome no import do middleware.
import { sessionMiddleware } from '../middleware/sessionMiddleware'; 
// 🛑 ATENÇÃO: Mudança de nome no import da função de log.
import { registrarAcaoSessao } from '../services/sessionLogger'; 
import { query } from '../database/db';

const reportRouter = Router();

// -----------------------------------------------------
// Interfaces de Tipagem
// -----------------------------------------------------

// Resultado da consulta do Relatório de Inventário (Relatório A)
interface ResumoInventario {
    total_produto: number;
    total_categoria: number;
    valor_estoque_total: string;
}

// NOVO: Resultado da consulta de Métricas de Sessão (Relatório B)
interface ResumoMetricas {
    tipo_acao: string;
    total_ocorrencias: number; // Contagem de vezes que a ação ocorreu globalmente
}


// -----------------------------------------------------
// 1. Endpoint: Gerar Relatório de Inventário (Relatório A)
// -----------------------------------------------------

// Aplica o sessionMiddleware para garantir que req.sessionId exista
reportRouter.post('/generateA', sessionMiddleware, async (req: Request, res: Response) => {
    // 🛑 AGORA USAMOS sessionId no lugar de userId
    const sessaoId = req.sessionId!; 

    try {
        // 1. RASTREAMENTO: Loga a ação com o ID da sessão
        await registrarAcaoSessao(sessaoId, 'GERAR_RELATORIO_INVENTARIO', 'Relatório de Inventário solicitado.');

        // 2. BUSCA REAL NO BANCO DE DADOS (Esta consulta não precisa mudar)
        const inventarioQuery = `
            SELECT 
                COUNT(p.id)::INTEGER AS total_produto, 
                COUNT(DISTINCT c.id)::INTEGER AS total_categoria,
                SUM(p.preco * p.estoque)::NUMERIC(10, 2) AS valor_estoque_total
            FROM produto p
            JOIN categoria c ON p.categoria_id = c.id;
        `;
        
        const resumoRows = await query<ResumoInventario>(inventarioQuery);
        const resumo = resumoRows[0]; 

        // 3. Retornar os dados reais para o Front-end
        return res.json({
            title: "Relatório de Inventário de Produtos",
            // 🛑 REMOVIDO: user: usuarioId, - Agora retornamos a Sessão
            sessionId: sessaoId, 
            data: resumo,
            status: "Sucesso"
        });

    } catch (error) {
        console.error('Erro ao gerar Relatório de Inventário (A):', error);
        return res.status(500).json({ error: 'Erro interno ao processar relatório.' });
    }
});


// -----------------------------------------------------
// 2. Endpoint: Visualizar MÉTRICAS DE TRÁFEGO (Substitui /myLogs)
// -----------------------------------------------------

reportRouter.get('/metrics', sessionMiddleware, async (req: Request, res: Response) => {
    const sessaoId = req.sessionId!; // ID de sessão é capturado para fins de log

    try {
        // 1. RASTREAMENTO: Loga a ação de visualização de métricas (tráfego)
        await registrarAcaoSessao(sessaoId, 'VISUALIZAR_METRICAS_TRAFEGO', 'Acessou o resumo de métricas de tráfego.');

        // 2. Consulta de Agregação (GROUP BY) para obter o resumo global
        // Esta é a principal mudança, trocando o filtro individual pela contagem de grupo.
        const metricasQuery = `
            SELECT 
                tipo_acao, 
                COUNT(id)::INTEGER AS total_ocorrencias 
            FROM registro_acao 
            GROUP BY tipo_acao 
            ORDER BY total_ocorrencias DESC
            LIMIT 10;
        `;
        
        const metricas = await query<ResumoMetricas>(metricasQuery);

        // 3. Retorna as métricas de grupo
        return res.json({
            reportTitle: "Resumo Global de Métricas de Tráfego",
            sessionId: sessaoId,
            totalUniqueActions: metricas.length, // Total de tipos de ação diferentes
            metrics: metricas 
        });

    } catch (error) {
        console.error('Erro ao buscar métricas de tráfego:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar histórico de métricas.' });
    }
});

export default reportRouter;