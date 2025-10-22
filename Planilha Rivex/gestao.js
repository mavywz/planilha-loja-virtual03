// Arquivo: gestao.js

let idEmEdicao = null;
const STORAGE_KEY = 'listaColaboradores';
const TOTAL_MAXIMO = 100;

// Funções utilitárias
const getColaboradores = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};
const saveColaboradores = (colaboradores) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(colaboradores));
};

// =======================================================
// CÁLCULO DE PORCENTAGEM TOTAL (SOMA AUTOMÁTICA)
// =======================================================
function calcularTotalPorcentagem(colaboradores) {
    // REDUCE: Soma todos os valores de 'porcentagem'
    return colaboradores.reduce((total, colab) => total + colab.porcentagem, 0);
}

function atualizarStatusTotal() {
    const colaboradores = getColaboradores();
    const total = calcularTotalPorcentagem(colaboradores);
    const statusElement = document.getElementById('total-porcentagem-status');

    statusElement.textContent = `Total Distribuído: ${total.toFixed(2)}% de ${TOTAL_MAXIMO}%.`;

    if (total > TOTAL_MAXIMO) {
        statusElement.style.color = '#FF0000';
        statusElement.textContent += ` (Excede o limite em ${(total - TOTAL_MAXIMO).toFixed(2)}%)`;
    } else if (total < TOTAL_MAXIMO) {
        statusElement.style.color = '#FFA500'; // Laranja
        statusElement.textContent += ` (Faltando ${(TOTAL_MAXIMO - total).toFixed(2)}%)`;
    } else {
        statusElement.style.color = '#4CAF50';
    }
}


// =======================================================
// RENDERIZAÇÃO DA TABELA (READ)
// =======================================================
function renderTabela() {
    const colaboradores = getColaboradores();
    const tbody = document.querySelector('#tabela-colaboradores tbody');
    tbody.innerHTML = '';

    colaboradores.forEach((colab) => {
        const row = tbody.insertRow();
        
        row.insertCell(0).textContent = colab.id;
        row.insertCell(1).textContent = colab.nome;
        row.insertCell(2).textContent = colab.funcao;
        row.insertCell(3).textContent = `${colab.porcentagem.toFixed(2)}%`;

        // Célula de Ações
        const acoesCell = row.insertCell(4);
        acoesCell.classList.add('acoes');
        
        const btnEditar = document.createElement('button');
        btnEditar.textContent = 'Editar';
        btnEditar.onclick = () => carregarParaEdicao(colab.id);
        btnEditar.className = 'botao-editar';
        
        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';
        btnExcluir.onclick = () => excluirColaborador(colab.id);
        btnExcluir.className = 'botao-excluir';
        
        acoesCell.appendChild(btnEditar);
        acoesCell.appendChild(btnExcluir);
    });
    
    atualizarStatusTotal(); // Chamada para atualizar a soma
}

// =======================================================
// CADASTRO/EDIÇÃO (CREATE & UPDATE)
// =======================================================
document.getElementById('form-colaborador').addEventListener('submit', function(e) {
    e.preventDefault();

    const nome = document.getElementById('nome-colaborador').value.trim();
    const porcentagem = parseFloat(document.getElementById('pct-colaborador').value);
    const funcao = document.getElementById('funcao-colaborador').value.trim();
    
    if (!nome || !funcao || isNaN(porcentagem) || porcentagem < 0 || porcentagem > 100) {
        alert("Por favor, preencha todos os campos corretamente. Porcentagem deve ser entre 0 e 100.");
        return;
    }

    let colaboradores = getColaboradores();
    let totalAtual = calcularTotalPorcentagem(colaboradores);

    // Lógica para verificar o limite de 100% durante a adição
    if (idEmEdicao !== null) {
        const index = colaboradores.findIndex(c => c.id === idEmEdicao);
        totalAtual -= colaboradores[index].porcentagem; // Subtrai o valor antigo
    }
    
    // Pequena margem de erro para evitar problemas de ponto flutuante, mas mantendo a regra
    if ((totalAtual + porcentagem) > (TOTAL_MAXIMO + 0.01) && idEmEdicao === null) {
        alert(`A soma das porcentagens (${(totalAtual + porcentagem).toFixed(2)}%) excede o limite de ${TOTAL_MAXIMO}%. Reduza a porcentagem.`);
        return;
    }

    if (idEmEdicao !== null) {
        // MODO EDIÇÃO
        const index = colaboradores.findIndex(c => c.id === idEmEdicao);
        if (index !== -1) {
            colaboradores[index].nome = nome;
            colaboradores[index].porcentagem = porcentagem;
            colaboradores[index].funcao = funcao;
            idEmEdicao = null; 
            document.getElementById('botao-salvar-colaborador').textContent = 'Cadastrar Colaborador';
        }
    } else {
        // MODO NOVO COLABORADOR
        const novoId = colaboradores.length > 0 ? Math.max(...colaboradores.map(c => c.id)) + 1 : 1;
        const novoColaborador = { id: novoId, nome: nome, porcentagem: porcentagem, funcao: funcao };
        colaboradores.push(novoColaborador);
    }

    saveColaboradores(colaboradores);
    this.reset();
    renderTabela();
});

// =======================================================
// CARREGAR DADOS PARA EDIÇÃO
// =======================================================
function carregarParaEdicao(id) {
    const colaboradores = getColaboradores();
    const colab = colaboradores.find(c => c.id === id);

    if (colab) {
        document.getElementById('nome-colaborador').value = colab.nome;
        document.getElementById('pct-colaborador').value = colab.porcentagem;
        document.getElementById('funcao-colaborador').value = colab.funcao;
        
        idEmEdicao = id;
        document.getElementById('botao-salvar-colaborador').textContent = 'Salvar Edição';
    }
}

// =======================================================
// EXCLUSÃO (DELETE)
// =======================================================
function excluirColaborador(id) {
    if (confirm("Tem certeza que deseja excluir este colaborador?")) {
        let colaboradores = getColaboradores();
        colaboradores = colaboradores.filter(c => c.id !== id); 
        
        saveColaboradores(colaboradores);
        renderTabela();
    }
}

document.addEventListener('DOMContentLoaded', renderTabela);