import express, { Request, Response } from 'express';
import 'dotenv/config'; 
import cors from 'cors'; 

// Importa a função que cria as tabelas no DB se elas não existirem
import { inicializarBancoDados } from './database/initDB';

// 🛑 REMOVIDO: import authRouter from './routes/authRoutes'; 
// ✅ MANTIDO: Rotas de Relatório
import reportRouter from './routes/reportRoutes'; 

// 🎯 NOVO: Importa o middleware de sessão (anteriormente authMiddleware)
import { sessionMiddleware } from './middleware/sessionMiddleware'; 

const app = express();
const PORT = process.env.PORT || 3000;

// 🛑 REMOVIDO: Variável de ambiente SECRETA para JWT (não é mais necessária)
// console.warn('ATENÇÃO: Não estamos usando autenticação JWT. O rastreamento é anônimo.');

// 1. MIDDLEWARES GLOBAIS (A ORDEM IMPORTA!)

// CORS: Permite a comunicação com o Front-end em outra porta/domínio.
app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    // 🛑 REMOVIDO: 'Authorization'. Agora usaremos o cabeçalho customizado 'x-session-id'.
    allowedHeaders: ['Content-Type', 'X-Session-ID'], 
}));

// Middleware para processar JSON nas requisições
app.use(express.json()); 


// 2. ROTAS

// Rota de teste simples
app.get('/', (req: Request, res: Response) => {
    res.status(200).send('API de Rastreamento Anônimo está no ar. Não é necessário login.');
});

// 🛑 REMOVIDO: app.use('/api/auth', authRouter); 

// Conecta as rotas de relatórios.
// 🎯 NOVO: Aplica o sessionMiddleware AQUI para garantir que todas as rotas de relatório
// tenham o req.sessionId preenchido antes de serem processadas.
app.use('/api/reports', sessionMiddleware, reportRouter); 


// 3. INICIALIZAÇÃO DO SERVIDOR

const startServer = async () => {
    try {
        // Inicializa o banco de dados (chama a função refatorada)
        await inicializarBancoDados();

        // Inicia o servidor HTTP
        app.listen(PORT, () => {
            console.log(`🚀 Servidor rodando em http://localhost:${PORT} (Modo Rastreamento de Sessão)`);
        });
    } catch (error) {
        // Se a inicialização do DB falhar, o servidor não deve subir
        console.error('Falha crítica ao iniciar o servidor (erro no DB):', error);
        process.exit(1); 
    }
};

startServer();