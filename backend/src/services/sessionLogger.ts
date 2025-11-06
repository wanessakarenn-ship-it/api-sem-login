// /backend/src/services/sessionLogger.ts
// ARQUIVO RENOMEADO: Anteriormente logAction.ts

import { query } from "../database/db";

/**
 * Registra uma ação de sessão anônima na tabela registro_acao.
 * O rastreamento agora é focado em métricas de grupo, não em indivíduos autenticados.
 * * @param sessaoId O ID único (UUID) da sessão do visitante.
 * @param tipoAcao Uma string que descreve a ação (ex: 'VISITA_HOME', 'GERAR_RELATORIO').
 * @param detalhes Detalhes adicionais (opcional).
 */
export async function registrarAcaoSessao( // FUNÇÃO RENOMEADA
  sessaoId: string, // TIPO E NOME DO PARÂMETRO MUDAM (string, não number)
  tipoAcao: string,
  detalhes: string | null = null
): Promise<void> {
  const text = `
        INSERT INTO registro_acao (sessao_id, tipo_acao, detalhes) -- COLUNA: usuario_id -> sessao_id
        VALUES ($1, $2, $3);
    `;
  const params = [sessaoId, tipoAcao, detalhes]; // O $1 agora recebe o sessaoId

  try {
    await query(text, params);
  } catch (error) {
    console.error(
      `Erro ao logar ação ${tipoAcao} para a sessão ${sessaoId}:`,
      error
    );
  }
}