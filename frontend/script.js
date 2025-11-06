const API_BASE_URL = 'http://localhost:3000/api';
const SESSION_ID_KEY = 'sessionId';
const SESSION_HEADER_NAME = 'X-Session-ID'; // Deve bater com o sessionMiddleware no Back-end

// --- Funções de Utilidade (UUID) ---

// Função simples para gerar um UUID V4 (para fins de teste/rastreamento)
// Em produção, usaríamos uma biblioteca mais robusta.
function generateUUID() {
    return 'xxxx-xxxx-4xxx-yxxx-xxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// --- Funções de Estado (Onde o Session ID é Armazenado) ---

function getSessionId() {
    let sessionId = localStorage.getItem(SESSION_ID_KEY);
    if (!sessionId) {
        // Se não existir, gera um novo ID para o novo "visitante"
        sessionId = generateUUID();
        localStorage.setItem(SESSION_ID_KEY, sessionId);
    }
    return sessionId;
}

function resetSession() {
    localStorage.removeItem(SESSION_ID_KEY);
    // Força a recriação de um novo ID na próxima chamada
    const newSessionId = getSessionId(); 
    document.getElementById('current-session-id').textContent = newSessionId;
    document.getElementById('results-output').textContent = `Sessão reiniciada. Novo ID: ${newSessionId}`;
}

// --- Funções de UI (Interface) ---

function updateUI() {
    // A UI agora é sempre visível, apenas exibimos o ID de rastreamento
    const sessionId = getSessionId();
    document.getElementById('current-session-id').textContent = sessionId;
    
    // 🛑 REMOVIDO: Lógica para esconder/mostrar 'login-area' e 'protected-area'
    document.getElementById('results-output').textContent = 'Pronto para rastrear ações...';
}

function displayResult(data) {
    document.getElementById('results-output').textContent = JSON.stringify(data, null, 2);
}

// Função para formatar o JSON do Relatório A (Mantida, ajustando 'user' para 'sessionId')
function formatReportA(reportData) {
    if (!reportData || reportData.status !== 'Sucesso') {
        return `<p style="color: red;">Erro ao processar Relatório A ou formato inesperado.</p><pre>${JSON.stringify(reportData, null, 2)}</pre>`;
    }
    
    const summary = reportData.data;

    const formatCurrency = (valueString) => {
        const value = parseFloat(valueString);
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };
    
    return `
        <div class="report-box">
            <h3>📊 ${reportData.title}</h3>
            <p><strong>Status da Geração:</strong> <span style="color: green;">${reportData.status}</span></p>
            <p><strong>Rastreado pela Sessão ID:</strong> ${reportData.sessionId}</p> 
            
            <hr>

            <h4>Resumo Executivo do Inventário:</h4>
            
            <div class="metrics-grid">
                <div class="metric-card">
                    <span class="metric-value" style="color: #007bff;">${summary.total_produto}</span>
                    <span class="metric-label">Total de Produtos Cadastrados</span>
                    <p class="metric-desc">Itens únicos catalogados no sistema.</p>
                </div>
                
                <div class="metric-card">
                    <span class="metric-value" style="color: #28a745;">${summary.total_categoria}</span>
                    <span class="metric-label">Categorias Ativas</span>
                    <p class="metric-desc">Total de agrupamentos distintos de produtos.</p>
                </div>
                
                <div class="metric-card">
                    <span class="metric-value" style="color: #dc3545;">${formatCurrency(summary.valor_estoque_total)}</span>
                    <span class="metric-label">Valor Total do Estoque</span>
                    <p class="metric-desc">Valor monetário total (Preço x Estoque de todos os itens).</p>
                </div>
            </div>
        </div>
    `;
}

// 🎯 NOVO: Função para formatar as métricas de GRUPO/TRÁFEGO
function formatGroupMetricsToHtml(metricsData) {
    if (!metricsData || metricsData.totalUniqueActions === 0) {
        return '<p>Nenhuma ação rastreada globalmente ainda.</p>';
    }

    let html = `
        <h3>Global: ${metricsData.totalUniqueActions} Tipos de Ação Rastreáveis</h3>
        <p>Dados de todas as sessões, classificados por frequência.</p>
        <table>
            <thead>
                <tr>
                    <th>Ação Rastreável</th>
                    <th>Total de Ocorrências</th>
                </tr>
            </thead>
            <tbody>
    `;

    metricsData.metrics.forEach(metric => {
        html += `
            <tr>
                <td><strong>${metric.tipo_acao}</strong></td>
                <td>${metric.total_ocorrencias}</td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    return html;
}

// 🛑 REMOVIDO: A função formatLogsToHtml (logs individuais) foi substituída.


// --- Funções da API ---

// 🎯 NOVO: Função auxiliar para chamar endpoints de rastreamento
async function fetchTracked(endpoint, method = 'GET', body = null) {
    const sessionId = getSessionId();

    const headers = {
        'Content-Type': 'application/json',
        // 🎯 MUDANÇA CRÍTICA: Enviar o Session ID via cabeçalho customizado
        [SESSION_HEADER_NAME]: sessionId 
    };

    const config = {
        method: method,
        headers: headers,
        body: body ? JSON.stringify(body) : null
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // O status 401 de JWT não é mais relevante aqui, mas podemos checar 400/500
    if (!response.ok) {
         console.error(`Erro na requisição para ${endpoint}. Status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
}

// 🛑 REMOVIDO: Ação 1: handleLogin()
// 🛑 REMOVIDO: Ação 4: handleLogout()

// Ação 1 (Nova): Gerar Relatório A
async function generateReportA() {
    document.getElementById('results-output').textContent = "Gerando Relatório A...";
    // 🛑 USO DE NOVO FETCH: fetchTracked
    const data = await fetchTracked('/reports/generateA', 'POST');
    
    const outputEl = document.getElementById('results-output');

    if (data && data.data && data.title && data.title.includes("Inventário")) {
        outputEl.innerHTML = formatReportA(data);
    } else if (data) {
        outputEl.textContent = JSON.stringify(data, null, 2); 
    }
}

// Ação 2 (Nova): Ver Métricas de Grupo (Substitui viewMyLogs)
async function viewGroupMetrics() {
    document.getElementById('results-output').textContent = "Buscando métricas globais de tráfego...";
    // 🛑 USO DE NOVO ENDPOINT: /reports/metrics
    const data = await fetchTracked('/reports/metrics');
    
    const outputEl = document.getElementById('results-output');

    // 🎯 VERIFICAÇÃO PARA O NOVO TIPO DE DADO
    if (data && data.metrics) { 
        outputEl.innerHTML = formatGroupMetricsToHtml(data); 
    } else if (data) {
        outputEl.textContent = JSON.stringify(data, null, 2); 
    }
}

// Inicializa a UI ao carregar a página
document.addEventListener('DOMContentLoaded', updateUI);