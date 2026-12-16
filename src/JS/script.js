function validar() {
    let usuario = document.getElementById("usuario").value;
    let senha = document.getElementById("senha").value;

    if (usuario === "" || senha === "") {
        alert("Por favor, preencha todos os campos.");
        return;
    }

    if (usuario === "admin" && senha === "123") {
        location.href = "turma.html";
    } else {
        alert("Usuário e senha inválidos.");
    }
}
function home() { location.href = "home.html" }
function alunos() { location.href = "alunos.html" }

function trocar() { location.href = "ano.html"; }
function trocar2() { location.href = "unidades.html"; }
function trocar3() { location.href = "video.html"; }
function ano() { location.href = "unidades2.html" };
function solidos1() { location.href = "video2.html"; }
function solidos2() { location.href = "videopergunta.html"; }
function solidos3() { location.href = "videopergunta2.html"; }
function solidos4() { location.href = "videopergunta3.html"; }
function solidos5() { location.href = "videopergunta4.html"; }
function solidos6() { location.href = "videopergunta5.html"; }
function solidos7() { location.href = "perguntas.html"; }
function solidos8() { location.href = "perguntas2.html"; }
function solidos9() { location.href = "perguntas3.html"; }


const aside = document.getElementById("aside");
const video2 = document.getElementById("video2");
const botoesMenu = document.getElementById("botoesMenu");

const menus = {
    1: ["Base e estrutura", "Sistema de numeração babilônico e egípcio", "Sistema de numeração romano", "Sistema de numeraçãoindo-arábico (decimal)", "Números naturais", "Operações com números naturais", "Potenciação e Expressões numéricas"],
    2: ["Principais assuntos tratados:","Igualdades e desigualdades", "Propriedades das igualdades", "A balança em equilíbrio", "O transferidor", "Polígonos", "Operações com números naturais", "Triângulos", "Quadriláteros"],
    3: ["Principais assuntos tratados:", "Elementos da geometria", "Ângulo ", "Classificação de ângulo", "Polígono", "Triângulo – classificação", "Quadriláteros", "Circunferência", "Construções geométricas"],
    4: ["Principais assuntos tratados:", "Elementos da geometria", "Ângulo ", "Classificação de ângulo", "Polígono", "Triângulo – classificação", "Quadriláteros", "Circunferência", "Construções geométricas"],
    5: ["Ideias de fração", "Frações equivalentes e simplificação de frações", "Comparação entre frações", "Adição de frações", "Subtração de frações", "Multiplicação de frações", "Divisão de frações", "Porcentagem"],
    6: ["Principais assuntos tratados:","Múltiplos de um número natural", "Divisores de um número", "Critérios de divisibilidade", "Números primos e compostos", "Fatoração"],
    7: ["O que é estatística", "Tabelas", "Gráficos estatísticos – gráfico de barra", "Pictograma", "Tabela de dupla entrada e gráfico de barras duplas", "Probabilidade", "Cálculo de probabilidade"],
    8: ["Principais assuntos tratados:", "Ideias da fração (parte do inteiro, razão, quociente e como operador)", "Leitura de uma fração", "Fração própria, imprópria e aparente", "Frações equivalentes"],
    9: ["Grandeza: comprimento", "Grandeza: perímetro", "Grandeza: área", "Grandeza: massa", "Grandezas: volume e capacidade"],
    10: ["Principais assuntos tratados:","Interpretar dados estatísticos em textos tabelas e gráficos e produzir textos sintetizando conclusões."," Realizar pesquisa coletados por meio de tabelas, gráficos de colunas, pictóricos e de linhas, e apresentar texto escrito com síntese dos resultados."," Identificar as variáveis e suas frequências e os elementos constitutivos em diferentes tipos de gráfico."," Planejar e coletar dados de pesquisa e fazer uso de planilhas eletrônicas para registro, representação e interpretação das informações, em tabelas, vários tipos de gráficos e texto."],
    11: ["Principais assuntos tratados:","Interpretar dados estatísticos em textos tabelas e gráficos e produzir textos sintetizando conclusões."," Realizar pesquisa coletados por meio de tabelas, gráficos de colunas, pictóricos e de linhas, e apresentar texto escrito com síntese dos resultados."," Identificar as variáveis e suas frequências e os elementos constitutivos em diferentes tipos de gráfico."," Planejar e coletar dados de pesquisa e fazer uso de planilhas eletrônicas para registro, representação e interpretação das informações, em tabelas, vários tipos de gráficos e texto."]
};



const menus2 = {
    1: ["Poliedros e Corpos Redondos", "Faces, Arestas e vértices", "Prisma", "Pirâmide", " Planificação Corpos Redondos", " Relação de Euler"],
    2: ["Sólidos geométricos", "Ponto e segmento de reta", "Semirretas e ângulos", "O transferidor", "Polígonos", "Operações com números naturais", "Triângulos", "Quadriláteros"],
    3: ["Circunferência", "Ponto e segmento de reta", "Construção de triângulos", "Reta perpendicular e reta paralela", "Construção de uma reta paralela e perpendicular", "Plano cartesiano", "Ampliação e redução"],
    4: ["Múltiplos de um número natural", "Divisores de um número", "Critérios de divisibilidade", "Números primos e compostos", "Decomposição em fatores primos"],
    5: ["Ideias de fração", "Frações equivalentes e simplificação de frações", "Comparação entre frações", "Adição de frações", "Subtração de frações", "Multiplicação de frações", "Divisão de frações", "Porcentagem"],
    6: ["A insuficiência dos números inteiros", "Comparação e reta numérica", "Mudança da forma decimal para a fracionária", "Operações com decimais", "Situações envolvendo mais de uma operação", "Porcentagem", "Ampliação e redução", "Quadriláteros"],
    7: ["O que é estatística", "Tabelas", "Gráficos estatísticos – gráfico de barra", "Pictograma", "Tabela de dupla entrada e gráfico de barras duplas", "Probabilidade", "Cálculo de probabilidade"],
    8: ["Grandeza: comprimento", "Grandeza: perímetro", "Grandeza: área", "Grandeza: massa", "Grandezas: volume e capacidade"]
};

const menus3 = {
    1: ["Revisão - Múltiplos, divisores e critérios de divisibilidade", "Desafio", "Divisores e múltiplos comuns", " Números primos e compostos", "Decomposição em fatores primos", "Máximo divisor comum (mdc)", "Mínimo múltiplo comum (mmc)", "Cálculo mental do mmc e propriedades"],
    2: ['Números positivos e números negativos', 'Conjunto dos números inteiros e a reta numérica', 'Comparando números inteiros', 'Adição com números inteiros', 'Subtração com números inteiros ', 'Multiplicação com números inteiros', "", "Uso de fluxograma para resolver problemas"],
    3: ["Circunferência e círculo", "Ângulos – ideia e tipos", "Ângulos congruentes, adjacentes, complementares e suplementares", "Ângulos formados por retas paralelas cortadas por uma reta transversal", "Geogebra", "Estudo dos polígonos", "Triângulos", "Régua e compasso"],
    4: ["Ideias de fração", "Frações equivalentes e simplificação de frações", "Comparação entre frações", "Adição de frações", " Subtração de frações", "Multiplicação de frações", "Divisão de frações", "Uso de fluxograma para resolver problemas"],
    5: ["Expressões algébricas", " Sequência recursiva", " Sequência não recursiva", "Equação", "Resolução de equações do 1° grau com uma incógnita"],
    6: ["Razão e Proporção", "Porcentagem e razão", "Porcentagem de uma quantidade", "Grandezas diretamente proporcionais", "Grandezas inversamente proporcionais", "Relação entre as grandezas que resulta em uma constante", "Simetria axial e Simetria de translação", "Simetria de rotação e Simetria central"],
    7: ["Área", "O metro quadrado (m²)", "Área de polígonos", "Ideia de volume", "Volume e capacidade"],
    8: ["Pesquisa censitária e pesquisa amostral", "Organização e apresentação dos dados", "Planilhas eletrônicas", "Média aritmética", "Pesquisa Estatística", "Probabilidade", "Probabilidade experimental X probabilidade teórica"]
}


const linksUnidades = {
    1: "geometria-unidade1.html",
    2: "igualdade-unidade2.html",
    3: "geometria-unidade3.html",
    4: "geometria-unidade4.html",
    5: "geometria-unidade5.html",
    6: "multiplos-divisores-cenas-1-a-6.html",
    7: "geometria-unidade7.html",
    8: "6ano-fracoes.html",
    9: "#",
    10: "graficos-tabelas-pesquisa-6ano-cenas-1-a-7.html",
    11:"#"
};

function abrirMenu(unidade) {
    if (!aside) return;

    if (!unidade) {
        aside.classList.remove("w-1/2");
        aside.classList.add("w-0");

        if (video2) video2.pause();

        return;
    }

    if (botoesMenu) {
        // Limpa o conteúdo anterior apenas uma vez
        botoesMenu.innerHTML = "";

        // VÍDEO DA UNIDADE
        if (unidade === 4 || unidade === 5) {
            const divVideo = document.createElement("div");

            divVideo.className = "w-full pb-6";

            const video = document.createElement("video");

            video.className =
                "w-full rounded-lg shadow-lg border-4 border-[#303638]";

            video.autoplay = true;
            video.controls = false;
            video.preload = "metadata";

            if (unidade === 4) {
                video.src = "./src/IMG/video_abertura2.mp4";
            }

            if (unidade === 5) {
                video.src = "./src/IMG/video-abertura-unidade5.mp4";
            }

            divVideo.appendChild(video);
            botoesMenu.appendChild(divVideo);

            video.play().catch(function (erro) {
                console.log("Não foi possível iniciar o vídeo:", erro);
            });
        }

        // TÓPICOS DA UNIDADE
        if (menus[unidade]) {
            const lista = menus[unidade];

            const ul = document.createElement("ul");

            ul.className = "list-disc list-inside space-y-3 px-4";

            lista.forEach(function (nome) {
                const li = document.createElement("li");

                li.className = "text-white text-base sm:text-xl py-2";
                li.textContent = nome;

                ul.appendChild(li);
            });

            botoesMenu.appendChild(ul);

            // BOTÃO INICIAR
            const button = document.createElement("a");

            button.href = linksUnidades[unidade] || "#";
            button.textContent = "Iniciar";

            button.className =
                "w-1/2 min-h-16 bg-amber-300 border-4 border-[#303638] rounded-[20px] text-black text-2xl font-bold text-center flex items-center justify-center hover:bg-amber-700 transition mt-6";

            botoesMenu.appendChild(button);
        }
    }

    // ABRIR MENU
    if (aside.classList.contains("w-0")) {
        aside.classList.remove("w-0");
        aside.classList.add("w-1/2");
    }
}


function abrirMenu2(unidade) {
    if (!aside) return;

    if (!unidade) {
        aside.classList.remove("w-1/2");
        aside.classList.add("w-0");
        if (video2) video2.pause();
        return;
    }

    if (botoesMenu) {

        botoesMenu.innerHTML = "";

        // ====================================================
        // VÍDEO DA UNIDADE
        // ====================================================



        // ====================================================
        // BOTÕES DA UNIDADE
        // ====================================================

        if (menus2[unidade]) {

            menus2[unidade].forEach(function (nome, index) {

                const div = document.createElement("div");

                div.className = "pb-6";

                const button = document.createElement("button");

                button.className =
                    "w-full min-h-20 bg-red-600 border-4 border-[#303638] rounded-[20px] flex items-center justify-center p-4 hover:bg-red-700 transition";

                const h1 = document.createElement("h1");

                h1.className =
                    "text-white text-base sm:text-xl text-center";

                h1.textContent = nome;

                button.appendChild(h1);

                div.appendChild(button);

                botoesMenu.appendChild(div);


                // Unidade 5 - primeiro botão
                if (unidade === 1 && index === 0) {

                    button.onclick = function () {

                        window.location.href = "video2.html";

                    };

                }
                if (unidade === 1 && index === 1) {

                    button.onclick = function () {

                        window.location.href = "video4.html";

                    };

                }
                if (unidade === 1 && index === 2) {

                    button.onclick = function () {

                        window.location.href = "video5.html";

                    };

                }



                // Unidade 2 - primeiro botão
                if (unidade === 2 && index === 0) {

                    button.onclick = function () {

                        window.location.href = "solidos-geometricos.html";

                    };

                }

            });

        }




    }

    if (aside.classList.contains("w-0")) {
        aside.classList.remove("w-0");
        aside.classList.add("w-1/2");

        if (video2) {
            video2.play().catch(function (erro) {
                console.log("Não foi possível iniciar o vídeo:", erro);
            });
        }
    }
}

function abrirMenu3(unidade) {
    if (!aside) return;

    if (!unidade) {
        aside.classList.remove("w-1/2");
        aside.classList.add("w-0");
        if (video2) video2.pause();
        return;
    }

    if (botoesMenu) {

        botoesMenu.innerHTML = "";

        // ====================================================
        // VÍDEO DA UNIDADE
        // ====================================================



        // ====================================================
        // BOTÕES DA UNIDADE
        // ====================================================

        if (menus3[unidade]) {

            menus3[unidade].forEach(function (nome, index) {

                const div = document.createElement("div");

                div.className = "pb-6";

                const button = document.createElement("button");

                button.className =
                    "w-full min-h-20 bg-red-600 border-4 border-[#303638] rounded-[20px] flex items-center justify-center p-4 hover:bg-red-700 transition";

                const h1 = document.createElement("h1");

                h1.className =
                    "text-white text-base sm:text-xl text-center";

                h1.textContent = nome;

                button.appendChild(h1);

                div.appendChild(button);

                botoesMenu.appendChild(div);

                if (unidade === 1) {
                    const cenas = {
                        0: 0,  // Revisão - Cena 1
                        1: 5,  // Desafio - Cena 6
                        2: 6,  // Divisores e múltiplos comuns - Cena 7
                        3: 7,  // Números primos e compostos - Cena 8
                        4: 8,  // Decomposição em fatores primos - Cena 9
                        5: 9,  // Máximo divisor comum (MDC) - Cena 10
                        6: 10, // Mínimo múltiplo comum (MMC) - Cena 11
                        7: 11  // Cálculo mental do MMC - Cena 12
                    };

                    if (cenas[index] !== undefined) {
                        button.onclick = function () {
                            window.location.href = "multiplos_divisores.html?cena=" + cenas[index];
                        };
                    }
                }


                // Unidade 5 - primeiro botão
                if (unidade === 2 && index === 0) {

                    button.onclick = function () {

                        window.location.href = "teste2.html";

                    };

                }

            });

        }




    }

    if (aside.classList.contains("w-0")) {
        aside.classList.remove("w-0");
        aside.classList.add("w-1/2");

        if (video2) {
            video2.play().catch(function (erro) {
                console.log("Não foi possível iniciar o vídeo:", erro);
            });
        }
    }
}




const configuracao = window.videoConfig || {};
const perguntasConfig = configuracao.perguntas || [];

const video = document.getElementById("meuVideo");
const perguntas = document.getElementById("perguntas");

const buttonA = document.getElementById("btn-a");
const buttonB = document.getElementById("btn-b");
const buttonC = document.getElementById("btn-c");
const buttonD = document.getElementById("btn-d");

const botaoA = document.getElementById("botao-a");
const botaoB = document.getElementById("botao-b");
const botaoC = document.getElementById("botao-c");
const botaoD = document.getElementById("botao-d");


if (video && perguntas) {

    let perguntaAtual = 0;
    let perguntaAtiva = false;
    let mudandoVideo = false;
    let perguntasRespondidas = new Set();


    // ========================================================
    // FORMATA RESPOSTAS
    // ========================================================

    function formatarResposta(valor) {

        if (valor === undefined || valor === null) return "";

        if (
            typeof valor === "string" &&
            /^\d+\/\d+$/.test(valor.trim())
        ) {
            const [numerador, denominador] = valor.trim().split("/");

            return `
                <span class="inline-flex flex-col items-center justify-center leading-none">
                    <span class="border-b-2 border-current px-1">${numerador}</span>
                    <span class="px-1">${denominador}</span>
                </span>
            `;
        }

        return valor;
    }


    // ========================================================
    // AJUSTA TAMANHO DA FONTE
    // ========================================================

    function ajustarTamanhoFonte(elemento) {

        if (!elemento) return;

        const caracteres = elemento.textContent.trim().length;

        elemento.classList.remove(
            "text-lg",
            "text-xl",
            "text-2xl",
            "text-3xl",
            "md:text-xl",
            "md:text-2xl",
            "md:text-3xl"
        );

        if (caracteres > 50) {

            elemento.classList.add(
                "text-lg",
                "md:text-xl"
            );

        } else if (caracteres > 30) {

            elemento.classList.add(
                "text-xl",
                "md:text-2xl"
            );

        } else if (caracteres > 15) {

            elemento.classList.add(
                "text-xl",
                "md:text-2xl"
            );

        } else {

            elemento.classList.add(
                "text-2xl",
                "md:text-3xl"
            );
        }

        elemento.classList.add("text-white");
    }


    function ajustarFonte() {

        ajustarTamanhoFonte(buttonA);
        ajustarTamanhoFonte(buttonB);
        ajustarTamanhoFonte(buttonC);
        ajustarTamanhoFonte(buttonD);

    }


    // ========================================================
    // AJUSTA LAYOUT DOS BOTÕES
    // ========================================================

    function ajustarLayoutBotoes() {

        if (!perguntas) return;

        const botoes = [
            botaoA,
            botaoB,
            botaoC,
            botaoD
        ];

        const larguraTela = window.innerWidth;

        let textoGrande = false;


        botoes.forEach(function (botao) {

            if (
                !botao ||
                botao.classList.contains("hidden")
            ) {
                return;
            }

            const h1 = botao.querySelector("h1");

            if (!h1) return;

            if (h1.textContent.trim().length > 30) {
                textoGrande = true;
            }

        });


        // CELULAR

        if (larguraTela < 768) {

            perguntas.style.flexDirection = "column";

            botoes.forEach(function (botao) {

                if (botao) {
                    botao.style.width = "100%";
                }

            });

            return;
        }


        // TEXTO GRANDE

        if (textoGrande) {

            perguntas.style.flexDirection = "column";

            botoes.forEach(function (botao) {

                if (
                    !botao ||
                    botao.classList.contains("hidden")
                ) {
                    return;
                }

                botao.style.width = "100%";

            });

        } else {

            perguntas.style.flexDirection = "row";

            botoes.forEach(function (botao) {

                if (
                    !botao ||
                    botao.classList.contains("hidden")
                ) {
                    return;
                }

                botao.style.width = "25%";

            });

        }
    }


    window.ajustarFonte = ajustarFonte;
    window.ajustarLayoutBotoes = ajustarLayoutBotoes;

    // ========================================================
    // EMBARALHA ARRAY
    // ========================================================

    function embaralhar(array) {

        const copia = [...array];

        for (let i = copia.length - 1; i > 0; i--) {

            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [
                copia[i],
                copia[j]
            ] = [
                    copia[j],
                    copia[i]
                ];
        }

        return copia;
    }


    // ========================================================
    // VERIFICA QUAIS RESPOSTAS ESTÃO VISÍVEIS
    // ========================================================

    function respostaPodeAparecer(pergunta, letra) {

        if (!pergunta) return false;

        // A sempre pode aparecer se existir
        if (letra === "A") {

            return (
                pergunta.botoes &&
                pergunta.botoes.A !== undefined &&
                pergunta.respostas &&
                pergunta.respostas.A
            );
        }

        // B
        if (letra === "B") {

            if (
                !pergunta.botoes ||
                pergunta.botoes.B === undefined ||
                !pergunta.respostas ||
                !pergunta.respostas.B
            ) {
                return false;
            }

            if (pergunta.mostrarB !== undefined) {
                return pergunta.mostrarB === true;
            }

            return true;
        }

        // C
        if (letra === "C") {

            if (
                !pergunta.botoes ||
                pergunta.botoes.C === undefined ||
                !pergunta.respostas ||
                !pergunta.respostas.C
            ) {
                return false;
            }

            if (pergunta.mostrarC !== undefined) {
                return pergunta.mostrarC === true;
            }

            return true;
        }

        // D
        if (letra === "D") {

            if (
                !pergunta.botoes ||
                pergunta.botoes.D === undefined ||
                !pergunta.respostas ||
                !pergunta.respostas.D
            ) {
                return false;
            }

            if (pergunta.mostrarD !== undefined) {
                return pergunta.mostrarD === true;
            }

            // Por padrão, D só aparece na primeira pergunta
            return perguntaAtual === 0;
        }

        return false;
    }


    // ========================================================
    // EMBARALHA AS RESPOSTAS
    // ========================================================

    function criarRespostasEmbaralhadas(pergunta) {
        if (!pergunta || !pergunta.botoes || !pergunta.respostas) {
            return [];
        }

        const respostas = [];

        ["A", "B", "C", "D"].forEach(function (letra) {
            if (respostaPodeAparecer(pergunta, letra)) {
                respostas.push({
                    letra: letra,
                    texto: pergunta.botoes[letra],
                    acao: pergunta.respostas[letra]
                });
            }
        });

        return embaralhar(respostas);
    }


    // ========================================================
    // COLOCA RESPOSTA NO BOTÃO
    // ========================================================

    function configurarBotao(botao, resposta) {
        if (!botao || !resposta) return;

        botao.innerHTML = formatarResposta(resposta.texto);
        botao.onclick = null;

        botao.onclick = function () {
            responder(resposta.letra);
        };
    }



    // ========================================================
    // ATUALIZA OS BOTÕES
    // ========================================================

    function atualizarBotoes(pergunta) {

        if (!pergunta || !pergunta.botoes) {
            return;
        }

        // ====================================================
        // ESCONDE TODOS OS BOTÕES PRIMEIRO
        // ====================================================

        if (botaoA) {
            botaoA.classList.add("hidden");
        }

        if (botaoB) {
            botaoB.classList.add("hidden");
        }

        if (botaoC) {
            botaoC.classList.add("hidden");
        }

        if (botaoD) {
            botaoD.classList.add("hidden");
        }


        // ====================================================
        // EMBARALHA SOMENTE AS RESPOSTAS DISPONÍVEIS
        // ====================================================

        const respostasEmbaralhadas =
            criarRespostasEmbaralhadas(pergunta);


        // ====================================================
        // COLOCA AS RESPOSTAS NOS ESPAÇOS VISUAIS
        // ====================================================

        const botoesVisuais = [

            {
                botao: buttonA,
                container: botaoA
            },

            {
                botao: buttonB,
                container: botaoB
            },

            {
                botao: buttonC,
                container: botaoC
            },

            {
                botao: buttonD,
                container: botaoD
            }

        ];


        respostasEmbaralhadas.forEach(
            function (resposta, indice) {

                const espaco =
                    botoesVisuais[indice];

                if (!espaco) return;

                configurarBotao(
                    espaco.botao,
                    resposta
                );

                if (espaco.container) {

                    espaco.container.classList.remove(
                        "hidden"
                    );

                }

            }
        );


        // ====================================================
        // REGRAS DE VISIBILIDADE
        // ====================================================

        // B
        if (botaoB) {

            if (
                pergunta.mostrarB !== undefined &&
                pergunta.mostrarB === false
            ) {

                botaoB.classList.add("hidden");

            }

        }


        // C
        if (botaoC) {

            if (
                pergunta.mostrarC !== undefined &&
                pergunta.mostrarC === false
            ) {

                botaoC.classList.add("hidden");

            }

        }


        // D
        if (botaoD) {

            if (
                pergunta.mostrarD !== undefined
            ) {

                if (pergunta.mostrarD) {

                    botaoD.classList.remove(
                        "hidden"
                    );

                } else {

                    botaoD.classList.add(
                        "hidden"
                    );

                }

            }

        }


        // ====================================================
        // AJUSTA FONTE E LAYOUT
        // ====================================================

        ajustarFonte();

        ajustarLayoutBotoes();

    }


    // ========================================================
    // CARREGA E TROCA O VÍDEO
    // ========================================================

    function carregarVideo(
        videoUrl,
        tempo = 0,
        continuar = true
    ) {

        if (!video || !videoUrl) return;


        video.pause();

        video.src = videoUrl;

        video.load();


        video.addEventListener(
            "loadedmetadata",
            function carregarTempo() {

                video.removeEventListener(
                    "loadedmetadata",
                    carregarTempo
                );


                video.currentTime = tempo || 0;


                if (continuar) {

                    video.play().catch(function (erro) {

                        console.log(
                            "Erro ao iniciar o vídeo:",
                            erro
                        );

                    });

                }

            }
        );

    }


    // ========================================================
    // VERIFICA O TEMPO DO VÍDEO
    // ========================================================

    video.addEventListener(
        "timeupdate",
        function () {

            if (mudandoVideo) return;

            if (
                perguntaAtual >=
                perguntasConfig.length
            ) {
                return;
            }

            if (perguntaAtiva) return;


            const pergunta = perguntasConfig[perguntaAtual];

            if (!pergunta) return;

            if (video.currentTime >= pergunta.pararEm) {
                video.pause();

                atualizarBotoes(pergunta);
                perguntas.classList.remove("hidden");

                perguntaAtiva = true;
            }

        }
    );


    // ========================================================
    // RESPONDER PERGUNTA
    // ========================================================

    window.responder = function (resposta) {

        if (!perguntaAtiva) return;


        const pergunta =
            perguntasConfig[perguntaAtual];


        if (!pergunta) return;


        const escolha =
            pergunta.respostas?.[resposta];


        if (!escolha) return;


        perguntaAtiva = false;

        mudandoVideo = true;

        perguntas.classList.add("hidden");


        // ====================================================
        // VOLTAR PARA O INÍCIO
        // ====================================================

        if (
            escolha.voltarInicio === true ||
            (
                perguntaAtual === 15 &&
                resposta === "A"
            )
        ) {

            perguntaAtual = 0;


            const primeiraPergunta =
                perguntasConfig[0];


            if (primeiraPergunta?.video) {

                carregarVideo(
                    primeiraPergunta.video,
                    0,
                    true
                );

            } else {

                video.currentTime = 0;

                video.play().catch(
                    function (erro) {

                        console.log(
                            "Erro ao iniciar o vídeo:",
                            erro
                        );

                    }
                );

            }


            setTimeout(
                function () {

                    atualizarBotoes(
                        primeiraPergunta
                    );

                    mudandoVideo = false;

                },
                300
            );


            return;
        }
        // ====================================================
        // IR PARA OUTRA PÁGINA
        // ====================================================

        if (escolha.pagina) {

            window.location.href = escolha.pagina;

            return;
        }


        // ====================================================
        // DEFINE A PRÓXIMA PERGUNTA
        // ====================================================

        perguntaAtual =
            escolha.proxima;


        const proximaPergunta =
            perguntasConfig[perguntaAtual];


        if (!proximaPergunta) {

            mudandoVideo = false;

            return;
        }


        // ====================================================
        // SE A PRÓXIMA PERGUNTA TIVER OUTRO VÍDEO
        // ====================================================

        if (proximaPergunta.video) {

            carregarVideo(
                proximaPergunta.video,
                escolha.tempo || 0,
                true
            );

        } else {

            video.currentTime =
                escolha.tempo || 0;


            video.addEventListener(
                "seeked",
                function continuarVideo() {

                    video.removeEventListener(
                        "seeked",
                        continuarVideo
                    );


                    video.play().catch(
                        function (erro) {

                            console.log(
                                "Erro ao continuar o vídeo:",
                                erro
                            );

                        }
                    );

                }
            );

        }


        setTimeout(
            function () {

                mudandoVideo = false;

            },
            300
        );

    };


    // ========================================================
    // INICIALIZAÇÃO
    // ========================================================

    if (perguntasConfig.length > 0) {

        const primeiraPergunta =
            perguntasConfig[0];


        atualizarBotoes(
            primeiraPergunta
        );


        if (primeiraPergunta.video) {

            carregarVideo(
                primeiraPergunta.video,
                0,
                true
            );

        }

    }

}


// ============================================================
// CAIXA DE CONTEÚDO
// ============================================================

const btnCriar =
    document.getElementById("btnCriar");

const caixaConteudo =
    document.getElementById("caixaConteudo");

const conteudo =
    document.getElementById("conteudo");

const conteudoEnviar =
    document.getElementById("conteudoEnviar");


if (btnCriar) {

    btnCriar.addEventListener(
        "click",
        function () {

            caixaConteudo.classList.remove(
                "hidden"
            );

            caixaConteudo.classList.add(
                "flex"
            );

            btnCriar.classList.add(
                "hidden"
            );

            conteudo.focus();

        }
    );

}


// ============================================================
// BOTÃO ENVIAR
// ============================================================

const btnEnviar =
    document.getElementById("btnEnviar");


if (btnEnviar) {

    btnEnviar.addEventListener(
        "click",
        function () {

            conteudoEnviar.value =
                conteudo.value;

        }
    );

}


// ============================================================
// REDIMENSIONAMENTO DA TELA
// ============================================================

window.addEventListener(
    "resize",
    function () {

        if (
            typeof ajustarLayoutBotoes ===
            "function"
        ) {

            ajustarLayoutBotoes();

        }

    }
);