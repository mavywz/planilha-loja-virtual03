// Arquivo: index.js

const STORAGE_KEY_VENDAS = 'historicoVendas';
const STORAGE_KEY_PRODUTOS = 'listaProdutos'; // Para buscar o preço

// Funções utilitárias
const getVendas = () => {
    const data = localStorage.getItem(STORAGE_KEY_VENDAS);
    return data ? JSON.parse(data) : [];
};
const saveVendas = (vendas) => {
    localStorage.setItem(STORAGE_KEY_VENDAS, JSON.stringify(vendas));
};
const getProdutos = () => {
    const data = localStorage.getItem(STORAGE_KEY_PRODUTOS);
    return data ? JSON.parse(data) : [];
};
const formatBRL = (valor) => `R$ ${parseFloat(valor).toFixed(2).replace('.', ',')}`;

// =======================================================
// CARREGAR PRODUTOS NO SELECT
// =======================================================
function carregarProdutosNoSelect() {
    const produtos = getProdutos();
    const select = document.getElementById('produto-vendido');
    select.innerHTML = '<option value="">Selecione o Produto</option>';

    if (produtos.length === 0) {
        select.innerHTML = '<option value="">Nenhum produto cadastrado!</option>';
        return;
    }

    produtos.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = `${p.nome} (${formatBRL(p.preco)})`;
        select.appendChild(option);
    });
}

// =======================================================
// RENDERIZAÇÃO DA TABELA DE VENDAS (READ)
// =======================================================
function renderTabelaVendas() {
    const vendas = getVendas();
    const produtos = getProdutos();
    const tbody = document.querySelector('#tabela-vendas tbody');
    tbody.innerHTML = '';

    vendas.forEach((venda) => {
        const produtoInfo = produtos.find(p => p.id === venda.produtoId);
        // Usa o preco de venda cadastrado
        const precoUnitario = produtoInfo ? produtoInfo.preco : 0; 
        const total = precoUnitario * venda.quantidade;

        const row = tbody.insertRow();
        
        row.insertCell(0).textContent = venda.id;
        row.insertCell(1).textContent = venda.data;
        row.insertCell(2).textContent = venda.vendedor; 
        row.insertCell(3).textContent = produtoInfo ? produtoInfo.nome : 'Produto Deletado';
        row.insertCell(4).textContent = venda.quantidade;
        row.insertCell(5).textContent = formatBRL(precoUnitario);
        row.insertCell(6).textContent = formatBRL(total);

        // Célula de Ações
        const acoesCell = row.insertCell(7);
        acoesCell.classList.add('acoes');
        
        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';
        btnExcluir.onclick = () => excluirVenda(venda.id);
        btnExcluir.className = 'botao-excluir';
        
        acoesCell.appendChild(btnExcluir);
    });
}

// =======================================================
// CADASTRO DE VENDA (CREATE)
// =======================================================
document.getElementById('form-venda').addEventListener('submit', function(e) {
    e.preventDefault();

    const data = document.getElementById('data-venda').value;
    const vendedor = document.getElementById('nome-vendedor').value.trim();
    const produtoId = parseInt(document.getElementById('produto-vendido').value);
    const quantidade = parseInt(document.getElementById('quantidade-vendida').value);
    
    if (!data || !vendedor || !produtoId || isNaN(quantidade) || quantidade <= 0) {
        alert("Por favor, preencha todos os campos corretamente.");
        return;
    }

    let vendas = getVendas();
    const novoId = vendas.length > 0 ? Math.max(...vendas.map(v => v.id)) + 1 : 1;
    
    const novaVenda = {
        id: novoId,
        data: data,
        vendedor: vendedor,
        produtoId: produtoId,
        quantidade: quantidade
    };
    
    vendas.push(novaVenda);
    saveVendas(vendas);
    this.reset();
    renderTabelaVendas();
});

// =======================================================
// EXCLUSÃO (DELETE)
// =======================================================
function excluirVenda(id) {
    if (confirm("Tem certeza que deseja excluir esta venda?")) {
        let vendas = getVendas();
        vendas = vendas.filter(v => v.id !== id); 
        
        saveVendas(vendas);
        renderTabelaVendas();
    }
}

// Garante que a tabela e os produtos sejam carregados ao iniciar
document.addEventListener('DOMContentLoaded', () => {
    carregarProdutosNoSelect();
    renderTabelaVendas();
});