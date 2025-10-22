// Arquivo: financeiro.js

const STORAGE_KEY_FINANCEIRO = 'transacoesFinanceiras';

// Elementos do DOM (Resumo) - Usando os IDs do financeiro.html:
const resumoReceita = document.getElementById('resumo-receita');
const resumoDespesa = document.getElementById('resumo-despesa');
const resumoInvestimento = document.getElementById('resumo-investimento');
const resumoResultado = document.getElementById('resumo-resultado');

// Elementos do DOM (Tabela e Formulário)
const tbodyTransacoes = document.querySelector('#tabela-financeiro tbody');
const formTransacao = document.getElementById('form-transacao');

// Funções utilitárias
const getTransacoes = () => {
    const data = localStorage.getItem(STORAGE_KEY_FINANCEIRO);
    return data ? JSON.parse(data) : [];
};
const saveTransacoes = (transacoes) => {
    localStorage.setItem(STORAGE_KEY_FINANCEIRO, JSON.stringify(transacoes));
};
const formatBRL = (valor) => `R$ ${parseFloat(valor).toFixed(2).replace('.', ',')}`;

// =======================================================
// CÁLCULO E ATUALIZAÇÃO DO RESUMO (SOMA AUTOMÁTICA)
// =======================================================
function calcularResumo(transacoes) {
    let receitaTotal = 0;
    let despesaTotal = 0;
    let investimentoTotal = 0;

    transacoes.forEach(t => {
        const valor = parseFloat(t.valor);
        if (t.tipo === 'receita') {
            receitaTotal += valor;
        } else if (t.tipo === 'despesa') {
            despesaTotal += valor;
        } else if (t.tipo === 'investimento') {
            investimentoTotal += valor;
        }
    });

    const resultado = receitaTotal - despesaTotal; // CÁLCULO LÍQUIDO

    // Atualiza o resumo no HTML
    resumoReceita.textContent = formatBRL(receitaTotal);
    resumoDespesa.textContent = formatBRL(despesaTotal);
    resumoInvestimento.textContent = formatBRL(investimentoTotal);
    
    // Atualiza o resultado líquido e define a cor
    resumoResultado.textContent = formatBRL(resultado);
    resumoResultado.style.color = resultado >= 0 ? '#4CAF50' : '#FF0000';
}

// =======================================================
// RENDERIZAÇÃO DA TABELA E RESUMO
// =======================================================
function renderTabelaEAtualizarResumo() {
    // Ordena pela data (mais recente primeiro)
    const transacoes = getTransacoes().sort((a, b) => new Date(b.data) - new Date(a.data)); 
    tbodyTransacoes.innerHTML = '';

    transacoes.forEach((transacao) => {
        const row = tbodyTransacoes.insertRow();
        
        // Define a classe da linha para cores
        let classeCor = '';
        if (transacao.tipo === 'receita') classeCor = 'linha-receita';
        else if (transacao.tipo === 'despesa') classeCor = 'linha-despesa';
        else if (transacao.tipo === 'investimento') classeCor = 'linha-investimento';
        row.classList.add(classeCor);

        const valorFormatado = formatBRL(transacao.valor);
        
        row.insertCell(0).textContent = transacao.data;
        row.insertCell(1).textContent = transacao.descricao;
        row.insertCell(2).textContent = transacao.tipo.charAt(0).toUpperCase() + transacao.tipo.slice(1);
        row.insertCell(3).textContent = valorFormatado;

        // Célula de Ações
        const acoesCell = row.insertCell(4);
        acoesCell.classList.add('acoes');
        
        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';
        btnExcluir.onclick = () => excluirTransacao(transacao.id);
        btnExcluir.className = 'botao-excluir';
        
        acoesCell.appendChild(btnExcluir);
    });
    
    calcularResumo(transacoes); // Chamada para recalcular os totais
}

// =======================================================
// ADICIONAR NOVA TRANSAÇÃO
// =======================================================
formTransacao.addEventListener('submit', function(e) {
    e.preventDefault();

    const data = document.getElementById('data-transacao').value;
    const tipo = document.getElementById('tipo-transacao').value;
    const descricao = document.getElementById('descricao-transacao').value.trim();
    const valor = parseFloat(document.getElementById('valor-transacao').value);
    
    if (!data || !tipo || !descricao || isNaN(valor) || valor <= 0) {
        alert("Por favor, preencha todos os campos corretamente.");
        return;
    }

    let transacoes = getTransacoes();
    const novoId = Date.now(); 

    const novaTransacao = {
        id: novoId,
        data: data,
        tipo: tipo, 
        descricao: descricao,
        valor: valor
    };
    
    transacoes.push(novaTransacao);
    saveTransacoes(transacoes);
    this.reset();
    renderTabelaEAtualizarResumo(); // Atualiza a tabela e as somas
});

// =======================================================
// EXCLUSÃO
// =======================================================
function excluirTransacao(id) {
    if (confirm("Tem certeza que deseja excluir esta transação?")) {
        let transacoes = getTransacoes();
        transacoes = transacoes.filter(t => t.id !== id); 
        
        saveTransacoes(transacoes);
        renderTabelaEAtualizarResumo(); // Atualiza a tabela e as somas
    }
}

document.addEventListener('DOMContentLoaded', renderTabelaEAtualizarResumo);