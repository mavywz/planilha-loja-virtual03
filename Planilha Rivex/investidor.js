// Arquivo: investidor.js

const STORAGE_INFO_KEY = 'investidorInfo';
const formInvestidorInfo = document.getElementById('form-investidor-info');
const displayDiv = document.getElementById('display-investidor-info');

// Funções utilitárias
const getInvestidorInfo = () => {
    const data = localStorage.getItem(STORAGE_INFO_KEY);
    return data ? JSON.parse(data) : {};
};
const saveInvestidorInfo = (info) => {
    localStorage.setItem(STORAGE_INFO_KEY, JSON.stringify(info));
};

// =======================================================
// RENDERIZAÇÃO DA INFORMAÇÃO
// =======================================================
function renderInvestidorInfo() {
    const info = getInvestidorInfo();
    
    if (info.nome) {
        displayDiv.innerHTML = `
            <p><strong>Nome:</strong> ${info.nome}</p>
            <p><strong>ID/Referência:</strong> ${info.id}</p>
            <p><strong>Lucro Repassado ao Investidor:</strong> <span style="color: ${info.pctLucro > 0 ? '#b30000' : '#4CAF50'}; font-size: 1.1em;">${info.pctLucro}%</span></p>
            <p><strong>PIX:</strong> ${info.pix || 'Não informado'}</p>
            <p style="margin-top: 20px;">*Estes dados são usados para cálculo de repasse.</p>
        `;
        // Preenche o formulário com os dados atuais
        document.getElementById('nome-investidor').value = info.nome;
        document.getElementById('id-investidor').value = info.id;
        document.getElementById('pct-lucro').value = info.pctLucro;
        document.getElementById('pix-investidor').value = info.pix;

    } else {
         displayDiv.innerHTML = '<p style="color:#b30000; font-weight:bold;">Nenhum dado cadastral do investidor encontrado. Por favor, preencha o formulário acima.</p>';
    }
}

// =======================================================
// SALVAR DADOS
// =======================================================
formInvestidorInfo.addEventListener('submit', function(e) {
    e.preventDefault();

    const info = {
        nome: document.getElementById('nome-investidor').value.trim(),
        id: document.getElementById('id-investidor').value.trim(),
        pctLucro: parseFloat(document.getElementById('pct-lucro').value),
        pix: document.getElementById('pix-investidor').value.trim()
    };
    
    if (info.nome && info.id && !isNaN(info.pctLucro) && info.pctLucro >= 0 && info.pctLucro <= 100) {
        saveInvestidorInfo(info);
        renderInvestidorInfo();
        alert('Dados do Investidor salvos com sucesso!');
    } else {
        alert('Por favor, preencha todos os campos corretamente. Porcentagem deve ser entre 0 e 100.');
    }
});

document.addEventListener('DOMContentLoaded', renderInvestidorInfo);