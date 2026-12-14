
/* =====================================================
   FIT SPER — SCRIPT.JS
   Cadastro, login, painel, loja e funcionalidades
===================================================== */


/* =====================================================
   FUNÇÕES AUXILIARES
===================================================== */

function obterJSON(chave, padrao) {
    try {
        const valor = localStorage.getItem(chave);
        return valor ? JSON.parse(valor) : padrao;
    } catch (erro) {
        console.error("Erro ao ler:", chave, erro);
        return padrao;
    }
}

function escaparHTML(texto) {
    const elemento = document.createElement("span");
    elemento.textContent = String(texto ?? "");
    return elemento.innerHTML;
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


/* =====================================================
   CADASTRO
===================================================== */

function cadastrar() {
    const email = document.getElementById("email")?.value.trim().toLowerCase();
    const senha = document.getElementById("senha")?.value;
    const confirmar = document.getElementById("confirmar")?.value;
    const erro = document.getElementById("erro");

    if (erro) erro.textContent = "";

    if (!email || !senha || !confirmar) {
        if (erro) erro.textContent = "Preencha todos os campos.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (erro) erro.textContent = "Digite um e-mail válido.";
        return;
    }

    if (senha !== confirmar) {
        if (erro) erro.textContent = "As senhas não coincidem.";
        return;
    }

    if (senha.length < 8) {
        if (erro) erro.textContent = "A senha deve ter pelo menos 8 caracteres.";
        return;
    }

    if (!/[A-Z]/.test(senha) ||
        !/[a-z]/.test(senha) ||
        !/[0-9]/.test(senha)) {
        if (erro) {
            erro.textContent =
                "Use letras maiúsculas, minúsculas e números.";
        }
        return;
    }

    const usuarios = obterJSON("usuarios", {});

    if (usuarios[email]) {
        if (erro) erro.textContent = "Este e-mail já está cadastrado.";
        return;
    }

    // Armazenamento somente para projeto escolar.
    // Não armazene senhas reais em localStorage.
    usuarios[email] = {
        senha: senha,
        nome: "",
        cpf: document.getElementById("cpf")?.value.trim() || "",
        telefone: document.getElementById("telefone")?.value.trim() || "",
        foto: ""
    };;

    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    alert("Cadastro realizado com sucesso!");
    window.location.href = "login.html";
}


/* =====================================================
   LOGIN
===================================================== */

function login() {
    
    const email = document.getElementById("email")?.value.trim().toLowerCase();
    const senha = document.getElementById("senha")?.value;
    const erro = document.getElementById("erro");

    if (erro) erro.textContent = "";

    if (!email || !senha) {
        if (erro) erro.textContent = "Informe seu e-mail e sua senha.";
        return;
    }

    const usuarios = obterJSON("usuarios", {});

    if (usuarios[email] && usuarios[email].senha === senha) {
        localStorage.setItem("usuarioLogado", email);
        window.location.href = "conta.html";
    } else {
        if (erro) erro.textContent = "E-mail ou senha incorretos.";
    }
}


/* =====================================================
   LOGIN ADMINISTRATIVO
===================================================== */

function loginADM() {
    const usuario = document.getElementById("adminUser")?.value.trim();
    const senha = document.getElementById("adminSenha")?.value;
    const erro = document.getElementById("erro");

    const usuariosPermitidos = [
        "9000456KYK",
        "8000456FBL"
    ];

    const senhaCorreta = "2@&yF";

    if (erro) erro.textContent = "";

    if (usuariosPermitidos.includes(usuario) && senha === senhaCorreta) {
        // Demonstração escolar: não substitui autenticação no servidor.
        sessionStorage.setItem("adminLogado", "true");
        alert("Login administrativo realizado!");
        window.location.href = "painel-admin.html";
    } else {
        if (erro) {
            erro.textContent = "Usuário ou senha administrativa incorretos.";
        } else {
            alert("Acesso negado!");
        }
    }
}


/* =====================================================
   LOGOUT
===================================================== */

function logout() {
    localStorage.removeItem("usuarioLogado");
    window.location.href = "index.html";
}

// ALTERADO: sai do painel administrativo e volta para index.html.
function sairAdmin() {
    sessionStorage.removeItem("adminLogado");
    localStorage.removeItem("usuarioLogado");
    window.location.href = "index.html";
}


/* =====================================================
   PROTEÇÃO VISUAL DE PÁGINAS
===================================================== */

function verificarAcesso() {
    const pagina = window.location.pathname.toLowerCase();

    if (pagina.endsWith("/painel-admin.html") ||
        pagina.endsWith("painel-admin.html")) {
        if (sessionStorage.getItem("adminLogado") !== "true") {
            window.location.href = "login-adm.html";
            return;
        }
    }

    if (pagina.endsWith("/home.html") ||
        pagina.endsWith("home.html")) {
        if (!localStorage.getItem("usuarioLogado")) {
            window.location.href = "login.html";
        }
    }
}


/* =====================================================
   TEMA CLARO E ESCURO
===================================================== */

function toggleTema() {
    document.body.classList.toggle("dark");

    const tema = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("tema", tema);
    atualizarIcone();
}

function atualizarIcone() {
    const btn = document.getElementById("toggleTema");
    if (!btn) return;

    btn.textContent = document.body.classList.contains("dark")
        ? "☀️"
        : "🌙";
}


/* =====================================================
   CONTADOR DE ACESSOS
===================================================== */

// Conta uma visita por aba durante a sessão.
function registrarAcesso() {
    if (sessionStorage.getItem("visitaRegistrada")) return;

    const acessos = Number(localStorage.getItem("acessos")) || 0;

    localStorage.setItem("acessos", String(acessos + 1));
    sessionStorage.setItem("visitaRegistrada", "true");
}


/* =====================================================
   PAINEL ADMINISTRATIVO
===================================================== */

function carregarPainel() {
    carregarAcessos();
    carregarClientes();
    carregarPedidos();
    carregarProdutosAdmin();
}

function carregarAcessos() {
    const elemento = document.getElementById("totalAcessos");

    if (elemento) {
        elemento.textContent =
            Number(localStorage.getItem("acessos")) || 0;
    }
}


/* =====================================================
   CLIENTES
===================================================== */

function carregarClientes() {
    const usuarios = obterJSON("usuarios", {});
    const emails = Object.keys(usuarios);

    const total = document.getElementById("totalClientes");
    const contador = document.getElementById("contadorClientes");
    const lista = document.getElementById("listaClientes");

    if (total) total.textContent = emails.length;
    if (contador) contador.textContent = emails.length;

    if (!lista) return;

    lista.innerHTML = "";

    if (emails.length === 0) {
        lista.innerHTML = "<p>Nenhum cliente cadastrado.</p>";
        return;
    }

    emails.forEach((email, indice) => {
        const item = document.createElement("div");
        item.className = "cliente-item";

        item.innerHTML = `
            <div class="item-info">
                <div class="item-icone">
                    <i class="fa-solid fa-user"></i>
                </div>
                <div class="item-texto">
                    <strong>Cliente ${indice + 1}</strong>
                    <span>${escaparHTML(email)}</span>
                </div>
            </div>
            <button class="btn-excluir"
                onclick="excluirCliente('${encodeURIComponent(email)}')">
                <i class="fa-solid fa-trash"></i> Excluir
            </button>
        `;

        lista.appendChild(item);
    });
}

function excluirCliente(emailCodificado) {
    const email = decodeURIComponent(emailCodificado);
    const usuarios = obterJSON("usuarios", {});

    if (!Object.prototype.hasOwnProperty.call(usuarios, email)) return;

    if (!confirm("Deseja realmente excluir este cliente?")) return;

    delete usuarios[email];

    localStorage.setItem("usuarios", JSON.stringify(usuarios));
    carregarClientes();
}


/* =====================================================
   PEDIDOS E FATURAMENTO
===================================================== */

// Pedidos de exemplo para a demonstração escolar.
function inicializarPedidos() {
    if (localStorage.getItem("pedidos") !== null) return;

    const pedidos = [
        { produto: "Whey Protein", valor: 120 },
        { produto: "Creatina", valor: 80 },
        { produto: "Camiseta Fit", valor: 60 }
    ];

    localStorage.setItem("pedidos", JSON.stringify(pedidos));
}

function carregarPedidos() {
    const pedidos = obterJSON("pedidos", []);

    const total = document.getElementById("totalPedidos");
    const contador = document.getElementById("contadorPedidos");
    const faturamento = document.getElementById("faturamento");
    const lista = document.getElementById("listaPedidos");

    const soma = pedidos.reduce((acumulado, pedido) => {
        const valor = typeof pedido === "object"
            ? Number(pedido.valor ?? pedido.preco ?? pedido.total ?? 0)
            : Number(pedido) || 0;

        return acumulado + (Number.isFinite(valor) ? valor : 0);
    }, 0);

    if (total) total.textContent = pedidos.length;
    if (contador) contador.textContent = pedidos.length;

    if (faturamento) {
        faturamento.textContent = formatarMoeda(soma);
    }

    if (!lista) return;

    lista.innerHTML = "";

    if (pedidos.length === 0) {
        lista.innerHTML = "<p>Nenhum pedido realizado.</p>";
        return;
    }

    pedidos.forEach((pedido, indice) => {
        const item = document.createElement("div");
        item.className = "pedido-item";

        const nome = typeof pedido === "object"
            ? pedido.produto || pedido.nome || "Produto"
            : String(pedido);

        const valor = typeof pedido === "object"
            ? Number(pedido.valor ?? pedido.preco ?? pedido.total ?? 0)
            : Number(pedido) || 0;

        item.innerHTML = `
            <div class="item-info">
                <div class="item-icone">
                    <i class="fa-solid fa-box"></i>
                </div>
                <div class="item-texto">
                    <strong>Pedido ${indice + 1}</strong>
                    <span>${escaparHTML(nome)}</span>
                </div>
            </div>
            <strong>${formatarMoeda(valor)}</strong>
        `;

        lista.appendChild(item);
    });
}


/* =====================================================
   IMAGENS LATERAIS
===================================================== */

function inicializarImagens() {
    if (!localStorage.getItem("imgEsquerda")) {
        localStorage.setItem(
            "imgEsquerda",
            "https://images.unsplash.com/photo-1517836357463-d25dfeac3438"
        );
    }

    if (!localStorage.getItem("imgDireita")) {
        localStorage.setItem(
            "imgDireita",
            "https://images.unsplash.com/photo-1534438327276-14e5300c3a48"
        );
    }
}

function carregarImagens() {
    const imgE = document.getElementById("imgEsquerda");
    const imgD = document.getElementById("imgDireita");

    if (imgE) imgE.src = localStorage.getItem("imgEsquerda") || "";
    if (imgD) imgD.src = localStorage.getItem("imgDireita") || "";
}

function salvarImagensLaterais() {
    const esquerda = document.getElementById("novaImgEsquerda");
    const direita = document.getElementById("novaImgDireita");
    const imagemProduto = document.getElementById("imagemProduto");

    if (esquerda?.value.trim()) {
        localStorage.setItem("imgEsquerda", esquerda.value.trim());
    }

    if (direita?.value.trim()) {
        localStorage.setItem("imgDireita", direita.value.trim());
    }

    // Campo opcional, caso o formulário também edite uma imagem de produto.
    if (imagemProduto?.value.trim()) {
        localStorage.setItem("imagemProduto", imagemProduto.value.trim());
    }

    carregarImagens();
    alert("Imagens salvas!");
}


/* =====================================================
   ADICIONAR PRODUTO
===================================================== */

function adicionarProduto() {
    const link = document.getElementById("linkProduto");
    const categoria = document.getElementById("categoriaProduto");
    const imagem = document.getElementById("imagemProduto");
    const nome = document.getElementById("nomeProduto");
    const preco = document.getElementById("precoProduto");

    if (!link || !categoria) {
        alert("Não foram encontrados os campos de produto.");
        return;
    }

    if (!link.value.trim() || !categoria.value.trim()) {
        alert("Informe o link e a categoria do produto.");
        return;
    }

    const produtos = obterJSON("produtos", []);

    produtos.push({
        nome: nome?.value.trim() || categoria.value.trim(),
        link: link.value.trim(),
        categoria: categoria.value.trim(),
        imagem: imagem?.value.trim() || "",
        preco: Number(preco?.value) || 0
    });

    localStorage.setItem("produtos", JSON.stringify(produtos));

    if (link) link.value = "";
    if (categoria) categoria.value = "";
    if (imagem) imagem.value = "";
    if (nome) nome.value = "";
    if (preco) preco.value = "";

    carregarProdutosAdmin();
    alert("Produto adicionado com sucesso!");
}


/* =====================================================
   PRODUTOS DA LOJA
===================================================== */

function carregarProdutosLoja(categoria = "todos") {
    const lista = document.getElementById("listaProdutos");
    if (!lista) return;

    const produtos = obterJSON("produtos", []);

    const filtrados = produtos.filter(produto =>
        categoria === "todos" || produto.categoria === categoria
    );

    lista.innerHTML = "";

    if (filtrados.length === 0) {
        lista.innerHTML = "<p>Nenhum produto encontrado.</p>";
        return;
    }

    filtrados.forEach(produto => {
        const card = document.createElement("div");
        card.className = "produto-card";

        if (produto.imagem) {
            const imagem = document.createElement("img");
            imagem.src = produto.imagem;
            imagem.alt = produto.nome || produto.categoria || "Produto";
            imagem.className = "produto-img";
            card.appendChild(imagem);
        }

        const titulo = document.createElement("h2");
        titulo.textContent = produto.nome || produto.categoria || "Produto";
        card.appendChild(titulo);

        const categoriaTexto = document.createElement("p");
        categoriaTexto.textContent =
            "Categoria: " + (produto.categoria || "Geral");
        card.appendChild(categoriaTexto);

        if (produto.preco) {
            const preco = document.createElement("p");
            preco.textContent = formatarMoeda(produto.preco);
            card.appendChild(preco);
        }

        const link = document.createElement("a");
        link.href = produto.link || "#";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Ver produto";
        card.appendChild(link);

        lista.appendChild(card);
    });
}

function carregarProdutos(categoria = "todos") {
    // Compatibilidade com páginas antigas da loja.
    carregarProdutosLoja(categoria);
}

function filtrarCategoria(categoria) {
    carregarProdutosLoja(categoria);

    const btnTodos = document.getElementById("btnTodos");
    if (btnTodos) btnTodos.style.display = "inline-block";
}


/* =====================================================
   PRODUTOS DO ADMINISTRADOR
===================================================== */

function carregarProdutosAdmin() {
    const produtos = obterJSON("produtos", []);
    const lista = document.getElementById("listaProdutosAdmin");
    const contador = document.getElementById("contadorProdutos");

    if (contador) contador.textContent = produtos.length;
    if (!lista) return;

    lista.innerHTML = "";

    if (produtos.length === 0) {
        lista.innerHTML = "<p>Nenhum produto cadastrado.</p>";
        return;
    }

    produtos.forEach((produto, indice) => {
        const card = document.createElement("div");
        card.className = "produto-admin";

        if (produto.imagem) {
            const imagem = document.createElement("img");
            imagem.src = produto.imagem;
            imagem.alt = produto.nome || "Produto";
            imagem.className = "produto-admin-img";
            card.appendChild(imagem);
        }

        const titulo = document.createElement("h3");
        titulo.textContent = produto.nome || produto.categoria || "Produto";
        card.appendChild(titulo);

        const categoria = document.createElement("p");
        categoria.textContent = "Categoria: " + (produto.categoria || "Geral");
        card.appendChild(categoria);

        const link = document.createElement("p");
        link.textContent = "Link: " + (produto.link || "Não informado");
        card.appendChild(link);

        const botao = document.createElement("button");
        botao.textContent = "Excluir";
        botao.onclick = () => excluirProduto(indice);
        card.appendChild(botao);

        lista.appendChild(card);
    });
}

function excluirProduto(indice) {
    const produtos = obterJSON("produtos", []);

    if (!Number.isInteger(indice) || indice < 0 || indice >= produtos.length) {
        return;
    }

    if (!confirm("Deseja realmente excluir este produto?")) return;

    produtos.splice(indice, 1);
    localStorage.setItem("produtos", JSON.stringify(produtos));

    carregarProdutosAdmin();
    carregarProdutosLoja();
    alert("Produto removido!");
}


/* =====================================================
   LOCALIZAÇÃO
===================================================== */

function obterLocalizacao() {
    if (!navigator.geolocation) {
        alert("Seu navegador não suporta localização.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (posicao) {
            localStorage.setItem("latitude", posicao.coords.latitude);
            localStorage.setItem("longitude", posicao.coords.longitude);

            window.location.href = "localização.html";
        },
        function () {
            alert("Não foi possível obter sua localização. Verifique a permissão do navegador.");
        },
        {
            enableHighAccuracy: true,
            timeout: 10000
        }
    );
}


/* =====================================================
   ACADEMIAS PRÓXIMAS
===================================================== */

async function buscarAcademias() {
    const lat = localStorage.getItem("latitude");
    const lon = localStorage.getItem("longitude");
    const lista = document.getElementById("academias");

    if (!lista) return;

    if (!lat || !lon) {
        lista.innerHTML =
            "<p>Obtenha sua localização para procurar academias próximas.</p>";
        return;
    }

    lista.innerHTML = "<p>Buscando academias próximas...</p>";

    try {
        const query = `
            [out:json];
            (
                node["leisure"="fitness_centre"](around:5000,${lat},${lon});
                way["leisure"="fitness_centre"](around:5000,${lat},${lon});
                relation["leisure"="fitness_centre"](around:5000,${lat},${lon});
            );
            out center tags;
        `;

        const resposta = await fetch(
            "https://overpass-api.de/api/interpreter",
            {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=UTF-8"
                },
                body: query
            }
        );

        if (!resposta.ok) {
            throw new Error("Falha na consulta de academias.");
        }

        const dados = await resposta.json();
        lista.innerHTML = "";

        if (!dados.elements || dados.elements.length === 0) {
            lista.innerHTML =
                "<p>Nenhuma academia encontrada em um raio de 5 km.</p>";
            return;
        }

        dados.elements.forEach(academia => {
            const nome = academia.tags?.name || "Academia";
            const card = document.createElement("div");
            card.className = "academia-card";

            const titulo = document.createElement("h3");
            titulo.textContent = nome;
            card.appendChild(titulo);

            if (academia.tags?.["addr:street"]) {
                const endereco = document.createElement("p");
                endereco.textContent = academia.tags["addr:street"];
                card.appendChild(endereco);
            }

            lista.appendChild(card);
        });
    } catch (erro) {
        console.error(erro);
        lista.innerHTML =
            "<p>Não foi possível buscar as academias. Tente novamente mais tarde.</p>";
    }
}


/* =====================================================
   TREINOS
===================================================== */

let objetivoSelecionado = "";

function selecionarObjetivo(objetivo) {
    objetivoSelecionado = objetivo;

    const tempo = document.getElementById("tempoTreino");
    if (!tempo) return;

    tempo.innerHTML = `
        <h3>Qual é o seu nível de experiência?</h3>
        <select id="tempo">
            <option value="iniciante">Iniciante</option>
            <option value="intermediario">Intermediário</option>
            <option value="avancado">Avançado</option>
        </select>
        <button type="button" onclick="gerarTreino()">Gerar treino</button>
    `;
}

function gerarTreino() {
    const tempo = document.getElementById("tempo");
    const resultado = document.getElementById("resultadoTreino");

    if (!tempo || !resultado || !objetivoSelecionado) return;

    const nivel = tempo.value;

    const objetivos = {
        hipertrofia: "Treino com foco em força e desenvolvimento muscular",
        emagrecer: "Plano de atividade física variada",
        resistencia: "Atividades voltadas ao desenvolvimento da resistência"
    };

    const niveis = {
        iniciante: "Iniciante",
        intermediario: "Intermediário",
        avancado: "Avançado"
    };

    resultado.innerHTML = `
        <h2>${escaparHTML(objetivos[objetivoSelecionado] || "Plano de treino")}</h2>
        <p>Nível selecionado: ${niveis[nivel]}</p>
        <p>Procure orientação de um profissional de educação física para adaptar os exercícios às suas necessidades.</p>
    `;
}


/* =====================================================
   GIFS DOS EXERCÍCIOS
===================================================== */

function mostrarGif(exercicio) {
    const gifs = {
        supino: "gifs/supino.gif",
        agachamento: "gifs/agachamento.gif",
        remada: "gifs/remada.gif"
    };

    const area = document.getElementById("gifArea");
    if (!area) return;

    if (!gifs[exercicio]) {
        area.textContent = "Exercício não encontrado.";
        return;
    }

    area.innerHTML = "";

    const imagem = document.createElement("img");
    imagem.src = gifs[exercicio];
    imagem.alt = "Demonstração do exercício " + exercicio;
    imagem.className = "gif-exercicio";

    area.appendChild(imagem);
}


/* =====================================================
   DEPOIMENTOS
===================================================== */

const depoimentos = [
    {
        nome: "Maria Silva",
        cargo: "Cliente Fit Sper",
        texto: "Excelente atendimento e site muito fácil de usar!"
    },
    {
        nome: "João Santos",
        cargo: "Cliente Fit Sper",
        texto: "Gostei da facilidade para encontrar academias."
    },
    {
        nome: "Lucas Oliveira",
        cargo: "Cliente Fit Sper",
        texto: "O Fit Sper possui várias funções interessantes."
    },
    {
        nome: "Ana Costa",
        cargo: "Cliente Fit Sper",
        texto: "Achei o site moderno e fácil de navegar."
    }
];

let indiceAtual = 0;
let intervaloDepoimentos = null;

function mostrarDepoimento(indice) {
    const container = document.getElementById("depoimento-container");
    if (!container || depoimentos.length === 0) return;

    indiceAtual = (indice + depoimentos.length) % depoimentos.length;
    const depoimento = depoimentos[indiceAtual];

    container.innerHTML = `
        <div class="depoimento-card">
            <h3>${escaparHTML(depoimento.nome)}</h3>
            <strong>${escaparHTML(depoimento.cargo)}</strong>
            <p>“${escaparHTML(depoimento.texto)}”</p>
        </div>
    `;

    document.querySelectorAll(".dot").forEach((dot, i) => {
        dot.classList.toggle("ativo", i === indiceAtual);
    });
}

function criarDots() {
    const container = document.getElementById("dots-container");
    if (!container) return;

    container.innerHTML = "";

    depoimentos.forEach((_, indice) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "dot";
        dot.setAttribute("aria-label", "Ver depoimento " + (indice + 1));

        dot.addEventListener("click", function () {
            mostrarDepoimento(indice);
            iniciarAutomatico();
        });

        container.appendChild(dot);
    });
}

function iniciarAutomatico() {
    clearInterval(intervaloDepoimentos);

    intervaloDepoimentos = setInterval(() => {
        mostrarDepoimento(indiceAtual + 1);
    }, 5000);
}


/* =====================================================
   FAQ — APENAS UMA PERGUNTA ABERTA
===================================================== */

function iniciarFAQ() {
    const perguntas = document.querySelectorAll(".faq-pergunta");

    perguntas.forEach(pergunta => {
        pergunta.addEventListener("click", function () {
            const item = this.closest(".faq-item");
            if (!item) return;

            const estavaAberto = item.classList.contains("ativo");

            document.querySelectorAll(".faq-item").forEach(outro => {
                outro.classList.remove("ativo");

                const icone = outro.querySelector(".faq-icone");
                if (icone) icone.textContent = "+";

                const botao = outro.querySelector(".faq-pergunta");
                if (botao) botao.setAttribute("aria-expanded", "false");
            });

            if (!estavaAberto) {
                item.classList.add("ativo");

                const icone = item.querySelector(".faq-icone");
                if (icone) icone.textContent = "−";

                this.setAttribute("aria-expanded", "true");
            }
        });
    });
}


/* =====================================================
   INICIALIZAÇÃO GERAL
===================================================== */

document.addEventListener("DOMContentLoaded", function () {
    inicializarImagens();
    inicializarPedidos();
    registrarAcesso();

    // Tema salvo
    if (localStorage.getItem("tema") === "dark") {
        document.body.classList.add("dark");
    }

    atualizarIcone();

    // Proteção básica de navegação para demonstração escolar
    verificarAcesso();

    // Carrega apenas os dados presentes na página atual
    if (document.body.classList.contains("pagina-admin")) {
        carregarPainel();
    }

    if (document.getElementById("listaProdutos")) {
        carregarProdutosLoja();
    }

    if (document.getElementById("academias")) {
        buscarAcademias();
    }

    if (document.getElementById("depoimento-container")) {
        criarDots();
        mostrarDepoimento(0);
        iniciarAutomatico();
    }

    iniciarFAQ();
});

document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // 1. MENU RESPONSIVO
    // ========================================

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (menuToggle && mainNav) {
        menuToggle.addEventListener("click", () => {
            const menuAberto = mainNav.classList.toggle("menu-aberto");

            menuToggle.setAttribute("aria-expanded", menuAberto);

            const icone = menuToggle.querySelector("i");

            if (icone) {
                icone.classList.toggle("fa-bars", !menuAberto);
                icone.classList.toggle("fa-xmark", menuAberto);
            }
        });

        // Fecha o menu após clicar em um link
        mainNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                mainNav.classList.remove("menu-aberto");
                menuToggle.setAttribute("aria-expanded", "false");

                const icone = menuToggle.querySelector("i");

                if (icone) {
                    icone.classList.remove("fa-xmark");
                    icone.classList.add("fa-bars");
                }
            });
        });
    }

    // ========================================
    // 2. PERGUNTAS FREQUENTES (FAQ)
    // Apenas uma pergunta aberta por vez
    // ========================================

    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(item => {
        const pergunta = item.querySelector(".faq-question");
        const resposta = item.querySelector(".faq-answer");
        const icone = pergunta?.querySelector("i");

        if (!pergunta || !resposta) return;

        // Começa com todas as respostas fechadas
        resposta.hidden = true;
        pergunta.setAttribute("aria-expanded", "false");

        pergunta.addEventListener("click", () => {
            const estavaAberta =
                pergunta.getAttribute("aria-expanded") === "true";

            // Fecha todas as perguntas
            faqItems.forEach(outroItem => {
                const outraPergunta =
                    outroItem.querySelector(".faq-question");

                const outraResposta =
                    outroItem.querySelector(".faq-answer");

                const outroIcone =
                    outraPergunta?.querySelector("i");

                if (outraPergunta && outraResposta) {
                    outraPergunta.setAttribute("aria-expanded", "false");
                    outraResposta.hidden = true;
                }

                if (outroIcone) {
                    outroIcone.classList.remove("fa-minus");
                    outroIcone.classList.add("fa-plus");
                }
            });

            // Se estava fechada, abre a pergunta clicada
            if (!estavaAberta) {
                pergunta.setAttribute("aria-expanded", "true");
                resposta.hidden = false;

                if (icone) {
                    icone.classList.remove("fa-plus");
                    icone.classList.add("fa-minus");
                }
            }
        });
    });

    // ========================================
    // 3. DESTAQUE DO LINK DE NAVEGAÇÃO
    // ========================================

    const secoes = document.querySelectorAll(
        "main section[id]"
    );

    const linksNavegacao = document.querySelectorAll(
        ".nav a[href^='#']"
    );

    function atualizarNavegacao() {
        let secaoAtual = "";

        secoes.forEach(secao => {
            const posicao = secao.getBoundingClientRect();

            if (posicao.top <= 150 && posicao.bottom > 150) {
                secaoAtual = secao.id;
            }
        });

        linksNavegacao.forEach(link => {
            const destino = link.getAttribute("href");

            link.classList.toggle(
                "active",
                destino === `#${secaoAtual}`
            );
        });
    }

    window.addEventListener("scroll", atualizarNavegacao, {
        passive: true
    });

    atualizarNavegacao();

    // ========================================
    // 4. ANO AUTOMÁTICO NO RODAPÉ
    // ========================================

    const rodapeAno = document.querySelector(".footer-bottom");

    if (rodapeAno) {
        rodapeAno.innerHTML = rodapeAno.innerHTML.replace(
            /©\s*\d{4}/,
            `© ${new Date().getFullYear()}`
        );
    }

});

function loginADM() {
    const usuario = document.getElementById("adminUser").value.trim();
    const senha = document.getElementById("adminSenha").value;
    const erro = document.getElementById("erro");

    // Identificações autorizadas
    const usuariosPermitidos = [
        "9000456KYK",
        "8000456FBL"
    ];

    // Senha administrativa compartilhada
    const senhaCorreta = "2@&yF";

    erro.textContent = "";

    if (
        usuariosPermitidos.includes(usuario) &&
        senha === senhaCorreta
    ) {
        sessionStorage.setItem("adminLogado", "true");

        window.location.href = "admin.html";
    } else {
        erro.textContent =
            "Identificação ou senha incorreta. Acesso negado.";
    }
}

function verificarAcesso() {
    const pagina = window.location.pathname.toLowerCase();

    if (pagina.endsWith("admin.html")) {
        if (sessionStorage.getItem("adminLogado") !== "true") {
            window.location.replace("login-adm.html");
        }
    }

    if (pagina.endsWith("home.html")) {
        if (!localStorage.getItem("usuarioLogado")) {
            window.location.replace("login.html");
        }
    }
}

// Verifica o acesso ao abrir uma página
verificarAcesso();
function sairAdmin() {
    sessionStorage.removeItem("adminLogado");
    window.location.href = "index.html";
}HTMLModElement

/* =========================================
   MINHA CONTA - PERFIL DO USUÁRIO
========================================= */

let fotoPerfilNova = "";

function carregarConta() {
    const email = localStorage.getItem("usuarioLogado");

    // Só executa na página Minha Conta
    if (!document.getElementById("formConta")) return;

    if (!email) {
        window.location.replace("login.html");
        return;
    }

    const usuarios = obterJSON("usuarios", {});
    const usuario = usuarios[email];

    if (!usuario) {
        localStorage.removeItem("usuarioLogado");
        window.location.replace("login.html");
        return;
    }

    document.getElementById("emailPerfil").value = email;
    document.getElementById("nomePerfil").value = usuario.nome || "";
    document.getElementById("telefonePerfil").value =
        usuario.telefone || "";
    document.getElementById("cpfPerfil").value = usuario.cpf || "";

    if (usuario.foto) {
        document.getElementById("fotoPerfil").src = usuario.foto;
    }
}

function selecionarFotoPerfil(evento) {
    const arquivo = evento.target.files[0];
    const mensagem = document.getElementById("mensagem");

    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
        mensagem.textContent = "Escolha um arquivo de imagem.";
        evento.target.value = "";
        return;
    }

    // Limite para evitar imagens grandes demais no armazenamento local
    if (arquivo.size > 5 * 1024 * 1024) {
        mensagem.textContent =
            "A imagem deve ter no máximo 5 MB.";
        evento.target.value = "";
        return;
    }

    const leitor = new FileReader();

    leitor.onload = function () {
        const imagem = new Image();

        imagem.onload = function () {
            const canvas = document.createElement("canvas");
            const tamanhoMaximo = 400;

            let largura = imagem.width;
            let altura = imagem.height;

            if (largura > altura && largura > tamanhoMaximo) {
                altura = Math.round(
                    altura * tamanhoMaximo / largura
                );
                largura = tamanhoMaximo;
            } else if (altura >= largura && altura > tamanhoMaximo) {
                largura = Math.round(
                    largura * tamanhoMaximo / altura
                );
                altura = tamanhoMaximo;
            }

            canvas.width = largura;
            canvas.height = altura;

            const contexto = canvas.getContext("2d");
            contexto.drawImage(imagem, 0, 0, largura, altura);

            fotoPerfilNova = canvas.toDataURL("image/jpeg", 0.8);

            document.getElementById("fotoPerfil").src =
                fotoPerfilNova;

            mensagem.textContent = "Foto selecionada. Salve as alterações.";
        };

        imagem.onerror = function () {
            mensagem.textContent = "Não foi possível abrir essa imagem.";
        };

        imagem.src = leitor.result;
    };

    leitor.readAsDataURL(arquivo);
}

function salvarPerfil(evento) {
    evento.preventDefault();

    const email = localStorage.getItem("usuarioLogado");
    const mensagem = document.getElementById("mensagem");

    if (!email) {
        window.location.replace("login.html");
        return;
    }

    const usuarios = obterJSON("usuarios", {});
    const usuario = usuarios[email];

    if (!usuario) {
        mensagem.textContent = "Conta não encontrada. Entre novamente.";
        return;
    }

    const nome = document.getElementById("nomePerfil").value.trim();
    const telefone = document.getElementById("telefonePerfil").value.trim();
    const cpf = document.getElementById("cpfPerfil").value.trim();

    if (!nome) {
        mensagem.textContent = "Informe seu nome completo.";
        return;
    }

    usuario.nome = nome;
    usuario.telefone = telefone;
    usuario.cpf = cpf;

    if (fotoPerfilNova) {
        usuario.foto = fotoPerfilNova;
    }

    usuarios[email] = usuario;

    try {
        localStorage.setItem("usuarios", JSON.stringify(usuarios));
        fotoPerfilNova = "";
        mensagem.textContent = "Informações atualizadas com sucesso!";
    } catch (erro) {
        mensagem.textContent =
            "Não foi possível salvar. Escolha uma foto menor.";
    }
}

// Inicializa os recursos da página de perfil
document.addEventListener("DOMContentLoaded", function () {
    carregarConta();

    const fotoArquivo = document.getElementById("fotoArquivo");
    if (fotoArquivo) {
        fotoArquivo.addEventListener("change", selecionarFotoPerfil);
    }

    const formConta = document.getElementById("formConta");
    if (formConta) {
        formConta.addEventListener("submit", salvarPerfil);
    }
});
