
const carrossel = document.querySelector(".carrossel-track");
const container = document.querySelector("#produtos-especiais");
const setaEsquerda = document.querySelector(".seta-esquerda");
const setaDireita = document.querySelector(".seta-direita");
const viewport = document.querySelector(".carrossel-viewport");

const quantidadeVisivel = 3;
const intervaloAtualizacao = 30000;

let produtosEspeciais = [];
let produtos = [];
let posicaoAtual = 0;
let temporizadorCentral = null;
let temporizadorAuto = null;
let movimentoEmAndamento = false;
let assinaturaAtual = "";


// BUSCA AS IMAGENS NO SERVIDOR

async function carregarProdutosEspeciais() {
    try {
        const response = await fetch("/api/produtos-especiais", {
            signal: AbortSignal.timeout(15000)
        });

        if (!response.ok) {
            throw new Error("Falha ao consultar produtos especiais");
        }

        const imagens = await response.json();

        if (!Array.isArray(imagens)) {
            throw new Error("Resposta inválida");
        }

        // Identifica se houve alguma alteração nas imagens.
        const assinatura = JSON.stringify(
            imagens.map(item => ({
                id: item._id,
                imagem: item.imagem,
                titulo: item.titulo
            }))
        );

        // Não reconstrói o carrossel se nada mudou.
        if (assinatura === assinaturaAtual) return;

        assinaturaAtual = assinatura;

        montarCarrossel(imagens);

    } catch (error) {
        console.error("Erro ao carregar produtos especiais:", error);
    }
}


// MONTA O CARROSSEL

function montarCarrossel(imagens) {

    clearTimeout(temporizadorCentral);
    clearInterval(temporizadorAuto);

    movimentoEmAndamento = false;

    produtosEspeciais = imagens.filter(item =>
        typeof item.imagem === "string" && item.imagem.trim()
    );

    // Limpa as imagens anteriores.
    carrossel.replaceChildren();

    produtos = [];
    posicaoAtual = 0;

    // Não existem imagens: esconde toda a seção.
    if (produtosEspeciais.length === 0) {
        container.hidden = true;
        return;
    }

    // Cria as imagens recebidas do servidor.
    produtosEspeciais.forEach(function (produto) {
        const imagem = document.createElement("img");

        imagem.src = produto.imagem;
        imagem.alt = produto.titulo || "Produto especial";
        imagem.loading = "lazy";
        imagem.decoding = "async";

        carrossel.appendChild(imagem);
    });

    container.hidden = false;

    // Poucas imagens: mostra sem movimentação.
    if (produtosEspeciais.length < 4) {

        setaEsquerda.hidden = true;
        setaDireita.hidden = true;

        carrossel.style.width = "100%";
        carrossel.style.justifyContent = "center";
        carrossel.style.flexWrap = "wrap";
        carrossel.style.transform = "none";

        carrossel.style.transition = "none";

        produtos = Array.from(carrossel.querySelectorAll("img"));

        return;
    }

    // Quatro ou mais imagens: prepara o carrossel infinito.
    setaEsquerda.hidden = false;
    setaDireita.hidden = false;

    carrossel.style.width = "max-content";
    carrossel.style.justifyContent = "";
    carrossel.style.flexWrap = "";
    carrossel.style.transform = "";
    carrossel.style.transition = "";

    prepararCarrosselInfinito();
}


// PREPARA OS CLONES

function prepararCarrosselInfinito() {

    const imagensOriginais = Array.from(carrossel.querySelectorAll("img"));

    // Clona as três primeiras imagens.
    imagensOriginais.slice(0, quantidadeVisivel).forEach(function (imagem) {
        carrossel.appendChild(imagem.cloneNode(true));
    });

    // Clona as três últimas imagens.
    imagensOriginais.slice(-quantidadeVisivel).forEach(function (imagem) {
        carrossel.insertBefore(
            imagem.cloneNode(true),
            carrossel.firstChild
        );
    });

    produtos = Array.from(carrossel.querySelectorAll("img"));

    // Começa nas primeiras imagens originais.
    posicaoAtual = quantidadeVisivel;

    atualizarCarrossel(false);
    atualizarProdutoCentral();

    // Passagem automática.
    temporizadorAuto = setInterval(function () {
        moverDireita();
    }, 5000);
}


// MOVE O CARROSSEL

function atualizarCarrossel(animacao = true) {

    if (!produtos.length) return;

    const larguraProduto = produtos[0].offsetWidth;

    const estilo = window.getComputedStyle(carrossel);
    const gap = parseFloat(estilo.gap) || 0;

    const deslocamento =
        posicaoAtual * (larguraProduto + gap);

    carrossel.style.transition = animacao
        ? "transform 0.5s ease"
        : "none";

    carrossel.style.transform =
        `translateX(-${deslocamento}px)`;
}


// ATUALIZA A IMAGEM CENTRAL

function atualizarProdutoCentral() {

    produtos.forEach(function (produto) {
        produto.classList.remove("produto-central");
    });

    const indiceCentral = posicaoAtual + 1;

    if (produtos[indiceCentral]) {
        produtos[indiceCentral].classList.add("produto-central");
    }
}


// MOVE PARA A DIREITA

function moverDireita() {

    if (produtosEspeciais.length < 4 || movimentoEmAndamento) return;

    movimentoEmAndamento = true;

    produtos.forEach(function (produto) {
        produto.classList.remove("produto-central");
    });

    posicaoAtual++;

    atualizarCarrossel(true);

    clearTimeout(temporizadorCentral);

    temporizadorCentral = setTimeout(function () {

        const quantidadeProdutos = produtosEspeciais.length;

        // Chegou aos clones do começo.
        if (posicaoAtual >= quantidadeProdutos + quantidadeVisivel) {

            produtos.forEach(function (produto) {
                produto.style.transition = "none";
            });

            posicaoAtual = quantidadeVisivel;

            atualizarCarrossel(false);
            atualizarProdutoCentral();

            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    produtos.forEach(function (produto) {
                        produto.style.transition = "transform 0.5s ease";
                    });
                });
            });

        } else {
            atualizarProdutoCentral();
        }

        movimentoEmAndamento = false;

    }, 500);
}


// MOVE PARA A ESQUERDA

function moverEsquerda() {

    if (produtosEspeciais.length < 4 || movimentoEmAndamento) return;

    movimentoEmAndamento = true;

    produtos.forEach(function (produto) {
        produto.classList.remove("produto-central");
    });

    posicaoAtual--;

    atualizarCarrossel(true);

    clearTimeout(temporizadorCentral);

    temporizadorCentral = setTimeout(function () {

        const quantidadeProdutos = produtosEspeciais.length;

        // Chegou aos clones do final.
        if (posicaoAtual < quantidadeVisivel) {

            produtos.forEach(function (produto) {
                produto.style.transition = "none";
            });

            posicaoAtual =
                quantidadeProdutos + quantidadeVisivel - 1;

            atualizarCarrossel(false);
            atualizarProdutoCentral();

            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    produtos.forEach(function (produto) {
                        produto.style.transition = "transform 0.5s ease";
                    });
                });
            });

        } else {
            atualizarProdutoCentral();
        }

        movimentoEmAndamento = false;

    }, 500);
}


// BOTÕES

setaDireita.addEventListener("click", moverDireita);
setaEsquerda.addEventListener("click", moverEsquerda);


// REDIMENSIONAMENTO

window.addEventListener("resize", function () {

    if (produtosEspeciais.length < 4) return;

    clearTimeout(temporizadorCentral);

    movimentoEmAndamento = false;

    atualizarCarrossel(false);
    atualizarProdutoCentral();
});


// CLIQUE NAS IMAGENS

carrossel.addEventListener("click", function (evento) {

    if (evento.target.tagName !== "IMG") return;

    const grupoDelicias = document.querySelector("#grupo-delicias");

    if (grupoDelicias) {

        const posicao =
            grupoDelicias.getBoundingClientRect().top +
            window.scrollY - 250;

        window.scrollTo({
            top: posicao,
            behavior: "smooth"
        });
    }
});


// CARREGAMENTO INICIAL

carregarProdutosEspeciais();


// VERIFICA ALTERAÇÕES NO SANITY A CADA 30 SEGUNDOS

setInterval(function () {
    carregarProdutosEspeciais();
}, intervaloAtualizacao);
