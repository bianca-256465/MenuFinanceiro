const movimentacoes = JSON.parse(localStorage.getItem("movimentacoes")) || [];

//NOME DAS CONSTANTES USADAS
const listaMovim = document.getElementById("lista-movim");
const descricao = document.getElementById("descricao");
const valor = document.getElementById("valor");
const tipo = document.getElementById("tipo");
const formulario = document.getElementById("formulario");
const totalReceitas = document.getElementById("total-receitas");
const totalDespesas = document.getElementById("total-despesas");
const saldoTotal = document.getElementById("saldo-total");
let indiceEdicao = null;
const botaoSalvar = document.getElementById("botaoSalvar");
const data = document.getElementById("data");
const mesEntradas = document.getElementById("mes-entradas");
const mesDespesas = document.getElementById("mes-despesas");
const totalEntradas = document.getElementById("total-entradas");
const totalDespesasMes = document.getElementById("total-despesas-mes");
const mesTabela = document.getElementById("mes-tabela");
let paginaAtual = 1;
const registrosPorPagina = 6;
const paginacao = document.getElementById("paginacao");
const categoria = document.getElementById("categoria");
data.value = new Date().toLocaleDateString("en-CA");
//FIM DO NOME DAS CONSTANTES USADAS


formulario.addEventListener("submit", function(event) {
    event.preventDefault(); // não permite que o nav carregue a página
    const desc = descricao.value;
    if (desc.trim() === "") {
    alert("O campo descrição é obrigatório.");
    return;
}
    const val = Number(valor.value);
    if (val <= 0) {
        alert("Digite um valor maior que zero.");
         return;
    }

    if (data.value === "") {
        alert("Selecione uma data.");
        return;
    }
    const tip = tipo.value;

    const movimentacao = {
    descricao: desc,
    valor: val,
    tipo: tip,
    data: data.value
};

    if (indiceEdicao === null) {
        movimentacoes.push(movimentacao);
    } else {
        movimentacoes[indiceEdicao] = movimentacao;
        indiceEdicao = null;
    }


    localStorage.setItem("movimentacoes", JSON.stringify(movimentacoes));

    listaMovim.innerHTML = "";

    carregarMovimentacoes();
    calcularTotais();
    formulario.reset();
    data.value = new Date().toLocaleDateString("en-CA");
    botaoSalvar.textContent = "Adicionar movimentação";

    console.log(movimentacoes);
    

});

//FUNÇÃO CARREGAR MOVIMENTAÇÕES
function carregarMovimentacoes() {

    listaMovim.innerHTML = "";
    const mesSelecionado = mesTabela.value;
    let movimentacoesFiltradas = movimentacoes;

    if (mesSelecionado !== "") {
            movimentacoesFiltradas = movimentacoes.filter(function(mov) {
                return mov.data.startsWith(mesSelecionado);
             });
    }

    const inicio = (paginaAtual - 1) * registrosPorPagina;
    const fim = inicio + registrosPorPagina;

    const movimentacoesPagina = movimentacoesFiltradas.slice(inicio, fim);
    const totalPaginas = Math.ceil(movimentacoesFiltradas.length / registrosPorPagina);
    paginacao.innerHTML = "";

    const botaoAnterior = document.createElement("button");
    botaoAnterior.textContent = "Anterior";
    botaoAnterior.classList.add("btn", "btn-secondary");

    botaoAnterior.disabled = paginaAtual === 1;

    botaoAnterior.addEventListener("click", function() {
        paginaAtual--;
        carregarMovimentacoes();
    });
    const botaoProxima = document.createElement("button");
    botaoProxima.textContent = "Próxima";
    botaoProxima.classList.add("btn", "btn-primary");

    botaoProxima.disabled = paginaAtual === totalPaginas;

    botaoProxima.addEventListener("click", function() {
        paginaAtual++;
        carregarMovimentacoes();
    });
    paginacao.appendChild(botaoAnterior);
    paginacao.appendChild(botaoProxima);

    movimentacoesPagina.forEach(function(mov) {
        const indice = movimentacoes.indexOf(mov);
        if (mesSelecionado !== "" && !mov.data.startsWith(mesSelecionado)) {
            return;
            }

        const linha = document.createElement("tr");
            if (mov.tipo === "receita") {
                linha.classList.add("table-success");
            }
            else if (mov.tipo === "despesa") {
                linha.classList.add("table-danger");
            }

        const colunaDescricao = document.createElement("td");
        colunaDescricao.textContent = mov.descricao;

        const colunaValor = document.createElement("td");
        colunaValor.textContent = mov.valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
        const colunaData = document.createElement("td");
        colunaData.textContent = mov.data
        ? mov.data.split("-").reverse().join("/")
        : "";

        const colunaTipo = document.createElement("td");
        colunaTipo.textContent = mov.tipo;
        if (mov.tipo === "receita") {
            colunaTipo.classList.add("text-success");
         }
        else if (mov.tipo === "despesa") {
            colunaTipo.classList.add("text-danger");
        }
        const colunaAcoes = document.createElement("td");
        //BOTÃO EDITAR
        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.classList.add("btn", "btn-warning");

        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";

        botaoExcluir.classList.add("btn", "btn-danger");

        botaoExcluir.addEventListener("click", function() {
            movimentacoes.splice(indice, 1);

        localStorage.setItem("movimentacoes", JSON.stringify(movimentacoes));

        listaMovim.innerHTML = "";

        carregarMovimentacoes();
        calcularTotais();
    });

        colunaAcoes.appendChild(botaoExcluir);
        botaoEditar.classList.add("ms-2");
        botaoEditar.addEventListener("click", function() {
        descricao.value = mov.descricao;
        valor.value = mov.valor;
        tipo.value = mov.tipo;
        data.value = mov.data;
        indiceEdicao = indice;
        botaoSalvar.textContent = "Salvar alteração";
    });
        colunaAcoes.appendChild(botaoEditar);
        linha.appendChild(colunaDescricao);
        linha.appendChild(colunaValor);
        linha.appendChild(colunaData);
        linha.appendChild(colunaTipo);
        linha.appendChild(colunaAcoes);
        listaMovim.appendChild(linha);
    });
}

//CALCULAR TOTAIS
function calcularTotais() {
    let receitas = 0;
    let despesas = 0;
    movimentacoes.forEach(function(mov) {
        if (mov.tipo === "receita") {
            receitas += mov.valor;  
        }
        else if (mov.tipo === "despesa") {
            despesas += mov.valor;
    }
});
    const saldo = receitas - despesas;
    console.log("Receitas:", receitas);
    console.log("Despesas:", despesas);
    console.log("Saldo:", saldo);
    totalReceitas.textContent = receitas.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});

    totalDespesas.textContent = despesas.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});
    saldoTotal.textContent = saldo.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});
}

//CALCULAR RESUMO MENSAL
function calcularResumoMensal() {
    let entradas = 0;
    const mesSelecionado = mesEntradas.value;
    movimentacoes.forEach(function(mov) {
        if (mov.data.startsWith(mesSelecionado)) {
            if (mov.tipo === "receita") {
                 entradas += mov.valor;
        }

}

});

    totalEntradas.textContent = entradas.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function calcularDespesasMensais() {
    let despesas = 0;
    const mesSelecionado = mesDespesas.value;
    movimentacoes.forEach(function(mov) {
        if (mov.data.startsWith(mesSelecionado)) {
            if (mov.tipo === "despesa") {
                   despesas += mov.valor;
            }
        }
});

totalDespesasMes.textContent = despesas.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});

}

mesEntradas.addEventListener("change", calcularResumoMensal);

mesDespesas.addEventListener("change", calcularDespesasMensais);

mesTabela.addEventListener("change", carregarMovimentacoes);

// Chamando as funções
carregarMovimentacoes();
calcularTotais();
