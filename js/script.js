// Carrossel de Promoções (Página Inicial)
const slides = document.querySelectorAll('.slide');
const btnAnterior = document.querySelector('.carrossel-btn.anterior');
const btnProximo = document.querySelector('.carrossel-btn.proximo');

if (slides.length > 0) {
    let slideAtual = 0;

    function mostrarSlide(indice) {
        if (indice >= slides.length) {
            slideAtual = 0;
        } else if (indice < 0) {
            slideAtual = slides.length - 1;
        } else {
            slideAtual = indice;
        }

        slides.forEach((slide) => slide.classList.remove('ativo'));
        slides[slideAtual].classList.add('ativo');
    }

    if (btnProximo && btnAnterior) {
        btnProximo.addEventListener('click', () => mostrarSlide(slideAtual + 1));
        btnAnterior.addEventListener('click', () => mostrarSlide(slideAtual - 1));
    }

    setInterval(() => mostrarSlide(slideAtual + 1), 6000);
}

// Formulário de Contato
const formContato = document.getElementById('form-contato');
const feedbackForm = document.getElementById('feedback-form');

if (formContato && feedbackForm) {
    formContato.addEventListener('submit', (evento) => {
        evento.preventDefault();

        const nome = document.getElementById('nome').value.trim();
        const assuntoSelect = document.getElementById('assunto');
        const assuntoTexto = assuntoSelect.options[assuntoSelect.selectedIndex].text;

        feedbackForm.textContent = `Obrigado, ${nome}! Recebemos seu contato sobre "${assuntoTexto}". Retornaremos em breve!`;
        formContato.reset();
    });
}

// Carrinho de Compras com persistência via localStorage
function carregarCarrinhoSalvo() {
    try {
        const dados = JSON.parse(localStorage.getItem('carrinho_coffved'));
        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

let carrinho = carregarCarrinhoSalvo();

const cartCount = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const cartOverlay = document.getElementById('cart-overlay');
const btnAbrirCart = document.getElementById('btn-abrir-carrinho');
const btnFecharCart = document.getElementById('btn-fechar-carrinho');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const btnCheckout = document.getElementById('btn-checkout');
const feedbackCarrinho = document.getElementById('feedback-carrinho');

function definirFeedbackCarrinho(mensagem, ehAlerta = false) {
    if (!feedbackCarrinho) return;
    feedbackCarrinho.textContent = mensagem;
    feedbackCarrinho.classList.toggle('alerta', ehAlerta);
}

function abrirCarrinho() {
    if (cartModal && cartOverlay) {
        cartModal.classList.add('aberto');
        cartOverlay.classList.add('aberto');
        cartModal.setAttribute('aria-hidden', 'false');
        if (btnAbrirCart) {
            btnAbrirCart.setAttribute('aria-expanded', 'true');
        }
    }
}

function fecharCarrinho() {
    if (cartModal && cartOverlay) {
        cartModal.classList.remove('aberto');
        cartOverlay.classList.remove('aberto');
        cartModal.setAttribute('aria-hidden', 'true');
        if (btnAbrirCart) {
            btnAbrirCart.setAttribute('aria-expanded', 'false');
        }
    }
}

if (btnAbrirCart) {
    btnAbrirCart.addEventListener('click', abrirCarrinho);
}

if (btnFecharCart) {
    btnFecharCart.addEventListener('click', fecharCarrinho);
}

if (cartOverlay) {
    cartOverlay.addEventListener('click', fecharCarrinho);
}

document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && cartModal && cartModal.classList.contains('aberto')) {
        fecharCarrinho();
    }
});

function alterarQuantidade(index, delta) {
    if (!carrinho[index]) return;
    carrinho[index].quantidade += delta;
    if (carrinho[index].quantidade <= 0) {
        carrinho.splice(index, 1);
    }
    definirFeedbackCarrinho('');
    atualizarCarrinho();
}

function atualizarCarrinho() {
    localStorage.setItem('carrinho_coffved', JSON.stringify(carrinho));

    const totalItens = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
    if (cartCount) {
        cartCount.textContent = totalItens;
    }

    if (!cartItemsContainer) return;

    if (carrinho.length === 0) {
        cartItemsContainer.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio.</p>';
        if (cartTotalElement) {
            cartTotalElement.textContent = 'R$ 0,00';
        }
        return;
    }

    cartItemsContainer.innerHTML = '';
    let totalPreco = 0;

    carrinho.forEach((item, index) => {
        const subtotal = item.preco * item.quantidade;
        totalPreco += subtotal;

        const itemLinha = document.createElement('div');
        itemLinha.className = 'item-carrinho-linha';

        const img = document.createElement('img');
        img.src = item.img;
        img.alt = item.nome;

        const info = document.createElement('div');
        info.className = 'item-carrinho-info';

        const titulo = document.createElement('h4');
        titulo.textContent = item.nome;

        const precoSpan = document.createElement('span');
        precoSpan.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;

        info.appendChild(titulo);
        info.appendChild(precoSpan);

        const controles = document.createElement('div');
        controles.className = 'controles-qtd';

        const btnMenos = document.createElement('button');
        btnMenos.type = 'button';
        btnMenos.className = 'btn-qtd';
        btnMenos.textContent = '-';
        btnMenos.setAttribute('aria-label', `Diminuir quantidade de ${item.nome}`);
        btnMenos.addEventListener('click', () => alterarQuantidade(index, -1));

        const qtdSpan = document.createElement('span');
        qtdSpan.textContent = item.quantidade;

        const btnMais = document.createElement('button');
        btnMais.type = 'button';
        btnMais.className = 'btn-qtd';
        btnMais.textContent = '+';
        btnMais.setAttribute('aria-label', `Aumentar quantidade de ${item.nome}`);
        btnMais.addEventListener('click', () => alterarQuantidade(index, 1));

        controles.appendChild(btnMenos);
        controles.appendChild(qtdSpan);
        controles.appendChild(btnMais);

        itemLinha.appendChild(img);
        itemLinha.appendChild(info);
        itemLinha.appendChild(controles);

        cartItemsContainer.appendChild(itemLinha);
    });

    if (cartTotalElement) {
        cartTotalElement.textContent = `R$ ${totalPreco.toFixed(2).replace('.', ',')}`;
    }
}

const botoesComprar = document.querySelectorAll('.btn-comprar');
botoesComprar.forEach((botao) => {
    botao.addEventListener('click', (evento) => {
        const card = evento.target.closest('.card-produto');
        if (!card) return;

        const id = card.getAttribute('data-id');
        const nome = card.getAttribute('data-nome');
        const preco = parseFloat(card.getAttribute('data-preco'));
        const img = card.getAttribute('data-img');

        const itemExistente = carrinho.find((item) => item.id === id);

        if (itemExistente) {
            itemExistente.quantidade += 1;
        } else {
            carrinho.push({ id, nome, preco, img, quantidade: 1 });
        }

        definirFeedbackCarrinho(`${nome} adicionado ao carrinho.`);
        atualizarCarrinho();
        abrirCarrinho();
    });
});

if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
        if (carrinho.length === 0) {
            definirFeedbackCarrinho('Adicione itens ao carrinho antes de finalizar.', true);
            return;
        }
        carrinho = [];
        atualizarCarrinho();
        definirFeedbackCarrinho('Pedido finalizado com sucesso! COFFVED preparando seu pedido.');
    });
}

atualizarCarrinho();
