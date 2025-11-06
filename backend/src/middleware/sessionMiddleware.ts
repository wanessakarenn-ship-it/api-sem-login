// /backend/src/middleware/sessionMiddleware.ts
// ARQUIVO RENOMEADO: Anteriormente authMiddleware.ts

import { Request, Response, NextFunction } from 'express';
// Não precisamos mais de 'jwt' nem de 'jsonwebtoken'

// Novo nome de cabeçalho customizado que o Front-end deve enviar
const SESSION_HEADER_NAME = 'x-session-id'; 

// Declaração global para adicionar 'sessionId' ao objeto Request do Express
// Substitui a declaração de 'userId'
declare global {
    namespace Express {
        interface Request {
            sessionId?: string; // NOVO: Campo para armazenar o ID da sessão
        }
    }
}

// O middleware de sessão anônima. Não verifica segurança, apenas rastreamento.
export const sessionMiddleware = (req: Request, res: Response, next: NextFunction) => { // FUNÇÃO RENOMEADA
    // 1. Tenta ler o cabeçalho customizado (que deve vir do Front-end)
    const sessionIdHeader = req.headers[SESSION_HEADER_NAME];
    
    // Converte para string se for Array ou undefined
    const sessionId = Array.isArray(sessionIdHeader) 
        ? sessionIdHeader[0] 
        : sessionIdHeader;

    // 2. Verifica se o Session ID foi fornecido
    // NOTA: Para rastreamento de métricas, geralmente forçamos o ID para garantir o log.
    if (!sessionId || typeof sessionId !== 'string' || sessionId.length === 0) {
        // Opção 1 (Rigorosa): Rejeitar a requisição sem ID para garantir rastreamento
        // return res.status(400).json({ 
        //     error: 'Rastreamento falhou. O cabeçalho ' + SESSION_HEADER_NAME + ' é obrigatório.' 
        // });
        
        // Opção 2 (Tolerante, melhor para métricas): Permite a passagem, mas loga como sessão 'anonima'
        req.sessionId = 'ANONIMA_SEM_ID';
        
    } else {
        // 3. Injeta o ID de sessão na requisição
        req.sessionId = sessionId; 
    }

    // 4. Continua para a próxima função (a rota)
    next(); 
};