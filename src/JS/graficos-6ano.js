/* =====================================================================
   GRÁFICOS, TABELAS E PESQUISA ESTATÍSTICA — 6º ano (cenas 1 a 7)
   Conteúdo do vídeo: utilitários e construtores de gráficos, objetos
   (figuras, tabelas, gráficos), cenas (S), quadros das perguntas
   (FIGSPEC_DATA) e mapa de áudios/vídeos (MED). O motor vem depois.
   ===================================================================== */

   function unidades(){
      location.href = "unidades.html"
    }
const fmt = (v, d) =>
    typeof d === "number"
        ? v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d })
        : v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const CP = ["#6366f1", "#ec4899", "#059669", "#0284c7", "#c026d3", "#ea580c", "#0d9488", "#7c3aed"];
function niceMax(v) {
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
function lbl(x, y, t, c, a = "middle", ex = "") {
    const q = String(t).split("\n");
    return `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}" ${ex}>${q.map((l, i) => `<tspan x="${x}" dy="${i ? 15 : 0}">${l}</tspan>`).join("")}</text>`;
}
/* gráfico de colunas/barras — opções extras: hl {índice: grupo} destaca colunas; extra(m,pw,ph,band,max) desenha camadas extras */
function barChart(o) {
    const W = o.w || 560,
        H = o.h || 330,
        hz = !!o.horizontal;
    const m = {
        l: hz ? o.ml || 150 : o.ml || 56,
        r: o.mr || (hz ? 56 : 20),
        t: o.title ? (o.yTitle && !hz ? 60 : 44) : o.yTitle && !hz ? 28 : 16,
        b: hz ? 44 : o.mb || 58,
    };
    const vals = o.values,
        n = vals.length,
        max = o.max || niceMax(Math.max(...vals)),
        step = o.step || max / 5,
        pw = W - m.l - m.r,
        ph = H - m.t - m.b,
        vf = o.vfmt || ((v) => fmt(v));
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${o.title || "gráfico"}">`;
    if (o.title) s += lbl(W / 2, 22, o.title, "ct");
    for (let v = 0; v <= max + 1e-9; v += step) {
        if (!hz) {
            const y = m.t + ph - (v / max) * ph;
            s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" class="grid"/>` + lbl(m.l - 8, y + 4, (o.tfmt || fmt)(v), "tick", "end");
        } else {
            const x = m.l + (v / max) * pw;
            s += `<line y1="${m.t}" y2="${H - m.b}" x1="${x}" x2="${x}" class="grid"/>` + lbl(x, H - m.b + 17, (o.tfmt || fmt)(v), "tick");
        }
    }
    const band = (hz ? ph : pw) / n;
    vals.forEach((v, i) => {
        const col = o.colors ? o.colors[i % o.colors.length] : o.color || CP[i % CP.length],
            d = (o.delay ?? 300) + i * (o.gap ?? 240);
        if (!hz) {
            const bw = band * ((o.bws && o.bws[i]) || o.bw || 0.6),
                x = m.l + i * band + (band - bw) / 2,
                h = (v / max) * ph,
                y = m.t + ph - h;
            if (o.hl && o.hl[i])
                s += `<rect class="co" data-g="${o.hl[i]}" x="${x - 7}" y="${y - 28}" width="${bw + 14}" height="${h + 28 + 27}" rx="8" fill="rgba(252,211,77,.16)" stroke="#fcd34d" stroke-width="3"/>`;
            s += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="${col}" class="bar" style="--d:${d}ms"/>`;
            if (o.showVals !== false) s += lbl(x + bw / 2, y - 7, vf(v), "val fade", "middle", `style="--d:${d + 700}ms"`);
            s += lbl(x + bw / 2, m.t + ph + 19, o.labels[i], "lab");
        } else {
            const bh = band * (o.bw || 0.6),
                y = m.t + i * band + (band - bh) / 2,
                w = (v / max) * pw;
            s += `<rect x="${m.l}" y="${y}" width="${w}" height="${bh}" rx="4" fill="${col}" class="barH" style="--d:${d}ms"/>`;
            if (o.showVals !== false) s += lbl(m.l + w + 6, y + bh / 2 + 5, vf(v), "val fade", "start", `style="--d:${d + 700}ms"`);
            s += lbl(m.l - 8, y + bh / 2 + 5, o.labels[i], "lab", "end");
        }
    });
    s += `<line x1="${m.l}" y1="${m.t - 6}" x2="${m.l}" y2="${H - m.b}" class="ax"/><line x1="${m.l}" y1="${H - m.b}" x2="${W - m.r + 6}" y2="${H - m.b}" class="ax"/>`;
    if (o.yTitle) s += hz ? lbl(m.l - 8, m.t - 6, o.yTitle, "atit", "end") : lbl(m.l - 4, m.t - 12, o.yTitle, "atit", "start");
    if (o.xTitle) s += hz ? lbl(W - m.r, H - 6, o.xTitle, "atit", "end") : lbl(W - m.r, H - m.b + 44, o.xTitle, "atit", "end");
    if (o.extra) s += o.extra(m, pw, ph, band, max);
    return s + "</svg>";
}
/* gráfico de setores — hl {índice: grupo} destaca setor e item da legenda */
function pieChart(o) {
    const W = o.w || 520,
        H = o.h || 300,
        R = o.r || 112,
        cx = o.cx || R + 24,
        cy = (o.title ? 34 : 0) + (H - (o.title ? 34 : 0)) / 2;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${o.title || "gráfico de setores"}">`;
    if (o.title) s += lbl(W / 2, 22, o.title, "ct");
    let acc = 0,
        hs = "";
    const tot = o.values.reduce((a, b) => a + b, 0);
    o.values.forEach((v0, i) => {
        const v = (v0 / tot) * 100,
            col = o.colors ? o.colors[i] : CP[i % CP.length],
            d = (o.delay ?? 300) + i * (o.gap ?? 450);
        const a0 = ((acc * 3.6 - 90) * Math.PI) / 180,
            a1 = (((acc + v) * 3.6 - 90) * Math.PI) / 180;
        s += `<path d="M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${v > 50 ? 1 : 0} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z" fill="${col}" stroke="#10243a" stroke-width="2" class="pieIn" style="--d:${d}ms;transform-box:view-box;transform-origin:${cx}px ${cy}px"/>`;
        const mid = (acc + v / 2) * 3.6 - 90,
            rad = (mid * Math.PI) / 180,
            rr = v < 8 ? R * 1.2 : R * 0.62;
        s += lbl(
            cx + Math.cos(rad) * rr,
            cy + Math.sin(rad) * rr + 5,
            o.lfmt ? o.lfmt(v0, i) : fmt(v0) + "%",
            "val fade",
            "middle",
            `style="--d:${d + 800}ms;fill:#fff;paint-order:stroke;stroke:rgba(16,36,58,.8);stroke-width:4px;font-size:${o.fs || 14}px"`,
        );
        if (o.hl && o.hl[i])
            hs += `<path class="co" data-g="${o.hl[i]}" d="M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${v > 50 ? 1 : 0} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z" fill="rgba(252,211,77,.18)" stroke="#fcd34d" stroke-width="5" stroke-linejoin="round"/>`;
        if (o.legend !== false) {
            const ly = cy - ((o.values.length - 1) * 26) / 2 + i * 26;
            if (o.hl && o.hl[i])
                hs += `<rect class="co" data-g="${o.hl[i]}" x="${cx + R + 21}" y="${ly - 17}" width="${Math.max(90, o.labels[i].length * 9.5 + 46)}" height="28" rx="7" fill="rgba(252,211,77,.16)" stroke="#fcd34d" stroke-width="3"/>`;
            s +=
                `<rect x="${cx + R + 28}" y="${ly - 11}" width="16" height="16" rx="4" fill="${col}" class="fade" style="--d:${d}ms"/>` +
                lbl(cx + R + 52, ly + 2, o.labels[i], "lab fade", "start", `style="--d:${d}ms"`);
        }
        acc += v;
    });
    return s + hs + "</svg>";
}
/* gráfico de linhas — opções extras: hl {índice: grupo} destaca valores; hlAxis: grupo do início do eixo vertical; extra({m,pw,ph,X,Y,v}) */
function lineChart(o) {
    const W = o.w || 580,
        H = o.h || 330,
        m = { l: o.ml || 64, r: 22, t: o.title ? (o.yTitle ? 60 : 44) : o.yTitle ? 28 : 16, b: o.mb || 52 };
    const v = o.values,
        n = v.length,
        min = o.min ?? 0,
        max = o.max || niceMax(Math.max(...v)),
        step = o.step || (max - min) / 5,
        pw = W - m.l - m.r,
        ph = H - m.t - m.b;
    const X = (i) => m.l + (i * pw) / (n - 1),
        Y = (x) => m.t + ph - ((x - min) / (max - min)) * ph;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${o.title || "gráfico de linha"}">`;
    if (o.title) s += lbl(W / 2, 22, o.title, "ct");
    for (let t = min; t <= max + 1e-9; t += step) {
        const y = Y(t);
        s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" class="grid"/>` + lbl(m.l - 8, y + 4, (o.tfmt || fmt)(t), "tick", "end");
    }
    v.forEach((_, i) => {
        s += lbl(X(i), H - m.b + 19, o.labels[i], "lab");
    });
    if (o.hl)
        Object.entries(o.hl).forEach(([i, g]) => {
            s += `<rect class="co" data-g="${g}" x="${X(+i) - 40}" y="${Y(v[i]) - 31}" width="80" height="42" rx="9" fill="rgba(252,211,77,.16)" stroke="#fcd34d" stroke-width="3"/>`;
        });
    if (o.hlAxis)
        s += `<rect class="co" data-g="${o.hlAxis}" x="${m.l - 48}" y="${Y(min) - 13}" width="44" height="26" rx="7" fill="rgba(252,211,77,.16)" stroke="#fcd34d" stroke-width="3"/>`;
    s += `<path d="M${v.map((x, i) => `${X(i)},${Y(x)}`).join(" L")}" fill="none" stroke="${o.color}" stroke-width="${o.sw || 4}" stroke-linejoin="round" stroke-linecap="round" pathLength="1" class="line" style="--d:${o.delay || 300}ms"/>`;
    v.forEach((x, i) => {
        const dd = (o.delay || 300) + (i / (n - 1)) * 2400;
        s +=
            `<circle cx="${X(i)}" cy="${Y(x)}" r="6" fill="#10243a" stroke="${o.color}" stroke-width="3" class="dpop" style="--d:${dd}ms"/>` +
            lbl(X(i), Y(x) - 12, (o.vfmt || fmt)(x), "val fade", "middle", `style="--d:${dd + 200}ms"`);
    });
    s += `<line x1="${m.l}" y1="${m.t - 6}" x2="${m.l}" y2="${H - m.b}" class="ax"/><line x1="${m.l}" y1="${H - m.b}" x2="${W - m.r + 6}" y2="${H - m.b}" class="ax"/>`;
    if (o.yTitle) s += lbl(m.l - 4, m.t - 12, o.yTitle, "atit", "start");
    if (o.xTitle) s += lbl(W - m.r, H - 4, o.xTitle, "atit", "end");
    if (o.extra) s += o.extra({ m, pw, ph, X, Y, v });
    return s + "</svg>";
}

/* =====================================================================
   OBJETOS (figuras, tabelas e gráficos) usados nos passos e nas perguntas
   Cada objeto: {kind, cap (legenda), h (HTML/SVG), run (animação ao
   aparecer), go (animação disparada por "§go:"), desc (descrição para o
   roteiro)}. Para trocar um objeto por uma imagem, salve fig/<ID>.png.
   Destaques: elementos com class="co"/"tg"/"tgo" e data-g="N" acendem com
   "§hlg:N" (acumula) ou "§hlx:N" (apaga os anteriores).
   ===================================================================== */
const OBJ = {};
const CH = (id, kind, o, cap, extra = {}) => {
    OBJ[id] = Object.assign({ kind, o, cap, h: kind === "bar" ? barChart(o) : kind === "pie" ? pieChart(o) : lineChart(o) }, extra);
};
/* gatilhos ocultos para figuras das perguntas: cada trecho do áudio acende o grupo i+1 */
const trig = (cues, kind = "hlx") =>
    cues.map((c, i) => `<div class="vi hid" data-${kind}="${i + 1}" data-cue="${c}" style="display:none"></div>`).join("");
/* quadro de destaque com número (usado nos gráficos de elementos) */
const boxN = (g, x, y, w, h, n, lx, ly) =>
    `<g class="co" data-g="${g}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="rgba(252,211,77,.12)" stroke="#fcd34d" stroke-width="2.5"/>${n ? `<circle cx="${lx}" cy="${ly}" r="11" fill="#fcd34d" stroke="#10243a" stroke-width="2"/><text x="${lx}" y="${ly + 5}" text-anchor="middle" style="fill:#10243a;font-weight:800;font-size:13px">${n}</text>` : ""}</g>`;
/* preenche as células .tc uma a uma */
const fillCells = (el, t0, dt, grp = 1) =>
    el.querySelectorAll(".tc").forEach((td, i) =>
        setTimeout(
            () => {
                td.textContent = td.dataset.t;
                td.classList.add("pop");
            },
            t0 + Math.floor(i / grp) * dt,
        ),
    );

/* ---------- fontes (legendas) ---------- */
const CAP_DENGUE =
    "Fonte: Ministério da Saúde — Série histórica de casos de dengue, Brasil, 2000 a 2026 (Sinan): https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/d/dengue/situacao-epidemiologica/serie-historica-de-casos-notificados-de-dengue-2000-2026. Acesso em nov. 2026.";
const CAP_PRF =
    "Fonte: Polícia Rodoviária Federal — Anuário Estatístico 2025 (série histórica de sinistros, feridos e mortos, 2007 a 2025): https://www.gov.br/prf/pt-br/acesso-a-informacao/dados-abertos/diest-arquivos/anuario-2025_final.html/@@display-file/file. Acesso em: nov. 2026.";
const CAP_IBGE22 =
    "Fonte: IBGE — Censo Demográfico 2022: População e domicílios, primeiros resultados (publicação, 2023): https://biblioteca.ibge.gov.br/visualizacao/livros/liv102011.pdf. Acesso em: nov. 2026.";
const CAP_IBGEPOP =
    "Fonte: IBGE — População residente nos Censos Demográficos de 1970 a 2022, por sexo e grupos de idade (tabela): https://anda.ibge.gov.br/media/com_mediaibge/arquivos/6e3da28dfe74401c5464880d8896197f.pdf. Acesso em: nov. 2026.";
const CAP_SENATRAN =
    "Fonte: Senatran — frota de veículos emplacados, nov. 2025 (dados reunidos pela CNT no Boletim Unificado, dez. 2025): https://data.cnt.org.br/wp-content/uploads/2025/12/Boletim-Unificado-Dezembro-2025.pdf. Acesso em: nov. 2026.";
const FONTE_PRODES = [
    "Fonte: INPE/MMA — Apresentação PRODES 2026: taxas de desmatamento na Amazônia (16/10/2026):",
    "https://data.inpe.br/biomasbr/estimativa-de-desmatamento-na-amazonia-legal-para-2026/.",
    "Acesso em: nov. 2026.",
];

/* =====================================================================
   CENA 1 — Interpretando dados: saúde e trânsito (EF05MA24)
   ===================================================================== */
const dengAnos = ["2021", "2022", "2023", "2024", "2025"],
    dengV = [1.0, 2.4, 3.1, 10.3, 3.8];
const dengCor = dengV.map((_, i) => (i === 3 ? "#dc2626" : "#0284c7"));

/* passo 1: notícia com destaques (assunto, números, fonte) */
OBJ.c01_noticia_dengue = {
    kind: "texto",
    cap: CAP_DENGUE,
    h: `<div class="pop w-full max-w-[470px] rounded-xl border-l-8 border-amber-400 bg-[#f8f5ec] p-4 text-left text-[17px] leading-snug text-[#10243a] shadow-xl font-normal"><div class="mb-1 text-[12px] font-bold uppercase tracking-wider text-slate-500">Saúde · Notícia</div><div class="mb-2 text-[20px] font-extrabold leading-tight"><mark class="hl" data-g="2">Casos de dengue</mark> caem em 2025, depois do recorde de 2024</div>Segundo o <mark class="hl" data-g="4" style="font-weight:400">Ministério da Saúde</mark>, o Brasil registrou cerca de <mark class="hl" data-g="3" style="font-weight:400">10,3 milhões</mark> de casos de dengue em <mark class="hl" data-g="3" style="font-weight:400">2024</mark>, o maior número da série histórica. Em 2025, foram cerca de 3,8 milhões de casos. Até o mês de novembro de 2026, foram contabilizados cerca de 1,4 milhão de casos.</div>`,
};

/* passo 2 e pergunta reflexiva: tabela (1ª coluna, 2ª coluna, título em contorno vermelho, legenda) */
OBJ.c01_tabela_dengue = {
    kind: "tabela",
    cap: CAP_DENGUE,
    capg: 4,
    cab: ["Ano", "Casos (em milhões)"],
    linhas: dengAnos.map((a, i) => [a, fmt(dengV[i], 1)]),
    h: `<table class="sheet tab5"><tr><th colspan="2" class="tgo !bg-[#10243a] !text-amber-300 text-[16px]" data-g="3">Casos de dengue registrados no Brasil</th></tr><tr><td class="tg" data-g="1"><b>Ano</b></td><td class="tg" data-g="2"><b>Casos (em milhões)</b></td></tr>${dengAnos.map((a, i) => `<tr><td class="tc tg" data-g="1" data-t="${a}"></td><td class="tc tg" data-g="2" data-t="${fmt(dengV[i], 1)}"></td></tr>`).join("")}</table>`,
    run: (el) => fillCells(el, 500, 700, 2),
    desc: [
        "destaques sincronizados com o áudio (fundo amarelo-claro #FDE68A e contorno laranja #F59E0B de 3 px); cada destaque some quando entra o seguinte: 1ª coluna → 2ª coluna → 1ª linha (título, só contorno vermelho) → legenda abaixo da tabela (contorno amarelo)",
    ],
};

/* respostas da pergunta reflexiva após o passo 2: linhas destacadas e seta dupla com a conta */
function tabDengueHL(rA, rB, conta, cues) {
    return {
        kind: "tabela",
        tit: "Casos de dengue registrados no Brasil",
        cab: ["Ano", "Casos (em milhões)"],
        linhas: dengAnos.map((a, i) => [a, fmt(dengV[i], 1)]),
        cap: CAP_DENGUE,
        h: `<div class="relative inline-block pr-[150px]"><table class="sheet tab5"><tr><th colspan="2" class="!bg-[#10243a] !text-amber-300 text-[16px]">Casos de dengue registrados no Brasil</th></tr><tr><td><b>Ano</b></td><td><b>Casos (em milhões)</b></td></tr>${dengAnos
            .map((a, i) => {
                const g = i === rA ? 1 : i === rB ? 2 : 0;
                return `<tr><td class="${g ? "tg" : ""}" ${g ? `data-g="${g}"` : ""}>${a}</td><td class="${g ? "tg" : ""}" ${g ? `data-g="${g}"` : ""}>${fmt(dengV[i], 1)}</td></tr>`;
            })
            .join(
                "",
            )}</table><div class="seta co absolute" data-g="3" style="left:0;top:0"><svg width="26" height="10" class="block" style="overflow:visible"><path class="sp" d="" stroke="#fcd34d" stroke-width="3" fill="none"/></svg><span class="absolute whitespace-nowrap rounded-md bg-amber-300 px-2 py-0.5 text-[15px] font-extrabold text-[#10243a]" style="left:30px;top:50%;transform:translateY(-50%)">${conta}</span></div>${trig(cues)}</div>`,
        run: (el) => {
            const pos = () => {
                const t = el.querySelector("table"),
                    w = t.parentNode,
                    rs = t.querySelectorAll("tr"),
                    a = rs[rA + 2],
                    b = rs[rB + 2],
                    sw = el.querySelector(".seta");
                if (!a || !b || !sw) return;
                const R = (x) => x.getBoundingClientRect(),
                    W = R(w),
                    y1 = R(a).top - W.top + R(a).height / 2,
                    y2 = R(b).top - W.top + R(b).height / 2,
                    x = R(t).right - W.left + 8,
                    h = y2 - y1;
                sw.style.left = x + "px";
                sw.style.top = y1 + "px";
                sw.style.height = h + "px";
                const sv = sw.querySelector("svg");
                sv.setAttribute("height", h);
                sw.querySelector(".sp").setAttribute("d", `M2,6 L10,0 L18,6 M10,0 L10,${h} M2,${h - 6} L10,${h} L18,${h - 6}`);
            };
            pos();
            const iv = setInterval(() => {
                if (!el.isConnected) return clearInterval(iv);
                pos();
            }, 250);
        },
        desc: [],
    };
}
OBJ.c01_tab_dA = tabDengueHL(0, 1, "2,4 – 1,0 = 1,4", ["Em 2021, houve 1 milhão", "em 2022, 2,4", "houve um aumento"]);
OBJ.c01_tab_dA.desc = [
    "mesma tabela da pergunta, já preenchida",
    "destaque (fundo amarelo-claro e contorno laranja) na terceira linha da tabela (2021 | 1,0), no trecho “Em 2021, houve 1 milhão”; some quando entra o destaque seguinte",
    "destaque na quarta linha (2022 | 2,4), no trecho “em 2022, 2,4”; some quando entra a seta",
    "seta dupla amarela no lado direito da tabela, com as pontas nas linhas de 2021 e 2022, e ao lado o texto “2,4 – 1,0 = 1,4” (etiqueta amarela, texto azul-marinho), no trecho “houve um aumento”",
];
OBJ.c01_tab_ok = tabDengueHL(2, 3, "10,3 – 3,1 = 7,2", ["Em 2023, houve", "em 2024, 10,3", "Assim, houve um aumento de 7,2 milhões"]);
OBJ.c01_tab_ok.desc = [
    "mesma tabela da pergunta, já preenchida",
    "destaque na quinta linha (2023 | 3,1), no trecho “Em 2023, houve”; some quando entra o destaque seguinte",
    "destaque na sexta linha (2024 | 10,3), no trecho “em 2024, 10,3”; some quando entra a seta",
    "seta dupla amarela no lado direito da tabela, com as pontas nas linhas de 2023 e 2024, e ao lado o texto “10,3 – 3,1 = 7,2”, no trecho “Assim, houve um aumento de 7,2 milhões”",
];
OBJ.c01_tab_dC = tabDengueHL(3, 4, "?", ["Em 2024 houve", "em 2025, 3,8", "O número de casos"]);
OBJ.c01_tab_dC.desc = [
    "mesma tabela da pergunta, já preenchida",
    "destaque na sexta linha (2024 | 10,3), no trecho “Em 2024 houve”; some quando entra o destaque seguinte",
    "destaque na sétima linha (2025 | 3,8), no trecho “em 2025, 3,8”; some quando entra a seta",
    "seta dupla amarela no lado direito da tabela, com as pontas nas linhas de 2024 e 2025, e ao lado o texto “?”, no trecho “O número de casos”",
];

/* passo 3: gráfico de colunas */
CH(
    "c01_grafico_dengue",
    "bar",
    {
        labels: dengAnos,
        values: dengV,
        colors: dengCor,
        title: "Casos de dengue registrados no Brasil",
        yTitle: "Casos (em milhões)",
        xTitle: "Ano",
        max: 12,
        step: 2,
        gap: 420,
        vfmt: (v) => fmt(v, 1),
    },
    CAP_DENGUE,
);

/* passo 4: elementos do gráfico (1 título, 2 eixo vertical, 3 eixo horizontal; 4 = legenda abaixo) */
CH(
    "c01_grafico_dengue_el",
    "bar",
    {
        labels: dengAnos,
        values: dengV,
        colors: dengCor,
        title: "Casos de dengue registrados no Brasil",
        yTitle: "Casos (em milhões)",
        xTitle: "Ano",
        max: 12,
        step: 2,
        h: 330,
        mb: 58,
        delay: 0,
        gap: 120,
        vfmt: (v) => fmt(v, 1),
        extra: (m, pw, ph) => {
            const W = 560,
                H = 330;
            return (
                boxN(1, W / 2 - 172, 5, 344, 26, "1", W / 2 - 186, 18) +
                boxN(2, 4, m.t - 28, m.l + 128, 20, "", 0, 0) +
                boxN(2, 4, m.t - 8, m.l - 2, ph + 16, "2", m.l + 138, m.t - 18) +
                boxN(3, m.l - 6, H - m.b + 3, W - m.r - m.l + 14, 50, "3", W - m.r - 6, H - m.b + 44)
            );
        },
    },
    CAP_DENGUE,
    {
        capg: 4,
        desc: [
            "destaques sincronizados com o áudio (contorno amarelo #FCD34D de 2,5 px, preenchimento amarelo 12% opaco, com número em círculo amarelo): 1 — título; 2 — eixo vertical (números da escala e título “Casos (em milhões)”); 3 — eixo horizontal (anos e título “Ano”); 4 — fonte (a legenda abaixo do gráfico ganha contorno amarelo)",
            "colunas aparecem quase juntas (intervalo 0,12 s), sem a animação longa do passo anterior",
        ],
    },
);

/* passo 5 e pergunta reflexiva: gráfico de linhas (eixo vertical começa em 60 000) */
CH(
    "c01_grafico_prf",
    "line",
    {
        labels: ["2019", "2020", "2021", "2022", "2023", "2024", "2025"],
        values: [67558, 63585, 64567, 64606, 67766, 73156, 72529],
        min: 60000,
        max: 75000,
        step: 2500,
        title: "Sinistros de trânsito nas rodovias federais",
        yTitle: "Número de sinistros",
        xTitle: "Ano",
        vfmt: (v) => fmt(v),
        tfmt: (v) => fmt(v),
        color: "#fcd34d",
        delay: 400,
        ml: 70,
    },
    CAP_PRF,
);

/* respostas da pergunta reflexiva após o passo 5: setas paralelas aos segmentos e valores destacados */
const setasPRF =
    (g, de, ate, stag) =>
        ({ X, Y, v }) => {
            let s = "";
            for (let i = de; i < ate; i++) {
                const x1 = X(i),
                    y1 = Y(v[i]),
                    x2 = X(i + 1),
                    y2 = Y(v[i + 1]),
                    dx = x2 - x1,
                    dy = y2 - y1,
                    L = Math.hypot(dx, dy),
                    nx = dy / L,
                    ny = -dx / L,
                    off = 24,
                    a = 0.22,
                    b = 0.78;
                const p = [x1 + dx * a + nx * off, y1 + dy * a + ny * off, x1 + dx * b + nx * off, y1 + dy * b + ny * off],
                    ux = dx / L,
                    uy = dy / L,
                    hx = p[2],
                    hy = p[3];
                s += `<g class="co" data-g="${typeof g === "function" ? g(i) : g}" style="transition-delay:${stag ? (i - de) * 0.35 : 0}s"><line x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}" stroke="#fcd34d" stroke-width="3.5" stroke-linecap="round"/><path d="M${hx},${hy} L${hx - ux * 11 + uy * 6},${hy - uy * 11 - ux * 6} L${hx - ux * 11 - uy * 6},${hy - uy * 11 + ux * 6}Z" fill="#fcd34d"/></g>`;
            }
            return s;
        };
const prfFig = (o2, cues, box) => {
    const o = { ...OBJ.c01_grafico_prf.o, ...o2 };
    return { kind: "line", o, cap: CAP_PRF, h: `<div class="flex w-full flex-col items-center">${lineChart(o)}${box || ""}</div>` + trig(cues, "hlg") };
};
OBJ.c01_prf_dA = prfFig({ extra: setasPRF(1, 1, 6, true) }, ["Da esquerda para a direita"]);
OBJ.c01_prf_dA.desc = [
    "mesmo gráfico da pergunta",
    "setas amarelas paralelas a cada segmento da linha, acima deles, de 2020 até 2025; entram uma após a outra no trecho “Da esquerda para a direita”",
];
OBJ.c01_prf_ok = prfFig({ hl: { 1: 1, 5: 1, 6: 3 }, extra: setasPRF((i) => (i < 5 ? 2 : 4), 1, 6, true) }, [
    "De 2020 a 2024",
    "os valores aumentaram",
    "Em 2025",
    "uma pequena redução",
]);
OBJ.c01_prf_ok.desc = [
    "mesmo gráfico da pergunta",
    "destaque (quadro amarelo) nos valores de 2020 e 2024, no trecho “De 2020 a 2024”",
    "setas amarelas paralelas aos segmentos de 2020 a 2024, acima deles, no trecho “os valores aumentaram”",
    "destaque no valor de 2025, no trecho “Em 2025”",
    "seta paralela ao segmento de 2024 a 2025, no trecho “uma pequena redução”",
];
OBJ.c01_prf_dC = prfFig(
    { hl: { 0: 1, 6: 3 } },
    ["Em 2019, foram", "O dobro seria", "Em 2025, foram"],
    `<div class="co mx-auto mt-1 w-fit rounded-[9px] border-2 border-amber-300 bg-amber-300/20 px-4 py-1 text-[22px] font-extrabold text-[#f2efe6]" data-g="2">2 × 67 558 = 135 116</div>`,
);
OBJ.c01_prf_dC.desc = [
    "mesmo gráfico da pergunta",
    "destaque no valor de 2019, no trecho “Em 2019, foram”",
    "abaixo do gráfico, quadro arredondado (preenchimento amarelo 20% opaco, contorno amarelo 2 px) com o texto “2 × 67 558 = 135 116” (22 px, creme, negrito), no trecho “O dobro seria”",
    "destaque no valor de 2025, no trecho “Em 2025, foram”",
];

/* =====================================================================
   CENA 2 — Fazendo uma pesquisa: o Censo do Brasil (EF05MA25)
   ===================================================================== */
const regN = ["Sudeste", "Nordeste", "Sul", "Norte", "Centro-Oeste"],
    regV = [84.8, 54.6, 29.9, 17.3, 16.3],
    regC = ["#0284c7", "#ea580c", "#059669", "#7c3aed", "#c026d3"];

/* passo 1: foto dos recenseadores (arquivo licenciado, na mesma pasta do HTML) */
OBJ.c02_foto_recenseadores = {
    kind: "foto",
    arquivo: "foto_recenseadores.jpg",
    cap: "Recenseadores do Instituto Brasileiro de Geografia e Estatística (IBGE) coletando dados de moradora para o Censo Demográfico 2022 através do muro. Fonte: Pulsar.",
    h: `<img src="foto_recenseadores.jpg" alt="Recenseadores do IBGE" class="rounded-lg border-2 border-amber-300 shadow-xl" style="max-height:190px;max-width:100%;object-fit:contain" onerror="this.outerHTML='<div class=fphold>📷 Foto dos recenseadores do IBGE (Pulsar)<br>Salve a imagem licenciada, sem marca d’água, como<br><b>foto_recenseadores.jpg</b></div>'">`,
    desc: [
        "fotografia (agência Pulsar): recenseadores do IBGE entrevistando uma moradora através do muro; usar o arquivo licenciado, sem marca d’água, salvo como “foto_recenseadores.jpg”, na mesma pasta do HTML",
        "altura máxima de 190 px, largura proporcional (sem distorção); borda amarela de 2 px, cantos arredondados e sombra",
        "enquanto o arquivo não existir, aparece um quadro tracejado amarelo indicando onde salvar a foto",
        "a foto e a legenda saem quando entra a camada seguinte",
    ],
};

/* passos 2 e 6: tabela por região (destaques: 1ª e 2ª colunas) */
OBJ.c02_tabela_regioes = {
    kind: "tabela",
    tit: "População do Brasil por região — Censo 2022",
    cap: CAP_IBGE22,
    cab: ["Região", "População (em milhões)"],
    linhas: regN.map((r, i) => [r, fmt(regV[i], 1)]),
    h: `<table class="sheet tab5"><tr><th colspan="2" class="!bg-[#10243a] !text-amber-300 text-[16px]">População do Brasil por região — Censo 2022</th></tr><tr><td class="tg" data-g="1"><b>Região</b></td><td class="tg" data-g="2"><b>População (em milhões)</b></td></tr>${regN.map((r, i) => `<tr><td class="tc tg" data-g="1" data-t="${r}"></td><td class="tc tg" data-g="2" data-t="${fmt(regV[i], 1)}"></td></tr>`).join("")}<tr><td class="tg" data-g="1"><b>Total</b></td><td class="tc tg" data-g="2" data-t="203,1"></td></tr></table>`,
    run: (el) => fillCells(el, 500, 700, 2),
};

/* passo 3 e pergunta reflexiva: pictograma (cada figura = 10 milhões) */
function pessoa(x, col, frac, id) {
    const w = 22;
    return `<clipPath id="${id}"><rect x="${x}" y="0" width="${w * frac}" height="34"/></clipPath><g opacity=".22"><circle cx="${x + 11}" cy="8" r="7" fill="${col}"/><path d="M${x + 1},34 Q${x + 1},17 ${x + 11},17 Q${x + 21},17 ${x + 21},34Z" fill="${col}"/></g><g clip-path="url(#${id})"><circle cx="${x + 11}" cy="8" r="7" fill="${col}"/><path d="M${x + 1},34 Q${x + 1},17 ${x + 11},17 Q${x + 21},17 ${x + 21},34Z" fill="${col}"/></g>`;
}
OBJ.c02_pictograma_regioes = {
    kind: "picto",
    cap: CAP_IBGE22,
    h: `<div class="w-full max-w-[520px] rounded-xl bg-white/5 p-3"><div class="mb-2 text-center text-[17px] font-extrabold">População do Brasil por região — Censo 2022</div>${regN
        .map((r, i) => {
            const n = regV[i] / 10,
                k = Math.ceil(n);
            let g = "";
            for (let j = 0; j < k; j++) g += pessoa(j * 26, regC[i], Math.min(1, n - j), `pc${i}_${j}`);
            return `<div class="pop mb-1.5 flex items-center gap-2" style="animation-delay:${400 + i * 700}ms"><span class="w-[105px] text-right text-[14px] font-semibold">${r}</span><svg viewBox="0 0 ${k * 26} 34" style="height:30px;width:${k * 23}px">${g}</svg></div>`;
        })
        .join(
            "",
        )}<div class="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[14px] text-amber-300"><span class="flex items-center gap-1.5"><svg viewBox="0 0 22 34" style="height:26px">${pessoa(0, "#fcd34d", 1, "pleg")}</svg> = 10 milhões de habitantes</span><span class="flex items-center gap-1.5"><svg viewBox="0 0 22 34" style="height:26px">${pessoa(0, "#fcd34d", 0.5, "pleg2")}</svg> = 5 milhões de habitantes</span></div></div>`,
};

/* passo 4: planilha (o cursor seleciona A2:B6 no trecho "Depois, selecionamos…") e gráfico de colunas */
OBJ.c02_planilha_regioes = {
    kind: "planilha",
    cap: "Planilha eletrônica com os dados da população, por região. IBGE, Censo 2022.",
    cab: ["Região", "População (milhões)"],
    linhas: regN.map((r, i) => [r, fmt(regV[i], 1)]),
    h: `<div class="relative inline-block"><table class="sheet"><tr><th></th><th>A</th><th>B</th></tr><tr><th>1</th><td><b>Região</b></td><td><b>População (milhões)</b></td></tr>${regN.map((r, i) => `<tr><th>${i + 2}</th><td class="tc" data-t="${r}"></td><td class="tc" data-t="${fmt(regV[i], 1)}"></td></tr>`).join("")}</table><svg class="cursor" viewBox="0 0 24 24" style="left:0;top:0;opacity:0"><path d="M3 2 L3 20 L8 15 L11.5 22 L14.5 20.5 L11 14 L18 14 Z" fill="#fff" stroke="#10243a" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`,
    run: (el) => fillCells(el, 300, 180),
    go: (el) => {
        el.querySelectorAll(".tc").forEach((td) => {
            td.textContent = td.dataset.t;
        });
        const cur = el.querySelector(".cursor"),
            wrap = cur && cur.parentNode;
        if (!cur) return;
        const rows = [...el.querySelectorAll("tr")].slice(2),
            pos = (td) => {
                const a = td.getBoundingClientRect(),
                    b = wrap.getBoundingClientRect();
                return [a.left - b.left + a.width * 0.45, a.top - b.top + a.height * 0.5];
            };
        {
            const [x, y] = pos(rows[0].children[1]);
            cur.style.transition = "none";
            cur.style.left = x + "px";
            cur.style.top = y + "px";
            cur.style.opacity = 1;
        }
        rows.forEach((r, i) =>
            setTimeout(
                () => {
                    const [x, y] = pos(r.children[2]);
                    cur.style.transition = "left .35s ease,top .35s ease";
                    cur.style.left = x + "px";
                    cur.style.top = y + "px";
                    rows.slice(0, i + 1).forEach((rr) => [rr.children[1], rr.children[2]].forEach((td) => td.classList.add("sel")));
                },
                300 + i * 380,
            ),
        );
        setTimeout(
            () => {
                cur.style.opacity = 0;
            },
            300 + rows.length * 380 + 900,
        );
    },
    desc: [
        "animação: no trecho “Depois, selecionamos as células da planilha”, um cursor de mouse (seta branca com contorno azul-marinho) clica em A2 e arrasta até B6; as células A2 a B6 ficam selecionadas em azul-claro (#DBEAFE) à medida que o cursor desce; depois o cursor some",
    ],
};
CH(
    "c02_grafico_regioes",
    "bar",
    {
        labels: regN,
        values: regV,
        colors: regC,
        title: "População do Brasil por região — Censo 2022",
        yTitle: "Habitantes (em milhões)",
        xTitle: "Região",
        max: 90,
        step: 10,
        w: 560,
        h: 280,
        delay: 300,
        gap: 350,
        vfmt: (v) => fmt(v, 1),
    },
    CAP_IBGE22,
);

/* passo 5: gráfico de linhas (destaques: 1980, 2022 e início do eixo vertical) */
CH(
    "c02_grafico_censos",
    "line",
    {
        labels: ["1980", "1991", "2000", "2010", "2022"],
        values: [119.0, 146.8, 169.8, 190.8, 203.1],
        min: 100,
        max: 220,
        step: 20,
        title: "População do Brasil nos Censos",
        yTitle: "Habitantes (em milhões)",
        xTitle: "Ano do Censo",
        vfmt: (v) => fmt(v, 1),
        tfmt: (v) => fmt(v),
        color: "#7fd6b0",
        delay: 400,
        hl: { 0: 1, 4: 2 },
        hlAxis: 3,
    },
    CAP_IBGEPOP,
);

/* pergunta reflexiva após o passo 5: gráfico de Marcos (dados fictícios) */
const marcosD = {
    labels: ["Seg", "Ter", "Qua", "Qui", "Sex"],
    values: [28, 29, 28, 30, 31],
    title: "Temperatura máxima no pátio da escola",
    yTitle: "Temperatura (°C)",
    xTitle: "Dia da semana",
    vfmt: (v) => fmt(v),
    tfmt: (v) => fmt(v),
    color: "#7dd3fc",
    delay: 300,
};
CH("c02_marcos", "line", { ...marcosD, min: 27, max: 32, step: 1 }, "Pesquisa de Marcos (dados fictícios). Eixo vertical começando em 27 °C.", {
    desc: ["dados fictícios da pesquisa de Marcos: Seg 28, Ter 29, Qua 28, Qui 30, Sex 31 °C; eixo vertical de 27 a 32 °C (não começa em zero)"],
});
OBJ.c02_marcos_duplo = {
    kind: "duplo2",
    cap: "O mesmo gráfico de Marcos: à esquerda, o eixo vertical começa em 27 °C; à direita, começa em 0 °C.",
    h: `<div class="grid w-full grid-cols-2 gap-2">${[lineChart({ ...marcosD, min: 27, max: 32, step: 1, w: 300, h: 250, title: "Eixo começa em 27 °C" }), lineChart({ ...marcosD, min: 0, max: 35, step: 5, w: 300, h: 250, title: "Eixo começa em 0 °C", color: "#fcd34d" })].join("")}</div>`,
    desc: [
        "dois gráficos de linhas lado a lado (300 × 250 px cada), mesmos dados (Seg 28, Ter 29, Qua 28, Qui 30, Sex 31 °C)",
        "à esquerda (linha azul-claro): eixo vertical de 27 a 32 °C — as variações parecem grandes",
        "à direita (linha amarela): eixo vertical de 0 a 35 °C — a linha fica quase reta",
        "animação: as duas linhas são desenhadas ao mesmo tempo",
    ],
};

/* =====================================================================
   CENA 3 — Variáveis e frequências (EF06MA31)
   ===================================================================== */
const alunos6A = [
    "Natação",
    "Judô",
    "Vôlei",
    "Música",
    "Futebol",
    "Natação",
    "Futebol",
    "Música",
    "Judô",
    "Natação",
    "Inglês",
    "Inglês",
    "Natação",
    "Inglês",
    "Música",
    "Judô",
    "Inglês",
    "Natação",
    "Vôlei",
    "Música",
    "Natação",
    "Vôlei",
    "Inglês",
    "Judô",
    "Natação",
];
const corA = { Natação: "#0284c7", Judô: "#dc2626", Vôlei: "#ec4899", Música: "#7c3aed", Futebol: "#059669", Inglês: "#ea580c" };
OBJ.fig06_respostas_25_alunos = {
    kind: "grade",
    cap: "Respostas dos 25 alunos do 6º ano A (dados fictícios).",
    dados: alunos6A,
    h: `<div class="grid w-full grid-cols-5 gap-1.5">${alunos6A.map((a, i) => `<span class="pop rounded-md px-1.5 py-1 text-center text-[13px] font-semibold text-white" style="background:${corA[a]};animation-delay:${i * 110}ms">${a}</span>`).join("")}</div>`,
};
/* passo 6: gráfico de colunas (destaques: natação; judô e música; futebol) */
CH(
    "fig06_grafico_atividades",
    "bar",
    {
        labels: ["Vôlei", "Futebol", "Inglês", "Judô", "Música", "Natação"],
        values: [3, 2, 5, 4, 4, 7],
        colors: ["#ec4899", "#059669", "#ea580c", "#dc2626", "#7c3aed", "#0284c7"],
        title: "Atividades praticadas pelos alunos do 6º ano A",
        yTitle: "Número de alunos",
        xTitle: "Atividade",
        max: 8,
        step: 1,
        gap: 300,
        hl: { 5: 1, 3: 2, 4: 2, 1: 3 },
    },
    "Gráfico elaborado para fins didáticos (dados fictícios).",
);

/* =====================================================================
   CENA 4 — Elementos de um gráfico (EF06MA31)
   ===================================================================== */
const prodesAnos = ["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026*"],
    prodes = [10129, 10851, 13038, 11594, 9064, 6518, 5731, 3335];
const prodesLeg = (m, W) =>
    `<rect x="${W - 170}" y="${m.t - 2}" width="12" height="12" rx="2" fill="#059669"/>` +
    lbl(W - 153, m.t + 9, "taxa consolidada", "tick", "start") +
    `<rect x="${W - 170}" y="${m.t + 16}" width="12" height="12" rx="2" fill="#ea580c"/>` +
    lbl(W - 153, m.t + 27, "estimativa", "tick", "start");
/* mode "num": marcadores numerados 1–5; "hl": destaques; "": sem marcas */
function prodes2(mode) {
    return {
        labels: prodesAnos,
        values: prodes,
        colors: prodes.map((_, i) => (i === 7 ? "#ea580c" : "#059669")),
        title: "Desmatamento na Amazônia Legal",
        yTitle: "Área (km²)",
        xTitle: "Ano",
        max: 14000,
        step: 2000,
        h: 380,
        mb: 118,
        gap: 220,
        delay: mode === "hl" ? 0 : 300,
        extra: (m, pw, ph) => {
            const W = 560,
                H = 380,
                fy = H - 50;
            let s = prodesLeg(m, W);
            s += `<text x="${m.l - 50}" y="${fy}" class="tick" text-anchor="start" style="font-size:11px">${FONTE_PRODES.map((l, i) => `<tspan x="${m.l - 50}" dy="${i ? 14 : 0}">${l}</tspan>`).join("")}</text>`;
            const box = (g, x, y, w, h) =>
                `<rect class="co" data-g="${g}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="rgba(252,211,77,.12)" stroke="#fcd34d" stroke-width="2.5"/>`;
            if (mode === "num") {
                [
                    [W / 2 - 178, 16, "1"],
                    [m.l - 26, m.t - 16, "2"],
                    [W - m.r - 62, H - m.b + 44, "3"],
                    [W - 182, m.t + 5, "4"],
                    [m.l - 66, fy - 4, "5"],
                ].forEach(([x, y, t], i) => {
                    s += `<g class="co" data-g="${i + 1}"><circle cx="${x}" cy="${y}" r="12" fill="#fcd34d" stroke="#10243a" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="fill:#10243a;font-weight:800;font-size:14px">${t}</text></g>`;
                });
            }
            if (mode === "hl") {
                s +=
                    box(1, W / 2 - 165, 5, 330, 26) +
                    box(2, m.l - 6, H - m.b + 3, W - m.r - m.l + 14, 50) +
                    box(3, 4, m.t - 28, m.l + 80, 20) +
                    box(3, 4, m.t - 8, m.l - 2, ph + 16) +
                    box(4, W - 176, m.t - 8, 166, 42) +
                    box(5, m.l - 56, fy - 14, 500, 32) +
                    box(6, m.l - 56, fy + 18, 140, 18);
            }
            return s;
        },
    };
}
/* passo 1: marcadores numerados */
CH("fig06_elementos_grafico", "bar", prodes2("num"), "", {
    desc: [
        "marcadores numerados (círculos amarelos com número azul-marinho) entram junto com o áudio: 1 título, 2 eixo vertical, 3 eixo horizontal, 4 legenda, 5 fonte e data",
        "legenda no canto superior direito: quadrado verde-esmeralda “taxa consolidada” e quadrado laranja (#EA580C) “estimativa”",
        "texto da fonte dentro do gráfico, em 3 linhas (11 px): " + FONTE_PRODES.join(" "),
    ],
});
/* passos 2 e 3: destaques */
CH("fig06_elementos_hl", "bar", prodes2("hl"), "", {
    desc: [
        "mesmo gráfico do passo 1, sem os marcadores numerados",
        "destaques (contorno amarelo #FCD34D de 2,5 px, preenchimento amarelo 12% opaco) entram com o áudio; cada destaque some quando entra o seguinte: título → eixo horizontal → eixo vertical → legenda (passo 2); fonte → data “Acesso em: nov. 2026” (passo 3)",
    ],
});
/* pergunta reflexiva: gráficos com erros (Pedro sem título; Carla com colunas de larguras diferentes) */
OBJ.fig06_erros_graficos = {
    kind: "duplo",
    cap: "Dois gráficos com erros de construção.",
    capBox: true,
    os: [
        {
            labels: ["Am.", "Az.", "Vd.", "Vm."],
            values: [5, 7, 3, 9],
            colors: ["#facc15", "#0284c7", "#059669", "#dc2626"],
            title: "",
            max: 10,
            step: 2,
            w: 280,
            h: 230,
            showVals: false,
            gap: 150,
        },
        {
            labels: ["Am.", "Az.", "Vd.", "Vm."],
            values: [5, 7, 3, 9],
            colors: ["#facc15", "#0284c7", "#059669", "#dc2626"],
            yTitle: "Crianças",
            xTitle: "Cor",
            max: 10,
            step: 2,
            w: 280,
            h: 230,
            showVals: false,
            bws: [0.6, 0.9, 0.25, 0.6],
            delay: 900,
            gap: 150,
        },
    ],
};
OBJ.fig06_erros_graficos.h = `<div class="grid w-full grid-cols-2 gap-2">${OBJ.fig06_erros_graficos.os.map((o, i) => `<div class="flex flex-col items-center">${barChart(o)}<div class="mt-1 text-[16px] font-bold text-amber-300">${i ? "Carla" : "Pedro"}</div></div>`).join("")}</div>`;

/* =====================================================================
   CENA 5 — Dados da mídia: sustentabilidade e trânsito (EF06MA32)
   ===================================================================== */
/* passo 1: gincana de latinhas (dados fictícios) */
CH(
    "fig06_grafico_latinhas",
    "bar",
    {
        labels: ["Amarela", "Azul", "Verde", "Vermelha"],
        values: [300, 350, 450, 400],
        colors: ["#facc15", "#0284c7", "#059669", "#dc2626"],
        title: "Arrecadação de latinhas na gincana",
        yTitle: "Latinhas",
        xTitle: "Equipe",
        max: 500,
        step: 100,
        w: 520,
        h: 260,
        gap: 300,
    },
    "Dados fictícios.",
);
/* passo 2: frota de veículos (destaques: automóveis, motocicletas, caminhões, ônibus) */
CH(
    "c05_frota",
    "bar",
    {
        labels: ["Automóveis", "Motocicletas", "Caminhões", "Ônibus"],
        values: [79.8, 36.4, 8.2, 1.2],
        colors: ["#0284c7", "#ea580c", "#059669", "#c026d3"],
        title: "Frota de veículos registrados no Brasil (nov. 2025)",
        yTitle: "Veículos (em milhões)",
        xTitle: "Tipo de veículo",
        max: 90,
        step: 10,
        w: 540,
        h: 290,
        gap: 350,
        vfmt: (v) => fmt(v, 1),
        hl: { 0: 1, 1: 2, 2: 3, 3: 4 },
    },
    CAP_SENATRAN,
);

/* =====================================================================
   CENA 6 — Planejando uma pesquisa com planilhas (EF06MA33)
   ===================================================================== */
const flowSteps = ["Tema", "Pergunta", "Quem responde", "Coleta", "Planilha", "Gráficos", "Texto"],
    flowCor = ["#6366f1", "#ec4899", "#059669", "#0284c7", "#c026d3", "#ea580c", "#0d9488"];
/* passo 1: etapas da pesquisa (cada etapa entra com o áudio) */
OBJ.c05_etapas_pesquisa = {
    kind: "fluxo",
    cap: "",
    dados: flowSteps,
    h: `<div class="w-full"><div class="mb-3 text-center text-[20px] font-bold">Etapas da pesquisa.</div><div class="flex w-full flex-wrap items-center justify-center gap-2">${flowSteps.map((s, i) => `${i ? `<span class="co text-2xl font-extrabold text-amber-300" data-g="${i + 1}">→</span>` : ""}<div class="co rounded-xl px-3 py-2 text-lg font-bold text-white" data-g="${i + 1}" style="background:${flowCor[i]}"><span class="text-amber-200">${i + 1}.</span> ${s}</div>`).join("")}</div></div>`,
    desc: [
        "título acima do fluxograma: “Etapas da pesquisa.” (20 px, creme, negrito)",
        "cada etapa (e a seta antes dela) aparece no trecho do áudio indicado nas camadas abaixo",
    ],
};
const transp = [
    ["A pé", 9],
    ["Bicicleta", 4],
    ["Ônibus", 10],
    ["Carro", 7],
],
    corT = ["#facc15", "#0d9488", "#ea580c", "#dc2626"];
/* passo 2: planilha (destaques: A1:A5, B1:B5, linha 6) */
OBJ.c05_planilha = {
    kind: "planilha",
    cap: "Fonte: Grupo da Carla.",
    cab: ["Transporte", "Alunos"],
    linhas: transp.concat([["Total", "=SOMA(B2:B5) → 30"]]),
    h: `<table class="sheet"><tr><th></th><th>A</th><th>B</th></tr><tr><th>1</th><td class="tg" data-g="1"><b>Transporte</b></td><td class="tg" data-g="2"><b>Alunos</b></td></tr>${transp
        .concat([["Total", "=SOMA(B2:B5) → 30"]])
        .map((r, i) => `<tr><th>${i + 2}</th>${r.map((c, j) => `<td class="tc tg" data-g="${i === 4 ? 3 : j + 1}" data-t="${c}"></td>`).join("")}</tr>`)
        .join("")}</table>`,
    run: (el) => {
        fillCells(el, 500, 350);
        setTimeout(() => el.querySelectorAll("td").forEach((td) => td.classList.add("sel")), 800 + 10 * 350);
    },
};
/* passo 3: gráfico de colunas (destaque: ônibus) */
CH(
    "fig06_pesquisa_colunas",
    "bar",
    {
        labels: transp.map((r) => r[0]),
        values: transp.map((r) => r[1]),
        colors: corT,
        title: "Meios de transporte utilizados pelos alunos do 6º A",
        yTitle: "Alunos",
        xTitle: "Meio de transporte",
        max: 12,
        step: 2,
        gap: 280,
        hl: { 2: 1 },
    },
    "Fonte: Grupo da Carla.",
);
/* passo 4: gráfico de setores (destaques: ônibus, a pé, carro, bicicleta — setor e legenda) */
CH(
    "fig06_pesquisa_setores",
    "pie",
    {
        labels: transp.map((r) => r[0]),
        values: transp.map((r) => r[1]),
        colors: corT,
        title: "Meios de transporte utilizados pelos alunos do 6º A",
        lfmt: (v) => fmt((v / 30) * 100, 1) + "%",
        hl: { 2: 1, 0: 2, 3: 3, 1: 4 },
    },
    "Fonte: Grupo da Carla.",
);

/* =====================================================================
   CENA 7 — Desafio final
   ===================================================================== */
/* pergunta 4: gráfico do INPE e resposta com seta (2022 → 2026) */
CH(
    "fig06_prodes",
    "bar",
    {
        ...prodes2(""),
        h: 330,
        mb: 78,
        extra: (m, pw, ph) => {
            const W = 560,
                H = 330;
            return prodesLeg(m, W) + lbl(m.l, H - 6, "Fonte: INPE/PRODES · Divulgação: out. 2026", "tick", "start");
        },
    },
    "Taxas anuais (agosto a julho). *2026: estimativa.",
);
CH(
    "fig06_prodes_seta",
    "bar",
    {
        ...OBJ.fig06_prodes.o,
        extra: (m, pw, ph, band, max) => {
            const X = (i) => m.l + i * band + band / 2,
                Y = (v) => m.t + ph - (v / max) * ph;
            const x1 = X(3),
                y1 = Y(prodes[3]) - 30,
                x2 = X(7),
                y2 = Y(prodes[7]) - 30;
            return (
                OBJ.fig06_prodes.o.extra(m, pw, ph, band, max) +
                `<defs><marker id="ahq4" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#fcd34d"/></marker></defs><path d="M${x1},${y1} L${x2},${y2}" stroke="#fcd34d" stroke-width="4" fill="none" pathLength="1" class="line" style="--d:2300ms" marker-end="url(#ahq4)"/>`
            );
        },
    },
    OBJ.fig06_prodes.cap,
    {
        desc: [
            "mesmo gráfico da pergunta",
            "animação nova: depois que as colunas crescem, uma seta amarela (4 px) é desenhada, inclinada da esquerda para a direita e de cima para baixo, acima das colunas de 2022 até 2026",
        ],
    },
);
/* pergunta 5: gincana com quadros tracejados comparando colunas */
function latBox(ii) {
    const o = OBJ.fig06_grafico_latinhas.o;
    return {
        ...o,
        extra: (m, pw, ph, band, max) => {
            const bw = band * 0.6;
            return ii
                .map((i) => {
                    const v = o.values[i],
                        x = m.l + i * band + (band - bw) / 2 - 8,
                        y = m.t + ph - (v / max) * ph - 28;
                    return `<rect class="fade" style="--d:1700ms" x="${x}" y="${y}" width="${bw + 16}" height="${m.t + ph - y + 26}" rx="8" fill="rgba(252,211,77,.10)" stroke="#fcd34d" stroke-width="3" stroke-dasharray="7 4"/>`;
                })
                .join("");
        },
    };
}
CH("fig06_lat_az_vm", "bar", latBox([1, 3]), "Dados fictícios.", {
    desc: ["mesmo gráfico da pergunta", "animação nova: quadros tracejados amarelos contornam as colunas azul e vermelha"],
});
CH("fig06_lat_am_vd", "bar", latBox([0, 2]), "Dados fictícios.", {
    desc: ["mesmo gráfico da pergunta", "animação nova: quadros tracejados amarelos contornam as colunas amarela e verde"],
});
CH("fig06_lat_am_vm", "bar", latBox([0, 3]), "Dados fictícios.", {
    desc: ["mesmo gráfico da pergunta", "animação nova: quadros tracejados amarelos contornam as colunas amarela e vermelha"],
});

/* =====================================================================
   CENAS (S): {g: nível, t: título, bn: habilidade, n: passos, q: perguntas finais}
   Passo: a = narração; st = título; tp = tópicos (*negrito* acompanha o áudio);
   tdl = atraso dos tópicos (s); v = camadas da direita (texto, "§obj:ID@legenda",
   "§hlg:N", "§hlx:N", "§go:ID", "§off:ID"); vq = trecho do áudio em que cada
   camada entra; vc/vw = cor/largura total dos quadros; r = pergunta reflexiva.
   Texto com {{1/3}} vira fração empilhada.
   ===================================================================== */
const S = [
    {
        g: "6º ano",
        t: "Interpretando dados: saúde e trânsito",
        m: "c01",
        bn: "EF05MA24",
        n: [
            {
                a: "Interpretando dados. Dados estatísticos podem aparecer em textos, tabelas e gráficos de jornais, de sites ou em campanhas. Observe a seguinte notícia sobre o tema saúde. Segundo o Ministério da Saúde, o Brasil registrou cerca de 10,3 milhões de casos de dengue em 2024, o maior número da série histórica. Em 2025, foram cerca de 3,8 milhões. Até o mês de novembro de 2026, foram contabilizados cerca de 1,4 milhão de casos. Ao interpretar um texto com dados, podemos identificar o assunto, que nesse caso, são os casos de dengue, os números que se destacam, que nesse exemplo pode-se destacar o pico do número de casos em 2024, e a fonte dos dados, que nesse exemplo foi o Ministério da Saúde.",
                st: "Interpretando dados",
                tp: ["Dados aparecem em *textos*, *tabelas* e *gráficos*.", "Identifique: assunto, números, período e fonte."],
                v: [
                    "§obj:c01_noticia_dengue@10",
                    "Assunto: Casos de dengue",
                    "§hlg:2|destaque em amarelo (#FCD34D) no texto do cartão de notícia: “Casos de dengue”",
                    "Números: 2024: 10,3 milhões.",
                    "§hlg:3|destaques em amarelo (#FCD34D) no texto do cartão de notícia: “10,3 milhões”, “2024”",
                    "Fonte: Ministério da Saúde",
                    "§hlg:4|destaque em amarelo (#FCD34D) no texto do cartão de notícia: “Ministério da Saúde”",
                ],
                vq: [
                    "Observe a seguinte notícia",
                    "identificar o assunto",
                    "identificar o assunto",
                    "os números",
                    "os números",
                    "e a fonte dos dados",
                    "e a fonte dos dados",
                ],
                vc: ["", "bg-pink-500", "", "bg-sky-600", "", "bg-fuchsia-600", ""],
                vw: [1, 3, 5],
            },
            {
                a: "Vamos retomar a pesquisa sobre o número de casos de dengue no Brasil. Os dados de uma pesquisa podem ser apresentados em uma tabela, de forma que os dados são organizados em linhas e colunas. Em nosso exemplo, a tabela apresenta duas colunas. Na primeira, estão indicados os anos da pesquisa, de 2021 a 2025 e, na segunda coluna, o número de casos de dengue, em milhões, nos respectivos anos. As tabelas devem ter um título, que informa o assunto. Abaixo da tabela, aparece a fonte dos dados.",
                clr: true,
                st: "Lendo uma tabela",
                tp: ["*Título*: o assunto da tabela.", "*Colunas*: ano e número de casos (em milhões).", "*Fonte*: Ministério da Saúde."],
                v: [
                    "§obj:c01_tabela_dengue@10",
                    "§hlx:1|destaque na primeira coluna da tabela (some quando entra o destaque seguinte)",
                    "§hlx:2|destaque na segunda coluna da tabela (some quando entra o destaque seguinte)",
                    "§hlx:3|contorno vermelho na primeira linha da tabela, com o título (some quando entra o destaque seguinte)",
                    "§hlx:4|destaque na legenda abaixo da tabela (fonte)",
                ],
                vq: ["apresentados em uma tabela", "Na primeira, estão", "na segunda coluna", "As tabelas devem ter", "Abaixo da tabela"],
                r: {
                    b: "Analisar",
                    bn: "EF05MA24",
                    qf: "c01_tabela_dengue@10",
                    q: "Observe a tabela e identifique entre quais anos ocorreu o maior aumento no número de casos de dengue.",
                    qa: "Observe a tabela e identifique entre quais anos ocorreu o maior aumento no número de casos de dengue.",
                    o: ["Entre 2021 e 2022.", "Entre 2023 e 2024.", "Entre 2024 e 2025."],
                    a: 1,
                    rs: [
                        {
                            ok: false,
                            a: "Não é isso. Em 2021, houve 1 milhão de casos e, em 2022, 2,4 milhões. Assim, houve um aumento de 1,4 milhão. Mas esse não foi o maior aumento registrado no período. Compare com os outros períodos. Tente outra opção.",
                            f: "c01_tab_dA@10",
                            fq: [],
                        },
                        {
                            ok: true,
                            a: "Isso mesmo! Em 2023, houve 3,1 milhões de casos e, em 2024, 10,3 milhões. Assim, houve um aumento de 7,2 milhões de casos. Em 2024, o número de casos foi mais que o triplo do registrado em 2023.",
                            f: "c01_tab_ok@10",
                            fq: [],
                        },
                        {
                            ok: false,
                            a: "Não é isso. Em 2024 houve 10,3 milhões de casos e, em 2025, 3,8 milhões. O número de casos aumentou ou diminuiu? Tente outra opção.",
                            f: "c01_tab_dC@10",
                            fq: [],
                        },
                    ],
                },
            },
            {
                a: "Agora, vamos representar os mesmos dados em um gráfico de colunas. Cada coluna representa um ano, e a altura da coluna é proporcional ao número de casos. Podemos verificar que o número de casos em 2024 é muito maior que nos demais anos, pois a coluna que representa o ano de 2024 é muito mais alta que as demais. Observe que, em 2025, embora o número de casos tenha caído, esse número ainda ficou acima dos valores de 2021, 2022 e 2023.",
                clr: true,
                st: "Lendo um gráfico de colunas",
                tp: [
                    "Cada coluna representa um ano.",
                    "Altura da coluna é proporcional ao número de casos.",
                    "2024: o maior valor (10,3 milhões).",
                    "2025: houve queda, mas acima de 2021, 2022 e 2023.",
                ],
                tdl: [0, 0, 5, 5],
                v: ["§obj:c01_grafico_dengue@10"],
                vq: ["em um gráfico de colunas"],
            },
            {
                a: "Elementos do gráfico. Todo gráfico possui elementos que ajudam a interpretá-lo. O título informa o assunto do gráfico, que nesse caso são os números de casos de dengue registrados no Brasil. O eixo vertical mostra o número de casos, em milhões. O eixo horizontal mostra os anos da pesquisa. Por fim, a fonte informa de onde vieram os dados.",
                clr: true,
                st: "Elementos do gráfico",
                tp: [
                    "1. *Título*: o assunto do gráfico.",
                    "2. *Eixo vertical*: número de casos (em milhões).",
                    "3. *Eixo horizontal*: anos da pesquisa.",
                    "4. *Fonte*: de onde vieram os dados.",
                ],
                v: [
                    "§obj:c01_grafico_dengue_el",
                    "§hlg:1|destaque 1 (contorno amarelo) em volta do título do gráfico",
                    "§hlg:2|destaque 2 (contorno amarelo) em volta do eixo vertical: números da escala e título “Casos (em milhões)”",
                    "§hlg:3|destaque 3 (contorno amarelo) em volta do eixo horizontal: anos e título “Ano”",
                    "§hlg:4|destaque 4 (contorno amarelo) em volta da fonte, na legenda abaixo do gráfico",
                ],
                vq: ["Elementos do gráfico", "O título informa", "O eixo vertical", "O eixo horizontal", "a fonte informa"],
            },
            {
                a: "Lendo um gráfico de linhas. Observe o número de sinistros de trânsito nas rodovias federais, apresentados pela Polícia Rodoviária Federal. Entende como sinistro de trânsito qualquer ocorrência em via terrestre ou área aberta ao público, com pelo menos uma parte em movimento, que cause dano a veículo ou carga, lesão a pessoas ou animais, ou prejuízo ao trânsito. Esses números são apresentados em um gráfico de linhas, que ajuda na observação de períodos em que ocorreram aumentos ou reduções de sinistros, na identificação dos anos de maior ou menor número de sinistros e na identificação de tendências. Nesse caso, para ajudar na comparação dos valores, optou-se por iniciar o eixo vertical em 60 mil, e não em zero.",
                clr: true,
                st: "Lendo um gráfico de linhas",
                tp: [
                    "*Gráfico de linhas*: mostra a variação dos dados ao longo do tempo.",
                    "2020: menor valor (63 585).",
                    "2020 a 2024: aumento todos os anos; 2024: maior valor (73 156).",
                    "Atenção: o *eixo vertical* começa em 60 000!",
                ],
                tdl: [0, 5, 5, 0],
                v: ["§obj:c01_grafico_prf@10"],
                vq: ["em um gráfico de linhas"],
                r: {
                    b: "Avaliar",
                    bn: "EF05MA24",
                    qf: "c01_grafico_prf@10",
                    q: "Avalie qual alternativa apresenta uma síntese correta da variação dos dados representados no gráfico de sinistros de trânsito nas rodovias federais.",
                    qa: "Avalie qual alternativa apresenta uma síntese correta da variação dos dados representados no gráfico de sinistros de trânsito nas rodovias federais.",
                    o: [
                        "Os sinistros nas rodovias federais diminuíram todos os anos de 2020 a 2024.",
                        "Os sinistros nas rodovias federais aumentaram de 2020 a 2024 e tiveram uma pequena queda em 2025, mas continuaram acima de 72 mil.",
                        "Os sinistros nas rodovias federais dobraram de 2019 para 2025.",
                    ],
                    a: 1,
                    rs: [
                        {
                            ok: false,
                            a: "Não é isso. Observe os valores de 2020 a 2024. Da esquerda para a direita, eles aumentam ou diminuem? Tente outra opção.",
                            f: "c01_prf_dA@10",
                            fq: [],
                        },
                        {
                            ok: true,
                            a: "Isso mesmo! De 2020 a 2024, os valores aumentaram de 63.585 para 73.156 sinistros. Em 2025, houve uma pequena redução, para 72.529 sinistros.",
                            f: "c01_prf_ok@10",
                            fq: [],
                        },
                        {
                            ok: false,
                            a: "Não é isso. Dobrar significa multiplicar por 2. Em 2019, foram 67.558 sinistros. O dobro seria mais de 135 mil. Em 2025, foram 72.529 sinistros. Tente outra opção.",
                            f: "c01_prf_dC@10",
                            fq: [],
                        },
                    ],
                },
            },
            {
                a: "Produzindo um texto-síntese. Para produzir um texto que sintetiza as conclusões a partir da leitura de um gráfico ou uma tabela, você pode seguir os seguintes passos. Primeiro, destaque o título e a fonte. Depois, identifique os maiores e os menores valores, se os dados aumentam ou diminuem e se é possível identificar uma tendência. Por fim, escreva uma conclusão curta, com os destaques realizados. Por exemplo: segundo a Polícia Rodoviária Federal, o número de sinistros nas rodovias federais aumentou entre 2020 e 2024 e diminuiu em 2025.",
                clr: true,
                st: "Produzindo um texto-síntese",
                tp: [
                    "1. Leia o título e a fonte.",
                    "2. Identifique o maior e o menor valor e a tendência.",
                    "3. Escreva uma conclusão curta, com números e fonte.",
                ],
                v: [
                    "1. Título e fonte",
                    "2. Maior e menor valores",
                    "3. É possível identificar uma tendência?",
                    "4. Conclusão com números",
                    "“Segundo a Polícia Rodoviária Federal, o número de sinistros nas rodovias federais aumentou entre 2020 e 2024 e diminuiu em 2025.”",
                ],
                vq: ["destaque o título", "identifique os maiores", "se é possível identificar uma tendência", "escreva uma conclusão", "Por exemplo"],
                vc: ["bg-pink-500", "bg-sky-600", "bg-emerald-600", "bg-orange-600", "bg-violet-600"],
                vw: [0, 1, 2, 3, 4],
            },
        ],
        q: [],
    },

    {
        g: "6º ano",
        t: "Fazendo uma pesquisa: o Censo do Brasil",
        m: "c02",
        bn: "EF05MA25",
        n: [
            {
                a: "Fazendo uma pesquisa. O Censo Demográfico é a maior pesquisa realizada no Brasil. Durante sua realização, os recenseadores do Instituto Brasileiro de Geografia e Estatística (IBGE) visitam os domicílios de todo o país, fazendo perguntas aos moradores. As respostas permitem conhecer o tamanho da população, suas características e as condições em que as pessoas vivem. Essas informações são importantes para orientar a elaboração de políticas públicas e o planejamento de investimentos, como a construção de escolas e postos de saúde em determinadas regiões. Perguntas sobre o número de moradores do domicílio, o grau de escolaridade do pai e da mãe e a renda familiar fazem parte dessa pesquisa. As características ou os valores observados são as variáveis da pesquisa. Quando as variáveis representam características ou categorias, como o grau de escolaridade do pai e da mãe, elas são chamadas de variáveis categóricas. Quando as variáveis representam quantidades obtidas por contagem ou medidas, como o número de moradores do domicílio e a renda familiar, elas são chamadas de variáveis quantitativas.",
                st: "Fazendo uma pesquisa",
                tp: [
                    "Finalidade: para que serve a pesquisa.",
                    "Variável *categórica*: as respostas são categorias.",
                    "Variável *quantitativa*: as respostas são números.",
                ],
                v: [
                    "📋 Censo Demográfico 2022 (IBGE)",
                    "§obj:c02_foto_recenseadores@11",
                    "§off:c02_foto_recenseadores|a foto e a legenda saem",
                    "Finalidade: orientar políticas públicas e investimentos",
                    "Variável categórica: grau de escolaridade do pai e da mãe",
                    "Variável quantitativa: número de moradores do domicílio ou renda familiar",
                ],
                vq: [
                    "O Censo Demográfico",
                    "O Censo Demográfico",
                    "Essas informações são importantes",
                    "Essas informações são importantes",
                    "representam características ou categorias",
                    "representam quantidades",
                ],
                vc: ["bg-indigo-500", "", "", "bg-teal-600", "bg-pink-500", "bg-sky-600"],
                vw: [0, 3, 4, 5],
            },
            {
                a: "Os dados de uma pesquisa sobre a população das cinco regiões do Brasil podem ser organizados em uma tabela, utilizando recursos digitais, como uma planilha eletrônica, ou construí-la à mão no caderno. Na primeira coluna dessa tabela, representamos as cinco regiões do Brasil, que é uma variável categórica. Na segunda coluna, representamos a população de cada região, em milhões de habitantes, que é uma variável numérica.",
                clr: true,
                st: "Organizando em tabela",
                tp: [
                    "Tabelas: podem ser feitas à mão ou utilizando recursos digitais.",
                    "1ª coluna: região (categórica).",
                    "2ª coluna: população (numérica).",
                ],
                v: [
                    "§obj:c02_tabela_regioes@10",
                    "§hlx:1|destaque na primeira coluna da tabela (some quando entra o destaque seguinte)",
                    "§hlx:2|destaque na segunda coluna da tabela",
                ],
                vq: ["organizados em uma tabela", "Na primeira coluna dessa tabela", "Na segunda coluna,"],
            },
            {
                a: "Esses mesmos dados também podem ser representados em um gráfico pictórico, ou pictograma. Para isso, é preciso escolher um desenho, símbolo ou ícone para representar quantidades. Depois, deve-se atribuir um valor fixo ou uma proporção a cada figura na legenda. Em nosso exemplo, cada figura representa 10 milhões de habitantes. Uma figura incompleta representa uma parte desse valor. O Sudeste tem quase 8 figuras e meia. O Norte tem menos de 2 figuras.",
                clr: true,
                st: "Gráfico pictórico",
                tp: ["*Pictograma*: cada figura = 10 milhões de habitantes.", "Figura incompleta: parte do valor.", "Sempre indique a *legenda*!"],
                v: ["§obj:c02_pictograma_regioes@10"],
                vq: ["gráfico pictórico"],
                r: {
                    b: "Avaliar",
                    bn: "EF05MA25",
                    qf: "c02_pictograma_regioes",
                    q: "Um gráfico pictórico é uma boa maneira de apresentar os dados de uma pesquisa porque:",
                    qa: "Um gráfico pictórico é uma boa maneira de apresentar os dados de uma pesquisa porque:",
                    o: [
                        "dispensa a utilização de legenda, pois os símbolos sempre indicam quantidades iguais a uma unidade.",
                        "apresenta todas as informações de uma pesquisa sem necessidade de interpretação dos dados.",
                        "utiliza símbolos ou figuras que facilitam a visualização e a comparação das quantidades representadas.",
                    ],
                    a: 2,
                    rs: [
                        {
                            ok: false,
                            a: "Ainda não. A legenda é fundamental, pois informa o valor representado por cada símbolo. Uma figura pode representar uma ou várias unidades. Tente outra opção.",
                            f: "j1dA",
                            fq: ["A legenda é fundamental", "Uma figura pode"],
                        },
                        {
                            ok: false,
                            a: "Ainda não. Embora facilite a visualização dos dados, o gráfico pictórico exige interpretação. O leitor precisa observar a legenda, comparar as categorias e analisar as informações apresentadas. Tente outra opção.",
                            f: "j1dB",
                            fq: ["o gráfico pictórico exige", "O leitor precisa"],
                        },
                        {
                            ok: true,
                            a: "Isso mesmo! Os símbolos e as figuras de um gráfico pictórico tornam a apresentação dos dados mais visual e podem facilitar a compreensão e a comparação entre as categorias, desde que a legenda seja observada e interpretada corretamente.",
                            f: "j1ok",
                            fq: ["Os símbolos e as figuras", "podem facilitar a compreensão", "desde que a legenda"],
                        },
                    ],
                },
            },
            {
                a: "Podemos utilizar recursos digitais para organizar esses dados. Para isso, podemos digitar os dados em uma planilha eletrônica, indicando na coluna A as regiões e, na coluna B, a população. Depois, selecionamos as células da planilha com esses dados e inserimos um gráfico de colunas. As colunas do gráfico representam cada região e possuem a mesma largura, e a altura de cada coluna é proporcional à população de cada região.",
                clr: true,
                st: "Com tecnologia: planilha e gráfico",
                tp: ["Planilha: coluna A (região) e coluna B (população).", "Selecionar os dados → inserir *gráfico de colunas*."],
                v: ["§obj:c02_planilha_regioes", "§go:c02_planilha_regioes|o cursor seleciona as células A2 a B6", "§obj:c02_grafico_regioes@10"],
                vq: ["digitar os dados", "Depois, selecionamos as células da planilha", "inserimos um gráfico"],
            },
            {
                a: "Gráfico de linhas. Para facilitar a compreensão de como a população do Brasil mudou com o tempo, podemos usar um gráfico de linhas. O gráfico de linhas mostra a população do Brasil nos Censos realizados de 1980 a 2022. Em 1980, eram 119 milhões de habitantes. Em 2022, 203,1 milhões. Observe que os valores aumentam em cada edição do Censo. Para facilitar a visualização dos dados, o eixo vertical começa em 100 milhões.",
                clr: true,
                st: "Gráfico de linhas",
                tp: [
                    "*Gráfico de linhas*: mudança ao longo do tempo.",
                    "1980: 119 milhões → 2022: 203,1 milhões.",
                    "Atenção: o eixo vertical começa em 100 milhões.",
                ],
                v: [
                    "§obj:c02_grafico_censos@10",
                    "§hlg:1|destaque no valor de 1980",
                    "§hlg:2|destaque no valor de 2022",
                    "§hlg:3|destaque no início do eixo vertical (100)",
                ],
                vq: ["podemos usar um gráfico de linhas", "Em 1980, eram 119 milhões", "Em 2022, 203,1 milhões", "Para facilitar a visualização dos"],
                r: {
                    b: "Avaliar",
                    bn: "EF05MA25",
                    qf: "c02_marcos",
                    q: "Marcos construiu um gráfico de linhas para apresentar os resultados de uma pesquisa. Nesse gráfico, o eixo vertical não começa em zero. Essa escolha pode influenciar a interpretação dos dados?",
                    qa: "Marcos construiu um gráfico de linhas para apresentar os resultados de uma pesquisa. Nesse gráfico, o eixo vertical não começa em zero. Essa escolha pode influenciar a interpretação dos dados?",
                    o: [
                        "Sim, pois pode dar a impressão de que as variações entre os valores são maiores do que realmente são.",
                        "Não, pois o ponto inicial do eixo vertical não interfere na interpretação das informações apresentadas.",
                        "Sim, pois todo gráfico de linhas deve obrigatoriamente apresentar o eixo vertical começando em zero.",
                    ],
                    a: 0,
                    rs: [
                        {
                            ok: true,
                            a: "Isso mesmo! Quando o eixo vertical começa em um valor diferente de zero, as diferenças entre os dados podem parecer mais acentuadas. Por isso, é importante observar a escala antes de interpretar o gráfico. Entretanto, começar o eixo vertical em um valor diferente de zero não é necessariamente um erro. Essa escolha pode ajudar a visualizar pequenas variações, desde que a escala esteja claramente indicada e não induza o leitor a conclusões equivocadas.",
                            f: "c02_marcos",
                            fq: [],
                        },
                        {
                            ok: false,
                            a: "Ainda não. O ponto inicial do eixo vertical pode influenciar a percepção das variações, fazendo com que pequenas diferenças pareçam muito maiores. Tente outra opção.",
                            f: "c02_marcos_duplo",
                            fq: [],
                        },
                        {
                            ok: false,
                            a: "Ainda não. O eixo vertical não precisa obrigatoriamente começar em zero. Em algumas situações, iniciar em outro valor permite visualizar melhor pequenas variações. Entretanto, a escala deve estar claramente indicada para não induzir o leitor a interpretações equivocadas. Tente outra opção.",
                            f: "c02_marcos",
                            fq: [],
                        },
                    ],
                },
            },
            {
                a: "Após a organização e a apresentação dos dados, devemos apresentar um texto escrito sobre a pesquisa realizada. Esse texto deve informar qual é o objetivo da pesquisa, se esse objetivo foi atingido, e apresentar uma síntese dos resultados. Retomando o exemplo do Censo apresentado no início, podemos apresentar o seguinte texto: o Censo 2022, do IBGE, teve a finalidade de conhecer a população brasileira. O Brasil tem 203,1 milhões de habitantes, sendo o Sudeste a região mais populosa e o Centro-Oeste, a menos populosa. A população brasileira aumentou em cada Censo considerado, mas o ritmo de crescimento populacional diminuiu ao longo do período.",
                clr: true,
                st: "Texto da pesquisa",
                tp: ["*Finalidade*: por que a pesquisa foi feita.", "*Síntese*: os principais resultados, com números e fonte."],
                v: [
                    "🎯 Finalidade",
                    "📊 Síntese dos resultados",
                    "§obj:c02_tabela_regioes@10",
                    "“O Censo 2022, do IBGE, teve a finalidade de conhecer a população brasileira. O Brasil tem 203,1 milhões de habitantes, sendo o Sudeste a região mais populosa e o Centro-Oeste, a menos populosa. A população cresceu em todos os Censos, mas em um ritmo mais lento.”",
                ],
                vq: ["qual é o objetivo da pesquisa", "apresentar uma síntese", "Retomando o exemplo do Censo", "podemos apresentar o seguinte texto"],
                vc: ["bg-teal-600", "bg-sky-600", "", "bg-violet-600"],
                vw: [1, 3],
            },
        ],
        q: [],
    },

    {
        g: "6º ano",
        t: "Variáveis e frequências",
        m: "c03",
        bn: "EF06MA31",
        n: [
            {
                a: "Variáveis e frequências. Em uma pesquisa, a variável é a característica que queremos estudar. Para mostrar as diferenças entre os tipos de variáveis, a professora de matemática realizou algumas pesquisas com os alunos do sexto ano A. Na primeira pesquisa, a turma respondeu sobre a atividade preferida que realizam fora da escola. Nesse caso, a variável é a atividade preferida. Quando uma variável representa características, atributos ou rótulos que classificam os dados em categorias, em vez de quantidades numéricas, ela é chamada de variável qualitativa.",
                st: "Variáveis e frequências",
                tp: ["*Variável*: característica estudada na pesquisa.", "Exemplo: “Atividade preferida”."],
                v: ["§obj:fig06_respostas_25_alunos", "Variável: Atividade preferida", "“Atividade preferida” → Variável qualitativa"],
                vq: ["Na primeira pesquisa", "a variável é a atividade", "os dados em categorias"],
                vc: ["", "bg-orange-600", "bg-emerald-600"],
                vw: [1, 2],
            },
            {
                a: "Variável quantitativa discreta. Na segunda pesquisa, a professora perguntou aos alunos quantos irmãos cada um tem. 10 alunos responderam que não têm irmãos, 12 alunos responderam que têm 1 irmão, 2 alunos responderam que têm 2 irmãos e 1 aluno respondeu que tem 3 irmãos. Observe que as respostas são números obtidos por contagem e não existe resposta como 1 irmão e meio. Por isso, o número de irmãos é uma variável quantitativa discreta.",
                clr: true,
                st: "Variável quantitativa discreta",
                tp: ["*Quantitativa discreta*: valores obtidos por contagem.", "Exemplo: número de irmãos (0, 1, 2, 3, …)."],
                v: [
                    "Variável: Número de irmãos",
                    "Nenhum irmão: 10 alunos",
                    "1 irmão: 12 alunos",
                    "2 irmãos: 2 alunos",
                    "3 irmãos: 1 aluno",
                    "1 irmão e meio ❌",
                    "Número de irmãos → variável quantitativa discreta",
                ],
                vq: [
                    "quantos irmãos",
                    "10 alunos responderam",
                    "12 alunos responderam",
                    ", 2 alunos responderam",
                    "1 aluno respondeu",
                    "não existe resposta como",
                    "Por isso, o número de irmãos",
                ],
                vc: ["bg-orange-600", "bg-pink-500", "bg-emerald-600", "bg-sky-600", "bg-fuchsia-600", "bg-violet-600", "bg-teal-600"],
                vw: [0, 5, 6],
            },
            {
                a: "Variável quantitativa contínua. Em outra pesquisa, a professora registrou a altura dos alunos. A altura é obtida por medição, com uma régua ou uma fita métrica. Ela pode assumir qualquer valor em um intervalo, como 1,46 metro, 1,52 metro ou 1,38 metro. Por isso, a altura é uma variável quantitativa contínua.",
                clr: true,
                st: "Variável quantitativa contínua",
                tp: ["*Quantitativa contínua*: valores obtidos por medição.", "Exemplo: altura (1,46 m; 1,52 m; 1,38 m; …)."],
                v: ["Variável: Altura", "📏 medição", "1,46 m", "1,52 m", "1,38 m", "Altura → variável quantitativa contínua"],
                vq: ["altura dos alunos", "por medição", "1,46", "1,52 metro", "1,38", "Por isso"],
                vc: ["bg-orange-600", "bg-pink-500", "bg-emerald-600", "bg-sky-600", "bg-fuchsia-600", "bg-teal-600"],
                vw: [0, 5],
            },
            {
                a: "Resumindo: as variáveis podem ser qualitativas, quando as respostas são categorias como a cor dos olhos, nível de escolaridade, estado civil, tipo sanguíneo, entre outros. As variáveis são quantitativas, quando as respostas são números. As variáveis quantitativas podem ser discretas, quando as respostas são obtidas por meio de contagens, como o número de filhos, número de acertos em uma prova, número de carros em um estacionamento, entre outros. As variáveis quantitativas também podem ser contínuas, quando são obtidas através de medições, como a medida da altura, da massa, do tempo de viagem, da temperatura corporal, entre outras.",
                clr: true,
                st: "Tipos de variável",
                tp: [
                    "• *Qualitativa*: categorias (cor dos olhos, nível de escolaridade, estado civil, tipo sanguíneo).",
                    "• Quantitativa *discreta*: contagens (número de filhos, número de acertos em uma prova, número de carros em um estacionamento).",
                    "• Quantitativa *contínua*: medições (medida da altura, da massa, do tempo de viagem, da temperatura corporal).",
                ],
                v: ["Qualitativa:", "categorias", "Quantitativa discreta:", "contagens", "Quantitativa contínua:", "medições"],
                vq: ["qualitativas", "categorias", "discretas", "contagens", "contínuas", "medições"],
                vc: ["", "bg-pink-500", "", "bg-emerald-600", "", "bg-sky-600"],
                r: {
                    b: "Analisar",
                    bn: "EF06MA31",
                    qf: "r1q",
                    qfq: ["o 6º ano A vai", "o 6º ano B vai", "o 6º ano C vai"],
                    q: "A professora de matemática orientou as turmas do 6º ano a realizarem algumas pesquisas. O 6º ano A vai pesquisar sobre o tempo de uso de celulares pelos alunos em casa, em minutos, o 6º ano B vai pesquisar sobre o número de acessos em algumas páginas da internet e o 6º ano C vai pesquisar sobre a profissão dos pais dos alunos. Analise e classifique as variáveis analisadas pelos alunos.",
                    qa: "A professora de matemática orientou as turmas do 6º ano a realizarem algumas pesquisas. O 6º ano A vai pesquisar sobre o tempo de uso de celulares pelos alunos em casa, o 6º ano B vai pesquisar sobre o número de acessos em algumas páginas da internet e o 6º ano C vai pesquisar sobre a profissão dos pais dos alunos. Analise e classifique as variáveis analisadas pelos alunos.",
                    o: [
                        "(6º ano A) quantitativa contínua; (6º ano B) quantitativa discreta; (6º ano C) qualitativa.",
                        "(6º ano A) qualitativa; (6º ano B) qualitativa; (6º ano C) quantitativa.",
                        "As três são quantitativas, pois todas podem ser contadas.",
                    ],
                    a: 0,
                    rs: [
                        {
                            ok: true,
                            a: "Isso mesmo! O tempo de uso de celulares pelos alunos é obtido por meio de uma medição. Logo, é uma variável quantitativa contínua. O número de acessos a páginas da internet é obtido por meio de uma contagem. Portanto, é uma variável quantitativa discreta. A profissão dos pais dos alunos representa uma categoria. Assim, a variável é qualitativa.",
                            f: "r1ok",
                            fq: ["O tempo de uso", "O número de acessos", "A profissão"],
                        },
                        {
                            ok: false,
                            a: "Não é isso. Lembre-se: se a variável representa valores numéricos, a variável é quantitativa. Tente outra opção.",
                            f: "r1dB",
                            fq: ["se a variável representa"],
                        },
                        {
                            ok: false,
                            a: "Não é isso. Lembre-se: se a variável representa uma característica, um atributo ou um rótulo, a variável é qualitativa. Tente outra opção.",
                            f: "r1dC",
                            fq: ["se a variável representa"],
                        },
                    ],
                },
            },
            {
                a: "Frequência. A frequência de uma variável é o número de vezes que cada resposta aparece em uma pesquisa. Vamos retomar o resultado obtido pela pesquisa sobre a atividade preferida dos alunos do 6º ano A. Nesse exemplo, 3 alunos responderam vôlei, 2 alunos escolheram futebol, 5 preferiram inglês, 4, judô, 4, música e 7 natação. No total, 25 alunos responderam à pesquisa, e cada um respondeu apenas uma vez.",
                clr: true,
                st: "Frequência",
                tp: ["*Frequência*: número de vezes que cada resposta aparece.", "Total: 3 + 2 + 5 + 4 + 4 + 7 = 25."],
                v: ["§obj:fig06_respostas_25_alunos@8", "Vôlei: 3", "Futebol: 2", "Inglês: 5", "Judô: 4", "Música: 4", "Natação: 7", "Total: 25 alunos"],
                vq: [
                    "Vamos retomar o resultado",
                    "3 alunos responderam",
                    "2 alunos escolheram futebol",
                    "5 preferiram inglês",
                    "4, judô",
                    "4, música",
                    "7 natação",
                    "No total",
                ],
                vc: ["", "bg-pink-500", "bg-emerald-600", "bg-orange-600", "bg-sky-600", "bg-violet-600", "bg-indigo-500", "bg-teal-600"],
                vw: [7],
            },
            {
                a: "Gráfico de colunas. Os dados obtidos na pesquisa anterior podem ser representados em um gráfico de colunas. No gráfico de colunas, cada categoria é representada por uma coluna, todas com a mesma largura, e a altura de cada coluna é proporcional à frequência de cada categoria. Observe que natação é a atividade mais praticada, com 7 alunos. Música e judô têm a mesma frequência, com 4 alunos, e futebol é a atividade menos praticada, com 2 alunos.",
                clr: true,
                st: "Gráfico de colunas",
                tp: ["Altura da coluna = *frequência*.", "Maior frequência: natação (7)."],
                v: [
                    "§obj:fig06_grafico_atividades",
                    "§hlx:1|destaque na coluna “Natação” (sai quando entra o destaque seguinte)",
                    "§hlx:2|destaque nas colunas “Judô” e “Música” (sai quando entra o destaque seguinte)",
                    "§hlx:3|destaque na coluna “Futebol”",
                ],
                vq: ["Gráfico de colunas", "Observe que natação é a atividade mais", "Música e judô têm a mesma", "futebol é a atividade"],
            },
        ],
        q: [],
    },

    {
        g: "6º ano",
        t: "Elementos de um gráfico",
        m: "c04",
        bn: "EF06MA31",
        n: [
            {
                a: "Elementos de um gráfico. Todo gráfico é formado por alguns elementos que ajudam a interpretá-lo. Observe este gráfico de colunas sobre o desmatamento na Amazônia. O número 1 indica o título do gráfico. No número 2, temos o eixo vertical com seu título. O número 3 indica o eixo horizontal com seu título. No número 4, temos a legenda e, no número 5, temos a fonte dos dados e a data de acesso a esses dados.",
                st: "Elementos de um gráfico",
                tp: ["1. Título · 2. Eixo vertical · 3. Eixo horizontal", "4. Legenda · 5. Fonte e data"],
                tdl: [0, 6],
                v: [
                    "§obj:fig06_elementos_grafico",
                    "§hlg:1|marcador 1 (título)",
                    "§hlg:2|marcador 2 (eixo vertical)",
                    "§hlg:3|marcador 3 (eixo horizontal)",
                    "§hlg:4|marcador 4 (legenda)",
                    "§hlg:5|marcador 5 (fonte e data)",
                ],
                vq: ["Observe este gráfico", "O número 1 indica", "No número 2", "O número 3 indica", "No número 4", "no número 5"],
            },
            {
                a: "Título, eixos e legenda. O título apresenta o assunto que será tratado no gráfico. Os eixos representam as variáveis. No eixo horizontal, são representados os anos indicados na pesquisa e, no eixo vertical, as áreas desmatadas em cada ano, em quilômetros quadrados. A legenda explica as cores utilizadas nas colunas: verde-escuro para as taxas consolidadas e laranja para a estimativa.",
                clr: true,
                st: "Título, eixos e legenda",
                tp: ["• *Título*: o assunto do gráfico.", "• *Eixos*: variável (ano) e valores (km²).", "• *Legenda*: o que cada cor significa."],
                v: [
                    "§obj:fig06_elementos_hl",
                    "§hlx:1|destaque no título (sai quando entra o destaque seguinte)",
                    "§hlx:2|destaque no eixo horizontal (sai quando entra o destaque seguinte)",
                    "§hlx:3|destaque no eixo vertical (sai quando entra o destaque seguinte)",
                    "§hlx:4|destaque na legenda (sai com a entrada do próximo passo)",
                ],
                vq: ["Título, eixos e legenda", "O título apresenta o", "No eixo horizontal, são", "no eixo vertical, as áreas", "A legenda explica"],
            },
            {
                a: "Fonte e data. A fonte nos mostra de onde vieram os dados. Nesse caso, os dados foram obtidos pelo INPE, um instituto de pesquisa do governo federal. A data indica quando os dados foram acessados. A fonte nos ajuda a verificar a confiabilidade dos dados.",
                clr: true,
                st: "Fonte e data",
                tp: ["• *Fonte*: quem produziu os dados (INPE/PRODES).", "• *Data*: quando os dados foram divulgados."],
                v: [
                    "§obj:fig06_elementos_hl",
                    "§hlx:5|destaque na fonte dos dados (sai quando entra o destaque seguinte)",
                    "§hlx:6|destaque na data “Acesso em: nov. 2026”",
                ],
                vq: ["Fonte e data", "A fonte nos mostra", "A data indica"],
                r: {
                    b: "Avaliar",
                    bn: "EF06MA31",
                    qf: "",
                    q: "Qual elemento de um gráfico de colunas devemos observar para verificar se os dados são confiáveis e atuais?",
                    qa: "Qual elemento de um gráfico de colunas devemos observar para verificar se os dados são confiáveis e atuais?",
                    o: ["Os eixos.", "O título.", "A fonte."],
                    a: 2,
                    rs: [
                        {
                            ok: false,
                            a: "Não é isso. Os eixos ajudam a identificar as categorias e os valores representados no gráfico, permitindo interpretar e comparar os dados, mas não informam a origem nem a data em que foram coletados. Tente outra opção.",
                            f: "r2dA",
                            fq: ["Os eixos ajudam"],
                        },
                        {
                            ok: false,
                            a: "Ainda não. O título indica o assunto ou o tema do gráfico, facilitando a compreensão do que está sendo apresentado, mas não permite verificar se os dados são confiáveis e atuais. Tente outra opção.",
                            f: "r2dB",
                            fq: ["O título indica"],
                        },
                        {
                            ok: true,
                            a: "Isso mesmo! A fonte informa a origem dos dados, permitindo verificar quem realizou a pesquisa ou de onde as informações foram obtidas. Consultar a fonte ajuda a avaliar a confiabilidade dos dados e, quando a informação é acompanhada da data de publicação ou do período de coleta, sua atualidade",
                            f: "r2ok",
                            fq: ["A fonte informa a origem", "quando a informação é acompanhada"],
                        },
                    ],
                },
            },
            {
                a: "Cuidado com os erros. Ao construir um gráfico de colunas, atente-se a esses detalhes! O gráfico de Pedro não tem o título do gráfico, nem os títulos dos eixos. O gráfico de Carla não tem o título do gráfico, e as colunas possuem larguras diferentes. Além disso, nenhum dos dois gráficos indica a fonte.",
                clr: true,
                st: "Cuidado com os erros",
                tp: ["• Pedro: sem título e sem títulos nos eixos.", "• Carla: larguras diferentes e sem título.", "• Nenhum indica a fonte nem a data."],
                v: ["§obj:fig06_erros_graficos"],
                vq: ["Cuidado com os erros"],
            },
        ],
        q: [],
    },

    {
        g: "6º ano",
        t: "Dados da mídia: sustentabilidade e trânsito",
        m: "c05",
        bn: "EF06MA32",
        n: [
            {
                a: "Dados sobre sustentabilidade. Uma escola organizou uma gincana de recicláveis para arrecadar latinhas de alumínio. A equipe amarela arrecadou 300 latinhas, a azul, 350, a verde, 450 e a vermelha, 400. No total, foram arrecadadas 1500 latinhas. Um texto-síntese desses dados pode ser: na gincana de recicláveis, foram arrecadadas 1500 latinhas. A equipe verde foi a que mais arrecadou, com 450 latinhas, e a equipe amarela foi a que menos arrecadou, com 300.",
                st: "Dados sobre sustentabilidade",
                tp: ["Gincana de recicláveis: total de 1 500 latinhas.", "Mais arrecadou: equipe verde (450)."],
                v: [
                    "§obj:fig06_grafico_latinhas@10",
                    "“Na gincana de recicláveis, foram arrecadadas 1 500 latinhas. A equipe verde foi a que mais arrecadou (450) e a equipe amarela, a que menos arrecadou (300).”",
                ],
                vq: ["A equipe amarela", "Um texto-síntese"],
                vc: ["", "bg-violet-600"],
                vw: [1],
            },
            {
                a: "Agora, dados sobre trânsito divulgados pela Secretaria Nacional de Trânsito, a Senatran. O gráfico mostra a frota de veículos registrados no Brasil em novembro de 2025, por tipo de veículo. Os automóveis são a maioria: cerca de 79,8 milhões. Em seguida, vêm as motocicletas, com 36,4 milhões, os caminhões, com 8,2 milhões, e os ônibus, com 1,2 milhão. Um texto-síntese desses dados pode ser: segundo a Senatran, em novembro de 2025, os automóveis eram o tipo de veículo mais numeroso do Brasil, com cerca de 79,8 milhões, mais que o dobro das motocicletas.",
                clr: true,
                st: "Dados sobre trânsito",
                tp: ["Frota de veículos registrados no Brasil (nov. 2025).", "Mais numerosos: *automóveis* (79,8 milhões)."],
                v: [
                    "§obj:c05_frota@10",
                    "§hlx:1|destaque na coluna “Automóveis” (sai quando entra o destaque seguinte)",
                    "§hlx:2|destaque na coluna “Motocicletas” (sai quando entra o destaque seguinte)",
                    "§hlx:3|destaque na coluna “Caminhões” (sai quando entra o destaque seguinte)",
                    "§hlx:4|destaque na coluna “Ônibus”",
                    "“Segundo a Senatran, em novembro de 2025, os automóveis eram o tipo de veículo mais numeroso do Brasil, com cerca de 79,8 milhões, mais que o dobro das motocicletas (36,4 milhões).”",
                ],
                vq: [
                    "O gráfico mostra",
                    "Os automóveis são a maioria",
                    "Em seguida, vêm as motocicletas",
                    "os caminhões, com",
                    "e os ônibus, com",
                    "Um texto-síntese",
                ],
                vc: ["", "", "", "", "", "bg-violet-600"],
                vw: [5],
            },
        ],
        q: [],
    },

    {
        g: "6º ano",
        t: "Planejando uma pesquisa com planilhas",
        m: "c06",
        bn: "EF06MA33",
        n: [
            {
                a: "Planejando uma pesquisa. A professora de matemática orientou os alunos do 6º ano A a realizarem uma pesquisa. Depois, retomou as etapas de planejamento de uma pesquisa e relembrou que, primeiro, deve-se definir o tema da pesquisa. Para direcionar os alunos, a professora definiu que o tema deve estar relacionado a uma prática social deles. O grupo de Carla decidiu pesquisar quais meios de transporte os alunos utilizam para ir à escola. Depois, eles devem elaborar a pergunta que será feita aos entrevistados. Em seguida, eles devem definir quem são os entrevistados, como os dados serão coletados, onde serão organizados, como serão apresentados e por fim, elaborar um texto que resume os dados da pesquisa.",
                st: "Planejando uma pesquisa",
                tp: [
                    "1. Tema: relacionado a uma prática social dos alunos.",
                    "2. Escolha do grupo da Carla: pesquisar o meio de transporte utilizado pelos alunos para irem à escola.",
                ],
                v: [
                    "§obj:c05_etapas_pesquisa",
                    "§hlg:1|etapa 1. Tema",
                    "§hlg:2|seta e etapa 2. Pergunta",
                    "§hlg:3|seta e etapa 3. Quem responde",
                    "§hlg:4|seta e etapa 4. Coleta",
                    "§hlg:5|seta e etapa 5. Planilha",
                    "§hlg:6|seta e etapa 6. Gráficos",
                    "§hlg:7|seta e etapa 7. Texto",
                ],
                vq: [
                    "retomou as etapas",
                    "deve-se definir o tema",
                    "elaborar a pergunta que",
                    "devem definir quem são",
                    "como os dados serão coletados",
                    "onde serão organizados",
                    "como serão apresentados",
                    "elaborar um texto",
                ],
                r: {
                    b: "Avaliar",
                    bn: "EF06MA33",
                    qf: "",
                    q: "Para a pesquisa realizada pelo grupo de Carla, avalie qual pergunta é mais adequada para fazer aos entrevistados.",
                    qa: "Para a pesquisa realizada pelo grupo de Carla, avalie qual pergunta é mais adequada para fazer aos entrevistados.",
                    o: [
                        "“Como é o seu caminho até a escola? Tem muito trânsito, é curto ou é muito demorado?”",
                        "“Com quem você vem para a escola? Sozinho, com sua mãe ou com seu avô?”",
                        "“Como você vem para a escola? A pé, de bicicleta, de ônibus ou de carro?”",
                    ],
                    a: 2,
                    rs: [
                        {
                            ok: false,
                            a: "Não é isso. A pergunta aborda aspectos do trajeto, como as condições do trânsito, distância e duração do percurso, mas não identifica diretamente o meio de transporte utilizado pelo entrevistado. Além disso, reúne diferentes questões em uma única pergunta, o que pode gerar respostas variadas e dificultar a organização dos dados. Tente outra opção.",
                            f: "",
                            fq: [],
                        },
                        {
                            ok: false,
                            a: "Ainda não. A pergunta investiga com quem o aluno vai à escola, ou seja, identifica a companhia do aluno durante o trajeto, e não o meio de transporte utilizado. Portanto, não permite obter os dados necessários para a pesquisa proposta. Tente outra opção.",
                            f: "",
                            fq: [],
                        },
                        {
                            ok: true,
                            a: "Isso mesmo! A pergunta é objetiva e apresenta opções claras de resposta, permitindo identificar o meio de transporte utilizado pelos alunos. Além disso, facilita a organização dos dados em categorias. Para construir uma tabela ou um gráfico, basta contar a frequência de cada opção de resposta.",
                            f: "r5ok",
                            fq: ["A pergunta é", "apresenta opções", "claras de resposta", "permitindo identificar", "basta contar a frequência"],
                        },
                    ],
                },
            },
            {
                a: "Registrando na planilha. Após a realização da pesquisa, o grupo da Carla registrou as respostas em uma planilha eletrônica. Observe os dados obtidos. Na coluna A, eles representaram o meio de transporte e, na coluna B, a frequência obtida. Abaixo de todas as categorias, eles utilizaram a fórmula SOMA para calcular o total de alunos.",
                clr: true,
                st: "Registrando na planilha",
                tp: ["Planilha: coluna A (transporte) e coluna B (frequência).", "=SOMA(B2:B5) → 30"],
                v: [
                    "§obj:c05_planilha",
                    "§hlx:1|destaque na coluna A, de A1 até A5 (sai quando entra o destaque seguinte)",
                    "§hlx:2|destaque na coluna B, de B1 até B5 (sai quando entra o destaque seguinte)",
                    "§hlx:3|destaque na linha 6, de A6 até B6",
                ],
                vq: ["registrou as respostas", "Na coluna A, eles representaram", "na coluna B, a", "eles utilizaram a fórmula SOMA"],
            },
            {
                a: "Depois, o grupo da Carla selecionou os dados da planilha e inseriu um gráfico de colunas. Comparando a altura das colunas construídas, eles verificaram que o ônibus é o meio de transporte mais usado, com 10 alunos utilizando esse meio de transporte.",
                clr: true,
                st: "Gráfico de colunas",
                tp: ["Gráfico de colunas: compara as quantidades."],
                v: ["§obj:fig06_pesquisa_colunas", "§hlg:1|destaque na coluna “Ônibus”"],
                vq: ["inseriu um gráfico", "o ônibus é o meio de transporte mais usado"],
            },
            {
                a: "Gráfico de setores. Para complementar a apresentação dos dados, o grupo de Carla também construiu um gráfico de setores, que mostra o quanto cada tipo de resposta representa do total de respostas. Para isso, eles calcularam o quociente entre o valor obtido para cada meio de transporte e o total de alunos que responderam à pergunta. Obtiveram aos seguintes valores: cerca de 33,3 por cento dos alunos vão de ônibus para a escola, 30 por cento vão à pé, aproximadamente 23,3 por cento vão de carro e cerca de 13,3 por cento vão de bicicleta.",
                clr: true,
                st: "Gráfico de setores",
                tp: ["Gráfico de setores: parte de cada resposta no total."],
                v: [
                    "§obj:fig06_pesquisa_setores",
                    "§hlx:1|destaque no setor “Ônibus” e na sua legenda (sai quando entra o destaque seguinte)",
                    "§hlx:2|destaque no setor “A pé” e na sua legenda (sai quando entra o destaque seguinte)",
                    "§hlx:3|destaque no setor “Carro” e na sua legenda (sai quando entra o destaque seguinte)",
                    "§hlx:4|destaque no setor “Bicicleta” e na sua legenda",
                ],
                vq: [
                    "gráfico de setores",
                    "cerca de 33,3 por cento dos alunos vão",
                    "30 por cento vão à pé",
                    "aproximadamente 23,3 por cento vão de carro",
                    "cerca de 13,3 por cento",
                ],
            },
            {
                a: "Texto de conclusão. Por fim, o grupo da Carla escreveu um texto com as conclusões. Observe: na turma do 6º ano A, o ônibus é o meio de transporte mais utilizado, sendo escolhido por aproximadamente um terço dos alunos. Quase a metade dos alunos vai a pé ou de bicicleta para a escola, utilizando formas sustentáveis de deslocamento.",
                clr: true,
                st: "Texto de conclusão",
                tp: ["Texto de conclusão:", "“No 6º A, o ônibus é o mais usado ({{1/3}} dos alunos). Quase a metade (43,3%) vai a pé ou de bicicleta.”"],
                v: [
                    "Na turma do 6º ano A, o ônibus é o meio de transporte mais usado, sendo utilizado por um terço dos alunos. Quase a metade dos alunos vai a pé ou de bicicleta para a escola, utilizando formas sustentáveis de deslocamento.",
                    "🚌 {{1/3}} de ônibus",
                    "🚶🚲 43,3% a pé ou de bicicleta",
                ],
                vq: ["na turma do 6º ano A", "um terço", "Quase a metade"],
                vc: ["bg-sky-600", "bg-orange-600", "bg-emerald-600"],
                vw: [0, 2],
            },
        ],
        q: [],
    },

    {
        g: "6º ano",
        t: "Desafio final",
        m: "c07",
        bn: "EF06MA31 · EF06MA32 · EF06MA33",
        n: [],
        q: [
            {
                bn: "EF06MA31",
                q: "A variável “número de carros” em um estacionamento é classificada como:",
                qa: "A variável “número de carros” em um estacionamento é classificada como:",
                o: ["quantitativa discreta", "qualitativa", "quantitativa contínua"],
                a: 0,
                f: "",
                fq: [],
                rs: [
                    {
                        ok: true,
                        a: "Isso mesmo! A resposta é um número, portanto, a variável é quantitativa. Esse número é obtido por meio de uma contagem: 0, 1, 2, 3 carros, e assim por diante. Por isso, é uma variável quantitativa discreta.",
                        f: "q1ok",
                        fq: ["quantitativa", "contagem", "discreta"],
                    },
                    {
                        ok: false,
                        a: "Não é isso. Dica: a resposta representa uma categoria ou uma quantidade? Quando as respostas de uma pesquisa são categorias, a variável é qualitativa. Tente outra opção.",
                        f: "q1dA",
                        fq: ["uma categoria ou uma quantidade"],
                    },
                    {
                        ok: false,
                        a: "Não é isso. Dica: O número de carros em um estacionamento é obtido por medição, como ocorre com a altura, ou por contagem? Tente outra opção.",
                        f: "q1dC",
                        fq: ["medição", "contagem"],
                    },
                ],
            },
            {
                bn: "EF06MA31",
                q: "Em um gráfico, qual elemento informa de onde vieram os dados?",
                qa: "Em um gráfico, qual elemento informa de onde vieram os dados?",
                o: ["O título", "A legenda", "A fonte"],
                a: 2,
                f: "",
                fq: [],
                rs: [
                    {
                        ok: false,
                        a: "Não é isso. Dica: o título informa o assunto do gráfico. Qual elemento responde à pergunta: quem produziu esses dados? Tente outra opção.",
                        f: "q2dA",
                        fq: ["o título informa"],
                    },
                    {
                        ok: false,
                        a: "Não é isso. Dica: a legenda explica o significado das cores ou a diferença entre as categorias. Qual elemento responde à pergunta: quem produziu esses dados? Tente outra opção.",
                        f: "q2dB",
                        fq: ["a legenda explica"],
                    },
                    {
                        ok: true,
                        a: "Isso mesmo! A fonte informa a origem dos dados. O título apresenta o assunto do gráfico, enquanto a legenda, quando necessária, explica o significado das cores ou as diferenças entre as categorias.",
                        f: "q2ok",
                        fq: ["A fonte informa", "O título", "a legenda"],
                    },
                ],
            },
            {
                bn: "EF06MA31",
                q: "Em um gráfico de colunas, as colunas devem:",
                qa: "Em um gráfico de colunas, as colunas devem:",
                o: [
                    "ter larguras diferentes, conforme o valor.",
                    "ter a mesma largura e a mesma distância entre elas.",
                    "ser todas da mesma altura e ter a mesma distância entre elas.",
                ],
                a: 1,
                f: "",
                fq: [],
                rs: [
                    {
                        ok: false,
                        a: "Não é isso. Dica: larguras diferentes confundem o leitor. Qual característica das colunas deve variar de acordo com os valores representados? Tente outra opção.",
                        f: "q3dA",
                        fq: ["larguras diferentes"],
                    },
                    {
                        ok: true,
                        a: "Isso mesmo! As colunas devem apresentar a mesma largura e o mesmo espaçamento para facilitar a leitura e a comparação dos dados. A altura das colunas varia de acordo com os valores representados.",
                        f: "q3ok",
                        fq: ["a mesma largura e o mesmo espaçamento", "A altura das colunas varia"],
                    },
                    {
                        ok: false,
                        a: "Não é isso. Dica: se todas as colunas tivessem a mesma altura, seria possível comparar os valores? Tente outra opção.",
                        f: "q3dC",
                        fq: ["mesma altura"],
                    },
                ],
            },
            {
                bn: "EF06MA32",
                b: "Analisar",
                q: "Com base na análise do gráfico do INPE sobre o desmatamento na Amazônia, qual afirmação pode ser feita a respeito dos dados apresentados?",
                qa: "Com base na análise do gráfico do INPE sobre o desmatamento na Amazônia, qual afirmação pode ser feita a respeito dos dados apresentados?",
                o: [
                    "De 2022 a 2026, a área desmatada diminuiu a cada ano.",
                    "Em 2023, a área desmatada foi maior que em 2019.",
                    "A área desmatada aumentou todos os anos de 2019 a 2026.",
                ],
                a: 0,
                f: "fig06_prodes",
                fq: [],
                rs: [
                    {
                        ok: true,
                        a: "Isso mesmo! A partir de 2022, as colunas diminuem de tamanho. Por isso, podemos concluir que, de acordo com os dados apresentados no gráfico, a área desmatada diminuiu a cada ano.",
                        f: "fig06_prodes_seta",
                        fq: [],
                    },
                    { ok: false, a: "Não é isso. Dica: compare a coluna de 2023 com a de 2019. Tente outra opção.", f: "fig06_prodes", fq: [] },
                    {
                        ok: false,
                        a: "Não é isso. Dica: observe a coluna de 2021. Depois dela, as colunas sobem ou descem? Tente outra opção.",
                        f: "fig06_prodes",
                        fq: [],
                    },
                ],
            },
            {
                bn: "EF06MA32",
                b: "Analisar",
                q: "O jornal da escola publicou um gráfico com os resultados da gincana de arrecadação de latinhas de alumínio. Com base nos dados apresentados, assinale a afirmação correta.",
                qa: "O jornal da escola publicou um gráfico com os resultados da gincana de arrecadação de latinhas de alumínio. Com base nos dados apresentados, assinale a afirmação correta.",
                o: [
                    "A equipe vermelha arrecadou 100 latinhas a mais que a equipe azul.",
                    "A equipe amarela arrecadou 50 latinhas a menos que a equipe verde.",
                    "A equipe vermelha arrecadou 100 latinhas a mais que a equipe amarela.",
                ],
                a: 2,
                f: "fig06_grafico_latinhas",
                fq: [],
                rs: [
                    {
                        ok: false,
                        a: "Não é isso. A equipe vermelha arrecadou 400 latinhas, enquanto a equipe azul arrecadou 350. Portanto, a diferença entre elas é de apenas 50 latinhas, e não 100. Tente outra opção.",
                        f: "fig06_lat_az_vm",
                        fq: [],
                    },
                    {
                        ok: false,
                        a: "Não é isso. A equipe amarela arrecadou 300 latinhas, enquanto a equipe verde arrecadou 450. Assim, a equipe amarela arrecadou 150 latinhas a menos, e não 50. Tente outra opção.",
                        f: "fig06_lat_am_vd",
                        fq: [],
                    },
                    {
                        ok: true,
                        a: "Isso mesmo! A equipe vermelha arrecadou 400 latinhas, enquanto a equipe amarela arrecadou 300. Portanto, a equipe vermelha arrecadou 100 latinhas a mais que a equipe amarela.",
                        f: "fig06_lat_am_vm",
                        fq: [],
                    },
                ],
            },
            {
                bn: "EF06MA33",
                q: "Em uma planilha eletrônica, os valores das células B2 a B5 são 11, 14, 10 e 17. Na célula B6, Artur escreveu a seguinte função. Qual é o resultado apresentado na célula B6?",
                qa: "Em uma planilha eletrônica, os valores das células B2 a B5 são 11, 14, 10 e 17. Na célula B6, Artur escreveu a seguinte função. Qual é o resultado apresentado na célula B6?",
                o: ["11", "52", "28"],
                a: 1,
                f: "q6q",
                fq: ["a seguinte função"],
                rs: [
                    {
                        ok: false,
                        a: "Não é isso. Dica: a fórmula SOMA adiciona todos os valores do intervalo, de B2 até B5. Tente outra opção.",
                        f: "",
                        fq: [],
                    },
                    {
                        ok: true,
                        a: "Isso mesmo! A fórmula SOMA adiciona todos os valores do intervalo, de B2 até B5, ou seja, adiciona os valores 11, 14, 10 e 17. O resultado é 52.",
                        f: "q6ok",
                        fq: ["adiciona", "O resultado é 52"],
                    },
                    {
                        ok: false,
                        a: "Não é isso. Dica: a fórmula SOMA adiciona todos os valores do intervalo, de B2 até B5, e não apenas os valores de B2 e B5. Tente outra opção.",
                        f: "q6dC",
                        fq: ["e não apenas"],
                    },
                ],
            },
        ],
    },
];
/* texto de tela = texto do áudio, salvo quando indicado (t) */
S.forEach((s) => {
    s.n.forEach((t) => {
        if (t.r)
            t.r.rs.forEach((d) => {
                d.t = d.t || d.a;
                d.cards = "";
            });
    });
    s.q.forEach((q) =>
        q.rs.forEach((d) => {
            d.t = d.t || d.a;
            d.cards = "";
        }),
    );
});

/* =====================================================================
   QUADROS DAS PERGUNTAS (desenhados numa tela de 400 × 250 px)
   Cada item: {fs: tamanho da fonte, c: cor (sk, gr, am, pk, rd), t: texto, w: largura opcional}
   ===================================================================== */
const FIGSPEC_DATA = {
    q6q: [{ fs: 35, w: 290, c: "sk", t: "=SOMA(B2:B5)" }],
    r2dB: [{ fs: 22, c: "sk", t: "Título → indica o assunto ou o tema" }],
    r1q: [
        { fs: 20, c: "am", t: "6º ano A: tempo de uso de celulares" },
        { fs: 20, c: "pk", t: "6º ano B: número de acessos em páginas da internet" },
        { fs: 20, c: "sk", t: "6º ano C: profissão dos pais" },
    ],
    j1dB: [
        { fs: 22, c: "am", t: "O gráfico pictórico exige interpretação" },
        { fs: 22, c: "sk", t: "Observar a legenda, comparar as categorias e analisar as informações apresentadas" },
    ],
    j1dA: [
        { fs: 22, c: "sk", t: "A legenda é fundamental" },
        { fs: 22, c: "am", t: "Uma figura pode representar uma ou várias unidades" },
    ],
    j1ok: [
        { fs: 22, c: "sk", t: "Gráfico pictórico: apresentação dos dados mais visual" },
        { fs: 22, c: "am", t: "Facilita a compreensão e a comparação dos dados" },
        { fs: 22, c: "gr", t: "A legenda deve ser observada e analisada com cautela" },
    ],
    r1ok: [
        { fs: 20, c: "sk", t: "Tempo de uso de celulares → quantitativa contínua" },
        { fs: 18, c: "gr", t: "Nº de acessos → quantitativa discreta" },
        { fs: 20, c: "am", t: "Profissão → qualitativa" },
    ],
    r1dB: [{ fs: 20, c: "am", t: "Variável representa valores numéricos → variável quantitativa" }],
    r1dC: [{ fs: 20, c: "am", t: "Variável representa uma característica → variável qualitativa" }],
    r2dA: [{ fs: 22, c: "gr", t: "Eixos → ajudam a identificar as categorias e os valores" }],
    r2ok: [
        { fs: 20, c: "sk", t: "Fonte → origem dos dados" },
        { fs: 20, c: "am", t: "Data de publicação ou coleta → ajuda a verificar se a informação é atual" },
    ],
    r5ok: [
        { fs: 20, c: "sk", t: "a) a pé" },
        { fs: 20, c: "gr", t: "b) bicicleta" },
        { fs: 20, c: "am", t: "c) ônibus" },
        { fs: 20, c: "pk", t: "d) carro" },
        { fs: 20, c: "gr", t: "Contar cada opção ✅" },
    ],
    q1dA: [{ fs: 20, c: "sk", t: "Categorias (nomes) → variável qualitativa" }],
    q1ok: [
        { fs: 20, c: "sk", t: "Resposta é número → variável quantitativa" },
        { fs: 22, c: "gr", t: "Contagem: 0, 1, 2, 3, …" },
        { fs: 20, c: "am", t: "Número de carros → variável quantitativa discreta ✅" },
    ],
    q1dC: [
        { fs: 20, c: "sk", t: "Variável quantitativa contínua → obtida por medição" },
        { fs: 20, c: "am", t: "Variável quantitativa discreta → obtida por contagem" },
    ],
    q2dA: [{ fs: 22, c: "sk", t: "Título → assunto" }],
    q2dB: [{ fs: 22, c: "sk", t: "Legenda → explica o significado das cores ou a diferença entre as categorias" }],
    q2ok: [
        { fs: 13, c: "gr", t: "Fonte → origem dos dados ✅" },
        { fs: 13, c: "sk", t: "Título → assunto" },
        { fs: 20, c: "am", t: "Legenda → explica o significado das cores ou a diferença entre as categorias" },
    ],
    q3dA: [{ fs: 22, c: "rd", t: "Larguras diferentes confundem ❌" }],
    q3ok: [
        { fs: 21, c: "gr", t: "Mesma largura e mesma distância ✅" },
        { fs: 21, c: "am", t: "Altura das colunas = frequência dos dados" },
    ],
    q3dC: [{ fs: 22, c: "rd", t: "Mesma altura → sem comparação ❌" }],
    q6ok: [
        { fs: 24, c: "sk", t: "11 + 14 + 10 + 17" },
        { fs: 24, c: "gr", t: "= 52 ✅" },
    ],
    q6dC: [{ fs: 20, c: "rd", t: "SOMA adiciona todos os valores do intervalo, de B2 até B5" }],
};
/* =====================================================================
   ÁUDIOS E VÍDEOS (MED), conforme a planilha de mídias
   v{cena}-{passo}: vídeo do passo; r{cena}-{passo}: pergunta reflexiva;
   q{cena}-{n}: pergunta final; sufixos -ok (acerto) e -dA/-dB/-dC (dicas).
   s/e = início/fim do trecho, em segundos. Os arquivos ficam na mesma pasta do HTML.
   ===================================================================== */
const MED = {
    "v0-0": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos1_1.mp4", s: 1.5, e: 56 },
    "v0-1": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos1_1.mp4", s: 56, e: 93 },
    "v0-2": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos1_1.mp4", s: 93, e: 131 },
    "v0-3": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos1_1.mp4", s: 132, e: 157 },
    "v0-4": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos_Cena1 e cena4.mp4", s: 1.5, e: 52.5 },
    "v0-5": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos1_1.mp4", s: 194.5, e: 236 },
    "v1-0": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos2_1.mp4", s: 1, e: 76.5 },
    "v1-1": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos2_1.mp4", s: 77, e: 107.5 },
    "v1-2": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos2_1.mp4", s: 107.5, e: 142 },
    "v1-3": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos2_1.mp4", s: 143, e: 175.5 },
    "v1-4": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos2_1.mp4", s: 176, e: 213.5 },
    "v1-5": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos3_1.mp4", s: 1.5, e: 47.5 },
    "v2-0": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos3_1.mp4", s: 48, e: 86.5 },
    "v2-1": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos3_1.mp4", s: 87, e: 120.5 },
    "v2-2": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos3_1.mp4", s: 121, e: 149.5 },
    "v2-3": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos3_1.mp4", s: 150, e: 196 },
    "v2-4": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos3_1.mp4", s: 197, e: 231 },
    "v2-5": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos4_1.mp4", s: 1.5, e: 35 },
    "v3-0": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos4_1.mp4", s: 35.5, e: 66 },
    "v3-1": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos4_1.mp4", s: 66.5, e: 97 },
    "v3-2": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos_Cena1 e cena4.mp4", s: 53, e: 69 },
    "v3-3": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos4_1.mp4", s: 117.5, e: 138 },
    "v4-0": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos4_1.mp4", s: 139, e: 179 },
    "v4-1": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos4_1.mp4", s: 179.5, e: 228 },
    "v5-0": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos5.mp4", s: 1.5, e: 51 },
    "v5-1": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos5.mp4", s: 51.5, e: 76 },
    "v5-2": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos5.mp4", s: 77, e: 95 },
    "v5-3": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos5.mp4", s: 95.5, e: 136.5 },
    "v5-4": { src: "src/IMG/6 ano/unidade10/6ano-tabelas e gráficos5.mp4", s: 137, e: 163.5 },
    "r0-1": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 0.3, e: 8.2 },
    "r0-1-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 2, e: 21 },
    "r0-1-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 21.5, e: 37 },
    "r0-1-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 2, e: 23.5 },
    "r0-4": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 8.5, e: 19.5 },
    "r0-4-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 37.3, e: 49 },
    "r0-4-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 49.5, e: 70 },
    "r0-4-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 23.5, e: 45 },
    "r1-2": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 19.5, e: 26 },
    "r1-2-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 70.5, e: 84 },
    "r1-2-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 84.2, e: 100 },
    "r1-2-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 45.5, e: 63.5 },
    "r1-4": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 26.3, e: 39.5 },
    "r1-4-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 100, e: 112 },
    "r1-4-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 112, e: 133.2 },
    "r1-4-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 64, e: 93.5 },
    "r2-3": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 39.5, e: 65.7 },
    "r2-3-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 133.5, e: 144 },
    "r2-3-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 144, e: 156 },
    "r2-3-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 93.5, e: 119 },
    "r3-2": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 65.7, e: 74.1 },
    "r3-2-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 156, e: 172 },
    "r3-2-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 172.5, e: 188 },
    "r3-2-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 119.5, e: 142.5 },
    "r5-0": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 74.1, e: 82.4 },
    "r5-0-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 188.5, e: 215 },
    "r5-0-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 215.3, e: 234 },
    "r5-0-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 142.7, e: 164 },
    "q6-0": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 82.5, e: 88.7 },
    "q6-0-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 234.3, e: 248.5 },
    "q6-0-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 248.5, e: 261 },
    "q6-0-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 164, e: 182.5 },
    "q6-1": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 89, e: 94.7 },
    "q6-1-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 261, e: 274 },
    "q6-1-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 274, e: 288.5 },
    "q6-1-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 182.5, e: 198.5 },
    "q6-2": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 95, e: 99.5 },
    "q6-2-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 288.5, e: 302.5 },
    "q6-2-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 302.5, e: 313 },
    "q6-2-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 198.5, e: 213 },
    "q6-3": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 99.5, e: 109 },
    "q6-3-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 313.5, e: 322 },
    "q6-3-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 322, e: 332.5 },
    "q6-3-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 213.5, e: 227 },
    "q6-4": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 109, e: 120 },
    "q6-4-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 332.5, e: 349 },
    "q6-4-dB": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 349.2, e: 367 },
    "q6-4-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 227.5, e: 242 },
    "q6-5": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_perguntas.mp3", s: 120.5, e: 136 },
    "q6-5-dA": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 367.5, e: 378.5 },
    "q6-5-dC": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_erros.mp3", s: 379, e: 395 },
    "q6-5-ok": { src: "src/IMG/6 ano/unidade10/6ano_grafico e tabela_acerto.mp3", s: 242.5, e: 261 },
};

const md = (el, key, fb) => {
    const m = MED[key];
    return m ? { el, src: m.src, s: m.s, e: m.e } : fb;
};
const RF = {};
S.forEach((s, i) =>
    s.n.forEach((t, j) => {
        if (t.r) RF[i + "-" + j] = t.r;
    }),
);

/* =====================================================================
   MOTOR DO VÍDEO: figuras, fala e mídias, legenda sincronizada, passos,
   perguntas reflexivas e perguntas finais
   ===================================================================== */
/* ---------- figuras em SVG (cada item do vetor é um grupo animado) ---------- */
const c1 = "#f2efe6",
    am = "#fcd34d",
    gr = "#7fd6b0",
    pk = "#f472b6",
    sk = "#7dd3fc",
    rd = "#ff8f7a";
const L = (a, b, c, d, col = c1, w = 3, da = "") =>
    `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${da ? ` stroke-dasharray="${da}"` : ""}/>`;

const FIG = {};
const FIGSPEC = FIGSPEC_DATA;
const CHF = (it) => {
    const COL = { sk, gr, am, pk, rd },
        DC = [sk, gr, am, pk, rd],
        n = it.length;
    let z = n > 9 ? 13 : n > 6 ? 15 : 17,
        H = n > 9 ? 26 : n > 6 ? 30 : 36,
        G = 8;
    const T = it.map((t) => (typeof t === "string" ? { t } : t)),
        F = T.map((o) => o.fs || z),
        isR = (o) => o.rep !== undefined || o.div;
    H = Math.max(H, Math.round(Math.max(...F) * 1.7));
    const NW = T.map((o, i) => !o.div && o.rep === undefined && String(o.t).replace(/\*/g, "").length * F[i] * 0.56 + 22 > 380 * 1.3);
    if (NW.some(Boolean)) H = Math.max(H, 54);
    const WF = (o, i) => o.w || Math.min(380, Math.round(String(o.t).replace(/\*/g, "").length * F[i] * 0.56 + 22)),
        W = T.map((o, i) => (o.div ? 0 : WF(o, i)));
    let rows = [],
        cur = [],
        w = 0;
    W.forEach((x, i) => {
        if (isR(T[i])) return;
        if (cur.length && w + x + G > 384) {
            rows.push(cur);
            cur = [];
            w = 0;
        }
        cur.push(i);
        w += x + G;
    });
    if (cur.length) rows.push(cur);
    const nd = T.filter((o) => o.div).length,
        DH = 96,
        y0 = Math.max(6, (250 - rows.length * (H + G) - nd * (DH + G)) / 2),
        out = new Array(n),
        P = [];
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const draw = (i, x, y, w) => {
        const o = T[i],
            s = String(o.t).replace(/\*/g, ""),
            col = o.c ? COL[o.c] : /✅/.test(s) ? gr : /❌/.test(s) ? rd : DC[i % 5],
            fs = Math.max(10, Math.min(F[i], (w - 16) / (s.length * 0.56)));
        if (NW[i]) {
            const ws = s.split(" ");
            let best = 1e9,
                k0 = 1;
            for (let k = 1; k < ws.length; k++) {
                const d = Math.abs(ws.slice(0, k).join(" ").length - ws.slice(k).join(" ").length);
                if (d < best) {
                    best = d;
                    k0 = k;
                }
            }
            const L = [ws.slice(0, k0).join(" "), ws.slice(k0).join(" ")],
                mx = Math.max(...L.map((l) => l.length)),
                f2 = Math.max(11, Math.min(F[i], (w - 16) / (mx * 0.56), (H - 8) / 2.25));
            return `<rect x="${x}" y="${y}" width="${w}" height="${H}" rx="9" fill="${col}33" stroke="${col}" stroke-width="2"/><text x="${x + w / 2}" y="${y + H / 2 - f2 * 0.25}" font-size="${f2}" fill="${c1}" text-anchor="middle" font-weight="700" font-family="inherit"><tspan x="${x + w / 2}">${esc(L[0])}</tspan><tspan x="${x + w / 2}" dy="${f2 * 1.18}">${esc(L[1])}</tspan></text>`;
        }
        let tx = esc(s);
        if (o.hs) {
            const k = s.lastIndexOf(o.hs);
            if (k >= 0) tx = esc(s.slice(0, k)) + `<tspan fill="#fcd34d">${esc(o.hs)}</tspan>` + esc(s.slice(k + o.hs.length));
        }
        return (
            (o.rep !== undefined ? `<!--rep:${o.rep}-->` : "") +
            `<rect x="${x}" y="${y}" width="${w}" height="${H}" rx="9" fill="${col}33" stroke="${col}" stroke-width="2"/><text x="${x + w / 2}" y="${y + H / 2 + fs * 0.35}" font-size="${fs}" fill="${c1}" text-anchor="middle" font-weight="700" font-family="inherit">${tx}</text>`
        );
    };
    rows.forEach((r, ri) => {
        const tot = r.reduce((s, i) => s + W[i], 0) + G * (r.length - 1);
        let x = (400 - tot) / 2;
        r.forEach((i) => {
            const y = y0 + ri * (H + G);
            P[i] = { x, y, w: W[i] };
            out[i] = draw(i, x, y, W[i]);
            x += W[i] + G;
        });
    });
    let dy = y0 + rows.length * (H + G);
    T.forEach((o, i) => {
        if (o.rep !== undefined) {
            const p = P[o.rep] || { x: 0, y: y0, w: 0 },
                w = WF(o, i);
            P[i] = { x: p.x + p.w / 2 - w / 2, y: p.y, w };
            out[i] = draw(i, P[i].x, p.y, w);
        } else if (o.div) {
            const [a, b] = o.div,
                q = Math.floor(a / b),
                r = a - q * b,
                pr = q * b,
                fs = 22,
                lh = 28,
                cw = fs * 0.6,
                Lw = Math.max(String(a).length, String(pr).length + 2) * cw + 12,
                Rw = Math.max(String(b).length, String(q).length) * cw + 22,
                xb = (400 - Lw - Rw) / 2 + Lw,
                y1 = dy + 22,
                y2 = y1 + lh,
                y3 = y2 + lh;
            const t = (x, y, s, col, an, d) =>
                `<text x="${x}" y="${y}" font-size="${fs}" font-weight="700" fill="${col}" text-anchor="${an}" font-family="inherit" style="animation:dvf .5s ${d}s backwards">${s}</text>`,
                l = (x1, y1_, x2, y2_, d) =>
                    `<line x1="${x1}" y1="${y1_}" x2="${x2}" y2="${y2_}" stroke="${c1}" stroke-width="3" style="animation:dvf .5s ${d}s backwards"/>`;
            out[i] =
                t(xb - 8, y1, a, c1, "end", 0) +
                l(xb, dy + 2, xb, y3 + 8, 0.2) +
                t(xb + 10, y1, b, c1, "start", 0.6) +
                l(xb, y1 + 8, xb + Rw, y1 + 8, 0.6) +
                t(xb - 8, y2, "− " + pr, am, "end", 1.2) +
                t(xb + 10, y2, q, gr, "start", 1.8) +
                l(xb - Lw, y2 + 8, xb - 3, y2 + 8, 2.4) +
                t(xb - 8, y3, r, pk, "end", 2.4);
            dy += DH + G;
        }
    });
    return out;
};
Object.keys(FIGSPEC).forEach((k) => {
    FIG[k] = CHF(FIGSPEC[k]);
});
const $ = (id) => document.getElementById(id);
const STAR = /\*([^*]+)\*/g;
const plain = (s) =>
    s
        .replace(STAR, "$1")
        .replace(/\[\[([^\]]+)\]\]/g, "$1")
        .replace(/\{\{(\d+)\/(\d+)\}\}/g, "$1/$2");

const ovl = (s) =>
    s
        .replace(/\[\[([^\]]+)\]\]/g, '<span style="text-decoration:overline">$1</span>')
        .replace(/\{\{(\d+)\/(\d+)\}\}/g, '<span class="frac" aria-label="$1/$2"><span>$1</span><span>$2</span></span>');
function rend(s, h) {
    let n = 0;
    return String(s)
        .split(STAR)
        .map((p, i) => (i % 2 ? `<span class="hs" data-s="${(h[n] || [0, 0])[0]}" data-e="${(h[n++] || [0, 0])[1]}">${ovl(esc(p))}</span>` : ovl(esc(p))))
        .join("");
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const fhtml = (id0) => {
    const [id, cut] = String(id0 || "").split(":");
    let g = FIG[id];
    if (!g) return "";
    if (cut) g = g.slice(0, +cut);
    return `<div class="fig mx-auto w-full"><svg viewBox="0 0 400 250" class="fsv w-full" role="img" aria-label="Figura ${id}">${g
        .map((x) => {
            const m = /^<!--rep:(\d+)-->/.exec(x);
            return `<g class="fg hid"${m ? ` data-rep="${m[1]}"` : ""}>${x}</g>`;
        })
        .join(
            "",
        )}</svg>${cut ? "" : `<img class="fim hidden mx-auto max-h-[300px] w-full object-contain" alt="" src="fig/${id}.png" onload="this.classList.remove('hidden');this.previousElementSibling.style.display='none'" onerror="this.remove()">`}</div>`;
};
const cuesAt = (txt, cues, m, fb) => {
    const low = String(txt).toLowerCase();
    return Array.from({ length: m }, (_, i) => {
        const c = cues && cues[i];
        if (typeof c === "number") return c;
        if (c) {
            const p = low.indexOf(String(c).toLowerCase());
            if (p >= 0) return p;
        }
        return fb(i);
    });
};
S.forEach((s) =>
    s.n.forEach((t) => {
        const a = t.a,
            L = a.length,
            low = a.toLowerCase();
        t.v = t.v || [];
        t.tp = t.tp || [];
        t.tph = t.tp.map((l) => {
            const o = [];
            l.split(STAR).forEach((x, i) => {
                if (i % 2) {
                    const p = low.indexOf(x.toLowerCase());
                    o.push(p < 0 ? [0, 0] : [p, p + x.length]);
                }
            });
            return o;
        });
        t.tpc = t.tp.map((l, i) => {
            const h = t.tph[i].find((x) => x[1] > 0),
                ev = Math.round((i * L * 0.8) / t.tp.length);
            return i === 0 ? 0 : Math.max(0, h ? Math.min(h[0] - 14, ev + 20) : ev);
        });
        const m = t.f && FIG[t.f] ? FIG[t.f].length : 0;
        t.fc = cuesAt(a, t.fq, m, (i) => Math.round(L * (0.06 + (0.62 * i) / Math.max(m, 1))));
        t.ci = cuesAt(a, t.vq, t.v.length, (i) => Math.round(L * (0.25 + (0.55 * i) / Math.max(t.v.length, 1))));
        t.vh = t.v.map(() => []);
    }),
);
function objH(id, hid, cs) {
    const o = OBJ[id];
    if (!o) return "";
    return `<div class="vi${hid ? " hid" : ""} w-full" data-obj="${id}"><figure class="m-0 flex w-full flex-col items-center"><div class="fi flex w-full justify-center">${o.h}</div>${o.cap ? `<figcaption${o.capg ? ` data-g="${o.capg}"` : ""} class="${o.capg ? "capg" : ""}${o.capBox ? " capbox" : ""}"${cs ? ` style="font-size:${cs}px"` : ""}>${esc(o.cap)}</figcaption>` : ""}</figure><img class="fim hidden mx-auto max-h-[300px] w-full object-contain" alt="" src="fig/${id}.png" onload="this.classList.remove('hidden');this.previousElementSibling.style.display='none';this.parentNode.dataset.img=1" onerror="this.remove()"></div>`;
}
function runObj(e) {
    const d = e.dataset;
    if (!d || !d.obj || d.ran || d.img) return;
    d.ran = 1;
    const o = OBJ[d.obj];
    if (o && o.run) o.run(e);
}
const QS = S.map((s) => s.q || []);
const TQ = QS.reduce((n, a) => n + a.length, 0);
let cur = 0,
    k = -1,
    lineT = 0,
    thr = 1,
    busy = false,
    last = 0,
    spd = 1,
    started = false,
    hits = 0,
    tries = {},
    qi = 0,
    W = [],
    hw = -1,
    EL = [],
    EC = [],
    bseen = false,
    ppAct = null,
    sayTok = 0,
    tmr = 0,
    wrong = new Set(),
    HS = [],
    TL = [],
    canBack = false,
    ivM = 0,
    mediaOn = false,
    paused = false,
    cps = 13,
    cmed = null,
    curFin = null,
    curDelay = 0,
    lastQ = null;
const failed = {};
const vox = () => $("vox").checked;
const aud = (suf) =>
    md($("aud"), "q" + cur + "-" + qi + suf.replace("-dica", "-d"), { el: $("aud"), src: `${S[cur].m}q${qi + 1}${suf}.mp3`, s: 0, e: null });
/* ---------- fala: texto → texto falado (com mapa de posições) ---------- */
function spk(t) {
    let s = "",
        m = [];
    const put = (x, i) => {
        for (const c of x) {
            s += c;
            m.push(i);
        }
    };
    const SUPS = {
        "²": " ao quadrado",
        "³": " ao cubo",
        "⁴": " elevado à quarta potência",
        "⁵": " elevado à quinta potência",
        "⁶": " elevado à sexta potência",
    };
    const SYM = {
        "×": " vezes ",
        "·": " vezes ",
        "÷": " dividido por ",
        "=": " igual a ",
        "+": " mais ",
        "→": ", ",
        "…": " e assim por diante ",
        "°": " graus",
        "′": " minutos",
        "″": " segundos",
        π: " pi ",
        "∥": " paralela a ",
        "⊥": " perpendicular a ",
        "−": " menos ",
        "≈": " aproximadamente ",
        "<": " menor que ",
        ">": " maior que ",
        "⟷": " oposto a ",
        α: " alfa ",
        β: " beta ",
        γ: " gama ",
        "\n": " ",
        "|": " ",
    };
    for (let i = 0; i < t.length; i++) {
        const c = t[i];
        if (c === " " && /\d/.test(t[i - 1] || "") && /^\d{3}(?!\d)/.test(t.slice(i + 1))) continue;
        if (c === "Ô" && /[A-Z]/.test(t[i - 1] || "") && /[A-Z]/.test(t[i + 1] || "")) {
            put(" O ", i);
            continue;
        }
        if (SUPS[c]) {
            put(SUPS[c], i);
            continue;
        }
        if (SYM[c] !== undefined) {
            put(SYM[c], i);
            continue;
        }
        if ("✅❌💡🎉⚡🎯✗✔•".includes(c) || c === "️") continue;
        if ((c === "m" || c === "d") && !/[A-Za-zÀ-ú]/.test(t[i - 1] || "")) {
            const r = /^([md])\((\d+)\)/.exec(t.slice(i));
            if (r) {
                put(r[1] + " de " + r[2], i);
                i += r[0].length - 1;
                continue;
            }
        }
        put(c, i);
    }
    return { s, m };
}
function stopSpeech() {
    paused = false;
    sayTok++;
    clearTimeout(tmr);
    clearInterval(ivM);
    mediaOn = false;
    [$("vid"), $("aud")].forEach((e) => {
        try {
            e.pause();
        } catch (x) { }
    });
    try {
        speechSynthesis.cancel();
        speechSynthesis.resume();
    } catch (e) { }
}
function say(text, onb, done, med) {
    if (med && !failed[med.src]) {
        stopSpeech();
        const tok = sayTok,
            el = med.el,
            len = text.length;
        let dur = 0;
        mediaOn = true;
        cmed = el;
        const fail = () => {
            if (tok !== sayTok) return;
            failed[med.src] = 1;
            if (el.id === "vid") el.style.display = "none";
            say(text, onb, done);
        };
        const run = () => {
            if (tok !== sayTok) return;
            dur = med.e == null ? el.duration - med.s : med.e - med.s;
            if (!(dur > 0)) return fail();
            cps = len / dur;
            if (el.id === "vid") el.style.display = "block";
            try {
                el.currentTime = med.s;
            } catch (e) { }
            el.playbackRate = spd;
            el.muted = !vox();
            const p = el.play();
            if (p && p.catch) p.catch(fail);
            let played = 0,
                lt = Date.now();
            ivM = setInterval(() => {
                if (tok !== sayTok) {
                    clearInterval(ivM);
                    return;
                }
                const nw = Date.now();
                if (!el.paused) played += nw - lt;
                lt = nw;
                const r = Math.max(0, Math.min(1, (el.currentTime - med.s) / dur));
                if (onb) onb(Math.floor(r * len));
                if (el.currentTime >= med.s + dur - 0.04 || played > ((dur / spd) * 2 + 6) * 1000) {
                    clearInterval(ivM);
                    el.pause();
                    setTimeout(() => {
                        if (tok === sayTok) done();
                    }, 250);
                }
            }, 60);
        };
        el.onerror = fail;
        setTimeout(() => {
            if (tok === sayTok && !(dur > 0)) fail();
        }, 4000);
        if (el.dataset.src !== med.src) {
            el.dataset.src = med.src;
            el.onloadedmetadata = run;
            el.src = encodeURI(med.src);
            el.load();
        } else if (el.error) fail();
        else if (el.readyState >= 1) run();
        else el.onloadedmetadata = run;
        return;
    }
    stopSpeech();
    const tok = sayTok,
        { s, m } = spk(text);
    let ended = false;
    const fin = () => {
        if (ended || tok !== sayTok) return;
        ended = true;
        clearTimeout(tmr);
        tmr = setTimeout(() => {
            if (tok === sayTok) done();
        }, 350);
    };
    const est = (s.length / 13 + 0.8) / spd;
    cps = 13 * spd;
    if (!vox() || typeof speechSynthesis === "undefined") {
        cps = text.length / est;
        curFin = () => {
            if (tok === sayTok) {
                ended = true;
                done();
            }
        };
        curDelay = est * 1000;
        tmr = setTimeout(curFin, curDelay);
        const t0 = Date.now();
        ivM = setInterval(() => {
            if (tok !== sayTok) {
                clearInterval(ivM);
                return;
            }
            if (!paused && onb) onb(Math.floor(Math.min(1, (Date.now() - t0) / 1000 / est) * text.length));
        }, 80);
        return;
    }
    curFin = fin;
    curDelay = (est * 2 + 4) * 1000;
    tmr = setTimeout(fin, curDelay);
    try {
        const parts = s.match(/[^.!?]+[.!?]*\s*/g) || [s];
        let off = 0;
        parts.forEach((p, x) => {
            const o = off;
            off += p.length;
            const u = new SpeechSynthesisUtterance(p);
            u.lang = "pt-BR";
            u.rate = spd;
            u.onboundary = (e) => {
                if (tok === sayTok && onb) {
                    onb(m[Math.min(o + e.charIndex, m.length - 1)]);
                }
            };
            if (x === parts.length - 1) u.onend = u.onerror = fin;
            speechSynthesis.speak(u);
        });
    } catch (e) { }
}
/* ---------- bloqueio dos botões durante o áudio ---------- */
function lock(on) {
    ["spd", "vox", "back"].forEach((i) => ($(i).disabled = false));
    $("pp").disabled = !ppAct;
}
function navLock(on) {
    ["prev"].forEach((i) => ($(i).disabled = false));
    [...$("bar").children].forEach((b) => {
        b.classList.remove("lock");
        b.tabIndex = 0;
        b.setAttribute("aria-disabled", false);
    });
}
function togglePause() {
    paused = !paused;
    if (mediaOn && cmed) {
        paused ? cmed.pause() : cmed.play();
    } else {
        try {
            paused ? speechSynthesis.pause() : speechSynthesis.resume();
        } catch (e) { }
    }
    if (paused) clearTimeout(tmr);
    else if (!mediaOn && curFin) tmr = setTimeout(curFin, curDelay);
    setPP(paused ? "Retomar" : "Pausar", togglePause);
}
function qsay(text, onb, done, med) {
    lastQ = [text, onb, done, med];
    setPP("Pausar", togglePause);
    say(
        text,
        onb ||
        ((ci) => {
            reveal(ci);
            lit(ci);
        }),
        () => {
            reveal(1e9);
            lit(-1);
            setPP("Repetir áudio", () => qsay(...lastQ));
            if (done) done();
        },
        med,
    );
}
function ww(t, alen) {
    const n = t.length || 1;
    let o = "",
        l = 0;
    t.replace(/\S+/g, (w, i) => {
        o += esc(t.slice(l, i)).replace(/\n/g, "<br>") + `<span class="qw hid" data-c="${Math.round((i / n) * alen)}">${esc(w)}</span>`;
        l = i + w.length;
        return w;
    });
    return o + esc(t.slice(l)).replace(/\n/g, "<br>");
}
function qline(line, base, hl) {
    let o = "",
        pos = 0,
        n = 0;
    line.split(STAR).forEach((seg, i) => {
        const H = i % 2,
            h = H ? hl[n++] || [0, 0] : null;
        let l = 0;
        seg.replace(/\S+/g, (w, idx) => {
            o +=
                esc(seg.slice(l, idx)) +
                `<span class="qw hid${H ? " hs" : ""}" data-c="${base + pos + idx}"${H ? ` data-s="${h[0]}" data-e="${h[1]}"` : ""}>${esc(w)}</span>`;
            l = idx + w.length;
            return w;
        });
        o += esc(seg.slice(l));
        pos += seg.length;
    });
    return o;
}
function setPP(txt, fn) {
    ppAct = fn;
    $("pp").textContent = txt;
    $("pp").disabled = !fn;
}
/* ---------- legenda e elementos animados ---------- */
function showCap(t) {
    W = [];
    hw = -1;
    let h = "",
        p = 0;
    t.replace(/\S+/g, (w, i) => {
        W.push(i);
        h += t.slice(p, i) + `<span>${esc(w)}</span>`;
        p = i + w.length;
        return w;
    });
    $("cap").innerHTML = h + esc(t.slice(p));
}
function hlTok(el, tok, pre) {
    if (!el) return;
    let h = el.innerHTML,
        i = h.indexOf(" = "),
        L = i >= 0 ? h.slice(0, i) : h,
        R = i >= 0 ? h.slice(i) : "",
        st = 0;
    if (/^d\(/.test(h)) {
        st = h.indexOf("): ") + 3;
    }
    const A = L.slice(0, st),
        B = L.slice(st);
    el.innerHTML = A + B.replace(new RegExp("(^|[^\\d])(" + tok + ")(?!\\d)"), (m, p, t) => p + '<mark class="hlm">' + t + "</mark>") + R;
}
function applyHL(e) {
    const s = e.dataset.hl;
    e.dataset.done = 1;
    const v = [...document.querySelectorAll("#v .vi")];
    if (s.startsWith("§hln:")) {
        const [nums, ids] = s.slice(5).split("|");
        nums.split(",").forEach((n, k) => setTimeout(() => ids.split(",").forEach((i) => hlTok(v[+i], n)), k * 600));
        return;
    }
    const [i, X, N] = s.slice(4).split("|"),
        el = v[+i];
    if (!el) return;
    const k = N.lastIndexOf(X);
    el.innerHTML = el.innerHTML.replace(
        new RegExp("(^|[^\\d])" + N + "(?!\\d)"),
        (m, p) => p + N.slice(0, k) + '<mark class="hlm">' + X + "</mark>" + N.slice(k + X.length),
    );
}
function reveal(ci) {
    const ie = ci + 1;
    EL.forEach((e, i) => {
        if (e.classList.contains("hid") && (EC[i] === undefined || EC[i] <= ie)) {
            e.classList.add("pop");
            e.classList.remove("hid");
        }
    });
    EL.forEach((e) => {
        const d = e.dataset;
        if (!d || e.classList.contains("hid")) return;
        runObj(e);
        if (d.hl && !d.done) applyHL(e);
        if (d.hlg && !d.done) {
            d.done = 1;
            document.querySelectorAll(`${e.closest("#qf") ? "#qf" : "#v"} [data-g="${d.hlg}"]`).forEach((m) => m.classList.add("on"));
        }
        if (d.hlx && !d.done) {
            d.done = 1;
            document.querySelectorAll(`${e.closest("#qf") ? "#qf" : "#v"} [data-g].on`).forEach((m) => m.classList.remove("on"));
            document.querySelectorAll(`${e.closest("#qf") ? "#qf" : "#v"} [data-g="${d.hlx}"]`).forEach((m) => m.classList.add("on"));
        }
        if (d.go && !d.done) {
            d.done = 1;
            const t = document.querySelector(`#v [data-obj="${d.go}"]`);
            if (t && OBJ[d.go] && OBJ[d.go].go) OBJ[d.go].go(t);
        }
        if (d.off && !d.done) {
            d.done = 1;
            document.querySelectorAll(`#v [data-obj="${d.off}"]`).forEach((m) => {
                m.style.display = "none";
            });
        }
        if (d.rep !== undefined && !d.rdone) {
            d.rdone = 1;
            const t = [...e.parentNode.querySelectorAll(".fg")][+d.rep];
            if (t) t.style.display = "none";
        }
    });
    TL.forEach((e) => {
        if (e.classList.contains("hid") && +e.dataset.c + (+e.dataset.d || 0) * cps <= ci) {
            e.classList.remove("hid");
            if (!e.classList.contains("qw")) {
                e.classList.add("up");
                const l = e.closest("li");
                if (l) l.classList.add("on");
            }
        }
    });
}
function lit(ci) {
    const c = ci + 2 * cps;
    HS.forEach((h) => h.classList.toggle("lit", ci >= 0 && +h.dataset.s <= c && c < +h.dataset.e));
}
function hi(ci) {
    if (ci === undefined) return;
    reveal(ci);
    lit(ci);
    let j = -1;
    W.forEach((s, x) => {
        if (s <= ci) j = x;
    });
    if (j === hw) return;
    const sp = $("cap").children;
    if (hw >= 0 && sp[hw]) sp[hw].className = "";
    hw = j;
    if (sp[j]) sp[j].className = "text-amber-500 font-extrabold dark:text-amber-300";
}
const PAL = ["bg-indigo-500", "bg-pink-500", "bg-emerald-600", "bg-sky-600", "bg-fuchsia-600", "bg-orange-600", "bg-teal-600", "bg-violet-600"];
function DOTS(x) {
    const n = +x.slice(6),
        C = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#ec4899"];
    return (
        `<div class="vi hid flex w-full justify-center rounded-xl border-2 border-amber-300 px-3 py-3"><div style="display:grid;grid-template-columns:repeat(9,28px);gap:8px;justify-content:center">` +
        Array.from(
            { length: n },
            (_, i) =>
                `<span class="pop" style="display:block;width:28px;height:28px;border-radius:50%;background:${C[i % 6]};animation-delay:${(i * 0.12).toFixed(2)}s;animation-fill-mode:backwards"></span>`,
        ).join("") +
        `</div></div>`
    );
}
function DIVH(x) {
    const [a, b] = x.slice(5).split(",").map(Number),
        q = Math.floor(a / b),
        r = a - q * b,
        pr = q * b,
        d = (n) => `style="animation-delay:${n}s;animation-fill-mode:backwards"`,
        L = "px-3 py-1 text-3xl md:text-4xl font-bold leading-tight";
    return `<div class="vi hid flex w-full flex-col items-center gap-3 rounded-xl border-2 border-amber-300 px-3 py-3 text-white"><div style="display:grid;grid-template-columns:auto auto"><div class="pop text-right ${L}" ${d(0)}>${a}</div><div class="pop ${L}" style="border-left:4px solid #fff;border-bottom:4px solid #fff;animation-delay:.6s;animation-fill-mode:backwards">${b}</div><div class="pop text-right text-amber-300 ${L}" ${d(1.2)}>− ${pr}</div><div class="pop text-emerald-400 ${L}" style="border-left:4px solid #fff;animation-delay:1.8s;animation-fill-mode:backwards">${q}</div><div class="pop text-right text-pink-400 ${L}" style="border-top:4px solid #fff;animation-delay:2.4s;animation-fill-mode:backwards">${r}</div><div style="border-left:4px solid #fff"></div></div><div class="pop text-sky-300 ${L}" ${d(3)}>${a} = ${b} × ${q} + ${r}</div></div>`;
}
function vhtml(items, vh, fw, vc) {
    return (
        `<div class="flex w-full flex-wrap items-center justify-center gap-2.5">` +
        items
            .map((x0, i) => {
                if (String(x0).startsWith("§obj:")) {
                    const [id, cs] = String(x0).slice(5).split("@");
                    return objH(id, true, cs);
                }
                if (String(x0).startsWith("§div:")) return DIVH(x0);
                if (String(x0).startsWith("§hlg:")) return `<div class="vi hid" data-hlg="${String(x0).slice(5).split("|")[0]}" style="display:none"></div>`;
                if (String(x0).startsWith("§hlx:")) return `<div class="vi hid" data-hlx="${String(x0).slice(5).split("|")[0]}" style="display:none"></div>`;
                if (String(x0).startsWith("§go:")) return `<div class="vi hid" data-go="${String(x0).slice(4).split("|")[0]}" style="display:none"></div>`;
                if (String(x0).startsWith("§off:")) return `<div class="vi hid" data-off="${String(x0).slice(5).split("|")[0]}" style="display:none"></div>`;
                if (String(x0).startsWith("§hl")) return `<div class="vi hid" data-hl="${x0}" style="display:none"></div>`;
                if (String(x0).startsWith("§dots:")) return DOTS(x0);
                const x = plain(x0);
                const lab = /:$/.test(x),
                    res = /^(mdc|mmc)/.test(x) && x.includes("="),
                    long = x.length > 16 || fw === "all" || (Array.isArray(fw) && fw.includes(i));
                const c = lab
                    ? "text-xl font-semibold text-amber-300"
                    : res
                        ? "bg-amber-300 text-[#10243a]"
                        : ((vc && vc[i]) || PAL[(cur + i) % PAL.length]) + " text-white";
                return `<div class="vi hid rounded-xl px-3 py-2 font-bold ${long ? "w-full text-center text-xl md:text-2xl" : "text-2xl md:text-4xl"} ${c}">${rend(x0, (vh || [])[i] || [])}</div>`;
            })
            .join("") +
        `</div>`
    );
}
function tpl(lines, h, cs, dl) {
    const n = plain(lines.join("")).length;
    return (
        `<li class="it${n > 170 ? " !text-[clamp(13px,1.45vw,17px)]" : ""}">` +
        lines
            .map(
                (l, i) =>
                    `<div class="tl hid${/^•/.test(l) ? " pl-4 -indent-4 mt-1" : ""}" data-c="${cs[i] || 0}" data-d="${(dl || [])[i] || 0}">${rend(l, h[i] || [])}</div>`,
            )
            .join("") +
        `</li>`
    );
}
/* ---------- missões e passos ---------- */
S.forEach((s, j) => {
    const b = document.createElement("i");
    b.tabIndex = 0;
    b.title = s.t;
    b.innerHTML = "<b></b>";
    b.onclick = () => {
        if (!b.classList.contains("lock")) go(j);
    };
    b.onkeydown = (e) => {
        if (e.key === "Enter" && !b.classList.contains("lock")) go(j);
    };
    $("bar").appendChild(b);
});
function go(j) {
    cur = Math.max(0, Math.min(S.length - 1, j));
    k = -1;
    stopSpeech();
    const s = S[cur];
    busy = false;
    $("vid").style.display = "none";
    $("quiz").classList.add("hidden");
    $("quiz").dataset.mode = "";
    $("gate").classList.add("hidden");
    $("g").textContent = gl(1);
    $("g").textContent += bnl();
    $("t").textContent = s.t;
    {
        const nn = !hasN(cur),
            L = $("t").parentElement,
            R = $("v").parentElement;
        $("vph").style.display = nn ? "none" : "";
        R.style.display = nn ? "none" : "flex";
        L.style.gridColumn = nn ? "1 / -1" : "";
        L.style.textAlign = nn ? "center" : "";
        L.style.alignSelf = nn ? "center" : "";
        if (nn) $("g").textContent = gl(1);
        $("g").style.fontSize = nn ? "clamp(22px,2.6vw,32px)" : "";
        $("menu").style.display = "none";
    }
    $("v").innerHTML = "";
    $("cap").textContent = "";
    $("items").innerHTML = s.n.map((t) => tpl(t.tp, t.tph, t.tpc, t.tdl)).join("");
    $("count").textContent = hasN(cur) ? (is6(cur) ? "6º ano" : `7º ano · Missão ${mi(cur)} de ${mt(cur)}`) : s.t;
    [...$("bar").children].forEach((b, x) => {
        b.classList.toggle("past", x < cur);
        b.firstChild.style.transform = "scaleX(0)";
    });
    $("gt").textContent = "Fim da cena. Pronto para refletir?";
    $("redo").textContent = "Rever cena";
    setPP("Continuar", null);
    canBack = false;
    lock(false);
    navLock(false);
    if (started) {
        if (hasN(cur)) line(0);
        else {
            $("cap").textContent = "Clique em Continuar para responder às perguntas.";
            setPP("Continuar", () => showQ(0));
            lock(false);
        }
    }
}
const bnl = () => (S[cur].bn ? " · " + S[cur].bn : "");
const yr = (i) => S[i].g,
    hasN = (i) => S[i].n.length;
const mi = (i) => S.filter((s, x) => x <= i && s.g === S[i].g && s.n.length).length,
    mt = (i) => S.filter((s) => s.g === S[i].g && s.n.length).length;
const nx = (i) => (hasN(i) ? (yr(i).startsWith("6") ? "Próxima cena" : "Próxima missão") : "Continuar");
const is6 = (i) => yr(i).startsWith("6");
const gl = (p, qq) => (is6(cur) ? "6º ano" : `7º ano - missão ${mi(cur)} - ${qq ? "pergunta" : "passo"} ${p}`);
function line(n) {
    const s = S[cur],
        t = s.n[n];
    k = n;
    lineT = 0;
    bseen = false;
    busy = true;
    thr = t.a.length / 13 + 0.8;
    canBack = false;
    $("gate").classList.add("hidden");
    $("t").textContent = t.st || s.t;
    $("g").textContent = gl(n + 1) + bnl();
    $("v").innerHTML =
        `<div class="flex w-full flex-col items-center gap-3">${t.f ? fhtml(t.f) : ""}${t.v.length ? vhtml(t.v, t.vh, t.vw, t.vc) : ""}</div>`;
    EL = [...$("v").querySelectorAll(".fg,.vi")];
    EC = [...t.fc, ...t.ci];
    const L = [...document.querySelectorAll("li.it")];
    let st = 0;
    for (let i = 0; i <= n; i++) if (s.n[i].clr) st = i;
    L.forEach((x, i) => {
        x.classList.toggle("gone", i < st);
        if (i >= n) x.classList.remove("on");
    });
    TL = [...L[n].querySelectorAll(".tl")];
    TL.forEach((e) => {
        e.classList.add("hid");
        e.classList.remove("up");
    });
    reveal(0);
    HS = [...L[n].querySelectorAll(".hs"), ...$("v").querySelectorAll(".hs")];
    showCap(t.a);
    paused = false;
    setPP("Pausar", togglePause);
    lock(true);
    $("vid").style.display = "none";
    say(
        t.a,
        (ci) => {
            bseen = true;
            hi(ci);
        },
        lineEnd,
        md($("vid"), "v" + cur + "-" + n, { el: $("vid"), src: `${S[cur].m}p${n + 1}.mp4`, s: 0, e: null }),
    );
}
function lineEnd() {
    busy = false;
    reveal(1e9);
    lit(-1);
    const s = S[cur];
    canBack = true;
    [...$("cap").children].forEach((x) => (x.className = ""));
    $("bar").children[cur].firstChild.style.transform = `scaleX(${(k + 1) / s.n.length})`;
    const key = cur + "-" + k;
    if (RF[key]) {
        setPP("Continuar", () => showR(key));
        lock(false);
        $("pp").focus();
        return;
    }
    afterLine();
}
function afterLine() {
    const s = S[cur];
    if (k < s.n.length - 1) {
        setPP("Continuar", () => line(k + 1));
    } else {
        navLock(false);
        if (QS[cur].length) {
            setPP("Continuar", () => $("ok").click());
            $("gate").classList.remove("hidden");
            $("gate").scrollIntoView({ block: "nearest" });
        } else if (cur < S.length - 1) {
            setPP(nx(cur + 1), () => go(cur + 1));
        } else {
            fim();
            return;
        }
    }
    lock(false);
    if (!$("pp").disabled) $("pp").focus();
}
function fim() {
    $("quiz").classList.add("hidden");
    $("cap").textContent = `Fim! Você acertou de primeira ${hits} de ${TQ} perguntas e ${rhits} de ${TR} reflexões.`;
    paused = false;
    setPP("Pausar", togglePause);
    $("t").textContent = "Parabéns! Você finalizou mais uma aula!";
    $("items").innerHTML = "";
    $("v").innerHTML = "";
    $("vid").style.display = "none";
    {
        const L = $("t").parentElement,
            R = $("v").parentElement;
        $("vph").style.display = "none";
        R.style.display = "none";
        L.style.gridColumn = "1 / -1";
        L.style.textAlign = "center";
        L.style.alignSelf = "center";
    }
    $("g").textContent = gl(1);
    $("menu").style.display = "inline-block";
    $("count").textContent = is6(cur) ? "6º ano" : "";
    say(
        "Parabéns! Você finalizou mais uma aula!",
        null,
        () => {
            setPP("Rever", () => {
                hits = 0;
                rhits = 0;
                tries = {};
                upScore();
                go(0);
            });
            lock(false);
            navLock(false);
        },
        typeof md == "function" ? md($("aud"), "fim", undefined) : undefined,
    );
}
function tick(now) {
    const dt = (now - last) / 1000;
    last = now;
    if (busy && k >= 0 && !paused) {
        lineT += dt * spd;
        if (!vox() && !mediaOn) hi(Math.floor(Math.min(1, lineT / thr) * S[cur].n[k].a.length));
        else if (!bseen && lineT > 1.5) hi(Math.floor(lineT * 13));
    }
    const n = S[cur].n.length;
    if (k >= 0 && busy) $("bar").children[cur].firstChild.style.transform = `scaleX(${Math.min(1, (k + Math.min(1, lineT / thr)) / n)})`;
    {
        const q = $("quiz"),
            st = $("stage");
        if (q.classList.contains("hidden")) {
            if (st.style.minHeight) {
                st.style.minHeight = "";
                st.dataset.qk = "";
            }
        } else {
            const k = [...q.querySelectorAll(".opt")].map((o) => o.textContent).join("|");
            if (st.dataset.qk !== k) {
                st.dataset.qk = k;
                st.style.minHeight = "";
            }
            let h = 0;
            for (const c of q.children) {
                if (c.offsetParent !== null) h = Math.max(h, c.offsetTop + c.offsetHeight);
            }
            h = Math.ceil(h + 32);
            const cur = parseFloat(st.style.minHeight) || 0;
            if (h > Math.max(cur, st.clientHeight) + 2) st.style.minHeight = h + "px";
        }
    }
    requestAnimationFrame(tick);
}
$("ok").onclick = () => {
    $("gate").classList.add("hidden");
    showQ(0);
};
$("redo").onclick = () => {
    $("gate").classList.add("hidden");
    go(cur);
};
/* ---------- perguntas ---------- */
const optsOn = (on) =>
    document.querySelectorAll(".opt").forEach((o) => {
        o.disabled = on || wrong.has(+o.dataset.k) || o.classList.contains("ok");
    });
function qfig(id, txt, cues, fz) {
    txt = String(txt);
    const len = txt.length,
        c = $("qf");
    let qcs;
    if (id && String(id).includes("@")) [id, qcs] = String(id).split("@");
    if (id && OBJ[id]) {
        c.innerHTML = objH(id, false, qcs);
        c.style.maxWidth = "440px";
        const e = c.querySelector(".vi");
        if (e) runObj(e);
        EL = [...c.querySelectorAll(".vi.hid[data-cue]")];
        EC = cuesAt(
            txt,
            EL.map((x) => x.dataset.cue),
            EL.length,
            (i) => Math.round(len * (0.1 + (0.7 * i) / Math.max(1, EL.length))),
        );
        return;
    }
    c.innerHTML = id ? fhtml(id) : "";
    c.style.maxWidth = fz ? Math.round(400 * fz) + "px" : "";
    const sv = c.querySelector("svg");
    if (sv && fz) sv.style.maxHeight = Math.round(190 * fz) + "px";
    EL = [...c.querySelectorAll(".fg")];
    EC = cuesAt(txt, cues, EL.length, (i) => Math.round(len * (0.06 + (0.7 * i) / EL.length)));
}
function showQ(i) {
    qi = i;
    wrong = new Set();
    const Q = QS[cur],
        q = Q[qi],
        b = $("quiz"),
        N = Q.length;
    busy = false;
    stopSpeech();
    b.classList.remove("hidden");
    b.dataset.mode = "q";
    $("g").textContent = gl(qi + 1, 1);
    $("vid").style.display = "none";
    setPP("Perguntas", null);
    canBack = false;
    navLock(true);
    const lbl = qi < N - 1 ? "Continuar" : cur < S.length - 1 ? nx(cur + 1) : "Finalizar";
    b.innerHTML =
        `<p class="qk">Pergunta ${qi + 1} de ${N}${q.bn ? " · " + q.bn : ""}</p><h2 class="up">${q.qa ? ww(q.q, q.qa.length) : qline(q.q, 0, [])}</h2><div id="qf" class="qfig w-full max-w-[400px]"></div>` +
        q.o.map((o, x) => `<button class="opt up" style="animation-delay:${x * 0.15}s" data-k="${x}">${"ABC"[x]}) ${ovl(esc(o))}</button>`).join("") +
        `<div class="fb" id="fb"></div><button id="qn" class="hidden" disabled>${lbl}</button>`;
    b.querySelectorAll(".opt").forEach((x) => (x.onclick = () => pick(x, +x.dataset.k, q)));
    $("qn").onclick = nextQ;
    optsOn(false);
    lock(false);
    HS = [];
    const tx = q.qa || q.q + " " + q.o.map((o, x) => "Opção " + "ABC"[x] + ": " + o + ".").join(" ");
    qfig(q.f, tx, q.fq, q.fz);
    TL = [...b.querySelectorAll(".qw")];
    reveal(0);
    qsay(
        tx,
        null,
        () => {
            optsOn(false);
            lock(false);
            const f = b.querySelector(".opt:not(:disabled)");
            if (f) f.focus();
        },
        aud(""),
    );
}
function pick(btn, x, q) {
    const key = cur + "-" + qi;
    tries[key] = (tries[key] || 0) + 1;
    if (q.rs) {
        const d = q.rs[x];
        if (!d.ok) {
            wrong.add(x);
            btn.classList.add("no", "shake");
            optsOn(false);
            $("fb").innerHTML = `<div class="pop text-5xl">💡</div><div class="up">${ww(d.t, d.a.length)}</div>`;
            TL = [...$("fb").querySelectorAll(".qw")];
            qfig(d.f || "", d.a, d.fq, d.fz);
            reveal(0);
            qsay(
                d.a,
                null,
                () => {
                    optsOn(false);
                    lock(false);
                    const f = document.querySelector(".opt:not(:disabled)");
                    if (f) f.focus();
                },
                aud("-dica" + "ABC"[x]),
            );
            return;
        }
        if (tries[key] === 1) hits++;
        document.querySelectorAll(".opt").forEach((o, j) => {
            if (j === x) o.classList.add("ok", "pop");
        });
        optsOn(true);
        $("qn").classList.remove("hidden");
        $("qn").disabled = false;
        $("fb").innerHTML = `<div class="pop text-5xl">🎉</div><div class="up">${ww(d.t, d.a.length)}</div>`;
        TL = [...$("fb").querySelectorAll(".qw")];
        qfig(d.f || "", d.a, d.fq, d.fz);
        reveal(0);
        upScore();
        qsay(
            d.a,
            null,
            () => {
                $("qn").focus();
            },
            aud("-ok"),
        );
        return;
    }
    if (x !== q.a) {
        wrong.add(x);
        btn.classList.add("no", "shake");
        optsOn(false);
        $("fb").innerHTML = `<div class="pop text-5xl">💡</div><div class="up">${ww(q.h, q.h.length)}</div>`;
        TL = [...$("fb").querySelectorAll(".qw")];
        qfig(q.hf || q.f, q.h, q.hfq);
        reveal(0);
        qsay(
            q.h,
            null,
            () => {
                optsOn(false);
                lock(false);
                const f = document.querySelector(".opt:not(:disabled)");
                if (f) f.focus();
            },
            aud("-dica"),
        );
        return;
    }
    if (tries[key] === 1) hits++;
    document.querySelectorAll(".opt").forEach((o, j) => {
        if (j === q.a) o.classList.add("ok", "pop");
    });
    optsOn(true);
    $("qn").classList.remove("hidden");
    $("qn").disabled = false;
    $("fb").innerHTML = `<div class="pop text-5xl">🎉</div><div class="up">${ww(q.e, q.e.length)}</div>`;
    TL = [...$("fb").querySelectorAll(".qw")];
    qfig(q.ef || q.f, q.e, q.efq);
    reveal(0);
    upScore();
    qsay(
        q.e,
        null,
        () => {
            $("qn").focus();
        },
        aud("-ok"),
    );
}
function nextQ() {
    if (qi < QS[cur].length - 1) {
        showQ(qi + 1);
        return;
    }
    if (cur < S.length - 1) go(cur + 1);
    else fim();
}
/* ---------- perguntas reflexivas entre os passos (Bloom: analisar e avaliar) ---------- */
const TR = Object.keys(RF).length;
let rhits = 0,
    rkey = null;
function upScore() {
    $("score").textContent = `Acertos de primeira: ${hits}/${TQ} · Reflexões: ${rhits}/${TR}`;
}
const raud = (suf) =>
    md($("aud"), "r" + cur + "-" + k + suf.replace("-dica", "-d"), { el: $("aud"), src: `${S[cur].m}p${k + 1}r${suf}.mp3`, s: 0, e: null });
function hlpos(lines, text) {
    const low = text.toLowerCase();
    return lines.map((l) => {
        const o = [];
        l.split(STAR).forEach((x, i) => {
            if (i % 2) {
                const p = low.indexOf(x.toLowerCase());
                o.push(p < 0 ? [0, 0] : [p, p + x.length]);
            }
        });
        return o;
    });
}
function rlines(lines, text, a, b) {
    const L = text.length,
        h = hlpos(lines, text);
    let prev = 0;
    return lines
        .map((l, i) => {
            const f = h[i].find((x) => x[1] > 0),
                ev = Math.round(L * (a + (b * i) / Math.max(lines.length, 1)));
            let c = f ? Math.min(f[0] - 8, ev + 40) : ev;
            c = Math.max(prev, c, 0);
            prev = c;
            return `<div class="tl hid rl" data-c="${c}">${rend(l, h[i])}</div>`;
        })
        .join("");
}
function confetti() {
    try {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    } catch (e) { }
    const st = $("stage"),
        cs = [am, gr, pk, sk, rd];
    for (let i = 0; i < 30; i++) {
        const d = document.createElement("span");
        d.className = "cf";
        d.style.left = Math.random() * 100 + "%";
        d.style.background = cs[i % 5];
        d.style.animationDelay = Math.random() * 0.5 + "s";
        st.appendChild(d);
        setTimeout(() => d.remove(), 2800);
    }
}
function showR(key) {
    const R = RF[key];
    if (!R) {
        afterLine();
        return;
    }
    rkey = key;
    wrong = new Set();
    busy = false;
    stopSpeech();
    const b = $("quiz"),
        last = k >= S[cur].n.length - 1;
    b.dataset.mode = "r";
    b.classList.remove("hidden");
    $("gate").classList.add("hidden");
    $("g").textContent = gl(k + 1) + " · reflexão";
    $("vid").style.display = "none";
    setPP("Reflexão", null);
    b.innerHTML =
        `<div class="rhead"><span class="rbadge pop">${R.b === "Avaliar" ? "⚖️ Avaliar" : "🔎 Analisar"}</span>${R.bn ? `<span class="rcode">${esc(R.bn)}</span>` : ""}<span class="qk">Pausa para refletir</span></div>` +
        `<div class="rgrid"><div class="rcol"><h2 class="up">${R.qa ? ww(R.q, R.qa.length) : qline(R.q, 0, [])}</h2>` +
        R.o
            .map((o, x) => `<button class="opt ropt up" style="animation-delay:${0.3 + x * 0.15}s" data-k="${x}">${"ABC"[x]}) ${ovl(esc(o))}</button>`)
            .join("") +
        `</div>` +
        `<div class="rcol rright"><div id="qf" class="qfig w-full max-w-[400px]"></div><div id="fb" class="rfb"></div></div></div>` +
        `<div id="rc" class="rcards"></div><button id="qn" class="hidden" disabled>${last ? "Seguir ▶" : "Continuar a cena ▶"}</button>`;
    b.querySelectorAll(".opt").forEach((x) => (x.onclick = () => rpick(x, +x.dataset.k, R)));
    $("qn").onclick = () => {
        stopSpeech();
        b.classList.add("hidden");
        b.dataset.mode = "";
        $("cap").textContent = "";
        if (k < S[cur].n.length - 1) line(k + 1);
        else if (QS[cur].length) {
            afterLine();
            $("ok").click();
        } else if (cur < S.length - 1) go(cur + 1);
        else fim();
    };
    optsOn(false);
    lock(false);
    HS = [];
    const tx = R.qa || R.q + " " + R.o.map((o, x) => "Opção " + "ABC"[x] + ": " + o + ".").join(" ");
    qfig(R.qf === undefined ? S[cur].n[k].f || "" : R.qf, tx, R.qfq, R.fz);
    TL = [...b.querySelectorAll(".qw")];
    showCap(tx);
    reveal(0);
    qsay(
        tx,
        hi,
        () => {
            optsOn(false);
            lock(false);
        },
        raud(""),
    );
}
function rpick(btn, x, R) {
    const key = "r" + rkey,
        fb = $("fb");
    tries[key] = (tries[key] || 0) + 1;
    if (R.rs) {
        const d = R.rs[x],
            L = d.a.length;
        if (!d.ok) {
            wrong.add(x);
            btn.classList.remove("shake");
            void btn.offsetWidth;
            btn.classList.add("no", "shake");
            optsOn(false);
            $("rc").innerHTML = "";
            fb.innerHTML = `<div class="rtitle pop">💡</div><div class="rhint">${ww(d.t, L)}</div>`;
            TL = [...fb.querySelectorAll(".qw")];
            HS = [];
            qfig(d.f || "", d.a, d.fq, d.fz);
            const qf = $("qf");
            qf.classList.remove("glow");
            void qf.offsetWidth;
            qf.classList.add("glow");
            showCap(d.a);
            reveal(0);
            qsay(
                d.a,
                hi,
                () => {
                    optsOn(false);
                    lock(false);
                    const f = $("quiz").querySelector(".opt:not(:disabled)");
                    if (f) f.focus();
                },
                raud("-dica" + "ABC"[x]),
            );
            return;
        }
        if (tries[key] === 1) rhits++;
        $("quiz")
            .querySelectorAll(".opt")
            .forEach((o, j) => {
                if (j === x) o.classList.add("ok", "pop");
            });
        optsOn(true);
        confetti();
        upScore();
        const parts = d.t.split(/\s*\|\s*/).filter(Boolean);
        fb.innerHTML =
            parts.length > 1
                ? `<div class="rtitle pop">🎉 ${esc(parts[0])}</div>` +
                parts
                    .slice(1)
                    .map((l, i) => `<div class="tl hid rl" data-c="${Math.round(L * (0.08 + (0.8 * i) / (parts.length - 1)))}">${esc(l)}</div>`)
                    .join("")
                : `<div class="rtitle pop">🎉</div><div class="rhint">${ww(d.t, L)}</div>`;
        $("rc").innerHTML = "";
        TL = [...fb.querySelectorAll(".tl,.qw")];
        HS = [];
        $("qf").classList.remove("glow");
        qfig(d.f || "", d.a, d.fq, d.fz);
        showCap(d.a);
        reveal(0);
        const qn = $("qn");
        qn.classList.remove("hidden");
        qn.disabled = false;
        qsay(d.a, hi, () => qn.focus(), raud("-ok"));
        return;
    }
    if (x !== R.a) {
        wrong.add(x);
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("no", "shake");
        optsOn(false);
        $("rc").innerHTML = "";
        const low = R.h.toLowerCase();
        let sp = [];
        R.hp.forEach((l) =>
            l.split(STAR).forEach((x, i) => {
                if (i % 2) {
                    const p = low.indexOf(x.toLowerCase());
                    if (p >= 0) sp.push([p, p + x.length]);
                }
            }),
        );
        sp.sort((a, b) => a[0] - b[0]);
        sp = sp.filter((x, i) => !i || x[0] >= sp[i - 1][1]);
        let st = "",
            o = 0;
        sp.forEach(([a, b]) => {
            st += R.h.slice(o, a) + "*" + R.h.slice(a, b) + "*";
            o = b;
        });
        st += R.h.slice(o);
        fb.innerHTML = `<div class="rtitle pop">💡 Dica</div><div class="rhint">${qline(st, 0, sp)}</div>`;
        TL = [...fb.querySelectorAll(".qw")];
        HS = [...fb.querySelectorAll(".hs")];
        qfig(R.hf || "", R.h, R.hfq);
        const qf = $("qf");
        qf.classList.remove("glow");
        void qf.offsetWidth;
        qf.classList.add("glow");
        showCap(R.h);
        reveal(0);
        qsay(
            R.h,
            hi,
            () => {
                optsOn(false);
                lock(false);
                const f = $("quiz").querySelector(".opt:not(:disabled)");
                if (f) f.focus();
            },
            raud("-dica"),
        );
        return;
    }
    if (tries[key] === 1) rhits++;
    $("quiz")
        .querySelectorAll(".opt")
        .forEach((o, j) => {
            if (j === R.a) o.classList.add("ok", "pop");
        });
    optsOn(true);
    confetti();
    upScore();
    const L = R.e.length;
    fb.innerHTML = `<div class="rtitle pop">🎉 Isso! Veja por quê</div>` + rlines(R.ep, R.e, 0.04, 0.55);
    $("rc").innerHTML = R.o
        .map(
            (o, j) =>
                `<div class="rcard tl hid ${j === R.a ? "good" : "bad"}" data-c="${Math.round(L * (0.6 + 0.12 * j))}"><b>${j === R.a ? "✔" : "✘"} ${"ABC"[j]}) ${ovl(esc(o))}</b><span>${esc(R.r[j])}</span></div>`,
        )
        .join("");
    TL = [...fb.querySelectorAll(".tl"), ...$("rc").querySelectorAll(".tl")];
    HS = [...fb.querySelectorAll(".hs")];
    const qf = $("qf");
    qf.classList.remove("glow");
    qfig(R.ef || "", R.e, R.efq);
    showCap(R.e);
    reveal(0);
    const qn = $("qn");
    qn.classList.remove("hidden");
    qn.disabled = false;
    qsay(R.e, hi, () => qn.focus(), raud("-ok"));
}
$("go").onclick = () => {
    $("start").classList.add("hidden");
    started = true;
    go(0);
};
$("menu").onclick = () => {
    stopSpeech();
    hits = 0;
    rhits = 0;
    tries = {};
    upScore();
    started = false;
    go(0);
    $("start").classList.remove("hidden");
};
$("pp").onclick = () => {
    if (ppAct) ppAct();
};
$("back").onclick = () => {
    if (!$("quiz").classList.contains("hidden")) {
        $("quiz").dataset.mode === "r" ? showR(rkey) : showQ(qi);
    } else if (k >= 0) line(k);
};
$("prev").onclick = () => go(cur - 1);
$("spd").onchange = (e) => {
    spd = +e.target.value;
    if (mediaOn && cmed) cmed.playbackRate = spd;
};
$("vox").onchange = () => {
    if (cmed) cmed.muted = !vox();
    if (!mediaOn && !vox()) {
        try {
            speechSynthesis.cancel();
        } catch (e) { }
    }
};
document.addEventListener("keydown", (e) => {
    if (!started) return;
    const t = e.target.tagName;
    if (e.key === " " && t !== "BUTTON" && t !== "SELECT") {
        e.preventDefault();
        if (!$("pp").disabled) $("pp").click();
    }
    if (e.key === "ArrowRight" && cur < S.length - 1) go(cur + 1);
    if (e.key === "ArrowLeft" && !$("prev").disabled) $("prev").click();
});
upScore();
go(0);
requestAnimationFrame((t) => {
    last = t;
    tick(t);
});