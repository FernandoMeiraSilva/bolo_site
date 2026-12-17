// ===== TROQUE AQUI PELOS SEUS DADOS =====
const WHATSAPP = ""; // só números, com 55 e DDD. Ex.: 55 + DDD + número
const ANTECEDENCIA_DIAS = 2;
const TAMANHOS = [
    { nome: "1 kg", fator: 1 },
    { nome: "2 kg", fator: 1.8 }
];
const BOLOS = [
    { nome: "Chocolate", preco: 65, foto: "img/chocolate.jpg", texto: "Massa clara com pontinhos de chocolate, recheio e cobertura de chocolate." },
    { nome: "Morango", preco: 75, foto: "img/morango.jpg", texto: "Massa branca com creme, chantilly e morangos com calda por cima." },
    { nome: "Cenoura", preco: 50, foto: "img/cenoura.jpg", texto: "Massa de cenoura com nozes, recheio e cobertura branca cremosa." },
    { nome: "Trufado de chocolate", preco: 70, foto: "img/brigadeiro.jpg", texto: "Massa de chocolate com calda de chocolate, mousse e bolinhas crocantes." },
    { nome: "Amêndoas com chocolate", preco: 70, foto: "img/coco.jpg", texto: "Massa amanteigada com cobertura de chocolate, amêndoas, nozes e pistache." },
    { nome: "Limão", preco: 60, foto: "img/limao.jpg", texto: "Massa fofinha com recheio cremoso de limão e cobertura de açúcar." },
    { nome: "Red velvet", preco: 80, foto: "img/redvelvet.jpg", texto: "Massa vermelha aveludada com camadas de creme branco." },
    { nome: "Fubá", preco: 45, foto: "img/fuba.jpg", texto: "O bolo caseiro de fubá, fofinho e perfeito para o café." }
];
// =======================================

const $ = id => document.getElementById(id);
const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const campos = ["nome", "data", "entrega", "endereco", "obs"];
let carrinho = {}; // chave "indiceBolo-indiceTamanho" : quantidade

function criar(tag, texto, classe) {
    const el = document.createElement(tag);
    if (texto) el.textContent = texto;
    if (classe) el.className = classe;
    return el;
}

function item(chave) {
    const [b, t] = chave.split("-").map(Number);
    if (!BOLOS[b] || !TAMANHOS[t]) return null;
    return { nome: `${BOLOS[b].nome} (${TAMANHOS[t].nome})`, preco: BOLOS[b].preco * TAMANHOS[t].fator };
}

function guardar() {
    try { localStorage.setItem("carrinho", JSON.stringify(carrinho)); } catch (e) {}
}

function mudar(chave, qtd) {
    carrinho[chave] = (carrinho[chave] || 0) + qtd;
    if (carrinho[chave] <= 0) delete carrinho[chave];
    guardar();
    desenharCarrinho();
}

function total() {
    return Object.entries(carrinho).reduce((s, [c, q]) => s + item(c).preco * q, 0);
}

function foto(bolo) {
    if (!bolo.foto) return criar("div", "Foto em breve", "foto sem_foto");
    const img = criar("img", "", "foto");
    img.src = bolo.foto;
    img.alt = "Foto ilustrativa de bolo de " + bolo.nome.toLowerCase();
    img.loading = "lazy";
    return img;
}

function desenharCardapio() {
    BOLOS.forEach((bolo, b) => {
        const card = criar("article", "", "card");
        const select = criar("select");
        select.setAttribute("aria-label", "Tamanho do bolo de " + bolo.nome);
        TAMANHOS.forEach((t, i) => select.add(new Option(`${t.nome} - ${reais(bolo.preco * t.fator)}`, i)));
        const botao = criar("button", "Adicionar ao carrinho", "botao");
        botao.type = "button";
        botao.onclick = () => {
            mudar(`${b}-${select.value}`, 1);
            botao.textContent = "Adicionado!";
            setTimeout(() => botao.textContent = "Adicionar ao carrinho", 1200);
        };
        card.append(foto(bolo), criar("h3", bolo.nome), criar("p", bolo.texto), select, botao);
        $("cardapio").append(card);
    });
}

function desenharCarrinho() {
    const lista = $("itens");
    lista.replaceChildren();
    let quantidade = 0;
    Object.entries(carrinho).forEach(([chave, qtd]) => {
        const produto = item(chave);
        quantidade += qtd;
        const linha = criar("li");
        const controles = criar("span", "", "controles");
        [["−", -1], ["+", 1]].forEach(([sinal, valor]) => {
            const botao = criar("button", sinal);
            botao.type = "button";
            botao.setAttribute("aria-label", (valor > 0 ? "Aumentar " : "Diminuir ") + produto.nome);
            botao.onclick = () => mudar(chave, valor);
            controles.append(botao);
        });
        controles.insertBefore(criar("b", String(qtd)), controles.lastChild);
        linha.append(criar("span", `${produto.nome} - ${reais(produto.preco * qtd)}`), controles);
        lista.append(linha);
    });
    if (!quantidade) lista.append(criar("li", "Seu carrinho está vazio."));
    $("contador").textContent = quantidade;
    $("total").textContent = reais(total());
    $("resumo").hidden = true;
    $("aviso").textContent = "";
}

function dataMinima() {
    const d = new Date();
    d.setDate(d.getDate() + ANTECEDENCIA_DIAS);
    const dois = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

function atualizarEndereco() {
    const entrega = $("entrega").value === "Entrega";
    $("campo_endereco").hidden = !entrega;
    $("endereco").required = entrega;
}

$("formulario").addEventListener("submit", e => {
    e.preventDefault();
    if (!Object.keys(carrinho).length) {
        $("aviso").textContent = "Adicione pelo menos um bolo ao carrinho.";
        return;
    }
    const linhas = ["Olá! Quero fazer um pedido:", ""];
    Object.entries(carrinho).forEach(([c, q]) => linhas.push(`${q}x ${item(c).nome} - ${reais(item(c).preco * q)}`));
    linhas.push("", `Total dos bolos: ${reais(total())}`, `Nome: ${$("nome").value.trim()}`,
        `Data: ${$("data").value.split("-").reverse().join("/")}`, `Forma: ${$("entrega").value}`);
    if ($("entrega").value === "Entrega") linhas.push(`Endereço: ${$("endereco").value.trim()}`);
    if ($("obs").value.trim()) linhas.push(`Observações: ${$("obs").value.trim()}`);
    const texto = linhas.join("\n");

    $("texto").textContent = texto;
    $("enviar").hidden = !WHATSAPP;
    if (WHATSAPP) $("enviar").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
    $("aviso").textContent = WHATSAPP ? "Confira e envie." : "Loja em configuração: o WhatsApp ainda não foi cadastrado.";
    $("resumo").hidden = false;
});

$("formulario").addEventListener("input", () => $("resumo").hidden = true);

$("copiar").onclick = () => {
    Promise.resolve()
        .then(() => navigator.clipboard.writeText($("texto").textContent))
        .then(() => $("aviso").textContent = "Pedido copiado.")
        .catch(() => $("aviso").textContent = "Não foi possível copiar. Selecione o texto e copie.");
};

$("entrega").onchange = atualizarEndereco;
$("data").min = dataMinima();

function iniciar(salvo) {
    try {
        const dados = salvo.carrinho || JSON.parse(localStorage.getItem("carrinho")) || {};
        for (const [c, q] of Object.entries(dados)) if (item(c) && q > 0) carrinho[c] = q;
    } catch (e) {}
    campos.forEach(id => { if (salvo[id] !== undefined) $(id).value = salvo[id]; });
    atualizarEndereco();
    desenharCarrinho();
}

desenharCardapio();
window.claude?.hot?.snapshot(() => ({ carrinho, ...Object.fromEntries(campos.map(id => [id, $(id).value])) }));
if (window.claude?.hot?.ready) window.claude.hot.ready(d => iniciar(d || {}));
else iniciar(window.claude?.hot?.data ?? {});
