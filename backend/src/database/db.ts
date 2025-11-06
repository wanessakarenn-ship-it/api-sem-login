// /backend/src/database/db.ts

import { Pool } from 'pg';
import 'dotenv/config'; 

// O driver 'pg' lê automaticamente as variáveis de ambiente:
// PGHOST, PGUSER, PGDATABASE, PGPASSWORD e PGPORT do arquivo .env
const pool = new Pool();

/**
 * Função utilitária para executar queries no banco.
 * @param text O comando SQL (ex: INSERT, SELECT).
 * @param params Os parâmetros a serem substituídos no SQL.
 * @returns Uma Promise com as linhas retornadas pela query.
 */

export const query = <T>(
    text: string, 
    params: any[] = []
): Promise<T[]> => {
    
    return pool.query(text, params)
        .then(res => {
            return res.rows as T[];
        })
        .catch(err => {
            // Em caso de erro, é bom logar a query para debug
            console.error('Erro ao executar a query:', text, err.message);
            throw err;
        });
};

console.log('PostgreSQL Pool inicializado com sucesso.');

export default pool;