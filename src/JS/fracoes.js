const c1 = "#f2efe6",
  am = "#fcd34d",
  gr = "#7fd6b0",
  pk = "#f472b6",
  sk = "#7dd3fc",
  rd = "#ff8f7a",
  bl = "#1b3a5c",
  og = "#fb923c",
  vi = "#c084fc",
  dk = "#10243a";
const sesc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const L = (a, b, c, d, col = c1, w = 3, da = "") =>
  `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${da ? ` stroke-dasharray="${da}"` : ""}/>`;
const RC = (x, y, w, h, f = "none", s = c1, sw = 2.5, rx = 0, op = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" fill-opacity="${op}" stroke="${s}" stroke-width="${sw}"/>`;
const CI = (x, y, r, f = "none", s = c1, w = 3, da = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"${da ? ` stroke-dasharray="${da}"` : ""}/>`;
const TX = (x, y, s, z = 18, col = c1, an = "middle") =>
  `<text x="${x}" y="${y}" font-size="${z}" fill="${col}" text-anchor="${an}" font-weight="700" font-family="inherit">${sesc(s)}</text>`;
const pol = (cx, cy, r, a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
const f1 = (n) => (+n).toFixed(1);

/* texto com frações em pé: "{3/4}" vira numerador sobre denominador */
const FRE = /\{([^{}\/]+)\/([^{}]+)\}/g;
function toks(s) {
  const out = [];
  let l = 0,
    m;
  const re = new RegExp(FRE.source, "g");
  while ((m = re.exec(s))) {
    if (m.index > l) out.push({ t: s.slice(l, m.index) });
    out.push({ n: m[1], d: m[2] });
    l = re.lastIndex;
  }
  if (l < s.length) out.push({ t: s.slice(l) });
  return out;
}
const glw = (s) => [...String(s).replace(/[⟨⟩]/g, "")].reduce((w, ch) => w + (/[✅❌→]/.test(ch) ? 1.0 : /[ ,.;:]/.test(ch) ? 0.3 : /[mwMW%]/.test(ch) ? 0.8 : 0.56), 0);
const tkw = (k, fs) =>
  k.t !== undefined ? glw(k.t) * fs : Math.max(glw(k.n), glw(k.d)) * fs * 0.86 + fs * 0.34;
const measure = (s, fs) => toks(String(s)).reduce((w, k) => w + tkw(k, fs), 0);
const hasFr = (s) => new RegExp(FRE.source).test(String(s));
function EQ(cx, y, s, fs = 20, col = c1, an = "middle") {
  const T = toks(String(s)),
    tot = T.reduce((w, k) => w + tkw(k, fs), 0);
  let x = an === "middle" ? cx - tot / 2 : an === "start" ? cx : cx - tot;
  let o = "";
  T.forEach((k) => {
    const w = tkw(k, fs),
      mx = f1(x + w / 2);
    if (k.t !== undefined) {
      const lead = glw(k.t.match(/^\s*/)[0]) * fs,
        trail = glw(k.t.match(/\s*$/)[0]) * fs;
      const tt = k.t.trim();
      if (tt && /[⟨⟩]/.test(tt))
        o += `<text x="${f1(x + lead + (w - lead - trail) / 2)}" y="${f1(y)}" font-size="${fs}" fill="${col}" text-anchor="middle" font-weight="700" font-family="inherit">${sesc(tt).replace(/⟨([^⟩]*)⟩/g, `<tspan fill="${am}">$1</tspan>`)}</text>`;
      else if (tt) o += TX(f1(x + lead + (w - lead - trail) / 2), f1(y), tt, fs, col);
    } else {
      const f2 = fs * 0.86,
        ly = y - fs * 0.33,
        hw = (w - fs * 0.22) / 2;
      o +=
        TX(mx, f1(ly - f2 * 0.2), k.n, f1(f2), col) +
        L(f1(x + w / 2 - hw), f1(ly), f1(x + w / 2 + hw), f1(ly), col, Math.max(1.6, fs / 13)) +
        TX(mx, f1(ly + f2 * 0.88), k.d, f1(f2), col);
    }
    x += w;
  });
  return o;
}
/* quebra um texto (com frações) em linhas de até "max" px */
function wrapT(s, fs, max) {
  if (String(s).includes("\n")) return String(s).split("\n").flatMap((p) => wrapT(p, fs, max));
  const W = String(s).split(" "), out = [];
  let cur = "";
  W.forEach((w) => {
    const t = cur ? cur + " " + w : w;
    if (cur && measure(t, fs) > max) { out.push(cur); cur = w; } else cur = t;
  });
  if (cur) out.push(cur);
  return out;
}
/* etiqueta (caixinha colorida) com texto e frações */
function CHIP(cx, cy, s, col = sk, fs = 18) {
  let w = measure(s, fs) + 26;
  if (w > 384) {
    fs = (fs * 358) / (w - 26);
    w = 384;
  }
  const h = hasFr(s) ? fs * 2.6 : fs * 1.8;
  return (
    RC(f1(cx - w / 2), f1(cy - h / 2), f1(w), f1(h), col, col, 2, 9, 0.2) +
    EQ(cx, cy + fs * 0.36, s, fs, c1)
  );
}
/* faixa dividida em n partes iguais; fill: número de partes pintadas, ou vetor de cores por parte */
function BAR(x, y, w, h, n, fill = 0, col = sk, o = {}) {
  const cw = w / n;
  let s = "";
  for (let i = 0; i < n; i++) {
    const c = Array.isArray(fill) ? fill[i] : i < fill ? col : null;
    if (o.only && !c) continue;
    s += RC(f1(x + i * cw), y, f1(cw), h, c || bl, o.only ? (c ? c1 : "none") : c1, 2.5, 0, c ? 0.85 : 1);
  }
  return s;
}
/* círculo dividido em n setores iguais (a partir do topo, sentido horário) */
function PIE(cx, cy, r, n, fill = 0, col = sk, o = {}) {
  let s = o.only ? "" : CI(cx, cy, r, bl, c1, 2.5);
  for (let i = 0; i < n; i++) {
    const c = Array.isArray(fill) ? fill[i] : i < fill ? col : null;
    const a1 = 90 - (i * 360) / n,
      a2 = 90 - ((i + 1) * 360) / n,
      p = pol(cx, cy, r, a1),
      q = pol(cx, cy, r, a2);
    if (c)
      s += `<path d="M${cx} ${cy}L${f1(p[0])} ${f1(p[1])}A${r} ${r} 0 0 1 ${f1(q[0])} ${f1(q[1])}Z" fill="${c}" fill-opacity=".85" stroke="${c1}" stroke-width="2.5"/>`;
    else if (!o.only) s += L(cx, cy, f1(p[0]), f1(p[1]), c1, 2.5);
  }
  return s;
}
/* reta numérica de a até b, com "sub" divisões em cada unidade */
function NL(x1, x2, y, a, b, sub, o = {}) {
  const X = (v) => x1 + ((v - a) / (b - a)) * (x2 - x1);
  let s = L(x1 - 10, y, x2 + 12, y, c1, 3) + `<polygon points="${x2 + 20},${y} ${x2 + 10},${y - 6} ${x2 + 10},${y + 6}" fill="${c1}"/>`;
  for (let i = 0; i <= (b - a) * sub; i++) {
    const v = a + i / sub,
      big = Math.abs(v - Math.round(v)) < 1e-9;
    s += L(f1(X(v)), y - (big ? 12 : 7), f1(X(v)), y + (big ? 12 : 7), c1, big ? 3 : 2);
    if (big && !o.nolab) s += TX(f1(X(v)), y + 34, String(Math.round(v)), 18, c1);
  }
  return { s, X };
}
const PT = (x, y, col = am, r = 7) => CI(f1(x), y, r, col, dk, 2);
const HOP = (xa, xb, y, col = am) =>
  `<path d="M${f1(xa)} ${y - 4}Q${f1((xa + xb) / 2)} ${y - 30} ${f1(xb)} ${y - 4}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
const ARC = (x1, y1, x2, y2, cy, col = am) =>
  `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${cy} ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="6 5"/>`;
const ARR = (x1, y1, x2, y2, col = am) => {
  const a = Math.atan2(y2 - y1, x2 - x1),
    p = (d) => [x2 - 11 * Math.cos(a + d), y2 - 11 * Math.sin(a + d)];
  return L(x1, y1, x2, y2, col, 3) + `<polygon points="${x2},${y2} ${p(0.45).map(f1)} ${p(-0.45).map(f1)}" fill="${col}"/>`;
};
const FISH = (x, y, col) =>
  `<ellipse cx="${x}" cy="${y}" rx="17" ry="10" fill="${col}" stroke="${dk}" stroke-width="1.5"/><polygon points="${x - 15},${y} ${x - 29},${y - 9} ${x - 29},${y + 9}" fill="${col}" stroke="${dk}" stroke-width="1.5"/>` +
  CI(x + 8, y - 3, 2.4, dk, dk, 1);
const PEN = (x, y, col) =>
  `<rect x="${x - 5}" y="${y}" width="10" height="62" fill="${col}" stroke="${dk}" stroke-width="1.2"/><polygon points="${x - 5},${y + 62} ${x + 5},${y + 62} ${x},${y + 78}" fill="#f5d0a9" stroke="${dk}" stroke-width="1.2"/><polygon points="${x - 1.7},${y + 72.5} ${x + 1.7},${y + 72.5} ${x},${y + 78}" fill="${col}"/>`;
const NOTE = (x, y, col) => TX(x, y, "♪", 30, col);
function MALHA(x0, y0, c, r, s) {
  let o = RC(x0, y0, c * s, r * s, "#0d1d30", "#2d4f74", 1.5);
  for (let i = 1; i < c; i++) o += L(x0 + i * s, y0, x0 + i * s, y0 + r * s, "#2d4f74", 1);
  for (let j = 1; j < r; j++) o += L(x0, y0 + j * s, x0 + c * s, y0 + j * s, "#2d4f74", 1);
  return o;
}
function G100(x0, y0, s, k, col = gr, from = 0) {
  let o = "";
  for (let i = 0; i < 100; i++) {
    const on = i >= from && i < from + k;
    if (k === -1 || on || from === -1)
      o += RC(f1(x0 + (i % 10) * s), f1(y0 + Math.floor(i / 10) * s), s, s, on ? col : bl, c1, 1.2, 0, on ? 0.85 : 1);
  }
  return o;
}

/* quadros de etiquetas (lista de textos; "div" monta a divisão com chave) */
const CHF = (it, o = {}) => {
  const COL = { sk, gr, am, pk, rd, vi, og },
    DC = [sk, gr, am, pk, rd],
    T = it.map((t) => (typeof t === "string" ? { t } : t)),
    n = T.length,
    G = 10,
    nd = T.filter((x) => x.div).length,
    DH = 100,
    out = new Array(n),
    geo = new Array(n);
  let fs = o.fs || (n > 5 ? 16 : 19),
    lay;
  /* calcula linhas, tamanhos e fileiras; reduz a fonte se não couber */
  for (let k = 0; k < 12; k++) {
    const isFr = T.some((x) => x.t && hasFr(x.t)),
      H1 = isFr ? fs * 2.6 : fs * 1.9,
      LH = isFr ? fs * 2.3 : fs * 1.35,
      LN = T.map((x) => (x.div ? [] : wrapT(String(x.t), fs, 352))),
      W = LN.map((l) => (l.length ? Math.min(384, Math.max(...l.map((q) => measure(q, fs))) + 26) : 0)),
      lhOf = (q) => (hasFr(q) ? fs * 2.3 : fs * 1.35),
      Hs = LN.map((l) => (l.length <= 1 ? H1 : l.reduce((a, q) => a + lhOf(q), 0) + fs * 0.6));
    let rows = [], cur = [], w = 0;
    W.forEach((x, i) => {
      if (T[i].div) return;
      const multi = LN[i].length > 1;
      if (cur.length && (w + x + G > 384 || o.col || multi)) { rows.push(cur); cur = []; w = 0; }
      cur.push(i);
      w += x + G;
      if (multi) { rows.push(cur); cur = []; w = 0; }
    });
    if (cur.length) rows.push(cur);
    const RH = rows.map((r) => Math.max(...r.map((i) => Hs[i]))),
      tot = RH.reduce((a, b) => a + b + G, 0) + nd * (DH + G);
    lay = { LN, W, Hs, rows, RH, LH, tot, lhOf };
    if (tot <= (o.area || 246) || fs <= 12) break;
    fs *= 0.92;
  }
  const { LN, W, rows, RH, lhOf } = lay;
  const y0 = o.top !== undefined ? o.top + Math.max(0, ((o.area || 246) - lay.tot) / 2) : Math.max(2, (250 - lay.tot) / 2);
  let yy = y0;
  rows.forEach((r, ri) => {
    const tot = r.reduce((s, i) => s + W[i], 0) + G * (r.length - 1);
    let x = (400 - tot) / 2;
    r.forEach((i) => {
      const t = T[i],
        s = String(t.t),
        col = t.c ? COL[t.c] : /✅/.test(s) ? gr : /❌/.test(s) ? rd : DC[i % 5],
        h = RH[ri],
        y = yy;
      const L1 = LN[i];
      let txt = "";
      if (L1.length <= 1) {
        let f = fs;
        if (measure(s, fs) + 26 > 384) f = (fs * 358) / measure(s, fs);
        txt = EQ(x + W[i] / 2, y + h / 2 + f * 0.36, s, f, c1);
      } else {
        let cy = y + (h - L1.reduce((a, q) => a + lhOf(q), 0)) / 2;
        txt = L1.map((q) => { const lh = lhOf(q), e = EQ(x + W[i] / 2, cy + lh / 2 + fs * 0.36, q, fs, c1); cy += lh; return e; }).join("");
      }
      out[i] = RC(f1(x), f1(y), f1(W[i]), f1(h), col, col, 2, 9, 0.2) + txt;
      geo[i] = { x: Math.round(x), y: Math.round(y), w: Math.round(W[i]), h: Math.round(h), col, t: s.replace(/[⟨⟩]/g, ""), fs: Math.round(fs) };
      x += W[i] + G;
    });
    yy += RH[ri] + G;
  });
  let dy = yy;
  T.forEach((t, i) => {
    if (!t.div) return;
    const [a, b] = t.div,
      q = Math.floor(a / b),
      r = a - q * b,
      pr = q * b,
      z = 24,
      lh = 30,
      cw = z * 0.62,
      Lw = Math.max(String(a).length, String(pr).length + 2) * cw + 16,
      Rw = Math.max(String(b).length, String(q).length) * cw + 26,
      xb = (400 - Lw - Rw) / 2 + Lw,
      y1 = dy + 24,
      y2 = y1 + lh,
      y3 = y2 + lh;
    const tt = (x, y, s, col, an, d) =>
        `<text x="${f1(x)}" y="${f1(y)}" font-size="${z}" font-weight="700" fill="${col}" text-anchor="${an}" font-family="inherit" style="animation:dvf .5s ${d}s backwards">${s}</text>`,
      ll = (x1, y1_, x2, y2_, d) =>
        `<line x1="${f1(x1)}" y1="${f1(y1_)}" x2="${f1(x2)}" y2="${f1(y2_)}" stroke="${c1}" stroke-width="3" style="animation:dvf .5s ${d}s backwards"/>`;
    out[i] =
      tt(xb - 14, y1, a, c1, "end", 0) +
      ll(xb, dy + 2, xb, y3 + 8, 0.6) +
      tt(xb + 14, y1, b, c1, "start", 0.6) +
      ll(xb, y1 + 8, xb + Rw, y1 + 8, 0.6) +
      tt(xb - 14, y2, "− " + pr, am, "end", 1.2) +
      tt(xb + 14, y2, q, "#34d399", "start", 1.8) +
      ll(xb - Lw, y2 + 8, xb - 3, y2 + 8, 2.4) +
      tt(xb - 14, y3, r, pk, "end", 2.4);
    geo[i] = { div: t.div, y: Math.round(dy) };
    dy += DH + G;
  });
  out.geo = geo;
  out.desc = T.map((t) => {
    if (t.div) return `Divisão com chave ${t.div[0]} ÷ ${t.div[1]} montada em sequência: dividendo e divisor, produto (amarelo), quociente (verde) e resto (rosa).`;
    const nm = { sk: "azul", gr: "verde", am: "amarela", pk: "rosa", rd: "vermelha", vi: "lilás", og: "laranja" }[t.c] || "colorida";
    return `Etiqueta ${nm} “${t.t}”.`;
  });
  return out;
};

const FIG = {};
const J = (...a) => a.join("");
const BIG = (s, fs = 64, col = am, y = 145) => Object.assign([EQ(200, y, s, fs, col)], { desc: [`Expressão “${s}” em destaque, grande e amarela.`] });

/* ===== Cena 1 — parte de um inteiro ===== */
FIG.f1_painel = [
  TX(200, 36, "Painel de azulejos: o inteiro", 17, am) + BAR(40, 58, 320, 100, 6, 0),
  BAR(40, 58, 320, 100, 6, 5, sk, { only: 1 }) + [0, 1, 2, 3, 4].map((i) => TX(f1(66.7 + i * 53.3), 116, "★", 22, "#ffffff")).join(""),
  EQ(200, 214, "Parte azul: {5/6} do painel", 24, c1),
];
FIG.f1_termos = [
  EQ(125, 150, "{5/6}", 70, c1),
  L(158, 165, 205, 182, sk) + TX(212, 180, "denominador", 21, sk, "start") + TX(212, 202, "partes iguais do inteiro", 14, c1, "start"),
  L(158, 92, 205, 70, pk) + TX(212, 66, "numerador", 21, pk, "start") + TX(212, 88, "partes consideradas", 14, c1, "start"),
  `<path d="M88 66 Q74 66 74 80 L74 108 L64 119 L74 130 L74 158 Q74 172 88 172" fill="none" stroke="${am}" stroke-width="3"/>` + TX(36, 124, "termos", 15, am),
];
{
  const sq = RC(120, 30, 160, 160, bl, c1, 3) + L(200, 30, 200, 190, c1, 3) + L(200, 83, 280, 83, c1, 3) + L(200, 137, 280, 137, c1, 3);
  const pin = RC(120, 30, 80, 160, pk, c1, 3, 0, 0.85);
  FIG.f1_lia = [sq, pin, TX(200, 222, "1 parte pintada de 4 partes", 16, am)];
  FIG.f1_liaH = [
    sq + pin,
    TX(160, 118, "1", 28, dk) + TX(240, 64, "2", 22, c1) + TX(240, 118, "3", 22, c1) + TX(240, 172, "4", 22, c1),
    TX(200, 226, "As 4 partes têm o mesmo tamanho?", 17, am),
  ];
  FIG.f1_liaOk = [
    sq + pin,
    RC(200, 30, 80, 160, "none", am, 4, 0, 1) + TX(160, 118, "metade", 18, dk) + TX(240, 214, "metade", 15, am),
    EQ(200, 240, "Parte pintada: {1/2} do quadrado ✅", 18, gr),
  ];
}
FIG.f1_resto = [
  BAR(40, 40, 320, 90, 6, 5, sk) + EQ(173, 168, "{5/6} azul", 20, sk),
  BAR(40, 40, 320, 90, 6, [0, 0, 0, 0, 0, og], og, { only: 1 }) + EQ(333, 168, "{1/6}", 20, og),
  EQ(200, 232, "{5/6} + {1/6} = {6/6} = 1 inteiro", 22, am),
];

/* cena 1 (versão revisada no roteiro): painel + termos na mesma figura */
FIG.f1_parte = [
  TX(200, 18, "Painel de azulejos: o inteiro", 14, am) + BAR(40, 28, 320, 62, 6, 0),
  BAR(40, 28, 320, 62, 6, 5, sk, { only: 1 }) + [0, 1, 2, 3, 4].map((i) => TX(f1(66.7 + i * 53.3), 66, "★", 17, "#ffffff")).join(""),
  EQ(110, 185, "{5/6}", 60, c1),
  L(140, 195, 185, 210, sk) + TX(192, 214, "denominador", 19, sk, "start") + TX(192, 234, "partes iguais do inteiro", 13, c1, "start"),
  L(140, 140, 185, 128, pk) + TX(192, 128, "numerador", 19, pk, "start") + TX(192, 148, "partes consideradas", 13, c1, "start"),
  `<path d="M82 118 Q70 118 70 130 L70 154 L61 163 L70 172 L70 200 Q70 212 82 212" fill="none" stroke="${am}" stroke-width="3"/>` + TX(34, 168, "termos", 14, am),
];
FIG.f1_resto2 = [
  TX(200, 16, "Painel de azulejos", 14, am) + BAR(40, 24, 320, 56, 6, 5, sk) + EQ(173, 110, "{5/6} azul", 17, sk),
  BAR(40, 24, 320, 56, 6, [0, 0, 0, 0, 0, og], og, { only: 1 }) + EQ(333, 110, "{1/6}", 17, og),
  EQ(110, 200, "{1/6}", 56, og),
  L(136, 165, 180, 152, pk) + TX(188, 152, "numerador", 18, pk, "start") + TX(188, 171, "parte considerada (não pintada)", 13, c1, "start"),
  L(136, 210, 180, 222, sk) + TX(188, 222, "denominador", 18, sk, "start") + TX(188, 241, "partes iguais do inteiro", 13, c1, "start"),
];

/* ===== Cena 2 — leitura ===== */
FIG.f2_ler = CHF([
  { c: "sk", t: "{1/2} → um meio" },
  { c: "am", t: "{4/5} → quatro quintos" },
  { c: "pk", t: "{5/7} → cinco sétimos" },
  { c: "gr", t: "{7/9} → sete nonos" },
], { col: 1 });
FIG.f2_dec = CHF([
  { c: "sk", t: "{9/10} → nove décimos" },
  { c: "am", t: "{41/100} → quarenta e um centésimos" },
  { c: "pk", t: "{8/1000} → oito milésimos" },
], { col: 1 });
FIG.f2_avos = CHF([
  { c: "sk", t: "{5/11} → cinco onze avos" },
  { c: "pk", t: "{7/15} → sete quinze avos" },
  { c: "am", t: "avos = partes iguais" },
], { col: 1 });
FIG.f2_q = [EQ(200, 120, "{6/100}", 72, am), TX(200, 222, "Como se lê esta fração?", 18, c1)];
FIG.f2_ha = CHF([{ c: "sk", t: "denominador 10 → décimos" }, { c: "am", t: "denominador 100 → ?" }], { col: 1 });
FIG.f2_hb = CHF([{ c: "sk", t: "10, 100 e 1000 têm nomes próprios" }, { c: "rd", t: "avos: para outros denominadores" }], { col: 1 });
FIG.f2_ok = CHF([{ c: "sk", t: "denominador 100 → centésimos" }, { c: "gr", t: "{6/100} → seis centésimos ✅" }], { col: 1 });

/* ===== Cena 3 — razão ===== */
{
  const P = [[95, 70], [175, 58], [262, 76], [322, 112], [110, 128], [205, 118], [285, 160], [135, 172], [222, 174]],
    G = [0, 2, 5, 7];
  const tank =
    RC(40, 30, 320, 172, sk, sk, 3, 14, 0.12) + L(40, 46, 360, 46, sk, 2, "8 6") +
    `<path d="M60 202 Q80 182 95 202 M300 202 Q318 178 340 202" fill="none" stroke="${gr}" stroke-width="3"/>`;
  const fish = P.map(([x, y]) => FISH(x, y, "#93c5fd")).join("");
  const gold = G.map((i) => FISH(P[i][0], P[i][1], am)).join("");
  FIG.f3_aqua = [tank + fish, gold + TX(200, 22, "4 peixes dourados", 16, am), EQ(200, 236, "4 em 9 → {4/9} dos peixes", 22, am)];
  FIG.f3_q = [tank + fish + gold, TX(200, 230, "E os peixes que não são dourados?", 17, am)];
  FIG.f3_ok = [
    tank + fish + gold,
    P.filter((_, i) => !G.includes(i)).map(([x, y]) => CI(x - 5, y, 25, "none", gr, 3)).join(""),
    EQ(200, 236, "9 − 4 = 5   →   {5/9} ✅", 22, gr),
  ];
}
FIG.f3_hb = CHF([{ c: "rd", t: "{4/5} compara dourados com não dourados" }, { c: "sk", t: "denominador: total de peixes = 9" }], { col: 1 });
FIG.f3_hc = CHF([{ c: "rd", t: "{5/4}: o denominador não é o total" }, { c: "sk", t: "total de peixes → denominador" }], { col: 1 });
FIG.f3_rol = [
  PIE(145, 125, 98, 10, 0) + `<polygon points="145,16 133,0 157,0" fill="${rd}" stroke="${c1}" stroke-width="2"/>`,
  PIE(145, 125, 98, 10, [am, 0, 0, 0, am, 0, 0, am, 0, 0], am, { only: 1 }),
  EQ(320, 120, "{3/10}", 46, am) + TX(320, 186, "3 em 10", 19, c1),
];

/* ===== Cena 4 — fração de uma quantidade ===== */
{
  const BX = [20, 145, 270],
    pens = (col, only) =>
      BX.map((bx, g) => (only !== undefined && g !== only ? "" : Array.from({ length: 6 }, (_, i) => PEN(bx + 15 + i * 16, 42, col)).join(""))).join("");
  FIG.f4_lapis = [
    BX.map((bx) => RC(bx, 30, 110, 104, "none", am, 2, 10)).join("") + pens("#94a3b8") + TX(200, 22, "18 lápis em 3 grupos iguais", 15, am),
    pens("#34d399", 0) + TX(75, 160, "6 lápis", 18, gr),
    EQ(200, 222, "{1/3} de 18 = 18 ÷ 3 = 6", 24, am),
  ];
}
{
  const GX = [15, 142, 269],
    GY = [18, 104],
    note = (col, upto) => {
      let s = "",
        g = 0;
      GY.forEach((gy) =>
        GX.forEach((gx) => {
          if (upto === undefined || g < upto)
            for (let i = 0; i < 4; i++) s += NOTE(gx + 30 + (i % 2) * 56, gy + 34 + Math.floor(i / 2) * 32, col);
          g++;
        }),
      );
      return s;
    };
  FIG.f4_play = [
    note("#94a3b8"),
    GY.map((gy) => GX.map((gx) => RC(gx, gy, 116, 76, "none", am, 2, 10, 1)).join("")).join("") + TX(200, 196, "6 grupos de 4 músicas", 16, am),
    note(pk, 5),
    EQ(200, 236, "{5/6} de 24 = 4 × 5 = 20", 24, am),
  ];
}
{
  const body =
    RC(30, 14, 150, 222, bl, c1, 2.5, 14) + RC(44, 28, 122, 42, "#c7f0d8", dk, 1.5, 6) +
    Array.from({ length: 16 }, (_, i) => RC(48 + (i % 4) * 29, 84 + Math.floor(i / 4) * 36, 24, 28, "#27507d", c1, 1.2, 5)).join("") +
    ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ",", "=", "+"].map((k, i) => TX(60 + (i % 4) * 29, 104 + Math.floor(i / 4) * 36, k, 15, c1)).join("");
  const scr = (v) => RC(46, 30, 118, 38, "#c7f0d8", "none", 0, 5) + TX(158, 58, v, 22, dk, "end");
  FIG.f4_calc = [
    body + scr("1350") + EQ(292, 40, "{7/9} de 1350", 22, am),
    scr("150") + CHIP(292, 105, "1350 ÷ 9 = 150", sk, 17),
    scr("1050") + CHIP(292, 160, "150 × 7 = 1050", pk, 17),
    TX(292, 220, "1050 ingressos ✅", 19, gr),
  ];
}
FIG.f4_q = CHF([{ c: "sk", t: "Téo: 40 × 3 = 120 e 120 ÷ 5 = 24" }, { c: "pk", t: "Bia: 40 ÷ 5 = 8 e 8 × 3 = 24" }], { col: 1 });
FIG.f4_h = CHF([{ c: "sk", t: "Resultado de Téo: 24" }, { c: "pk", t: "Resultado de Bia: 24" }, { c: "am", t: "Os resultados são diferentes?" }], { col: 1 });
FIG.f4_ok = CHF([{ c: "sk", t: "40 ÷ 5 × 3 = 8 × 3 = 24" }, { c: "pk", t: "40 × 3 ÷ 5 = 120 ÷ 5 = 24" }, { c: "gr", t: "{3/5} de 40 = 24 ✅" }], { col: 1 });

/* ===== Cena 5 — quociente ===== */
{
  const CX = [72, 200, 328],
    FC = [sk, pk, am, gr];
  FIG.f5_tortas = [
    CX.map((x) => CI(x, 92, 58, "#7a5c3a", c1, 3)).join("") + TX(200, 20, "3 tortas para 4 amigos", 16, am),
    CX.map((x) => PIE(x, 92, 58, 4, 0)).join(""),
    CX.map((x) => PIE(x, 92, 58, 4, [sk, 0, 0, 0], sk, { only: 1 })).join("") + EQ(200, 192, "Amigo 1: 3 pedaços de {1/4} = {3/4}", 18, sk),
    CX.map((x) => PIE(x, 92, 58, 4, FC, sk, { only: 1 })).join("") + EQ(200, 240, "3 ÷ 4 = {3/4} de torta", 24, am),
  ];
  const sand = (fill) => [50, 210].map((x) => RC(x, 70, 140, 74, "#e9c46a", c1, 3, 12) + (fill ? BAR(x, 70, 140, 74, 3, fill, sk, { only: 1 }) : "")).join("");
  FIG.f5_q = [sand() + TX(200, 50, "2 sanduíches iguais", 17, am) + TX(200, 186, "para 3 pessoas", 17, c1)];
  FIG.f5_hb = [sand() + [50, 210].map((x) => BAR(x, 70, 140, 74, 3, 0)).join(""), RC(50, 70, 46.7, 74, sk, c1, 2.5, 0, 0.85) + EQ(200, 196, "{1/3} é a parte de 1 sanduíche só", 18, am)];
  FIG.f5_ok = [
    sand() + [50, 210].map((x) => BAR(x, 70, 140, 74, 3, 0)).join(""),
    [50, 210].map((x) => BAR(x, 70, 140, 74, 3, [sk, pk, am], sk, { only: 1 })).join("") + TX(200, 50, "cada cor = 1 pessoa", 16, c1),
    EQ(200, 210, "2 ÷ 3 = {2/3} de sanduíche ✅", 22, gr),
  ];
}
FIG.f5_ha = CHF([{ c: "rd", t: "{3/2} é maior que 1 inteiro" }, { c: "sk", t: "2 sanduíches para 3 pessoas: menos de 1 para cada" }], { col: 1 });
FIG.f5_corda = [
  RC(20, 92, 360, 26, og, c1, 2.5, 13, 0.85) + TX(200, 72, "15 m de corda", 18, am),
  [1, 2, 3, 4].map((i) => L(20 + i * 72, 84, 20 + i * 72, 126, c1, 3)).join("") + [0, 1, 2, 3, 4].map((i) => TX(56 + i * 72, 150, "3 m", 16, sk)).join(""),
  EQ(200, 222, "{15/5} = 15 ÷ 5 = 3", 28, am),
];

/* ===== Cena 6 — própria, imprópria, aparente, número misto ===== */
FIG.f6_prop = [BAR(60, 40, 280, 80, 5, 0), BAR(60, 40, 280, 80, 5, 2, gr, { only: 1 }), EQ(200, 200, "{2/5}: 2 < 5 → menor que 1 inteiro", 22, am)];
FIG.f6_impr = [
  BAR(20, 22, 170, 56, 4, 4, sk) + BAR(210, 22, 170, 56, 4, 3, sk) + EQ(200, 118, "{7/4} = 1 inteiro e {3/4} (imprópria)", 18, sk),
  [15, 142, 269].map((x) => BAR(x, 150, 116, 42, 4, 4, pk)).join("") + EQ(200, 236, "{12/4} = 3 (aparente)", 22, pk),
];
FIG.f6_q = CHF([{ c: "sk", t: "{9/9}" }, { c: "am", t: "{14/7}" }, { c: "pk", t: "{10/3}" }], { fs: 30 });
FIG.f6_hb = CHF([{ c: "rd", t: "10 ÷ 3 = 3, resto 1" }, { c: "sk", t: "{10/3} não é aparente" }, { c: "am", t: "E as frações {9/9} e {14/7}?" }], { col: 1 });
FIG.f6_hc = CHF([{ c: "sk", t: "aparente: numerador múltiplo do denominador" }, { c: "am", t: "teste cada fração com uma divisão" }], { col: 1 });
FIG.f6_ok = CHF([{ c: "gr", t: "{9/9} = 1 ✅" }, { c: "gr", t: "{14/7} = 2 ✅" }, { c: "rd", t: "{10/3} = 3{1/3}: não é aparente" }], { col: 1 });
FIG.f6_misto = [
  [8, 104, 200].map((x) => BAR(x, 40, 90, 50, 5, 5, sk)).join("") + [53, 149, 245].map((x) => TX(x, 118, "1", 20, sk)).join(""),
  BAR(302, 40, 90, 50, 5, 2, am) + EQ(347, 124, "{2/5}", 20, am),
  EQ(200, 196, "{17/5} = 3{2/5}", 36, am),
];

/* ===== Cena 7 — equivalentes ===== */
FIG.f7_tiras = [
  BAR(120, 22, 250, 44, 3, 2, sk) + EQ(60, 54, "{2/3}", 24, sk),
  BAR(120, 90, 250, 44, 6, 4, pk) + EQ(60, 122, "{4/6}", 24, pk),
  BAR(120, 158, 250, 44, 12, 8, am) + EQ(60, 190, "{8/12}", 24, am),
  L(286.7, 12, 286.7, 212, c1, 2.5, "7 6") + TX(200, 240, "mesmo tamanho → frações equivalentes ✅", 15, gr),
];
FIG.f7_mult = [
  EQ(70, 140, "{3/5}", 44, c1),
  ARC(84, 172, 186, 172, 228, am) + TX(135, 226, "× 2 nos dois termos", 13, am) + EQ(200, 140, "{6/10}", 44, am),
  ARC(80, 84, 320, 84, -8, pk) + TX(200, 28, "× 3 nos dois termos", 13, pk) + EQ(330, 140, "{9/15}", 44, pk),
];
FIG.f7_q = CHF([{ c: "sk", t: "{3/4} → somar 2 → {5/6}" }, { c: "am", t: "São frações equivalentes?" }], { col: 1 });
{
  const two = BAR(100, 30, 260, 50, 4, 3, sk) + EQ(50, 63, "{3/4}", 24, sk) + BAR(100, 110, 260, 50, 6, 5, pk) + EQ(50, 143, "{5/6}", 24, pk);
  FIG.f7_h = [two, TX(200, 210, "As partes pintadas têm o mesmo tamanho?", 16, am)];
  FIG.f7_ok = [
    two,
    L(295, 20, 295, 170, sk, 2.5, "6 5") + L(316.7, 20, 316.7, 170, pk, 2.5, "6 5"),
    EQ(200, 214, "{3/4} = {9/12}   e   {5/6} = {10/12}", 20, am) + TX(200, 244, "não são equivalentes ✅", 16, gr),
  ];
}
FIG.f7_simp = [
  EQ(65, 135, "{18/24}", 40, c1),
  ARR(108, 120, 152, 120, am) + TX(130, 104, "÷ 2", 16, am) + EQ(200, 135, "{9/12}", 40, am),
  ARR(244, 120, 288, 120, pk) + TX(266, 104, "÷ 3", 16, pk) + EQ(335, 135, "{3/4}", 40, pk),
  TX(335, 206, "irredutível ✅", 18, gr),
];

/* ===== Cena 8 — reta numérica e forma decimal ===== */
{
  const R = NL(30, 360, 150, 0, 2, 5);
  FIG.f8_reta = [
    R.s,
    [0, 1, 2].map((i) => HOP(R.X(i / 5), R.X((i + 1) / 5), 150, sk)).join("") + PT(R.X(0.6), 150, sk) + EQ(R.X(0.6), 98, "{3/5}", 22, sk),
    [5, 6].map((i) => HOP(R.X(i / 5), R.X((i + 1) / 5), 150, pk)).join("") + PT(R.X(1.4), 150, pk) + EQ(R.X(1.4), 98, "{7/5} = 1{2/5}", 22, pk),
  ];
}
FIG.f8_dec = CHF([
  { c: "sk", t: "{7/10} = 0,7" },
  { c: "am", t: "{35/100} = 0,35" },
  { c: "pk", t: "{125/1000} = 0,125" },
  { c: "gr", t: "zeros do denominador = casas decimais" },
], { col: 1, fs: 17 });
{
  const R = NL(30, 360, 140, 0, 1, 10);
  const base = R.s + [["A", 0.2], ["C", 0.4], ["B", 0.7]].map(([l, v]) => PT(R.X(v), 140, am) + TX(f1(R.X(v)), 116, l, 20, am)).join("");
  FIG.f8_q = [base];
  FIG.f8_ha = [base, CI(f1(R.X(0.2)), 140, 16, "none", rd, 3) + EQ(R.X(0.2), 210, "A = 0,2 = {2/10}", 18, rd), EQ(260, 240, "Procure {4/10}", 18, sk)];
  FIG.f8_hb = [base, CI(f1(R.X(0.7)), 140, 16, "none", rd, 3) + EQ(R.X(0.6), 210, "B = 0,7 = {7/10}", 18, rd), EQ(140, 240, "Procure {4/10}", 18, sk)];
  FIG.f8_ok = [
    base,
    [0, 1, 2, 3].map((i) => HOP(R.X(i / 10), R.X((i + 1) / 10), 140, gr)).join(""),
    EQ(200, 222, "{2/5} = {4/10} = 0,4 → ponto C ✅", 20, gr),
  ];
}
{
  const R = NL(30, 360, 120, 0, 1, 10, { nolab: 1 });
  FIG.f8_div = [
    R.s + Array.from({ length: 11 }, (_, i) => TX(f1(R.X(i / 10)), 98, i === 0 ? "0" : i === 10 ? "1" : "0," + i, 12, sk)).join(""),
    [1, 2, 3, 4].map((i) => EQ(R.X(i / 5), 162, `{${i}/5}`, 15, pk)).join(""),
    PT(R.X(0.8), 120, am, 9) + CI(f1(R.X(0.8)), 120, 18, "none", am, 3),
    EQ(200, 230, "4 ÷ 5 = 0,8     {4/5} = {8/10} = 0,8", 20, am),
  ];
}

/* ===== Cena 9 — comparação ===== */
FIG.f9_den = [
  BAR(110, 30, 260, 50, 7, 3, sk) + EQ(55, 63, "{3/7}", 24, sk),
  BAR(110, 110, 260, 50, 7, 5, pk) + EQ(55, 143, "{5/7}", 24, pk),
  EQ(200, 224, "{3/7} < {5/7}", 34, am),
];
FIG.f9_num = [
  BAR(110, 30, 260, 50, 3, 2, sk) + EQ(55, 63, "{2/3}", 24, sk),
  BAR(110, 110, 260, 50, 5, 2, pk) + EQ(55, 143, "{2/5}", 24, pk),
  EQ(200, 224, "{2/3} > {2/5}", 34, am),
];
{
  const pies = PIE(105, 104, 66, 8, 3, sk) + PIE(295, 104, 66, 5, 3, pk) + EQ(105, 203, "Ana: {3/8}", 20, sk) + EQ(295, 203, "Léo: {3/5}", 20, pk);
  FIG.f9_q = [pies];
  FIG.f9_hb = [pies, CI(105, 104, 72, "none", am, 3, "6 6") + CI(295, 104, 72, "none", am, 3, "6 6") + TX(200, 22, "Os pedaços têm o mesmo tamanho?", 16, am)];
  FIG.f9_ok = [pies, TX(200, 22, "quintos são maiores que oitavos", 16, am), EQ(200, 238, "{3/5} > {3/8} ✅", 20, gr)];
}
FIG.f9_hc = CHF([{ c: "rd", t: "denominador maior → partes menores" }, { c: "sk", t: "oitavos são menores que quintos" }], { col: 1 });
FIG.f9_dif = [
  BAR(110, 16, 260, 40, 4, 3, sk) + EQ(55, 44, "{3/4}", 22, sk) + BAR(110, 70, 260, 40, 6, 5, pk) + EQ(55, 98, "{5/6}", 22, pk),
  BAR(110, 140, 260, 40, 12, 9, sk) + EQ(55, 168, "{9/12}", 22, sk),
  BAR(110, 194, 260, 40, 12, 10, pk) + EQ(55, 222, "{10/12}", 22, pk),
];

/* ===== Cena 10 — adição e subtração ===== */
{
  const R = NL(30, 360, 150, 0, 1, 9, { nolab: 1 }),
    seg = (a, b, col, da = "") => L(f1(R.X(a / 9)), 150, f1(R.X(b / 9)), 150, col, 9, da);
  FIG.f10_trilha = [
    R.s + TX(30, 186, "início", 15, c1) + TX(360, 186, "fim", 15, c1),
    seg(0, 2, sk) + EQ(R.X(1 / 9), 106, "manhã {2/9}", 16, sk),
    seg(2, 7, am) + EQ(R.X(4.5 / 9), 106, "tarde {5/9}", 16, am),
    seg(7, 9, pk, "8 6") + EQ(R.X(8 / 9), 64, "faltam {2/9}", 16, pk) + EQ(200, 232, "{2/9} + {5/9} = {7/9}", 26, c1),
  ];
}
{
  const cells = (fill) => BAR(70, 72, 240, 86, 8, fill, gr, { only: 1 });
  FIG.f10_bat = [
    RC(60, 62, 260, 106, "none", c1, 3, 10) + RC(320, 95, 16, 40, c1, c1, 1, 4) + cells([gr, gr, gr, gr, gr, gr, gr, 0]) + EQ(190, 40, "carga: {7/8}", 20, gr),
    cells([0, 0, 0, 0, rd, rd, rd, 0]) + EQ(250, 196, "gastou {3/8}", 18, rd),
    EQ(200, 240, "{7/8} − {3/8} = {4/8} = {1/2}", 24, am),
  ];
}
FIG.f10_q = CHF([{ c: "pk", t: "Gabi: {1/5} + {2/5} = {3/10}" }, { c: "am", t: "O cálculo está correto?" }], { col: 1 });
FIG.f10_ha = [
  BAR(110, 30, 260, 50, 5, [sk, pk, pk, 0, 0]) + EQ(55, 63, "{1/5} + {2/5}", 17, c1),
  BAR(110, 120, 260, 50, 10, 3, rd) + EQ(55, 153, "{3/10}", 22, rd),
  TX(200, 222, "As duas faixas mostram a mesma quantidade?", 16, am),
];
FIG.f10_hc = CHF([{ c: "rd", t: "na adição, não multiplicamos os termos" }, { c: "sk", t: "quintos + quintos = quintos" }], { col: 1 });
FIG.f10_ok = [
  BAR(70, 40, 260, 64, 5, [sk, pk, pk, 0, 0]),
  EQ(200, 160, "{1/5} + {2/5} = {3/5} ✅", 28, gr),
  TX(200, 222, "o tamanho das partes (quintos) não muda", 16, am),
];
FIG.f10_waffle = [
  BAR(120, 16, 250, 40, 2, 1, sk) + EQ(60, 44, "leite {1/2}", 15, sk) + BAR(120, 68, 250, 40, 3, 1, pk) + EQ(60, 96, "água {1/3}", 15, pk),
  BAR(120, 134, 250, 40, 6, [sk, sk, sk, pk, pk, 0]) + EQ(60, 162, "{3/6} + {2/6}", 15, c1),
  EQ(200, 230, "{3/6} + {2/6} = {5/6} de xícara", 24, am),
];
FIG.f10_fita = [
  BAR(120, 16, 250, 40, 6, 5, sk) + EQ(60, 44, "{5/6} m", 20, sk) + BAR(120, 68, 250, 40, 4, 1, rd) + EQ(60, 96, "{1/4} m", 20, rd),
  BAR(120, 134, 250, 40, 12, [sk, sk, sk, sk, sk, sk, sk, rd, rd, rd, 0, 0]) + EQ(60, 162, "{10/12}", 20, c1),
  EQ(200, 232, "{10/12} − {3/12} = {7/12} de metro", 22, am),
];

/* ===== Cena 11 — ampliação e redução ===== */
{
  const M = MALHA(20, 14, 22, 12, 16);
  FIG.f11_red = [
    M + RC(36, 46, 128, 96, sk, c1, 3, 0, 0.6) + TX(100, 38, "8", 16, sk) + TX(176, 99, "6", 16, sk),
    ARR(180, 160, 226, 160, am) + RC(244, 110, 64, 48, pk, c1, 3, 0, 0.75) + TX(276, 102, "4", 16, pk) + TX(318, 139, "3", 16, pk),
    EQ(200, 236, "{1/2} de 8 = 4   e   {1/2} de 6 = 3", 19, am),
  ];
  FIG.f11_amp = [
    M + RC(52, 78, 64, 32, sk, c1, 3, 0, 0.6) + TX(84, 70, "4", 16, sk) + TX(126, 99, "2", 16, sk),
    ARR(140, 150, 186, 150, am) + RC(212, 94, 96, 48, pk, c1, 3, 0, 0.75) + TX(260, 86, "6", 16, pk) + TX(318, 123, "3", 16, pk),
    EQ(200, 236, "{3/2} de 4 = 6   e   {3/2} de 2 = 3", 19, am),
  ];
}
FIG.f11_q = CHF([{ c: "sk", t: "todas as medidas × {3/2}" }, { c: "am", t: "ampliação ou redução?" }], { col: 1 });
FIG.f11_ha = CHF([{ c: "rd", t: "× {1/2}: as medidas diminuem" }, { c: "sk", t: "× {3/2}: quanto é {3/2} de 8?" }], { col: 1 });
FIG.f11_hb = CHF([{ c: "rd", t: "figura igual: medidas × 1" }, { c: "sk", t: "{3/2} é igual a 1?" }], { col: 1 });
FIG.f11_ok = CHF([{ c: "sk", t: "{3/2} = 1{1/2}, maior que 1" }, { c: "am", t: "{3/2} de 8 = 8 ÷ 2 × 3 = 12" }, { c: "gr", t: "as medidas aumentam → ampliação ✅" }], { col: 1 });

/* ===== Cena 12 — porcentagem ===== */
FIG.f12_grid = [G100(105, 8, 19, -1), G100(105, 8, 19, 37, gr), EQ(200, 236, "37% = {37/100} = 0,37", 24, am)];
FIG.f12_q = [G100(105, 8, 19, -1) + G100(105, 8, 19, 50, sk), TX(200, 222, "50 de 100 quadradinhos", 17, am)];
FIG.f12_hb = CHF([{ c: "rd", t: "{50/10} = 5 inteiros!" }, { c: "sk", t: "porcentagem → denominador 100" }], { col: 1 });
FIG.f12_hc = CHF([{ c: "rd", t: "{1/50} = 2%" }, { c: "sk", t: "50% = {50/100}" }], { col: 1 });
FIG.f12_ok = CHF([{ c: "sk", t: "50% = {50/100}" }, { c: "am", t: "÷ 50 nos dois termos" }, { c: "gr", t: "{50/100} = {1/2} ✅" }], { col: 1 });
{
  let q = "";
  for (let i = 0; i < 100; i++) if (i % 10 < 5 && i < 50) q += RC(f1(20 + (i % 10) * 15), f1(40 + Math.floor(i / 10) * 15), 15, 15, gr, c1, 1.2, 0, 0.85);
  FIG.f12_coral = [
    G100(20, 40, 15, -1) + q + TX(95, 30, "25 de 100 quadradinhos", 13, am),
    EQ(290, 80, "25% = {25/100} = {1/4}", 20, am),
    EQ(290, 150, "{1/4} de 360", 20, sk),
    EQ(290, 210, "360 ÷ 4 = 90 ✅", 22, gr),
  ];
}

/* ===== Cena 13 — desafio final ===== */
FIG.q1 = [PIE(200, 118, 100, 8, 3, pk)];
FIG.q1a = [PIE(200, 110, 92, 8, 3, pk), EQ(200, 236, "{3/8} é a parte pintada", 18, rd)];
FIG.q1b = CHF([{ c: "rd", t: "{8/5} é maior que 1 inteiro" }, { c: "sk", t: "denominador: total de partes = 8" }], { col: 1 });
FIG.q1ok = [PIE(200, 104, 90, 8, [0, 0, 0, sk, sk, sk, sk, sk], sk, {}) + PIE(200, 104, 90, 8, 3, pk, { only: 1 }), EQ(200, 236, "{8/8} − {3/8} = {5/8} ✅", 22, gr)];
{
  const C = [sk, sk, sk, sk, sk, gr, gr, gr, gr, "#ffffff", "#ffffff", "#ffffff"];
  FIG.q2 = [C.map((c, i) => CI(70 + (i % 6) * 52, 80 + Math.floor(i / 6) * 60, 21, c, dk, 2)).join("") + TX(200, 210, "5 azuis, 4 verdes e 3 brancas", 17, am)];
}
FIG.q2a = CHF([{ c: "sk", t: "total: 12 bolinhas" }, { c: "gr", t: "verdes: 4" }, { c: "am", t: "{4/12} = {1/3} ✅" }], { col: 1 });
FIG.q2b = CHF([{ c: "rd", t: "{4/8}: 8 são as bolinhas que não são verdes" }, { c: "sk", t: "denominador: total = 12" }], { col: 1 });
FIG.q2c = CHF([{ c: "rd", t: "{1/4}: 4 é a quantidade de verdes" }, { c: "sk", t: "4 em 12 → simplifique {4/12}" }], { col: 1 });
FIG.q3 = BIG("{3/7} de 210 = ?", 40);
FIG.q3a = CHF([{ c: "rd", t: "210 ÷ 3 = 70 ❌" }, { c: "sk", t: "divida pelo denominador: 7" }], { col: 1 });
FIG.q3c = CHF([{ c: "rd", t: "30 é só {1/7} de 210" }, { c: "sk", t: "queremos {3/7}: multiplique por 3" }], { col: 1 });
FIG.q3ok = CHF([{ c: "sk", t: "210 ÷ 7 = 30" }, { c: "am", t: "30 × 3 = 90" }, { c: "gr", t: "90 inscritos ✅" }], { col: 1 });
FIG.q4 = BIG("{2/5} de 45", 48);
FIG.q4a = CHF([{ c: "rd", t: "2 páginas a cada 5 minutos: outra ideia" }, { c: "sk", t: "procure “{2/5} de 45”" }], { col: 1 });
FIG.q4c = CHF([{ c: "rd", t: "45 − 2 − 5: só subtrações" }, { c: "sk", t: "procure uma fração de 45" }], { col: 1 });
FIG.q4ok = CHF([{ c: "sk", t: "45 ÷ 5 = 9" }, { c: "am", t: "9 × 2 = 18" }, { c: "gr", t: "18 mangueiras ✅" }], { col: 1 });
FIG.q5 = [[0, 1, 2, 3, 4].map((i) => RC(30 + i * 70, 80, 60, 40, og, c1, 2.5, 6, 0.85) + TX(60 + i * 70, 106, "1 m", 15, dk)).join("") + TX(200, 176, "5 m de tecido para 2 costureiras", 17, am)];
FIG.q5a = CHF([{ c: "rd", t: "{2/5} = 2 ÷ 5" }, { c: "sk", t: "aqui é 5 ÷ 2: 5 metros para 2" }], { col: 1 });
FIG.q5b = CHF([{ c: "rd", t: "3 + 3 = 6 m: passa de 5 m" }, { c: "sk", t: "5 ÷ 2 = 2, resto 1 → divida esse 1 m" }], { col: 1 });
FIG.q5ok = [...CHF([{ div: [5, 2] }]), EQ(200, 228, "5 ÷ 2 = {5/2} = 2{1/2} m ✅", 26, gr)];
FIG.q6 = BIG("{24/36}", 64);
FIG.q6b = CHF([{ c: "rd", t: "{12/18} ainda pode ser simplificada" }, { c: "sk", t: "12 e 18 são divisíveis por 6" }], { col: 1 });
FIG.q6c = CHF([{ c: "rd", t: "{4/6}: 4 e 6 são pares" }, { c: "sk", t: "divida mais uma vez por 2" }], { col: 1 });
FIG.q6ok = CHF([{ c: "sk", t: "{24/36}: ÷ 12 nos dois termos" }, { c: "am", t: "{24/36} = {2/3}" }, { c: "gr", t: "2 e 3: só o divisor comum 1 ✅" }], { col: 1 });
FIG.q7 = BIG("{9/20} = ?", 56);
FIG.q7b = CHF([{ c: "rd", t: "0,9 = {9/10}" }, { c: "sk", t: "o denominador é 20, não 10" }], { col: 1 });
FIG.q7c = CHF([{ c: "rd", t: "9,20 é maior que 9 inteiros!" }, { c: "sk", t: "busque uma equivalente com denominador 100" }], { col: 1 });
FIG.q7ok = CHF([{ c: "sk", t: "{9/20} = {45/100} (× 5)" }, { c: "gr", t: "{45/100} = 0,45 ✅" }], { col: 1 });
{
  const R = NL(30, 360, 140, 0, 2, 3),
    base = R.s + PT(R.X(5 / 3), 140, am) + TX(f1(R.X(5 / 3)), 112, "P", 22, am);
  FIG.q8 = [base];
  FIG.q8a = [base, CI(f1(R.X(0.6)), 140, 14, "none", rd, 3) + EQ(R.X(0.6), 214, "{3/5} fica antes do 1", 17, rd)];
  FIG.q8c = [base, PT(R.X(2 / 3), 140, rd) + EQ(R.X(2 / 3), 206, "{2/3} fica antes do 1", 17, rd), TX(200, 242, "P está depois do 1", 17, sk)];
  FIG.q8ok = [base, [0, 1, 2, 3, 4].map((i) => HOP(R.X(i / 3), R.X((i + 1) / 3), 140, gr)).join(""), EQ(200, 230, "P = {5/3} = 1{2/3} ✅", 22, gr)];
}
FIG.q9 = CHF([{ c: "sk", t: "{5/8}" }, { c: "pk", t: "{1/2}" }, { c: "am", t: "{3/4}" }], { fs: 30 });
FIG.q9a = CHF([{ c: "rd", t: "essa ordem é decrescente" }, { c: "sk", t: "use oitavos: {1/2} = {4/8}" }], { col: 1 });
FIG.q9b = CHF([{ c: "rd", t: "{5/8} > {1/2}, pois {1/2} = {4/8}" }, { c: "sk", t: "compare tudo em oitavos" }], { col: 1 });
FIG.q9ok = CHF([{ c: "sk", t: "{1/2} = {4/8}" }, { c: "am", t: "{3/4} = {6/8}" }, { c: "gr", t: "{4/8} < {5/8} < {6/8} ✅" }], { col: 1 });
FIG.q10 = CHF([{ c: "sk", t: "sábado: {1/3}" }, { c: "pk", t: "domingo: {2/5}" }], { fs: 24 });
FIG.q10a = CHF([{ c: "rd", t: "não some os denominadores" }, { c: "sk", t: "use o denominador comum 15" }], { col: 1 });
FIG.q10b = CHF([{ c: "rd", t: "{3/15}: some os numeradores das equivalentes" }, { c: "sk", t: "{1/3} = {5/15} e {2/5} = {6/15}" }], { col: 1 });
FIG.q10ok = CHF([{ c: "sk", t: "{1/3} = {5/15}" }, { c: "pk", t: "{2/5} = {6/15}" }, { c: "gr", t: "{5/15} + {6/15} = {11/15} ✅" }], { col: 1 });
FIG.q11 = [BAR(60, 60, 280, 70, 10, 9, sk) + EQ(200, 40, "reservatório: {9/10}", 20, sk), EQ(200, 190, "usados: {2/5} da capacidade", 20, rd)];
FIG.q11a = CHF([{ c: "rd", t: "{7/5} > 1: o reservatório transbordaria!" }, { c: "sk", t: "escreva {2/5} em décimos" }], { col: 1 });
FIG.q11c = CHF([{ c: "rd", t: "{2/5} não é {2/10}" }, { c: "sk", t: "{2/5} = {4/10}" }], { col: 1 });
FIG.q11ok = [BAR(60, 40, 280, 70, 10, [sk, sk, sk, sk, sk, rd, rd, rd, rd, 0]), EQ(200, 160, "{9/10} − {4/10} = {5/10}", 24, c1), EQ(200, 222, "{5/10} = {1/2} ✅", 24, gr)];
FIG.q12 = CHF([{ c: "am", t: "R$ 240,00" }, { c: "pk", t: "10% de desconto" }], { fs: 24 });
FIG.q12b = CHF([{ c: "rd", t: "R$ 10,00 não é 10% de 240" }, { c: "sk", t: "10% = {1/10}: divida por 10" }], { col: 1 });
FIG.q12c = CHF([{ c: "rd", t: "R$ 216,00 é o preço com desconto" }, { c: "sk", t: "a pergunta é o valor do desconto" }], { col: 1 });
FIG.q12ok = CHF([{ c: "sk", t: "10% = {10/100} = {1/10}" }, { c: "am", t: "240 ÷ 10 = 24" }, { c: "gr", t: "desconto: R$ 24,00 ✅" }], { col: 1 });

/* ================= Cenas 1 a 7 — versão revisada (roteiro de 08/12) ================= */
const COLN = { sk, gr, am, pk, rd, vi, og };
const RING = (x, y, w, h, col = am) => RC(f1(x - 5), f1(y - 5), f1(w + 10), f1(h + 10), "none", col, 4, 12);
/* fração numa caixinha à esquerda + leitura numa caixinha ao lado (entra depois) */
function FRL(rows, o = {}) {
  const nc = o.ncol || 1, fs = o.fs || 18, rfs = o.rfs || fs, H = fs * 2.5, G = o.gap || 10,
    nr = Math.ceil(rows.length / nc), CG = 12, colW = (384 - (nc - 1) * CG) / nc,
    y0 = o.y0 !== undefined ? o.y0 : Math.max(4, (250 - nr * (H + G) + G) / 2),
    fw = Math.max(...rows.map((r) => measure(r.f, fs))) + 22;
  let fr = "";
  const reads = [], box = [], geo = [];
  rows.forEach((r, i) => {
    const col = Math.floor(i / nr), row = i % nr, x = 8 + col * (colW + CG), y = y0 + row * (H + G), C = COLN[r.c] || sk;
    fr += RC(f1(x), f1(y), f1(fw), f1(H), C, C, 2, 9, 0.2) + EQ(x + fw / 2, y + H / 2 + fs * 0.36, r.f, fs, c1);
    box.push({ x, y, w: fw, h: H });
    const room = o.rw || colW - fw - 6;
    let f2 = rfs, rw = measure(r.r, rfs) + 22;
    if (rw > room) { f2 = (rfs * (room - 22)) / measure(r.r, rfs); rw = room; }
    reads.push(RC(f1(x + fw + 6), f1(y), f1(rw), f1(H), C, C, 2, 9, 0.2) + EQ(x + fw + 6 + rw / 2, y + H / 2 + f2 * 0.36, r.r, f2, c1));
    geo.push({ x: Math.round(x), y: Math.round(y), fw: Math.round(fw), rx: Math.round(x + fw + 6), rw: Math.round(rw), h: Math.round(H), col: C, f: r.f, r: r.r, fs: Math.round(fs), rfs: Math.round(f2) });
  });
  return { fr, reads, box, geo };
}
const LINES = (cx, y, arr, fs = 15, col = c1, lh) => arr.map((t, i) => EQ(cx, y + i * (lh || fs * 1.5), t, fs, col)).join("");

/* ----- Cena 1 ----- */
FIG.f1_resto2 = [
  TX(200, 16, "Painel de azulejos", 14, am) + BAR(40, 24, 320, 56, 6, 5, sk) + EQ(150, 110, "{5/6} do painel (azul)", 16, sk),
  BAR(40, 24, 320, 56, 6, [0, 0, 0, 0, 0, og], og, { only: 1 }) + EQ(333, 110, "{1/6}", 17, og),
  EQ(110, 200, "{1/6}", 56, og),
  L(136, 165, 180, 152, pk) + TX(188, 152, "numerador", 18, pk, "start") + TX(188, 171, "parte considerada (não pintada)", 13, c1, "start"),
  L(136, 210, 180, 222, sk) + TX(188, 222, "denominador", 18, sk, "start") + TX(188, 241, "partes iguais do inteiro", 13, c1, "start"),
];

/* ----- Cena 2 ----- */
{
  const U = [["{1/2}", "um meio", "am"], ["{1/3}", "um terço", "pk"], ["{1/4}", "um quarto", "gr"], ["{1/5}", "um quinto", "sk"],
    ["{1/6}", "um sexto", "am"], ["{1/7}", "um sétimo", "pk"], ["{1/8}", "um oitavo", "gr"], ["{1/9}", "um nono", "sk"]];
  FIG.f2_uni = [CHIP(200, 24, "frações unitárias → frações com numerador 1", sk, 15)].concat(
    U.map(([f, r, c], i) => CHIP(i < 4 ? 105 : 295, 78 + (i % 4) * 50, `${f} → ${r}`, COLN[c], 15)),
  );
  const P = FRL([
    { f: "{3/2}", r: "→ três meios", c: "am" }, { f: "{2/3}", r: "→ dois terços", c: "pk" },
    { f: "{5/4}", r: "→ cinco quartos", c: "gr" }, { f: "{2/5}", r: "→ dois quintos", c: "sk" },
    { f: "{5/6}", r: "→ cinco sextos", c: "am" }, { f: "{4/7}", r: "→ quatro sétimos", c: "pk" },
    { f: "{6/8}", r: "→ seis oitavos", c: "gr" }, { f: "{7/9}", r: "→ sete nonos", c: "sk" },
  ], { ncol: 2, fs: 16, rfs: 14, gap: 12 });
  FIG.f2_ler2 = [P.fr, ...P.reads];
  FIG.f2_ler2.geo2 = P.geo;
  const D3 = FRL([
    { f: "{9/10}", r: "→ nove décimos", c: "sk" },
    { f: "{41/100}", r: "→ quarenta e um centésimos", c: "am" },
    { f: "{8/1000}", r: "→ oito milésimos", c: "pk" },
  ], { fs: 19, rfs: 18, gap: 18 });
  FIG.f2_dec = [D3.fr, ...D3.reads];
  FIG.f2_dec.geo2 = D3.geo;
  const A = FRL([
    { f: "{5/11}", r: "→ cinco onze avos", c: "sk" },
    { f: "{7/15}", r: "→ sete quinze avos", c: "pk" },
    { f: "{24/45}", r: "→ vinte e quatro quarenta e cinco avos", c: "am" },
  ], { fs: 19, rfs: 17, gap: 20 });
  const rg = (i) => RING(A.box[i].x, A.box[i].y, A.box[i].w, A.box[i].h);
  FIG.f2_avos = [
    A.fr,
    rg(0),
    "<!--rep:1-->" + rg(1),
    "<!--rep:2-->" + rg(2),
    "<!--rep:3-->" + A.reads[0],
    A.reads[1],
    A.reads[2],
  ];
  const big = EQ(78, 150, "{6/100}", 52, am);
  FIG.f2_q = [EQ(200, 120, "{6/100}", 72, am), TX(200, 222, "Quem leu corretamente esta fração?", 18, c1)];
  FIG.f2_ha = [big + CHIP(262, 95, "denominador 10 → décimos", sk, 16), CHIP(262, 165, "denominador 100 → ?", am, 16)];
  FIG.f2_hb = [big + CHIP(262, 95, "denominador 1000 → milésimos", sk, 15), CHIP(262, 165, "denominador 100 → ?", am, 16)];
  FIG.f2_ok = [
    big + CHIP(262, 60, "{6/100} → seis centésimos ✅", gr, 15),
    CHIP(262, 125, "{6/10} → seis décimos ✅", sk, 15),
    CHIP(262, 190, "{6/1000} → seis milésimos ✅", pk, 15),
  ];
}

/* ----- Cena 3 ----- */
{
  const P = [[95, 70], [175, 58], [262, 76], [322, 112], [110, 128], [205, 118], [285, 160], [135, 172], [222, 174]],
    G = [0, 2, 5, 7];
  const tank = RC(40, 26, 320, 164, sk, sk, 3, 14, 0.12) + L(40, 42, 360, 42, sk, 2, "8 6") +
    `<path d="M60 190 Q80 170 95 190 M300 190 Q318 166 340 190" fill="none" stroke="${gr}" stroke-width="3"/>`;
  const sh = (y) => (y > 150 ? y - 8 : y);
  const fish = P.map(([x, y]) => FISH(x, sh(y), "#93c5fd")).join(""), gold = G.map((i) => FISH(P[i][0], sh(P[i][1]), am)).join("");
  FIG.f3_q = [tank + fish + gold, LINES(200, 216, ["Qual fração representa os peixes que não são", "dourados, em relação ao total de peixes?"], 14, am, 20)];
  FIG.f3_ok = [
    tank + fish + gold,
    P.filter((_, i) => !G.includes(i)).map(([x, y]) => CI(x - 5, sh(y), 24, "none", gr, 3)).join(""),
    LINES(200, 214, ["5 em 9 peixes não são dourados ou", "{5/9} dos peixes não são dourados ✅"], 14, gr, 24),
  ];
}
FIG.f3_hb = CHF([{ c: "rd", t: "{4/5} compara a quantidade de peixes dourados com não dourados" }, { c: "sk", t: "devemos comparar a quantidade de peixes dourados com o total" }], { col: 1, fs: 18 });
FIG.f3_hc = CHF([{ c: "rd", t: "Na razão {5/4} o denominador não é o total" }, { c: "sk", t: "total de peixes → denominador" }], { col: 1, fs: 18 });
FIG.f3_rol = [
  PIE(112, 142, 92, 10, 0) + `<polygon points="112,52 100,34 124,34" fill="${rd}" stroke="${c1}" stroke-width="2"/>`,
  PIE(112, 142, 92, 10, [am, 0, 0, 0, am, 0, 0, am, 0, 0], am, { only: 1 }),
  LINES(300, 62, ["Probabilidade de parar", "em um setor amarelo"], 15, c1, 21),
  EQ(300, 158, "{3/10}", 46, am) + TX(300, 222, "3 em 10", 19, c1),
];

/* ----- Cena 4 ----- */
{
  const BX = [20, 145, 270],
    pens = (col, only) =>
      BX.map((bx, g) => (only !== undefined && g !== only ? "" : Array.from({ length: 6 }, (_, i) => PEN(bx + 15 + i * 16, 42, col)).join(""))).join("");
  FIG.f4_lapis = [
    BX.map((bx) => RC(bx, 30, 110, 104, "none", am, 2, 10)).join("") + pens("#60a5fa") + TX(200, 22, "18 lápis em 3 grupos iguais", 15, am),
    pens("#34d399", 0) + TX(75, 160, "Serão emprestados", 14, gr) + TX(75, 178, "6 lápis", 14, gr),
    EQ(200, 226, "{1/3} de 18 é igual a 6", 24, am),
  ];
}
{
  const GX = [15, 142, 269], GY = [18, 104],
    note = (col, upto) => {
      let s = "", g = 0;
      GY.forEach((gy) => GX.forEach((gx) => {
        if (upto === undefined || g < upto) for (let i = 0; i < 4; i++) s += NOTE(gx + 30 + (i % 2) * 56, gy + 34 + Math.floor(i / 2) * 32, col);
        g++;
      }));
      return s;
    };
  FIG.f4_play = [
    note("#94a3b8"),
    GY.map((gy) => GX.map((gx) => RC(gx, gy, 116, 76, "none", am, 2, 10, 1)).join("")).join("") + TX(200, 196, "6 grupos de 4 músicas", 16, am),
    note(pk, 5),
    EQ(200, 236, "{5/6} de 24 é igual a 20", 24, am),
  ];
}
FIG.f4_q = CHF([{ c: "gr", t: "{3/5} de 40 = ?" }, { c: "pk", t: "Qual o papel do numerador?" }, { c: "gr", t: "Qual o papel do denominador?" }], { col: 1, fs: 20 });
FIG.f4_ha = CHF([{ c: "sk", t: "O denominador não representa a quantidade final retirada." }], { fs: 20 });
FIG.f4_ok = CHF([
  { c: "sk", t: "O ⟨denominador⟩ (5) define em quantas partes iguais o todo (40) será dividido." },
  { c: "pk", t: "O ⟨numerador⟩ (3) determina quantas partes serão consideradas." },
], { col: 1, fs: 18 });
FIG.f4_hc = CHF([{ c: "rd", t: "O denominador não aumenta a quantidade inicial." }, { c: "sk", t: "{3/5} de 40 é menor que 40." }], { col: 1, fs: 19 });

/* ----- Cena 5 ----- */
{
  const CX = [70, 200, 330], FC = [sk, gr, am, pk], NM = ["Amigo 1", "Amigo 2", "Amigo 3", "Amigo 4"];
  const pies = (k) => CX.map((x) => PIE(x, 78, 52, 4, FC.map((c, i) => (i === k ? c : 0)), sk, { only: 1 })).join("");
  FIG.f5_tortas = [
    CX.map((x) => CI(x, 78, 52, "#7a5c3a", c1, 3)).join("") + TX(200, 16, "3 tortas para 4 amigos", 15, am),
    CX.map((x) => PIE(x, 78, 52, 4, 0)).join(""),
    ...FC.map((c, k) => pies(k) + EQ(128, 160 + k * 25, `${NM[k]}: 3 pedaços de {1/4} = {3/4}`, 14, c)),
    EQ(325, 205, "3 ÷ 4 = {3/4}", 26, am),
  ];
  const sand = (xs) => xs.map((x) => RC(x, 62, 140, 74, "#e9c46a", c1, 3, 12)).join("");
  FIG.f5_q = [sand([50, 210]) + TX(200, 42, "2 sanduíches iguais", 17, am) + TX(200, 178, "serão repartidos para 3 pessoas", 17, c1)];
  FIG.f5_hb = [
    sand([130]) + BAR(130, 62, 140, 74, 3, 0) + TX(200, 42, "1 sanduíche", 17, am),
    RC(130, 62, 46.7, 74, sk, c1, 2.5, 0, 0.85) + LINES(200, 182, ["{1/3} é uma fração que representa", "1 sanduíche repartido entre 3 pessoas"], 15, am, 26),
  ];
  FIG.f5_ok = [
    sand([50, 210]) + [50, 210].map((x) => BAR(x, 62, 140, 74, 3, 0)).join(""),
    [50, 210].map((x) => BAR(x, 62, 140, 74, 3, [sk, pk, am], sk, { only: 1 })).join("") + TX(200, 42, "cada cor → 1 pessoa", 16, c1),
    EQ(200, 200, "2 ÷ 3 → {2/3} ✅", 26, gr),
  ];
}
FIG.f5_ha = CHF([{ c: "rd", t: "{3/2} não representa a situação descrita" }, { c: "sk", t: "Essa fração representa a situação de 3 sanduíches repartidos para 2 pessoas." }], { col: 1, fs: 18 });
FIG.f5_corda = [
  RC(20, 92, 360, 26, og, c1, 2.5, 13, 0.85) + TX(200, 72, "15 m de corda", 18, am),
  [1, 2, 3, 4].map((i) => L(20 + i * 72, 84, 20 + i * 72, 126, c1, 3)).join(""),
  [0, 1, 2, 3, 4].map((i) => TX(56 + i * 72, 150, "3 m", 16, sk)).join(""),
  EQ(200, 222, "{15/5} = 15 ÷ 5 = 3", 28, am),
];

/* ----- Cena 6 ----- */
FIG.f6_prop = [
  BAR(60, 26, 280, 76, 5, 0),
  BAR(60, 26, 280, 76, 5, 2, gr, { only: 1 }),
  EQ(200, 160, "{2/5} → numerador (2) é menor que denominador (5)", 16, c1),
  EQ(200, 218, "{2/5} → fração própria", 22, am),
];
FIG.f6_impr = [
  BAR(20, 10, 170, 50, 4, 4, sk) + BAR(210, 10, 170, 50, 4, 3, sk),
  EQ(200, 96, "{7/4} → fração imprópria", 19, sk),
  [15, 142, 269].map((x) => BAR(x, 122, 116, 38, 4, 4, pk)).join("") + EQ(200, 192, "{12/4} → fração imprópria", 19, pk),
  EQ(200, 236, "{12/4} = 3 (fração aparente)", 20, am),
];
FIG.f6_q = CHF([{ c: "sk", t: "“Nem toda fração imprópria é necessariamente uma fração aparente.”" }], { fs: 24 });
FIG.f6_ok = CHF([{ c: "gr", t: "{8/4} = 2 → fração aparente (fração imprópria) ✅" }, { c: "gr", t: "{7/4} → fração imprópria" }], { col: 1, fs: 18 });
FIG.f6_hb = CHF([{ c: "rd", t: "5 ÷ 2 = 2, resto 1" }, { c: "sk", t: "{5/2} não é uma fração aparente" }, { c: "am", t: "{5/2} é uma fração imprópria" }], { col: 1, fs: 18 });
FIG.f6_hc = CHF([{ c: "sk", t: "frações próprias: representam valores menores que um inteiro" }, { c: "am", t: "frações aparentes correspondem a um número natural" }], { col: 1, fs: 18 });
{
  /* faixas: 4 inteiros em quintos, 17 partes destacadas */
  const BXs = [14, 110, 206, 302], bw = 86, by = 40, bh = 32;
  const bars = BXs.map((x, i) => BAR(x, by, bw, bh, 5, i < 3 ? 5 : 2, sk)).join("");
  const end = 302 + (2 * bw) / 5, mid = (14 + end) / 2;
  const brace = `<path d="M14 34 Q14 26 22 26 L${f1(mid - 8)} 26 Q${f1(mid)} 26 ${f1(mid)} 18 Q${f1(mid)} 26 ${f1(mid + 8)} 26 L${f1(end - 8)} 26 Q${f1(end)} 26 ${f1(end)} 34" fill="none" stroke="${am}" stroke-width="2.5"/>` + TX(f1(mid), 13, "17 partes", 12, am);
  const labs = [57, 153, 249].map((x) => TX(x, 92, "1", 15, sk)).join("") + EQ(345, 98, "{2/5}", 14, sk);
  /* divisão com chave dentro da figura */
  const z = 24, d = (x, y, t, col, an, dl) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${col}" text-anchor="${an}" font-family="inherit" style="animation:dvf .5s ${dl}s backwards">${t}</text>`,
    ln = (x1, y1, x2, y2, dl) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c1}" stroke-width="3" style="animation:dvf .5s ${dl}s backwards"/>`;
  const div = RC(22, 114, 150, 128, "none", am, 2, 10) +
    d(88, 148, "17", c1, "end", 0) + ln(98, 124, 98, 230, 0.6) + d(110, 148, "5", am, "start", 0.6) + ln(98, 156, 160, 156, 0.6) +
    d(88, 182, "− 15", c1, "end", 1.2) + d(110, 182, "3", "#34d399", "start", 1.8) + ln(36, 190, 94, 190, 2.4) + d(88, 218, "2", pk, "end", 2.4);
  /* números que "voam" da divisão para o número misto */
  const fly = (x, y, t, col, fs, dx, dy, dl) =>
    `<text class="fly" x="${x}" y="${y}" font-size="${fs}" font-weight="700" fill="${col}" text-anchor="middle" font-family="inherit" style="--dx:${dx}px;--dy:${dy}px;--dl:${dl}s">${t}</text>`;
  const mixed =
    TX(300, 196, "número misto", 12, c1) +
    fly(270, 236, "3", "#34d399", 34, 117 - 270, 182 - 236, 0) +
    fly(304, 220, "2", pk, 22, 81 - 304, 218 - 220, 0.5) +
    `<line x1="292" y1="227" x2="316" y2="227" stroke="${c1}" stroke-width="2.5" style="animation:dvf .4s 1.9s backwards"/>` +
    fly(304, 246, "5", am, 22, 115 - 304, 148 - 246, 1);
  FIG.f6_misto = [bars + brace + labs, EQ(300, 150, "{17/5} = 3{2/5}", 28, am), div, mixed];
}

/* ----- Cena 7 ----- */
{
  const X = 120, W = 250, Y = [18, 82, 146], H = 40;
  FIG.f7_tiras = [
    Y.map((y) => RC(X, y, W, H, bl, c1, 2.5)).join(""),
    BAR(X, Y[0], W, H, 3, 0),
    BAR(X, Y[0], W, H, 3, 2, sk, { only: 1 }),
    EQ(60, Y[0] + 30, "{2/3}", 24, sk),
    BAR(X, Y[1], W, H, 6, 0),
    BAR(X, Y[1], W, H, 6, 4, pk, { only: 1 }),
    EQ(60, Y[1] + 30, "{4/6}", 24, pk),
    BAR(X, Y[2], W, H, 12, 0),
    BAR(X, Y[2], W, H, 12, 8, am, { only: 1 }),
    EQ(60, Y[2] + 30, "{8/12}", 24, am),
    L(X + (W * 2) / 3, 8, X + (W * 2) / 3, 196, c1, 2.5, "7 6") + EQ(200, 230, "{2/3}, {4/6} e {8/12} → frações equivalentes ✅", 16, gr),
  ];
}
FIG.f7_mult = [
  EQ(70, 140, "{3/5}", 40, c1),
  ARC(82, 92, 188, 92, 58, am) + ARC(82, 165, 188, 165, 205, am) + TX(135, 66, "× 2", 14, am) + TX(135, 199, "× 2", 14, am) + EQ(200, 140, "{6/10}", 40, am),
  ARC(75, 90, 325, 90, -40, pk) + ARC(75, 168, 325, 168, 300, pk) + TX(200, 18, "× 3", 14, pk) + TX(200, 248, "× 3", 14, pk) + EQ(330, 140, "{9/15}", 40, pk),
  TX(135, 136, "=", 30, c1) + TX(265, 136, "=", 30, c1),
];
FIG.f7_q = [
  EQ(90, 140, "{6/10}", 44, c1),
  EQ(310, 140, "{2/5}", 44, am),
  ARC(296, 86, 104, 86, 20, pk) + `<polygon points="104,86 116,74 120,90" fill="${pk}"/>` + TX(200, 46, "× 3 no numerador", 15, pk),
  ARC(296, 168, 104, 168, 236, am) + `<polygon points="104,168 120,164 116,180" fill="${am}"/>` + TX(200, 218, "× 2 no denominador", 15, am),
];
{
  const two = BAR(100, 30, 260, 50, 10, 6, sk) + EQ(50, 63, "{6/10}", 22, sk) + BAR(100, 110, 260, 50, 5, 2, pk) + EQ(50, 143, "{2/5}", 22, pk);
  FIG.f7_h = [two, TX(200, 210, "As partes pintadas têm o mesmo tamanho?", 16, am)];
  FIG.f7_ok = [
    two,
    L(256, 20, 256, 170, sk, 2.5, "6 5") + L(204, 20, 204, 170, pk, 2.5, "6 5"),
    EQ(200, 214, "{6/10} e {2/5} não são frações equivalentes ✅", 17, gr),
  ];
}

/* descrições das camadas (roteiro) */
const DS = (id, arr) => { FIG[id].desc = arr; };
DS("f1_resto2", [
  "Painel de 6 partes, com 5 azuis, e o rótulo “{5/6} do painel (azul)”, na parte de cima.",
  "A 6ª parte fica laranja, com o rótulo {1/6}.",
  "Fração grande {1/6} (laranja) embaixo, à esquerda.",
  "Traço rosa saindo do 1 e rótulo “numerador — parte considerada (não pintada)”.",
  "Traço azul saindo do 6 e rótulo “denominador — partes iguais do inteiro”.",
]);
DS("f2_uni", ["Quadro azul-claro no topo: “frações unitárias → frações com numerador 1”."].concat(
  ["{1/2} → um meio (amarelo)", "{1/3} → um terço (rosa)", "{1/4} → um quarto (verde)", "{1/5} → um quinto (azul-claro)",
   "{1/6} → um sexto (amarelo)", "{1/7} → um sétimo (rosa)", "{1/8} → um oitavo (verde)", "{1/9} → um nono (azul-claro)"].map(
    (t, i) => `Quadro “${t.replace(/ \(.*\)$/, "")}”, ${t.match(/\((.*)\)/)[1]}, na ${i < 4 ? "coluna da esquerda" : "coluna da direita"}, ${(i % 4) + 1}ª linha.`)));
FIG.f2_ler2.desc = ["As 8 frações entram juntas em quadros coloridos, uma embaixo da outra, em duas colunas: {3/2}, {2/3}, {5/4} e {2/5} à esquerda; {5/6}, {4/7}, {6/8} e {7/9} à direita."].concat(
  FIG.f2_ler2.geo2.map((g) => `Quadro “${g.r}” entra ao lado de ${g.f}, na mesma cor.`));
FIG.f2_dec.desc = ["As frações {9/10}, {41/100} e {8/1000} entram juntas em quadros coloridos, uma embaixo da outra."].concat(
  FIG.f2_dec.geo2.map((g) => `Quadro “${g.r}” entra ao lado de ${g.f}, na mesma cor.`));
DS("f2_avos", [
  "As frações {5/11}, {7/15} e {24/45} entram juntas em quadros coloridos, uma embaixo da outra.",
  "Destaque: moldura amarela em volta de {5/11} (primeira fração).",
  "A moldura passa para {7/15} (segunda fração).",
  "A moldura passa para {24/45} (terceira fração).",
  "A moldura sai; quadro “→ cinco onze avos” entra ao lado de {5/11}.",
  "Quadro “→ sete quinze avos” entra ao lado de {7/15}.",
  "Quadro “→ vinte e quatro quarenta e cinco avos” entra ao lado de {24/45}.",
]);
DS("f2_q", ["Fração {6/100} grande, em amarelo.", "Pergunta “Quem leu corretamente esta fração?”."]);
DS("f2_ha", ["Fração {6/100} grande, em amarelo, à esquerda, e quadro azul-claro “denominador 10 → décimos” à direita.", "Quadro amarelo “denominador 100 → ?” abaixo."]);
DS("f2_hb", ["Fração {6/100} grande, em amarelo, à esquerda, e quadro azul-claro “denominador 1000 → milésimos” à direita.", "Quadro amarelo “denominador 100 → ?” abaixo."]);
DS("f2_ok", ["Fração {6/100} grande, em amarelo, à esquerda, e quadro verde “{6/100} → seis centésimos ✅” à direita.", "Quadro azul-claro “{6/10} → seis décimos ✅”.", "Quadro rosa “{6/1000} → seis milésimos ✅”."]);
DS("f3_q", ["Aquário com 9 peixes (4 dourados).", "Pergunta em duas linhas: “Qual fração representa os peixes que não são dourados, em relação ao total de peixes?”."]);
DS("f3_ok", ["Aquário com 9 peixes (4 dourados).", "Círculos verdes envolvem os 5 peixes que não são dourados.", "Texto verde em duas linhas: “5 em 9 peixes não são dourados ou {5/9} dos peixes não são dourados ✅”."]);
DS("f3_rol", ["Roleta com 10 setores iguais vazios e uma seta vermelha no topo, à esquerda.", "3 setores ficam amarelos.", "Texto “Probabilidade de parar em um setor amarelo”, à direita.", "Fração {3/10} grande à direita, com “3 em 10” abaixo."]);
DS("f4_lapis", ["Título “18 lápis em 3 grupos iguais” e 3 caixas tracejadas com 6 lápis cada, todos da mesma cor (azul).", "Os 6 lápis do 1º grupo ficam verdes; rótulo “Serão emprestados 6 lápis”.", "Texto “{1/3} de 18 é igual a 6”."]);
DS("f4_play", ["24 notas musicais (♪) cinza, distribuídas na tela.", "6 caixas amarelas separam as notas em grupos de 4; texto “6 grupos de 4 músicas”.", "As notas de 5 grupos ficam rosa.", "Texto “{5/6} de 24 é igual a 20”."]);
DS("f5_tortas", [
  "Título “3 tortas para 4 amigos” e 3 tortas inteiras (marrons).",
  "Cada torta é cortada em 4 pedaços iguais (linhas brancas).",
  "Um pedaço de cada torta fica azul; texto “Amigo 1: 3 pedaços de {1/4} = {3/4}”.",
  "Um pedaço de cada torta fica verde; texto “Amigo 2: 3 pedaços de {1/4} = {3/4}”.",
  "Um pedaço de cada torta fica amarelo; texto “Amigo 3: 3 pedaços de {1/4} = {3/4}”.",
  "Um pedaço de cada torta fica rosa; texto “Amigo 4: 3 pedaços de {1/4} = {3/4}”.",
  "Texto “3 ÷ 4 = {3/4}” em destaque, à direita.",
]);
DS("f5_q", ["Dois sanduíches retangulares com os textos “2 sanduíches iguais” e “serão repartidos para 3 pessoas”."]);
DS("f5_hb", ["Apenas 1 sanduíche, cortado em 3 partes iguais; título “1 sanduíche”.", "Só a 1ª parte fica azul; texto em duas linhas “{1/3} é uma fração que representa 1 sanduíche repartido entre 3 pessoas”."]);
DS("f5_ok", ["Os dois sanduíches cortados em 3 partes cada.", "As partes ficam azul, rosa e amarelo nos dois sanduíches (uma cor por pessoa); texto “cada cor → 1 pessoa”.", "Texto verde “2 ÷ 3 → {2/3} ✅”."]);
DS("f5_corda", ["Corda laranja inteira com o título “15 m de corda”.", "4 cortes dividem a corda em 5 pedaços.", "Rótulo “3 m” em cada pedaço.", "Igualdade “{15/5} = 15 ÷ 5 = 3”."]);
DS("f6_prop", ["Faixa dividida em 5 partes iguais, vazias.", "2 partes ficam verdes.", "Texto “{2/5} → numerador (2) é menor que denominador (5)”.", "Texto amarelo “{2/5} → fração própria”."]);
DS("f6_impr", ["Duas faixas de 4 partes: a 1ª toda azul, a 2ª com 3 partes azuis.", "Texto “{7/4} → fração imprópria”.", "Três faixas de 4 partes, todas rosa; texto “{12/4} → fração imprópria”.", "Texto amarelo “{12/4} = 3 (fração aparente)”."]);
DS("f6_misto", [
  "Quatro faixas de 5 partes: três totalmente azuis (rótulo 1 em cada) e a 4ª com 2 partes azuis (rótulo {2/5}); uma chave amarela agrupa as 17 partes, com o texto “17 partes” sobre ela.",
  "Igualdade “{17/5} = 3{2/5}” em destaque, à direita.",
  "Quadro com contorno amarelo, à esquerda, com a divisão com chave 17 ÷ 5 montada em sequência: 17 (branco), 5 (amarelo), − 15 (branco), quociente 3 (verde) e resto 2 (rosa); os números entram a cada 0,6 s.",
  "Animação nova: o 3 sai do quociente e vira a parte inteira do número misto; depois o 2 sai do resto e vira o numerador; por fim, o 5 sai do divisor e vira o denominador (cada número desliza 1,2 s, com 0,5 s de intervalo); aparece o traço da fração e o rótulo “número misto”.",
]);
DS("f7_tiras", [
  "Três faixas iguais, inteiras (sem divisões), uma embaixo da outra.",
  "A 1ª faixa é dividida em 3 partes iguais.",
  "2 partes da 1ª faixa ficam azuis.",
  "Rótulo {2/3} ao lado da 1ª faixa.",
  "A 2ª faixa é dividida em 6 partes iguais.",
  "4 partes da 2ª faixa ficam rosa.",
  "Rótulo {4/6} ao lado da 2ª faixa.",
  "A 3ª faixa é dividida em 12 partes iguais.",
  "8 partes da 3ª faixa ficam amarelas.",
  "Rótulo {8/12} ao lado da 3ª faixa.",
  "Linha tracejada vertical mostra que as três partes pintadas terminam no mesmo ponto; texto “{2/3}, {4/6} e {8/12} → frações equivalentes ✅”.",
]);
DS("f7_mult", [
  "Fração {3/5} à esquerda.",
  "Arcos tracejados amarelos por cima (numeradores) e por baixo (denominadores), com “× 2”, e a fração {6/10} no centro.",
  "Arcos tracejados rosa, maiores, por cima e por baixo, com “× 3”, e a fração {9/15} à direita.",
  "Sinais de igual entre {3/5} e {6/10} e entre {6/10} e {9/15}.",
]);
DS("f7_q", ["Fração {6/10} à esquerda.", "Fração {2/5} à direita.", "Arco tracejado rosa por cima, de {2/5} para {6/10}, com “× 3 no numerador”.", "Arco tracejado amarelo por baixo, de {2/5} para {6/10}, com “× 2 no denominador”."]);
DS("f7_h", ["Faixa de {6/10} (azul) e faixa de {2/5} (rosa), uma embaixo da outra.", "Pergunta “As partes pintadas têm o mesmo tamanho?”."]);
DS("f7_ok", ["Faixa de {6/10} (azul) e faixa de {2/5} (rosa), uma embaixo da outra.", "Duas linhas tracejadas marcam onde termina cada parte pintada (pontos diferentes).", "Texto verde “{6/10} e {2/5} não são frações equivalentes ✅”."]);

/* ===== Desafio final do arquivo 1 (cenas 1 a 7) ===== */
{
  const grid = (k) => Array.from({ length: 12 }, (_, i) => RC(100 + (i % 4) * 50, 30 + Math.floor(i / 4) * 50, 50, 50, i < k ? gr : bl, c1, 2.5, 0, i < k ? 0.85 : 1)).join("");
  FIG.d1q1 = [grid(5)];
  FIG.d1q1.desc = ["Malha de 12 quadradinhos iguais (4 colunas e 3 linhas), com 5 quadradinhos verdes."];
  FIG.d1q1ok = [grid(5), EQ(200, 226, "5 de 12 → {5/12} ✅", 24, gr)];
  FIG.d1q1ok.desc = ["Malha de 12 quadradinhos com 5 verdes.", "Texto verde “5 de 12 → {5/12} ✅”."];
}
FIG.d1q1a = CHF([{ c: "rd", t: "{5/7} compara pintados com não pintados" }, { c: "sk", t: "denominador: total de quadradinhos = 12" }], { col: 1 });
FIG.d1q1c = CHF([{ c: "rd", t: "{7/12} é a parte não pintada" }, { c: "sk", t: "conte os quadradinhos pintados" }], { col: 1 });
FIG.d1q2 = BIG("{9/13}", 72);
FIG.d1q2a = CHF([{ c: "rd", t: "falta a palavra avos" }, { c: "sk", t: "denominador 13 → avos" }], { col: 1 });
FIG.d1q2b = CHF([{ c: "rd", t: "décimos: denominador 10" }, { c: "sk", t: "o denominador desta fração é 13" }], { col: 1 });
FIG.d1q2ok = CHF([{ c: "sk", t: "denominador 13: sem nome próprio → avos" }, { c: "gr", t: "{9/13} → nove treze avos ✅" }], { col: 1 });
{
  const C = [rd, rd, rd, rd, sk, sk, sk, sk, sk, am, am, am, am, am, am];
  FIG.d1q3 = [C.map((c, i) => CI(80 + (i % 5) * 60, 50 + Math.floor(i / 5) * 55, 21, c, dk, 2)).join("") + TX(200, 228, "4 vermelhas, 5 azuis e 6 amarelas", 17, am)];
  FIG.d1q3.desc = ["15 fichas em 3 linhas: 4 vermelhas, 5 azuis e 6 amarelas, com o texto “4 vermelhas, 5 azuis e 6 amarelas”."];
}
FIG.d1q3ok = CHF([{ c: "sk", t: "total: 15 fichas" }, { c: "sk", t: "azuis: 5" }, { c: "gr", t: "{5/15} = {1/3} ✅" }], { col: 1 });
FIG.d1q3b = CHF([{ c: "rd", t: "{5/10}: 10 são as fichas que não são azuis" }, { c: "sk", t: "denominador: total de fichas = 15" }], { col: 1 });
FIG.d1q3c = CHF([{ c: "rd", t: "{1/5}: 5 é a quantidade de fichas azuis" }, { c: "sk", t: "5 em 15 → simplifique {5/15}" }], { col: 1 });
FIG.d1q4 = BIG("{3/8} de 120 = ?", 40);
FIG.d1q4a = CHF([{ c: "rd", t: "120 ÷ 3 = 40 ❌" }, { c: "sk", t: "divida pelo denominador: 8" }], { col: 1 });
FIG.d1q4c = CHF([{ c: "rd", t: "15 é só {1/8} de 120" }, { c: "sk", t: "queremos {3/8}: multiplique por 3" }], { col: 1 });
FIG.d1q4ok = CHF([{ c: "sk", t: "120 ÷ 8 = 15" }, { c: "am", t: "15 × 3 = 45" }, { c: "gr", t: "45 livros de aventura ✅" }], { col: 1 });
{
  const XS = [20, 115, 210, 305];
  const bars = XS.map((x) => RC(x, 80, 80, 40, "#c08a4a", c1, 2.5, 6)).join("");
  FIG.d1q5 = [bars + TX(200, 50, "4 barras de cereal iguais", 17, am) + TX(200, 170, "para 5 crianças", 17, c1)];
  FIG.d1q5.desc = ["4 barras de cereal (retângulos marrons) com os textos “4 barras de cereal iguais” e “para 5 crianças”."];
  FIG.d1q5ok = [
    bars + XS.map((x) => BAR(x, 80, 80, 40, 5, 0)).join(""),
    XS.map((x) => BAR(x, 80, 80, 40, 5, [sk, pk, am, gr, og], sk, { only: 1 })).join("") + TX(200, 50, "cada cor = 1 criança", 16, c1),
    EQ(200, 200, "4 ÷ 5 = {4/5} de barra ✅", 26, gr),
  ];
  FIG.d1q5ok.desc = ["As 4 barras divididas em 5 partes iguais cada.", "As partes ganham 5 cores, uma por criança; texto “cada cor = 1 criança”.", "Texto verde “4 ÷ 5 = {4/5} de barra ✅”."];
}
FIG.d1q5a = CHF([{ c: "rd", t: "{5/4} é maior que 1 inteiro" }, { c: "sk", t: "4 barras para 5 crianças: menos de 1 barra para cada" }], { col: 1 });
FIG.d1q5b = CHF([{ c: "rd", t: "{1/5} é a parte de 1 barra só" }, { c: "sk", t: "cada criança recebe 1 parte de cada uma das 4 barras" }], { col: 1 });
FIG.d1q6 = CHF([{ c: "sk", t: "{18/6}" }, { c: "am", t: "{6/18}" }, { c: "pk", t: "{19/6}" }], { fs: 30 });
FIG.d1q6b = CHF([{ c: "rd", t: "{6/18}: 6 é menor que 18 → fração própria" }, { c: "sk", t: "aparente: numerador múltiplo do denominador" }], { col: 1 });
FIG.d1q6c = CHF([{ c: "rd", t: "19 ÷ 6 = 3, resto 1" }, { c: "sk", t: "{19/6} é imprópria, mas não é aparente" }], { col: 1 });
FIG.d1q6ok = CHF([{ c: "gr", t: "18 ÷ 6 = 3 → {18/6} = 3 ✅" }, { c: "rd", t: "{6/18}: fração própria" }, { c: "rd", t: "{19/6}: 19 ÷ 6 = 3, resto 1" }], { col: 1 });
FIG.d1q7 = BIG("{23/4} = ?", 56);
FIG.d1q7a = CHF([{ c: "rd", t: "4 × 4 = 16 e 23 − 16 = 7, que é maior que 4" }, { c: "sk", t: "o quociente de 23 ÷ 4 é maior que 4" }], { col: 1 });
FIG.d1q7c = CHF([{ c: "rd", t: "{5/4} é maior que 1: a parte fracionária deve ser menor que 1" }, { c: "sk", t: "divida 23 por 4 e observe quociente e resto" }], { col: 1 });
FIG.d1q7ok = [...CHF([{ div: [23, 4] }]), EQ(200, 228, "{23/4} = 5{3/4} ✅", 26, gr)];
FIG.d1q7ok.desc = ["Divisão com chave 23 ÷ 4 montada em sequência: 23 e 4 (brancos), − 20 (amarelo), quociente 5 (verde) e resto 3 (rosa).", "Igualdade verde “{23/4} = 5{3/4} ✅”."];
FIG.d1q8 = BIG("{4/7}", 72);
FIG.d1q8a = CHF([{ c: "rd", t: "4 + 2 = 6 e 7 + 2 = 9: somar não gera equivalentes" }, { c: "sk", t: "multiplique os dois termos pelo mesmo número" }], { col: 1 });
FIG.d1q8b = CHF([{ c: "rd", t: "{8/7}: só o numerador foi multiplicado" }, { c: "sk", t: "multiplique os dois termos pelo mesmo número" }], { col: 1 });
FIG.d1q8ok = CHF([{ c: "sk", t: "× 3 nos dois termos" }, { c: "gr", t: "{4/7} = {12/21} ✅" }], { col: 1 });
FIG.d1q9 = BIG("{35/50}", 72);
FIG.d1q9b = CHF([{ c: "rd", t: "{14/20} ainda pode ser simplificada" }, { c: "sk", t: "14 e 20 são pares: divida por 2" }], { col: 1 });
FIG.d1q9c = CHF([{ c: "rd", t: "{5/7}: os termos foram divididos por números diferentes" }, { c: "sk", t: "divida os dois termos pelo mesmo número" }], { col: 1 });
FIG.d1q9ok = CHF([{ c: "sk", t: "35 e 50 são divisíveis por 5" }, { c: "am", t: "{35/50} ÷ 5 → {7/10}" }, { c: "gr", t: "7 e 10: só o divisor comum 1 ✅" }], { col: 1 });

/* ================= Ajustes do roteiro de 09/12 (arquivo 1) ================= */
/* ----- Cena 1: chave “1 inteiro” sob o painel ----- */
{
  const F = FIG.f1_parte.slice();
  const brace = `<path d="M40 96 Q40 104 48 104 L192 104 Q200 104 200 112 Q200 104 208 104 L352 104 Q360 104 360 96" fill="none" stroke="${am}" stroke-width="2.5"/>` + TX(200, 128, "1 inteiro", 15, am);
  FIG.f1_parte = [F[0], F[1], brace,
    EQ(110, 202, "{5/6}", 54, c1),
    L(138, 212, 183, 226, sk) + TX(190, 226, "denominador", 18, sk, "start") + TX(190, 244, "partes iguais do inteiro", 12, c1, "start"),
    L(138, 162, 183, 152, pk) + TX(190, 156, "numerador", 18, pk, "start") + TX(190, 174, "partes consideradas", 12, c1, "start"),
    `<path d="M84 144 Q72 144 72 154 L72 176 L63 185 L72 194 L72 216 Q72 228 84 228" fill="none" stroke="${am}" stroke-width="3"/>` + TX(34, 190, "termos", 14, am),
  ];
  FIG.f1_parte.desc = [
    "Título “Painel de azulejos: o inteiro” e um retângulo dividido em 6 partes iguais, todas vazias (azul-escuro), na parte de cima.",
    "5 das 6 partes ficam azul-claras, com uma estrela branca em cada.",
    "Chave amarela abaixo do painel, pegando todo o painel, com o texto “1 inteiro” abaixo do meio da chave.",
    "Fração grande {5/6} embaixo, à esquerda.",
    "Traço azul saindo do 6 e rótulo “denominador — partes iguais do inteiro”.",
    "Traço rosa saindo do 5 e rótulo “numerador — partes consideradas”.",
    "Chave amarela à esquerda da fração, com a palavra “termos”.",
  ];
}

/* ----- Cena 2: novas frações e destaques ----- */
{
  const P = FRL([
    { f: "{3/2}", r: "→ três meios", c: "am" }, { f: "{2/3}", r: "→ dois terços", c: "pk" },
    { f: "{5/4}", r: "→ cinco quartos", c: "gr" }, { f: "{4/5}", r: "→ quatro quintos", c: "sk" },
    { f: "{5/6}", r: "→ cinco sextos", c: "am" }, { f: "{11/7}", r: "→ onze sétimos", c: "pk" },
    { f: "{6/8}", r: "→ seis oitavos", c: "gr" }, { f: "{7/9}", r: "→ sete nonos", c: "sk" },
  ], { ncol: 2, fs: 16, rfs: 14, gap: 12 });
  FIG.f2_ler2 = [P.fr, ...P.reads];
  FIG.f2_ler2.desc = ["As 8 frações entram juntas em quadros coloridos, uma embaixo da outra, em duas colunas: {3/2}, {2/3}, {5/4} e {4/5} à esquerda; {5/6}, {11/7}, {6/8} e {7/9} à direita."].concat(
    P.geo.map((g) => `Quadro “${g.r}” entra ao lado de ${g.f}, na mesma cor.`));
  const D3 = FRL([
    { f: "{9/10}", r: "→ nove décimos", c: "sk" },
    { f: "{41/100}", r: "→ quarenta e um centésimos", c: "am" },
    { f: "{8/1000}", r: "→ oito milésimos", c: "pk" },
  ], { fs: 19, rfs: 18, gap: 18 });
  const rg = (i) => RING(D3.box[i].x, D3.box[i].y, D3.box[i].w, D3.box[i].h);
  FIG.f2_dec = [D3.fr, rg(0), D3.reads[0], "<!--rep:1-->" + rg(1), D3.reads[1], "<!--rep:3-->" + rg(2), D3.reads[2]];
  FIG.f2_dec.desc = [
    "As frações {9/10}, {41/100} e {8/1000} entram juntas em quadros coloridos, uma embaixo da outra.",
    "Destaque: moldura amarela em volta de {9/10}.",
    "Quadro “→ nove décimos” entra ao lado de {9/10}, na mesma cor.",
    "A moldura passa para {41/100}.",
    "Quadro “→ quarenta e um centésimos” entra ao lado de {41/100}, na mesma cor.",
    "A moldura passa para {8/1000}.",
    "Quadro “→ oito milésimos” entra ao lado de {8/1000}, na mesma cor.",
  ];
  const A = FRL([
    { f: "{5/11}", r: "→ cinco onze avos", c: "sk" },
    { f: "{7/15}", r: "→ sete quinze avos", c: "pk" },
    { f: "{24/45}", r: "→ vinte e quatro quarenta e cinco avos", c: "am" },
  ], { fs: 19, rfs: 17, gap: 20 });
  const ra = (i, out) => {
    const b = A.box[i];
    return `<rect x="${f1(b.x - 5)}" y="${f1(b.y - 5)}" width="${f1(b.w + 10)}" height="${f1(b.h + 10)}" rx="12" fill="none" stroke="${am}" stroke-width="4"${out ? ' class="ringout"' : ""}/>`;
  };
  FIG.f2_avos = [A.fr, ra(0), "<!--rep:1-->" + ra(1), "<!--rep:2-->" + ra(2, 1), A.reads[0], A.reads[1], A.reads[2]];
  FIG.f2_avos.desc = [
    "As frações {5/11}, {7/15} e {24/45} entram juntas em quadros coloridos, uma embaixo da outra.",
    "Destaque: moldura amarela em volta de {5/11} (primeira fração).",
    "A moldura passa para {7/15} (segunda fração).",
    "A moldura passa para {24/45} (terceira fração) e sai depois de 3 segundos.",
    "Quadro “→ cinco onze avos” entra ao lado de {5/11}.",
    "Quadro “→ sete quinze avos” entra ao lado de {7/15}.",
    "Quadro “→ vinte e quatro quarenta e cinco avos” entra ao lado de {24/45}.",
  ];
}

/* ----- Cena 3: aquário pequeno nas dicas ----- */
{
  const P = [[95, 70], [175, 58], [262, 76], [322, 112], [110, 128], [205, 118], [285, 160], [135, 172], [222, 174]], G = [0, 2, 5, 7];
  const sh = (y) => (y > 150 ? y - 8 : y);
  const aq = RC(40, 26, 320, 164, sk, sk, 3, 14, 0.12) + L(40, 42, 360, 42, sk, 2, "8 6") +
    P.map(([x, y], i) => FISH(x, sh(y), G.includes(i) ? am : "#93c5fd")).join("");
  const small = `<g transform="translate(120 2) scale(0.5)">${aq}</g>`;
  const hb = CHF([{ c: "rd", t: "{4/5} compara a quantidade de peixes dourados com não dourados" }, { c: "sk", t: "devemos comparar a quantidade de peixes não dourados com o total" }], { col: 1, fs: 16, top: 100, area: 148 });
  FIG.f3_hb = [small, hb[0], hb[1]];
  FIG.f3_hb.desc = [
    "Aquário pequeno, no alto, com 4 peixes dourados e 5 peixes azuis.",
    "Quadro vermelho-claro “{4/5} compara a quantidade de peixes dourados com não dourados”.",
    "Quadro azul-claro “devemos comparar a quantidade de peixes não dourados com o total”.",
  ];
  const hc = CHF([{ c: "rd", t: "Na razão {5/4} o denominador não é o total" }, { c: "sk", t: "total de peixes → denominador" }], { col: 1, fs: 16, top: 100, area: 148 });
  FIG.f3_hc = [small, hc[0], hc[1]];
  FIG.f3_hc.desc = [
    "Aquário pequeno, no alto, com 4 peixes dourados e 5 peixes azuis.",
    "Quadro vermelho-claro “Na razão {5/4} o denominador não é o total”.",
    "Quadro azul-claro “total de peixes → denominador”.",
  ];
}

/* ----- Cena 4: lápis em 5 camadas ----- */
{
  const BX = [20, 145, 270],
    pens = (col, only) => BX.map((bx, g) => (only !== undefined && g !== only ? "" : Array.from({ length: 6 }, (_, i) => PEN(bx + 15 + i * 16, 42, col)).join(""))).join("");
  FIG.f4_lapis = [
    pens("#60a5fa"),
    EQ(200, 226, "{1/3} de 18 = ?", 24, am),
    BX.map((bx) => RC(bx, 30, 110, 104, "none", am, 2, 10)).join("") + TX(200, 22, "3 grupos iguais", 15, am),
    pens("#34d399", 0),
    TX(75, 160, "Serão emprestados", 14, gr) + TX(75, 178, "6 lápis", 14, gr),
    "<!--rep:1-->" + EQ(200, 226, "{1/3} de 18 é igual a 6", 24, am),
  ];
  FIG.f4_lapis.desc = [
    "Entram 18 lápis, todos da mesma cor (azul), em três blocos de 6.",
    "Texto amarelo “{1/3} de 18 = ?” abaixo dos lápis.",
    "Título “3 grupos iguais” e 3 caixas tracejadas em volta dos blocos de 6 lápis.",
    "Os 6 lápis do 1º grupo ficam verdes.",
    "Rótulo “Serão emprestados 6 lápis”.",
    "O texto “{1/3} de 18 = ?” é substituído por “{1/3} de 18 é igual a 6”.",
  ];
}

/* ----- Cena 6 ----- */
FIG.f6_impr = [
  BAR(20, 6, 170, 44, 4, 4, sk) + BAR(210, 6, 170, 44, 4, 3, sk),
  EQ(200, 82, "{7/4} → fração imprópria", 18, sk),
  [15, 142, 269].map((x) => BAR(x, 100, 116, 36, 4, 4, pk)).join("") + EQ(200, 164, "{12/4} → fração imprópria", 18, pk),
  EQ(200, 202, "{12/4} = 3", 20, am),
  EQ(200, 240, "{12/4} → fração aparente", 20, am),
];
FIG.f6_impr.desc = [
  "Duas faixas de 4 partes: a 1ª toda azul, a 2ª com 3 partes azuis.",
  "Texto “{7/4} → fração imprópria”.",
  "Três faixas de 4 partes, todas rosa; texto “{12/4} → fração imprópria”.",
  "Texto amarelo “{12/4} = 3”.",
  "Texto amarelo “{12/4} → fração aparente”.",
];
FIG.f6_ok = CHF([{ c: "gr", t: "{8/4} = 2\n{8/4} → fração aparente (fração imprópria) ✅" }, { c: "gr", t: "{7/4} → fração imprópria" }], { col: 1, fs: 18 });
{
  const BXs = [14, 110, 206, 302], bw = 86, by = 54, bh = 30;
  const bars = BXs.map((x, i) => BAR(x, by, bw, bh, 5, i < 3 ? 5 : 2, sk)).join("");
  const end = 302 + (2 * bw) / 5, mid = (14 + end) / 2;
  const brace = `<path d="M14 50 Q14 42 22 42 L${f1(mid - 8)} 42 Q${f1(mid)} 42 ${f1(mid)} 34 Q${f1(mid)} 42 ${f1(mid + 8)} 42 L${f1(end - 8)} 42 Q${f1(end)} 42 ${f1(end)} 50" fill="none" stroke="${am}" stroke-width="2.5"/>` + TX(f1(mid + 60), 38, "17 partes", 12, am);
  const labs = [57, 153, 249].map((x) => TX(x, 102, "1", 14, sk)).join("") + EQ(345, 106, "{2/5}", 13, sk);
  const z = 20, d = (x, y, t, col, an, dl) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${col}" text-anchor="${an}" font-family="inherit" style="animation:dvf .5s ${dl}s backwards">${t}</text>`,
    ln = (x1, y1, x2, y2, dl) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c1}" stroke-width="3" style="animation:dvf .5s ${dl}s backwards"/>`;
  const Y = 150;
  const div = RC(22, Y, 140, 96, "none", am, 2, 10) +
    d(82, Y + 26, "17", c1, "end", 0) + ln(92, Y + 8, 92, Y + 88, 0.6) + d(102, Y + 26, "5", am, "start", 0.6) + ln(92, Y + 32, 140, Y + 32, 0.6) +
    d(82, Y + 52, "− 15", c1, "end", 1.2) + d(102, Y + 52, "3", "#34d399", "start", 1.8) + ln(34, Y + 58, 88, Y + 58, 2.4) + d(82, Y + 80, "2", pk, "end", 2.4);
  const fly = (x, y, t, col, fs, dx, dy, dl) =>
    `<text class="fly" x="${x}" y="${y}" font-size="${fs}" font-weight="700" fill="${col}" text-anchor="middle" font-family="inherit" style="--dx:${dx}px;--dy:${dy}px;--dl:${dl}s">${t}</text>`;
  const mixed = RC(228, Y, 150, 96, "none", c1, 2, 10) + TX(303, Y + 20, "número misto", 12, c1) +
    fly(292, Y + 74, "3", "#34d399", 32, 108 - 292, Y + 52 - (Y + 74), 0) +
    fly(314, Y + 58, "2", pk, 22, 76 - 314, Y + 80 - (Y + 58), 0.5) +
    `<line x1="304" y1="${Y + 65}" x2="324" y2="${Y + 65}" stroke="${c1}" stroke-width="2.5" style="animation:dvf .4s 1.9s backwards"/>` +
    fly(314, Y + 85, "5", am, 22, 108 - 314, Y + 26 - (Y + 85), 1);
  FIG.f6_misto = [
    EQ(200, 22, "{17/5} → fração imprópria", 17, am),
    bars + brace + labs,
    EQ(200, 136, "{17/5} = 3 inteiros e {2/5} de um inteiro", 15, am),
    div,
    mixed,
  ];
  FIG.f6_misto.desc = [
    "Texto amarelo no alto: “{17/5} → fração imprópria”.",
    "Quatro faixas de 5 partes: três totalmente azuis (rótulo 1 em cada) e a 4ª com 2 partes azuis (rótulo {2/5}); uma chave amarela agrupa as 17 partes, com o texto “17 partes”.",
    "Igualdade amarela “{17/5} = 3 inteiros e {2/5} de um inteiro”, abaixo das faixas.",
    "Quadro com contorno amarelo, à esquerda, com a divisão com chave 17 ÷ 5 montada em sequência: 17 (branco), 5 (amarelo), − 15 (branco), quociente 3 (verde) e resto 2 (rosa); os números entram a cada 0,6 s.",
    "Quadro à direita, com o rótulo “número misto”: o 3 sai do quociente e vira a parte inteira; depois o 2 sai do resto e vira o numerador; por fim, o 5 sai do divisor e vira o denominador (cada número desliza 1,2 s, com 0,5 s de intervalo); o 3 fica bem próximo da fração.",
  ];
}

/* ----- Cena 7: simplificação com arcos ----- */
FIG.f7_simp = [
  EQ(70, 140, "{18/24}", 40, c1),
  EQ(200, 140, "{9/12}", 40, am) + ARC(84, 90, 186, 90, 46, am) + ARC(84, 166, 186, 166, 210, am) + TX(135, 62, "÷ 2", 15, am) + TX(135, 205, "÷ 2", 15, am),
  EQ(330, 140, "{3/4}", 40, pk) + ARC(214, 90, 316, 90, 46, pk) + ARC(214, 166, 316, 166, 210, pk) + TX(265, 62, "÷ 3", 15, pk) + TX(265, 205, "÷ 3", 15, pk),
  TX(330, 238, "irredutível ✅", 17, gr),
];
FIG.f7_simp.desc = [
  "Fração {18/24} à esquerda.",
  "A fração {9/12} aparece no centro; arcos tracejados amarelos por cima e por baixo, de {18/24} para {9/12}, com “÷ 2”.",
  "A fração {3/4} aparece à direita; arcos tracejados rosa por cima e por baixo, de {9/12} para {3/4}, com “÷ 3”.",
  "Rótulo verde “irredutível ✅” abaixo de {3/4}.",
];

/* ----- Desafio final ----- */
{
  const grid = (k, s = 50, x0 = 100, y0 = 30) => Array.from({ length: 12 }, (_, i) => RC(x0 + (i % 4) * s, y0 + Math.floor(i / 4) * s, s, s, i < k ? gr : bl, c1, 2.5, 0, i < k ? 0.85 : 1)).join("");
  FIG.d1q1ok = [grid(5, 38, 124, 8), TX(200, 152, "5 quadradinhos de um total de 12 estão pintados ✅", 14, gr), EQ(200, 206, "{5/12} dos quadradinhos estão pintados ✅", 18, gr)];
  FIG.d1q1ok.desc = ["Malha de 12 quadradinhos com 5 verdes.", "Texto verde “5 quadradinhos de um total de 12 estão pintados ✅”.", "Texto verde “{5/12} dos quadradinhos estão pintados ✅”."];
}
FIG.d1q1a = CHF([{ c: "rd", t: "{5/7} compara quadradinhos pintados com não pintados" }, { c: "sk", t: "denominador → total de quadradinhos" }], { col: 1 });
FIG.d1q1c = CHF([{ c: "rd", t: "{7/12} representa a parte não pintada" }, { c: "sk", t: "Qual a fração da malha que está pintada de verde?" }], { col: 1 });
FIG.d1q2a = CHF([{ c: "rd", t: "falta uma palavra na leitura" }, { c: "sk", t: "denominador 13" }], { col: 1 });
FIG.d1q2ok = CHF([{ c: "sk", t: "denominador 13 → avos" }, { c: "gr", t: "{9/13} → nove treze avos ✅" }], { col: 1 });
{
  const C = [rd, rd, rd, rd, sk, sk, sk, sk, sk, am, am, am, am, am, am];
  const row = C.map((c, i) => CI(f1(46 + i * 22), 22, 9, c, dk, 1.5)).join("") + TX(200, 52, "4 vermelhas, 5 azuis e 6 amarelas", 14, c1);
  FIG.d1q3 = [C.map((c, i) => CI(80 + (i % 5) * 60, 50 + Math.floor(i / 5) * 55, 21, c, dk, 2)).join("") + TX(200, 228, "4 vermelhas, 5 azuis e 6 amarelas", 17, c1)];
  FIG.d1q3.desc = ["15 fichas em 3 linhas: 4 vermelhas, 5 azuis e 6 amarelas, com o texto “4 vermelhas, 5 azuis e 6 amarelas” em creme."];
  const fichas = "15 fichas pequenas em uma linha, no alto (4 vermelhas, 5 azuis e 6 amarelas), com o texto “4 vermelhas, 5 azuis e 6 amarelas”.";
  FIG.d1q3ok = [row, CHIP(200, 92, "total: 15 fichas", sk, 18), CHIP(200, 146, "azuis: 5", sk, 18), CHIP(200, 206, "{5/15} = {1/3} ✅", gr, 18)];
  FIG.d1q3ok.desc = [fichas, "Quadro azul-claro “total: 15 fichas”.", "Quadro azul-claro “azuis: 5”.", "Quadro verde “{5/15} = {1/3} ✅”."];
  FIG.d1q3b = [row, CHIP(200, 112, "{5/10} → 10 não corresponde ao total de fichas", rd, 16), CHIP(200, 186, "denominador → total de fichas", sk, 17)];
  FIG.d1q3b.desc = [fichas, "Quadro vermelho-claro “{5/10} → 10 não corresponde ao total de fichas”.", "Quadro azul-claro “denominador → total de fichas”."];
  FIG.d1q3c = [row, CHIP(200, 140, "{6/15} → 6 é a quantidade de fichas amarelas", rd, 16)];
  FIG.d1q3c.desc = [fichas, "Quadro vermelho-claro “{6/15} → 6 é a quantidade de fichas amarelas”."];
}
FIG.d1q4a = CHF([{ c: "rd", t: "120 ÷ 3 = 40 ❌" }, { c: "sk", t: "primeiro divida pelo denominador, depois multiplique pelo numerador" }], { col: 1 });
FIG.d1q4c = CHF([{ c: "rd", t: "15 corresponde a {1/8} de 120" }, { c: "sk", t: "queremos {3/8} de 120" }], { col: 1 });
FIG.d1q4ok = [EQ(200, 46, "{3/8} de 120 = ?", 32, am), CHIP(200, 98, "120 ÷ 8 = 15", sk, 19), CHIP(200, 150, "15 × 3 = 45", am, 19), CHIP(200, 204, "45 livros de aventura ✅", gr, 19)];
FIG.d1q4ok.desc = ["Expressão “{3/8} de 120 = ?” em destaque, amarela, no alto.", "Quadro azul-claro “120 ÷ 8 = 15”.", "Quadro amarelo “15 × 3 = 45”.", "Quadro verde “45 livros de aventura ✅”."];
FIG.d1q5a = CHF([{ c: "rd", t: "{5/4} → 5 barras para 4 crianças" }], { fs: 22 });
FIG.d1q5b = CHF([{ c: "rd", t: "{1/5} é a parte correspondente de 1 barra" }, { c: "sk", t: "cada criança recebe 1 parte de cada uma das 4 barras" }], { col: 1 });
FIG.d1q6ok = CHF([{ c: "gr", t: "18 ÷ 6 = 3 → {18/6} = 3 ✅" }, { c: "rd", t: "{6/18} → fração própria" }, { c: "rd", t: "{19/6} → 19 ÷ 6 = 3, resto 1 (fração imprópria)" }], { col: 1 });
FIG.d1q6b = CHF([{ c: "rd", t: "{6/18} → fração própria" }, { c: "sk", t: "fração aparente → fração imprópria e numerador é múltiplo do denominador" }], { col: 1 });
{
  /* 23 partes: 6 faixas de 4 partes */
  const xs = [8, 73, 138, 203, 268, 333], bw = 58, by = 46, bh = 28;
  const bars = xs.map((x, i) => BAR(x, by, bw, bh, 4, i < 5 ? 4 : 3, sk)).join("");
  const end = 333 + (3 * bw) / 4, mid = (8 + end) / 2;
  const brace = `<path d="M8 42 Q8 34 16 34 L${f1(mid - 8)} 34 Q${f1(mid)} 34 ${f1(mid)} 26 Q${f1(mid)} 34 ${f1(mid + 8)} 34 L${f1(end - 8)} 34 Q${f1(end)} 34 ${f1(end)} 42" fill="none" stroke="${am}" stroke-width="2.5"/>` + TX(f1(mid), 20, "23 partes", 12, am);
  const labs = xs.slice(0, 5).map((x) => TX(x + bw / 2, 94, "1", 14, sk)).join("") + EQ(362, 98, "{3/4}", 13, sk);
  FIG.d1q7a = [bars + brace + labs, CHIP(200, 166, "{23/4} → 5 inteiros e {3/4} de um inteiro", sk, 17)];
  FIG.d1q7a.desc = [
    "6 faixas divididas em 4 partes: 5 totalmente azuis (rótulo 1 em cada) e a 6ª com 3 partes azuis (rótulo {3/4}); uma chave amarela agrupa as 23 partes, com o texto “23 partes” sobre ela.",
    "Quadro azul-claro “{23/4} → 5 inteiros e {3/4} de um inteiro”.",
  ];
}
{
  const z = 22, Y = 24, d = (x, y, t, col, an, dl) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${col}" text-anchor="${an}" font-family="inherit" style="animation:dvf .5s ${dl}s backwards">${t}</text>`,
    ln = (x1, y1, x2, y2, dl) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c1}" stroke-width="3" style="animation:dvf .5s ${dl}s backwards"/>`;
  const div = d(185, Y + 28, "23", c1, "end", 0) + ln(195, Y + 8, 195, Y + 92, 0.6) + d(207, Y + 28, "4", c1, "start", 0.6) + ln(195, Y + 34, 245, Y + 34, 0.6) +
    d(185, Y + 56, "− 20", am, "end", 1.2) + d(207, Y + 56, "5", "#34d399", "start", 1.8) + ln(130, Y + 62, 191, Y + 62, 2.4) + d(185, Y + 86, "3", pk, "end", 2.4);
  const fly = (x, y, t, col, fs, dx, dy, dl) =>
    `<text class="fly" x="${x}" y="${y}" font-size="${fs}" font-weight="700" fill="${col}" text-anchor="middle" font-family="inherit" style="--dx:${dx}px;--dy:${dy}px;--dl:${dl}s">${t}</text>`;
  /* número misto: 5 ¾ em (236 … 262, 206) */
  const eq = EQ(176, 206, "{23/4} =", 30, gr) + TX(300, 206, "✅", 22, gr);
  const mx = fly(238, 214, "5", "#34d399", 34, 213 - 238, Y + 56 - 214, 0) +
    fly(262, 196, "3", pk, 22, 179 - 262, Y + 86 - 196, 0.5) +
    `<line x1="252" y1="203" x2="272" y2="203" stroke="${c1}" stroke-width="2.5" style="animation:dvf .4s 1.9s backwards"/>` +
    fly(262, 224, "4", c1, 22, 213 - 262, Y + 28 - 224, 1);
  FIG.d1q7ok = [div, eq, mx];
  FIG.d1q7ok.desc = [
    "Divisão com chave 23 ÷ 4 montada em sequência: 23 e 4 (brancos), − 20 (amarelo), quociente 5 (verde) e resto 3 (rosa).",
    "Igualdade verde “{23/4} = … ✅”, com o espaço do número misto.",
    "Animação: o 5 sai do quociente e vira a parte inteira do número misto; depois o 3 sai do resto e vira o numerador; por fim, o 4 sai do divisor e vira o denominador (cada número desliza 1,2 s, com 0,5 s de intervalo), formando {23/4} = 5{3/4}.",
  ];
}
FIG.d1q8b = CHF([{ c: "rd", t: "{8/7}: só o numerador foi multiplicado por 2" }, { c: "sk", t: "multiplique os dois termos pelo mesmo número" }], { col: 1 });
FIG.d1q9ok = [
  CHIP(200, 26, "35 e 50 são divisíveis por 5", sk, 17),
  EQ(120, 140, "{35/50}", 38, c1) + EQ(280, 140, "{7/10}", 38, am) + ARC(140, 92, 260, 92, 58, am) + ARC(140, 162, 260, 162, 196, am) + TX(200, 70, "÷ 5", 15, am) + TX(200, 196, "÷ 5", 15, am),
  CHIP(200, 228, "7 e 10 → só têm um divisor comum: 1 ✅", gr, 16),
];
FIG.d1q9ok.desc = [
  "Quadro azul-claro “35 e 50 são divisíveis por 5”, no alto.",
  "A fração {35/50} aparece e, em seguida, arcos tracejados amarelos por cima e por baixo levam até {7/10}, com “÷ 5”.",
  "Quadro verde “7 e 10 → só têm um divisor comum: 1 ✅”.",
];
FIG.d1q9b = CHF([{ c: "rd", t: "{14/20} ainda pode ser simplificada" }, { c: "sk", t: "Dica: 14 e 20 são números pares" }], { col: 1 });

/* ================= Ajustes do roteiro de 09/12 (tarde) ================= */
{
  const grid = Array.from({ length: 12 }, (_, i) => RC(100 + (i % 4) * 50, 30 + Math.floor(i / 4) * 50, 50, 50, i < 5 ? gr : bl, c1, 2.5, 0, i < 5 ? 0.85 : 1)).join("");
  const mal = `<g transform="translate(90 -8) scale(0.55)">${grid}</g>`;
  const MD = "Malha pequena, no alto: 12 quadradinhos iguais (4 colunas e 3 linhas), com 5 quadradinhos verdes.";
  const two = (top, topD, a, b) => {
    const h = CHF([a, b], { col: 1, fs: 17, top: 100, area: 148 });
    const F = [top, h[0], h[1]];
    F.desc = [topD, `Quadro ${a.c == "rd" ? "vermelho-claro" : a.c == "gr" ? "verde" : "azul-claro"} “${a.t}”.`, `Quadro ${b.c == "gr" ? "verde" : "azul-claro"} “${b.t}”.`];
    return F;
  };
  FIG.d1q1a = two(mal, MD, { c: "rd", t: "{5/7} compara quadradinhos pintados com não pintados" }, { c: "sk", t: "denominador → total de quadradinhos" });
  FIG.d1q1c = two(mal, MD, { c: "rd", t: "{7/12} representa a parte não pintada" }, { c: "sk", t: "Qual a fração da malha que está pintada de verde?" });
  const f913 = EQ(200, 62, "{9/13}", 46, am), D913 = "Fração {9/13} em destaque, amarela, no alto.";
  FIG.d1q2a = two(f913, D913, { c: "rd", t: "falta uma palavra na leitura" }, { c: "sk", t: "denominador 13" });
  FIG.d1q2b = two(f913, D913, { c: "rd", t: "décimos: denominador 10" }, { c: "sk", t: "o denominador desta fração é 13" });
  FIG.d1q2ok = two(f913, D913, { c: "sk", t: "denominador 13 → avos" }, { c: "gr", t: "{9/13} → nove treze avos ✅" });
  const f38 = EQ(200, 58, "{3/8} de 120 = ?", 34, am), D38 = "Expressão “{3/8} de 120 = ?” em destaque, amarela, no alto.";
  FIG.d1q4a = two(f38, D38, { c: "rd", t: "120 ÷ 3 = 40 ❌" }, { c: "sk", t: "primeiro divida pelo denominador, depois multiplique pelo numerador" });
  FIG.d1q4c = two(f38, D38, { c: "rd", t: "15 corresponde a {1/8} de 120" }, { c: "sk", t: "queremos {3/8} de 120" });
}
{
  const XS = [20, 115, 210, 305];
  const bars = XS.map((x) => RC(x, 80, 80, 40, "#c08a4a", c1, 2.5, 6)).join("");
  FIG.d1q5ok = [
    bars + XS.map((x) => BAR(x, 80, 80, 40, 5, 0)).join(""),
    XS.map((x) => BAR(x, 80, 80, 40, 5, [sk, pk, am, gr, og], sk, { only: 1 })).join("") + TX(200, 50, "cada cor → 1 criança", 16, c1),
    EQ(200, 200, "4 ÷ 5 = {4/5} ✅", 28, gr),
  ];
  FIG.d1q5ok.desc = ["As 4 barras divididas em 5 partes iguais cada.", "As partes ganham 5 cores, uma por criança; texto “cada cor → 1 criança”.", "Texto verde “4 ÷ 5 = {4/5} ✅”."];
}
FIG.d1q6ok = CHF([{ c: "gr", t: "18 ÷ 6 = 3 → {18/6} = 3 ✅" }, { c: "rd", t: "{6/18} → fração própria" }, { c: "rd", t: "19 ÷ 6 = 3, resto 1 ({19/6} → fração imprópria)" }], { col: 1 });
FIG.d1q8a = CHF([{ c: "rd", t: "4 + 2 = 6 e 7 + 2 = 9 → adicionar não gera frações equivalentes" }, { c: "sk", t: "multiplique os dois termos pelo mesmo número" }], { col: 1 });

/* ================= Ajustes do roteiro de 16/12 ================= */
FIG.f4_calc[0] = FIG.f4_calc[0].replace(EQ(292, 40, "{7/9} de 1350", 22, am), EQ(292, 40, "{7/9} de 1350 = ?", 22, am));
FIG.f6_prop = [
  BAR(60, 8, 280, 56, 5, 0),
  BAR(60, 8, 280, 56, 5, 2, gr, { only: 1 }),
  EQ(200, 92, "{2/5} → numerador (2) é menor que denominador (5)", 16, c1),
  EQ(200, 126, "{2/5} → fração própria", 22, am),
  RC(16, 146, 368, 96, sk, sk, 2, 9, 0.2) + `<g font-weight="700">${TX(200, 186, "A fração própria é", 24, c1)}${TX(200, 222, "menor que 1 inteiro", 24, c1)}</g>`,
];
FIG.f6_prop.desc = [
  "Faixa dividida em 5 partes iguais, vazias.",
  "2 partes ficam verdes.",
  "Texto “{2/5} → numerador (2) é menor que denominador (5)”.",
  "Texto amarelo “{2/5} → fração própria”.",
  "Quadro arredondado azul-claro (20% opaco, contorno azul-claro) com o texto “A fração própria é menor que 1 inteiro”, creme, negrito.",
];

/* ========== DADOS: cenas, passos, reflexões e desafio final ==========
   Frações: escreva {numerador/denominador} — aparecem "em pé" na tela.
   Número misto: 3{2/5}. Nos textos de resposta, "|" separa título e linhas animadas. */
const ST = (bn, st, a, tp, f, fq, x = {}) => Object.assign({ bn, st, a, tp, f, fq }, x);
const RQ = (b, q, o, a, rs, qf, qfq) => ({
  b, q, qa: q, o, a,
  rs: rs.map((x, i) => Object.assign({ ok: i === a, t: x[0], f: x[1] || "", fq: x[2] || [] }, x[3] ? { a: x[3] } : {})),
  qf: qf || "", qfq: qfq || [],
});
const QZ = (bn, q, o, a, rs, f, fq) => ({
  bn, q, qa: q, o, a,
  rs: rs.map((x, i) => ({ ok: i === a, t: x[0], f: x[1] || "", fq: x[2] || [] })),
  f: f || "", fq: fq || [],
});

const S = [
/* Cena 1 — Fração: parte de um inteiro (revisada pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Fração: parte de um inteiro", m: "c01", bn: "EF06MA07",
 n: [
  ST("EF06MA07", "Fração como parte de um inteiro", "Fração como parte de um inteiro. Uma artista dividiu um painel retangular de azulejos em 6 partes iguais e pintou 5 delas de azul. O painel representa o inteiro, também chamado de unidade. Podemos utilizar uma fração para representar a parte pintada do total de partes iguais. Como foram pintadas 5 partes de um total dividido em 6 partes iguais, a parte pintada de azul é representada pela fração {5/6} do painel. Nessa fração, o número 6 é o denominador e indica em quantas partes iguais o inteiro foi dividido. O número 5 é o numerador e indica quantas dessas partes foram consideradas. Numerador e denominador são os termos da fração.", ["Dividido em *6 partes iguais*.", "O painel é o *inteiro* (a unidade).", "Parte azul: *{5/6}* do painel."], "f1_parte", ["dividiu um painel retangular", "pintou 5 delas de azul", ", também chamado de unidade.", "a parte pintada de azul é", "é o denominador", "é o numerador", "são os termos"], { tdl: [5.0, 5.0, 5.0], r: RQ("Analisar",
     "Lia dividiu um quadrado em 4 partes e pintou 1 delas, como indicado na figura. Ela disse que pintou {1/4} do quadrado. Analise a figura e verifique se Lia está certa.",
     ["Sim, porque há 4 partes e apenas 1 está pintada.", "Não, porque as 4 partes não têm o mesmo tamanho.", "Sim, porque a figura foi dividida em 4 partes."],
     1,
     [["Ainda não. | Contar as partes não basta: a fração só pode ser utilizada para representar uma parte de um inteiro se esse inteiro for dividido em partes iguais. | Compare o tamanho da parte pintada com as demais. | Tente outra opção.", "f1_liaH", [0, "compare o tamanho", "tente outra"]], ["Isso mesmo! | Para usar a fração {1/4} para representar a parte pintada, o inteiro precisa estar dividido em 4 partes iguais. | Nesse caso, podemos verificar que o quadrado não foi dividido em 4 partes iguais. | Aqui, a parte pintada ocupa metade do quadrado. | Então, Lia pintou metade do quadrado, e não {1/4}.", "f1_liaOk", [0, "a parte pintada ocupa", "então, nesse caso"], "Isso mesmo! Para usar a fração {1/4} para representar a parte pintada, o inteiro precisa estar dividido em 4 partes iguais. Nesse caso, podemos verificar que o quadrado não foi dividido em 4 partes iguais. Aqui, a parte pintada ocupa metade do quadrado. Então, nesse caso, Lia pintou metade do quadrado, e não {1/4} do quadrado."], ["Ainda não. | A fração só pode ser utilizada para representar uma parte de um inteiro se esse inteiro for dividido em partes iguais. | Compare o tamanho da parte pintada com as demais. | Observe os tamanhos das partes na figura. | Tente outra opção.", "f1_liaH", [0, "observe os tamanhos", "tente outra"]]],
     "f1_lia", [0, "pintou 1 delas", "ela disse"]) }),
  ST("EF06MA07", "Completando o inteiro", "Vimos que a parte do painel que foi pintada corresponde a {5/6} do painel. Podemos verificar que a parte do painel que não foi pintada corresponde a {1/6} do painel, ou seja, uma parte do painel que não foi pintada de um inteiro dividido em 6 partes iguais.", ["Parte não pintada: *{1/6}*."], "f1_resto2", [0, "que não foi pintada", "do painel, ou seja", "uma parte do painel", "dividido em 6 partes iguais"]),
 ], q: [],
},
/* Cena 2 — Leitura de frações (revisada pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Leitura de frações", m: "c02", bn: "EF06MA07",
 n: [
  ST("EF06MA07", "Denominadores de 2 a 9", "Leitura de frações. Quem determina a leitura de uma fração é o denominador. Observe como lemos as frações unitárias com denominadores de 2 a 9: um meio, um terço, um quarto, um quinto, um sexto, um sétimo, um oitavo e um nono.", ["Denominador define a leitura.", "Frações unitárias: frações com *numerador igual a 1*."], "f2_uni", ["observe como lemos", "denominadores de 2", "um meio", "um terço", "um quarto", "um quinto", "um sexto", "um sétimo", "um oitavo"]),
  ST("EF06MA07", "Denominadores de 2 a 9", "Observe as seguintes frações com denominadores de 2 a 9 e verifique como fazemos a leitura delas: três meios, dois terços, cinco quartos, quatro quintos, cinco sextos, onze sétimos, seis oitavos e sete nonos.", ["Denominador define a leitura. (os tópicos dos passos anteriores saem da tela)"], "f2_ler2", ["observe as seguintes frações", "fazemos a leitura", "três meios", "dois terços", "cinco quartos", "quatro quintos", "onze sétimos", "seis oitavos", "sete nonos"], { clr: 1 }),
  ST("EF06MA07", "Frações decimais", "Existem também as frações com denominador 10, 100 ou 1000. Essas frações são chamadas de frações decimais. Elas são lidas com as palavras décimos, centésimos e milésimos, respectivamente. Observe: esta é a fração nove décimos, esta outra, quarenta e um centésimos e oito milésimos.", ["Denominador 10, 100 ou 1000: *frações decimais*.", "décimos, centésimos, milésimos."], "f2_dec", ["existem também as", "a primeira fração é lida", "a primeira fração é lida", "; a segunda,", "; a segunda,", "e um centésimos", "e um centésimos"], { r: RQ("Avaliar",
     "Três colegas leram em voz alta a fração indicada. Avalie qual leitura está correta.",
     ["Lucas: Seis décimos.", "Caio: Seis milésimos.", "Murilo: Seis centésimos."],
     2,
     [["Não é bem isso. | Lemos décimos quando o denominador é 10. | Observe que o denominador desta fração é 100. | Tente outra opção.", "f2_ha", [0, "observe"]], ["Não é bem isso. | Lemos milésimos quando o denominador é 1000. | Observe que o denominador desta fração é 100. | Tente outra opção.", "f2_hb", [0, "observe que o denominador"], "Não é isso. Lemos milésimos quando o denominador é 1000. Observe que o denominador desta fração é 100. Tente outra opção."], ["Isso mesmo! | Lemos essa fração como seis centésimos. | Observe que na fração seis décimos o denominador é 10 e na fração seis milésimos o denominador é 1000.", "f2_ok", [0, "seis décimos o", "seis milésimos o"], "Isso mesmo! Murilo leu corretamente essa fração como seis centésimos. Observe que na fração seis décimos o denominador é 10 e na fração seis milésimos o denominador é 1000."]],
     "f2_q", [0, 0]) }),
  ST("EF06MA07", "Outros denominadores: avos", "Existem também as frações com outros denominadores. Vamos analisar algumas. A primeira fração tem denominador 11, a segunda tem denominador 15 e a terceira, tem denominador 45. Nesses casos, lemos o numerador da fração, depois o denominador e, em seguida, a palavra avos. Então, lemos a primeira fração como cinco onze avos, a segunda como sete quinze avos e a terceira como vinte e quatro quarenta e cinco avos.", ["Outros denominadores: use *avos*.", "Ex.: cinco onze *avos*."], "f2_avos", ["existem também as frações", "a primeira fração tem", "a segunda tem", "a terceira, tem", "a primeira fração como", "onze avos, a segunda", "quinze avos e a terceira"]),
 ], q: [],
},
/* Cena 3 — Fração como razão (revisada pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Fração como razão", m: "c03", bn: "EF06MA07",
 n: [
  ST("EF06MA07", "Fração como razão", "Vamos analisar uma outra ideia da fração. No próximo exemplo, a fração será utilizada para representar uma razão entre duas quantidades. Observe: Em um aquário há 9 peixes, e 4 deles são dourados. Dizemos que 4 em 9 peixes são dourados ou que {4/9} dos peixes são dourados. Nessa ideia, a fração compara uma quantidade com o total de elementos.", ["*4 em 9* peixes são dourados.", "*{4/9}* dos peixes são dourados."], "f3_aqua", ["em um aquário há", "4 deles são dourados", "ou que {4/9}"], { r: RQ("Aplicar",
     "No mesmo aquário, qual fração representa os peixes que não são dourados, em relação ao total de peixes?",
     ["{5/9}", "{4/5}", "{5/4}"],
     0,
     [["Isso mesmo! | O aquário tem 9 peixes, sendo 4 dourados e 5 não dourados. | Então, comparando a quantidade de peixes não dourados com o total de peixes tem-se que 5 peixes de um total de 9 peixes, não são dourados. | Assim: 5 em 9 peixes não são dourados ou {5/9} dos peixes não são dourados.", "f3_ok", [0, "4 dourados e 5 não", "assim: 5 em 9 peixes"], "Isso mesmo! O aquário tem 9 peixes, sendo 4 dourados e 5 não dourados. Então, comparando a quantidade de peixes não dourados com o total de peixes tem-se que 5 peixes de um total de 9 peixes, não são dourados. Assim: 5 em 9 peixes não são dourados, ou seja, {5/9} dos peixes não são dourados."], ["Quase! | A fração {4/5} compara os peixes dourados com os não dourados. | A pergunta pede para comparar com o total de peixes, que é 9. | Tente outra opção.", "f3_hb", [0, 0, "a pergunta"]], ["Não é isso! | Devemos comparar a quantidade de peixes que não são dourados com o total de peixes. | A razão apresentada tem denominador 4, que não é o total de peixes. | Tente outra opção.", "f3_hc", [0, 0, "denominador 4, que não"]]],
     "f3_q", [0, "não são dourados"]) }),
  ST("EF06MA07 · EF06MA30", "Chance", "Agora, vamos aplicar essa ideia em uma outra situação. Nesse exemplo, a fração é usada para o cálculo de probabilidade que corresponde à razão entre o número de resultados favoráveis e o total de resultados possíveis para ocorrer um acontecimento. Por exemplo, a roleta mostrada na figura foi dividida em 10 setores iguais sendo que 3 deles são amarelos. Ao girar a roleta, a chance ou a probabilidade de parar em um setor amarelo é de 3 em 10, ou seja, {3/10}.", ["Probabilidade de parar em um setor amarelo: *3 em 10* ou {3/10}."], "f3_rol", ["por exemplo, a roleta", "10 setores iguais sendo", "ao girar a roleta, a chance", "ou seja"]),
 ], q: [],
},
/* Cena 4 — Fração de uma quantidade (revisada pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Fração de uma quantidade", m: "c04", bn: "EF06MA09",
 n: [
  ST("EF06MA09", "Fração como operador", "A fração também pode ser utilizada para calcular uma parte de determinada quantidade. Nesses casos ela funciona como um operador que transforma ou calcula uma parte de um valor. Observe o seguinte exemplo. Mariana tem uma caixa com 18 lápis de cor e vai emprestar {1/3} deles para a Mila. Para calcular quantos lápis serão emprestados para a Mila, devemos calcular {1/3} de 18. Assim, como o denominador da fração é 3, separamos os 18 lápis em 3 grupos iguais: 18 dividido por 3 é igual a 6, ou seja, há 3 grupos com 6 lápis. Depois, como o numerador da fração é 1, separamos 1 desses grupos. Assim, {1/3} de 18 lápis é igual a 6 lápis.", ["*{1/3} de 18* = ?", "Resultado: 6 lápis verdes."], "f4_lapis", ["mariana tem uma caixa", "para a mila, devemos", ", separamos os 18 lápis em 3 grupos", "depois, como o numerador da fração", "separamos 1 desses grupos", "assim, {1/3} de 18 lápis"], { tdl: [30.0, 30.0] }),
  ST("EF06MA09", "Numerador maior que 1", "Vamos analisar mais uma situação. Uma playlist tem 24 músicas, e {5/6} delas são de rock. Vamos determinar quantas músicas são de rock. Primeiro, como o denominador da fração é 6, dividimos 24 por 6, que é igual a 4. Depois, como o numerador da fração é 5, pegamos 5 desses grupos. A quantidade de músicas desses 5 grupos pode ser calculada fazendo o produto da quantidade de grupos, que é 5, pela quantidade de música em cada grupo, que é 4. Assim, em 5 grupos temos 20 músicas. Então, concluímos que {5/6} de 24 músicas é igual a 20 músicas.", ["1º: *divida* pelo denominador.", "2º: *multiplique* pelo numerador."], "f4_play", ["uma playlist tem 24", "dividimos 24 por 6", "pegamos 5 desses grupos", "então, concluímos"], { v: ["{5/6} das músicas são de rock", "24 ÷ 6 = 4", "4 × 5 = 20"], vq: ["e {5/6} delas são de rock", "dividimos 24 por 6", "assim, em 5 grupos"], vc: ["bg-emerald-600", "bg-sky-600", "bg-pink-500"], tdl: [0, 5.0], r: RQ("Analisar",
     "Um professor pediu aos alunos que calculassem {3/5} de uma caixa contendo 40 lápis. Analisando o funcionamento da fração como um operador nessa situação, qual das opções abaixo diferencia o papel do denominador e do numerador?",
     ["O denominador (5) indica a quantidade de lápis que será retirada da caixa, enquanto o numerador (3) representa o número de grupos em que o total deve ser dividido.", "O denominador (5) determina em quantas partes iguais o total de 40 lápis deve ser dividido, enquanto o numerador (3) indica quantas dessas partes serão selecionadas para compor o resultado.", "O denominador (5) funciona como um fator de multiplicação para aumentar a quantidade inicial, enquanto o numerador (3) atua como o divisor para reduzir o valor obtido."],
     1,
     [["Não é isso. | Esta alternativa inverte os papéis dos termos da fração. | O denominador não representa a quantidade final retirada. | Tente outra opção.", "f4_ha", [0], "Não é isso. O denominador não representa a quantidade final retirada. Tente outra opção."], ["Isso mesmo! | O denominador (5) define em quantas partes iguais o todo (40) será dividido, e o numerador (3) determina quantas partes serão consideradas.", "f4_ok", [0, "e o numerador"], "Isso mesmo! O denominador define em quantas partes iguais o todo será dividido, e o numerador determina quantas partes serão consideradas."], ["Não é isso. | Esta alternativa inverte os papéis dos termos da fração. | Tente outra opção.", "f4_hc", [0, "esta alternativa"]]],
     "f4_q", [0, "operador nessa situação", "qual das opções"]) }),
  ST("EF06MA09", "Com a calculadora", "Vamos analisar mais uma situação. Em um show, 1350 ingressos foram colocados à venda, e {7/9} deles já foram vendidos. Podemos utilizar uma calculadora para determinar a quantidade de ingressos vendidos. Na calculadora, digitamos 1350 dividido por 9, e obtemos 150. Depois, multiplicamos o resultado por 7 e obtemos 1050. Então, foram vendidos 1050 ingressos.", ["Calculadora:", "1350 ÷ 9 = 150", "150 × 7 = 1050.", "*{7/9} de 1350 = 1050*."], "f4_calc", ["em um show", "dividido por 9", "multiplicamos o resultado", "então"], { tdl: [0, 7.0, 7.0, 7.0] }),
 ], q: [],
},
/* Cena 5 — Fração como divisão (revisada pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Fração como divisão", m: "c05", bn: "EF06MA07",
 n: [
  ST("EF06MA07", "Fração como quociente (divisão)", "Agora, vamos analisar outra ideia associada às frações: a de quociente entre números naturais. Observe a seguinte situação. Três tortas iguais serão repartidas igualmente entre 4 amigos. Qual fração das tortas cada amigo vai receber? Primeiro, dividimos cada torta em 4 partes iguais, pois elas serão repartidas entre 4 amigos. Assim, cada amigo recebe 1 pedaço de cada torta, ou seja, 1/4 de cada torta. Como são 3 tortas, cada amigo recebe 3 pedaços de 1/4 de torta. Portanto, cada amigo recebe 3/4 de torta. A fração 3/4 representa o quociente de 3 por 4.", ["Cada amigo: 3 pedaços de {1/4}.", "*3 ÷ 4 = {3/4}* de torta."], "f5_tortas", ["três tortas iguais", "dividimos as tortas em 4", "cada amigo recebe 3 ", "pedaços de {1/4} de torta", "torta. assim,", "cada amigo recebe {3/4}", "é uma representação,"], { tdl: [25.0, 25.0], r: RQ("Aplicar",
     "Dois sanduíches iguais serão repartidos igualmente entre 3 pessoas. Analise a situação e verifique que parte de um sanduíche cada pessoa vai receber.",
     ["{3/2} de sanduíche.", "{1/3} de sanduíche.", "{2/3} de sanduíche."],
     2,
     [["Não é isso. | {3/2} é uma fração que representa a situação de 3 sanduíches repartidos para 2 pessoas. | Tente outra opção.", "f5_ha", [0, "é uma fração que representa"]], ["Ainda não. | {1/3} é uma fração que representa a situação de 1 sanduíche repartido entre 3 pessoas. | Tente outra opção.", "f5_hb", [0, "uma fração que representa"]], ["Isso mesmo! | Nessa situação, cada sanduíche é dividido em 3 partes iguais e cada pessoa recebe 1 parte de cada sanduíche. | Assim, cada pessoa recebe 2 partes de {1/3}. | Portanto, 2 dividido por 3 é igual a {2/3}.", "f5_ok", [0, "cada pessoa recebe", "portanto"], "Isso mesmo! Nessa situação, cada sanduíche é dividido em 3 partes iguais e cada pessoa recebe 1 parte de cada sanduíche. Assim, cada pessoa recebe 2 partes de {1/3}. Portanto, 2 dividido por 3 corresponde a {2/3}."]],
     "f5_q", [0]) }),
  ST("EF06MA07", "Divisões exatas", "Quando trabalhamos frações associadas a ideia de quociente entre números naturais, a fração também pode representar uma divisão exata. Observe a seguinte situação. Uma corda de 15 metros foi cortada em 5 pedaços iguais. O comprimento de cada pedaço pode ser representado pela fração quinze quintos, que é igual a 3. Assim, {15/5} é igual ao número natural 3. Portanto, cada pedaço tem 3 metros de comprimento.", ["{15/5} = 15 ÷ 5 = 3.", "A fração indica uma *divisão*."], "f5_corda", ["uma corda de 15", "5 pedaços iguais", "quinze quintos, que é igual", "assim, {15/5}"]),
 ], q: [],
},
/* Cena 6 — Tipos de frações e número misto (revisada pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Tipos de frações e número misto", m: "c06", bn: "EF06MA07",
 n: [
  ST("EF06MA07", "Fração própria", "Agora, vamos estudar alguns tipos de frações. Para isso, precisamos analisar o numerador e o denominador das frações. Observe a fração {2/5}, que representa 2 partes de um todo dividido em 5 partes iguais. Como o numerador é menor que o denominador, essa fração é chamada de fração própria. Assim, a fração {2/5} é uma fração própria.", ["Fração *Própria*: numerador menor que o denominador.", "A fração própria é *menor que 1 inteiro*."], "f6_prop", [0, "observe a fração {2/5}", "como o numerador é menor", "assim, a fração", "assim, a fração"]),
  ST("EF06MA07", "Frações impróprias e aparentes", "Quando o numerador é maior ou igual ao denominador, a fração é chamada de fração imprópria. Observe que na fração {7/4}, o numerador é 7 e o denominador é 4. Assim, como 7 é maior que 4, a fração {7/4} é uma fração imprópria. Agora, observe a fração {12/4}. Como o numerador é maior que o denominador, essa fração é imprópria. Mas observe que o numerador é múltiplo do denominador, ou seja, a fração representa um número natural. Esse tipo de fração é um caso especial de fração imprópria chamada de fração aparente.", ["*Imprópria*: numerador ≥ denominador.", "*Aparente*: representa um número natural."], "f6_impr", [0, "assim, como 7 é", "agora, observe a fração {12/4}", "a fração representa um número", "esse tipo de fração é um"], { r: RQ("Analisar",
     "Durante uma revisão de matemática, a professora escreveu no quadro a seguinte afirmação: \"Nem toda fração imprópria é necessariamente uma fração aparente.\" Para avaliar a veracidade dessa frase com base nas propriedades numéricas das frações, qual das justificativas abaixo está correta?",
     ["A afirmação está correta porque, embora ambas tenham o numerador maior ou igual ao denominador, a fração aparente exige que o numerador seja um múltiplo exato do denominador, o que não acontece em todas as frações impróprias.", "A afirmação está incorreta, pois toda fração que tem o numerador maior que o denominador resulta obrigatoriamente em uma divisão exata, sendo sempre aparente.", "A afirmação está correta porque as frações impróprias representam valores menores que um inteiro, enquanto as frações aparentes representam valores exatamente iguais a zero."],
     0,
     [["Isso mesmo! | Toda fração aparente também é classificada como fração imprópria, pois o numerador é maior ou igual ao denominador, como na fração {8/4} = 2, mas o inverso não é verdadeiro, ou seja, nem toda fração imprópria é uma fração aparente, como na fração {7/4}, em que o 7 não é um múltiplo de 4, portanto, a divisão não resulta em um número natural.", "f6_ok", ["como na fração 8 quartos", "como na fração 7 quartos"], "Isso mesmo! Toda fração aparente também é classificada como fração imprópria, pois o numerador é maior ou igual ao denominador, como na fração 8 quartos que é igual a 2, mas o inverso não é verdadeiro, ou seja, nem toda fração imprópria é uma fração aparente, como na fração 7 quartos, em que o 7 não é um múltiplo de 4, portanto, a divisão não resulta em um número inteiro."], ["Ainda não. | Esta justificativa faz uma generalização falsa. | Ter o numerador maior que o denominador define uma fração imprópria, mas não garante que a divisão seja exata e que resulte em um número natural. | Por exemplo, a fração {5/2} é uma fração imprópria, pois a divisão de 5 por 2 não é exata e por isso, não é uma fração aparente.", "f6_hb", ["não garante", "mas não é uma fração aparente", "5 meios é uma fração imprópria"], "Ainda não. Esta justificativa faz uma generalização falsa. Ter o numerador maior que o denominador define uma fração imprópria, mas não garante que a divisão seja exata e que resulte em um número natural. Por exemplo, a fração 5 meios é uma fração imprópria, mas não é uma fração aparente."], ["Ainda não. | Essa afirmação apresenta definições equivocadas. | Frações que representam valores menores que um inteiro são as frações próprias, e frações aparentes representam números naturais, e não apenas o zero.", "f6_hc", [0, "e frações aparentes"]]],
     "f6_q", [0]) }),
  ST("EF06MA07", "Número misto", "Uma fração imprópria que não é aparente pode ser escrita como número misto. Por exemplo, a fração {17/5} é uma fração imprópria pois o numerador é maior que o denominador, mas não é uma fração aparente pois 17 não é um múltiplo de 5. Podemos representar geometricamente essa fração da seguinte forma: dividimos 4 inteiros em 5 partes iguais cada um e, em seguida, destacamos 17 partes. Observe que essas 17 partes representam 3 inteiros mais {2/5} de um inteiro. Assim, formamos o número misto 3 e {2/5}. Podemos obter esse número misto de uma outra forma. Dividindo 17 por 5, obtemos quociente 3 e resto 2. O quociente 3 indica que essa fração é formada por 3 inteiros mais {2/5}, em que o 2 é o resto e o 5 é o divisor da divisão. Lemos esse número como três inteiros e dois quintos.", ["{17/5}: 17 ÷ 5 → *quociente 3, resto 2*.", "Número misto: *3{2/5}*."], "f6_misto", ["por exemplo, a fração {17/5} é uma", "podemos representar geometricamente", "observe que essas 17 partes representam 3 inteiros", "dividindo 17 por 5", "é formada por 3 inteiros mais"]),
 ], q: [],
},
/* Cena 7 — Frações equivalentes (revisada pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Frações equivalentes", m: "c07", bn: "EF06MA07",
 n: [
  ST("EF06MA07", "Mesma parte, frações diferentes", "Frações equivalentes. Observe três faixas de mesmo tamanho. A primeira faixa foi dividida em 3 partes iguais e 2 dessas partes foram destacadas. A fração que representa a parte destacada é {2/3}. A segunda faixa foi dividida em 6 partes iguais e 4 dessas partes foram destacadas. A fração que representa a parte destacada é {4/6}. A terceira faixa foi dividida em 12 partes iguais e 8 dessas partes foram destacadas. A fração que representa a parte destacada é {8/12}. Como as partes destacadas têm o mesmo tamanho, essas frações são frações equivalentes.", ["{2/3}, {4/6} e {8/12}: *mesma parte*.", "São frações *equivalentes*."], "f7_tiras", ["observe três faixas de", "3 partes iguais e 2 dessas partes foram", "partes foram destacadas", "destacada é {2/3}. a segunda", "em 6 partes iguais e", " 4 dessas partes", "a terceira faixa foi", "iguais e 8 dessas", "8 dessas partes foram destacadas", "representa a parte destacada é {8/12}", "como as partes destacadas têm o mesmo tamanho"]),
  ST("EF06MA07", "Multiplicando os termos", "Podemos obter frações equivalentes multiplicando ou dividindo o numerador e o denominador pelo mesmo número natural diferente de zero. Por exemplo, multiplicando os termos da fração {3/5} por 2, obtemos {6/10}. Multiplicando os dois termos por 3, obtemos {9/15}. Assim, as frações {3/5}, {6/10} e {9/15} são frações equivalentes.", ["{3/5}, {6/10} e {9/15} são frações *equivalentes*.", "{3/5} = {6/10} = {9/15}"], "f7_mult", [0, "multiplicando os termos da fração", "multiplicando os dois termos por 3", "assim, as frações"], { tdl: [0, 10.0], r: RQ("Avaliar",
     "Durante uma atividade, um aluno afirmou que a fração {6/10} é equivalente a fração {2/5}, justificando que multiplicou o numerador por 3 e o denominador por 2. Como você avalia esse procedimento?",
     ["O procedimento está correto porque qualquer multiplicação aplicada aos termos de uma fração gera automaticamente uma fração equivalente, desde que os resultados sejam números pares.", "O procedimento está incorreto porque, ao usar fatores diferentes (3 e 2), a proporção original foi desfeita; para obter uma fração equivalente válida, ambos os termos deveriam ser multiplicados pelo mesmo fator.", "O procedimento está incorreto porque frações equivalentes só podem ser obtidas por meio da divisão, nunca pela multiplicação dos termos da fração original."],
     1,
     [["Não é bem isso. | Não basta apenas multiplicar os números para criar uma fração equivalente, nem importa se o resultado dá um número par. | Quando você multiplica o numerador e o denominador por números diferentes, você acaba mudando o tamanho da parte que a fração representa. | Tente outra opção.", "f7_h", [0, "quando você multiplica"]], ["Isso mesmo! | Para que duas frações sejam equivalentes, a proporção entre as partes precisa continuar exatamente a mesma. | Isso só acontece quando multiplicamos (ou dividimos) o numerador e o denominador pelo mesmo número.", "f7_ok", [0, "para que duas frações sejam", "isso só acontece"]], ["Não é bem isso. | Nós podemos determinar frações equivalentes tanto dividindo quanto multiplicando a fração original. | O segredo é que, seja qual for a operação escolhida, o número usado no numerador e no denominador devem ser o mesmo. | Tente outra opção.", "f7_h", [0, "nós podemos determinar frações equivalentes tanto dividindo quanto multiplicando"]]],
     "f7_q", ["durante uma atividade", "é equivalente a fração", "justificando que multiplicou o numerador", "numerador por 3 e o denominador"]) }),
  ST("EF06MA07", "Simplificação", "Simplificar uma fração é dividir o numerador e o denominador pelo mesmo número, obtendo uma fração equivalente com termos menores. Por exemplo, podemos simplificar a fração {18/24}, dividindo os termos por 2, obtemos {9/12}. Se dividirmos os termos da nova fração por 3, obtemos {3/4}. Como o único divisor comum de 3 e 4 é o número 1, {3/4} é uma fração irredutível.", ["Simplificar: dividir os dois termos por um mesmo número.", "{3/4} é *irredutível*."], "f7_simp", [0, "dividindo os termos por 2", "se dividirmos", "como o único"], { tdl: [0, 20.0] }),
 ], q: [],
},
/* Desafio final do arquivo 1 (revisado pelo roteiro de 09/12) */
{
 g: "6º ano", t: "Desafio final (cenas 1 a 7)", m: "desafio1", bn: "EF06MA07 · EF06MA09",
 n: [],
 q: [
  QZ("EF06MA07", "A malha foi dividida em quadradinhos iguais. Qual fração da malha está pintada de verde?",
   ["{5/7}", "{5/12}", "{7/12}"], 1,
   [["Não é isso. | A fração {5/7} compara os quadradinhos pintados com os quadradinhos não pintados. | O denominador deve ser o total de quadradinhos. | Tente outra opção.", "d1q1a", [0, 0, "o denominador"]], ["Isso mesmo! | A malha tem 12 quadradinhos iguais, e 5 estão pintados. | Dizemos que 5 quadradinhos de um total de 12 estão pintados, ou seja, {5/12} da malha estão pintados de verde.", "d1q1ok", [0, "dizemos que 5", "ou seja"]], ["Não é isso. | A fração {7/12} representa a parte que não está pintada. | A atividade pede para determinar a fração da malha que está pintada de verde. | Tente outra opção.", "d1q1c", [0, 0, "a atividade pede"]]],
   "d1q1", [0]),
  QZ("EF06MA07", "Como se lê a fração a seguir?",
   ["Nove treze.", "Nove décimos.", "Nove treze avos."], 2,
   [["Quase! | Falta uma palavra na leitura. | Tente outra opção.", "d1q2a", [0, 0, "tente outra"]], ["Não é isso. | Lemos décimos quando o denominador é 10. | O denominador desta fração é 13. | Tente outra opção.", "d1q2b", [0, 0, "o denominador desta"]], ["Isso mesmo! | O denominador 13 não tem nome próprio. | Por isso, lemos o numerador, o denominador e a palavra avos. | Assim, lemos essa fração como nove treze avos.", "d1q2ok", [0, 0, "por isso"]]],
   "d1q2", [0]),
  QZ("EF06MA07", "Em uma urna há 15 fichas sendo 4 vermelhas, 5 azuis e 6 amarelas. Sorteando uma ficha sem olhar, qual é a probabilidade de sair uma ficha azul?",
   ["{5/15}, ou seja, {1/3}", "{5/10}", "{6/15}, ou seja, {2/5}"], 0,
   [["Isso mesmo! | Há 5 fichas azuis em um total de 15. | A probabilidade é 5 em 15, ou seja, {5/15}. | Simplificando, obtemos {1/3}.", "d1q3ok", [0, 0, "há 5", "simplificando"]], ["Não é isso. | Nesse caso, o denominador deve ser o total de fichas. | Tente outra opção.", "d1q3b", [0, 0, "o denominador deve"]], ["Não é isso. | 6 corresponde à quantidade de fichas amarelas, e não à de fichas azuis. | Tente outra opção.", "d1q3c", [0, "6 corresponde"]]],
   "d1q3", [0]),
  QZ("EF06MA09", "Uma escola recebeu 120 livros novos, e {3/8} deles são de aventura. Quantos livros de aventura a escola recebeu?",
   ["40", "45", "15"], 1,
   [["Não é isso. | 40 é o resultado de 120 dividido por 3. | Para calcular {3/8} de 120, primeiro divida 120 pelo denominador e, em seguida, multiplique o resultado pelo numerador. | Tente outra opção.", "d1q4a", [0, 0, "para calcular"]], ["Isso mesmo! | Para calcular {3/8} de 120, primeiro dividimos 120 pelo denominador. | 120 dividido por 8 é igual a 15. | Em seguida, multiplique o resultado pelo numerador. | 15 vezes 3 é igual a 45. | Então, a escola recebeu 45 livros de aventura.", "d1q4ok", [0, "120 dividido por 8", "15 vezes 3", "então"]], ["Não é isso. | 15 corresponde a {1/8} de 120. | Queremos {3/8} de 120. | Tente outra opção.", "d1q4c", [0, 0, "queremos"]]],
   "d1q4", [0]),
  QZ("EF06MA07", "Quatro barras de cereal iguais foram repartidas igualmente entre 5 crianças. Qual parte de uma barra cada criança recebeu?",
   ["{5/4} de barra", "{1/5} de barra", "{4/5} de barra"], 2,
   [["Não é isso. | {5/4} é a representação de uma divisão de 5 barras para 4 crianças. | Tente outra opção.", "d1q5a", [0]], ["Não é isso. | {1/5} é a parte correspondente que cada criança recebe de uma única barra. | Entretanto, cada criança recebe 1 parte de cada uma das 4 barras. | Tente outra opção.", "d1q5b", [0, "cada criança"]], ["Isso mesmo! | Cada barra é dividida em 5 partes iguais. | Cada criança recebe 1 parte de cada barra: 4 partes de {1/5}. | Então, 4 dividido por 5 é igual a {4/5} de barra.", "d1q5ok", [0, "cada criança recebe", "então"]]],
   "d1q5", [0]),
  QZ("EF06MA07", "Qual das frações abaixo é uma fração aparente?",
   ["{18/6}", "{6/18}", "{19/6}"], 0,
   [["Isso mesmo! | 18 dividido por 6 é igual a 3, com resto zero. | Logo, é uma divisão exata. | Como a fração {18/6} representa o número natural 3, ela é uma fração aparente. | Já a fração {6/18} é uma fração própria, e a fração {19/6} é uma fração imprópria, mas não é aparente.", "d1q6ok", [0, "já a fração {6/18}", "e a fração {19/6}"]], ["Não é isso. | Em {6/18}, o numerador é menor que o denominador logo, é uma fração própria. | Uma fração aparente é uma fração imprópria e o numerador é múltiplo do denominador. | Tente outra opção.", "d1q6b", [0, "uma fração aparente"], "Não é isso. Na fração {6/18}, o numerador é menor que o denominador logo, é uma fração própria. Uma fração aparente é uma fração imprópria e o numerador é múltiplo do denominador. Tente outra opção."], ["Não é isso. | 19 dividido por 6 dá 3 com resto 1. | Logo, a divisão não é exata. | {19/6} é imprópria, mas não é aparente. | Tente outra opção.", "d1q6c", [0, "é imprópria"]]],
   "d1q6", [0, 0, 0]),
  QZ("EF06MA07", "Qual número misto representa a fração {23/4}?",
   ["4{3/4}", "5{3/4}", "3{5/4}"], 1,
   [["Não é isso. | A fração {23/4} pode ser representada geometricamente com 6 inteiros e cada um dividido em 4 partes iguais, e em seguida, destacando 23 partes. | Observe que estão pintados 5 inteiros e {3/4} de um inteiro. | Tente outra opção.", "d1q7a", [0, "observe que estão pintados"], "Não é isso. A fração {23/4} pode ser representada geometricamente utilizando 6 inteiros e cada um dividido em 4 partes iguais. Em seguida, destacamos 23 partes. Observe que estão pintados 5 inteiros e {3/4} de um inteiro. Tente outra opção."], ["Isso mesmo! | 23 dividido por 4 dá quociente 5 e resto 3. | São 5 inteiros e mais {3/4}. | Então, {23/4} é igual a 5{3/4}.", "d1q7ok", [0, "então", "é igual a 5"], "Isso mesmo! 23 dividido por 4 dá quociente 5 e resto 3. Então, {23/4} é igual a 5{3/4}."], ["Não é isso. | Em um número misto, a parte fracionária deve ser menor que 1, e {5/4} é maior que 1. | Divida 23 por 4 e observe o quociente e o resto. | Tente outra opção.", "d1q7c", [0, "divida"]]],
   "d1q7", [0]),
  QZ("EF06MA07", "Qual das frações abaixo é equivalente a {4/7}?",
   ["{6/9}", "{8/7}", "{12/21}"], 2,
   [["Não é isso. | {6/9} foi obtida adicionando 2 aos dois termos, e adicionar não gera frações equivalentes. | Multiplique os dois termos pelo mesmo número. | Tente outra opção.", "d1q8a", [0, "multiplique"]], ["Não é isso. | Em {8/7}, só o numerador foi multiplicado por 2. | Para obter uma fração equivalente, os dois termos devem ser multiplicados pelo mesmo número. | Tente outra opção.", "d1q8b", [0, "os dois termos"]], ["Isso mesmo! | Multiplicando o numerador e o denominador de {4/7} por 3, obtemos {12/21}. | Por isso, {4/7} e {12/21} são frações equivalentes.", "d1q8ok", [0, "por isso"]]],
   "d1q8", [0]),
  QZ("EF06MA07", "Qual é a forma irredutível da fração {35/50}?",
   ["{7/10}", "{14/20}", "{5/7}"], 0,
   [["Isso mesmo! | 35 e 50 são divisíveis por 5. | Dividindo os dois termos por 5, obtemos {7/10}. | Como 7 e 10 só têm o 1 como divisor comum, {7/10} é irredutível.", "d1q9ok", [0, "dividindo os dois termos", "como 7 e 10"]], ["Quase! | {14/20} é uma fração equivalente a {35/50}, mas ainda pode ser simplificada. | Tente outra opção.", "d1q9b", [0, "mas ainda pode"]], ["Não é isso. | Para obter {5/7}, os termos da fração {35/50} foram divididos por números diferentes. | Divida o numerador e o denominador pelo mesmo número. | Tente outra opção.", "d1q9c", [0, "divida o numerador"]]],
   "d1q9", [0]),
 ],
},
/* Cena 8 — Reta numérica e forma decimal */
{
 g: "6º ano", t: "Reta numérica e forma decimal", m: "c08", bn: "EF06MA08",
 n: [
  ST("EF06MA08", "Frações na reta numérica",
   "Na reta numérica, dividimos cada inteiro em partes iguais, de acordo com o denominador. Para localizar {3/5}, dividimos o intervalo de 0 a 1 em 5 partes e contamos 3. Para {7/5}, passamos do 1 e contamos mais 2 partes: {7/5} é o mesmo que 1{2/5}.",
   ["Denominador → partes de cada inteiro.", "{7/5} = *1{2/5}* (depois do 1)."],
   "f8_reta", [0, "para localizar", "para {7/5}"]),
  ST("EF06MA08", "Frações decimais na forma decimal",
   "As frações decimais podem ser escritas na forma decimal. {7/10} é igual a 0,7. {35/100} é igual a 0,35. {125/1000} é igual a 0,125. Repare: a quantidade de casas depois da vírgula é igual à quantidade de zeros do denominador.",
   ["Fração decimal ⟷ *número decimal*.", "Zeros do denominador = *casas decimais*."],
   "f8_dec", ["{7/10}", "{35/100}", "{125/1000}", "repare"],
   { r: RQ("Analisar",
     "Analise a reta numérica, dividida em décimos. Qual ponto representa o número 0,4, que é igual a {2/5}?",
     ["O ponto A.", "O ponto B.", "O ponto C."],
     2,
     [["Ainda não. | O ponto A está em 2 décimos, ou seja, 0,2. | Lembre que {2/5} é igual a {4/10}: são 4 décimos. | Tente outra opção.", "f8_ha", [0, "o ponto a", "lembre"]],
      ["Ainda não. | O ponto B está em 7 décimos, ou seja, 0,7. | Lembre que {2/5} é igual a {4/10}: são 4 décimos. | Tente outra opção.", "f8_hb", [0, "o ponto b", "lembre"]],
      ["Isso mesmo! | Multiplicando os termos de {2/5} por 2, obtemos {4/10}. | {4/10} é igual a 0,4: contamos 4 décimos a partir do zero. | Chegamos ao ponto C.", "f8_ok", [0, "contamos 4", "chegamos"]]],
     "f8_q", [0]) }),
  ST("EF06MA08", "Da fração ao decimal pela divisão",
   "Toda fração também indica uma divisão do numerador pelo denominador. Assim, {4/5} é igual a 4 dividido por 5, que dá 0,8. Também podemos usar uma fração equivalente decimal: {4/5} é igual a {8/10}, ou seja, 0,8. Na reta numérica, {4/5} e 0,8 ocupam o mesmo ponto.",
   ["{4/5} = *4 ÷ 5* = 0,8.", "Mesmo ponto na *reta numérica*."],
   "f8_div", [0, "assim, {4/5}", "na reta numérica", "também podemos"]),
 ], q: [],
},
/* Cena 9 — Comparação de frações */
{
 g: "6º ano", t: "Comparação de frações", m: "c09", bn: "EF06MA07",
 n: [
  ST("EF06MA07", "Mesmo denominador",
   "Para comparar frações com o mesmo denominador, observamos que as partes têm o mesmo tamanho. Então, é maior a fração que tem o maior numerador. Por exemplo, {5/7} é maior que {3/7}.",
   ["Mesmo denominador: compare os *numeradores*.", "{3/7} < {5/7}"],
   "f9_den", [0, "então, é maior", "por exemplo"]),
  ST("EF06MA07", "Mesmo numerador",
   "Quando os numeradores são iguais, comparamos o tamanho das partes. Quanto maior o denominador, menores são as partes. Assim, {2/3} é maior que {2/5}, pois um terço é maior que um quinto.",
   ["Mesmo numerador: denominador maior, *partes menores*.", "{2/3} > {2/5}"],
   "f9_num", [0, "quanto maior", "assim"],
   { r: RQ("Avaliar",
     "Ana comeu {3/8} de uma torta, e Léo comeu {3/5} de outra torta do mesmo tamanho. Léo disse: comemos a mesma quantidade, pois os numeradores são iguais. Avalie a fala de Léo.",
     ["Léo está errado: {3/5} é maior, pois quintos são maiores que oitavos.",
      "Léo está certo, pois os dois comeram 3 pedaços.",
      "Léo está errado: {3/8} é maior, pois 8 é maior que 5."],
     0,
     [["Isso mesmo! | Os numeradores são iguais, então comparamos o tamanho dos pedaços. | A torta de Léo foi dividida em menos partes, e por isso cada pedaço é maior. | Então, {3/5} é maior que {3/8}.", "f9_ok", [0, "a torta de léo", "então"]],
      ["Ainda não. | Os dois comeram 3 pedaços, mas os pedaços têm tamanhos diferentes. | Observe as tortas: os pedaços têm o mesmo tamanho? | Tente outra opção.", "f9_hb", [0, "observe"]],
      ["Ainda não. | Quanto maior o denominador, menores são as partes. | Oitavos são menores que quintos. | Tente outra opção.", "f9_hc", [0, "oitavos"]]],
     "f9_q", [0]) }),
  ST("EF06MA07", "Denominadores diferentes",
   "Se os numeradores e os denominadores forem diferentes, escrevemos frações equivalentes com o mesmo denominador. Para comparar {3/4} e {5/6}, usamos o denominador 12: {3/4} é igual a {9/12}, e {5/6} é igual a {10/12}. Como 10 é maior que 9, {5/6} é maior que {3/4}.",
   ["Use *frações equivalentes* com mesmo denominador.", "{9/12} < {10/12} → *{3/4} < {5/6}*"],
   "f9_dif", [0, "{3/4} é igual a {9/12}", "e {5/6} é igual"],
   { v: ["{3/4} < {5/6}"], vq: ["como 10"], vc: ["bg-emerald-600"] }),
 ], q: [],
},
/* Cena 10 — Adição e subtração */
{
 g: "6º ano", t: "Adição e subtração de frações", m: "c10", bn: "EF06MA10",
 n: [
  ST("EF06MA10", "Adição com denominadores iguais",
   "Em uma trilha, um grupo caminhou {2/9} do percurso pela manhã e {5/9} à tarde. Como os denominadores são iguais, somamos os numeradores e mantemos o denominador: {2/9} mais {5/9} é igual a {7/9}. Ainda faltam {2/9} do percurso.",
   ["Some os *numeradores*.", "Mantenha o *denominador*.", "{2/9} + {5/9} = {7/9}"],
   "f10_trilha", [0, "do percurso pela manhã", "à tarde", "ainda faltam"]),
  ST("EF06MA10", "Subtração com denominadores iguais",
   "A bateria de um celular estava com {7/8} da carga. Durante um jogo, foram gastos {3/8} da carga. Restaram {7/8} menos {3/8}, que é igual a {4/8}, ou seja, metade da carga: {1/2}.",
   ["Subtraia os *numeradores*.", "{7/8} − {3/8} = {4/8} = *{1/2}*"],
   "f10_bat", [0, "foram gastos", "restaram"],
   { r: RQ("Analisar",
     "Gabi calculou {1/5} mais {2/5} e obteve {3/10}. Analise o cálculo de Gabi.",
     ["Está correto, pois ela somou os numeradores e os denominadores.",
      "Está errado: os quintos não mudam de tamanho, e o resultado correto é {3/5}.",
      "Está errado: o resultado correto é {2/25}, multiplicando os termos."],
     1,
     [["Ainda não. | Compare as faixas: {1/5} mais {2/5} ocupa 3 quintos. | {3/10} é bem menor que isso. | Tente outra opção.", "f10_ha", [0, "{3/10} é bem", "tente"]],
      ["Isso mesmo! | Somamos 1 quinto com 2 quintos: o tamanho das partes continua o mesmo. | Por isso, somamos só os numeradores. | {1/5} mais {2/5} é igual a {3/5}.", "f10_ok", [0, "por isso", "{1/5} mais"]],
      ["Ainda não. | Na adição de frações não multiplicamos os termos. | Quintos mais quintos dão quintos. | Tente outra opção.", "f10_hc", [0, "quintos mais"]]],
     "f10_q", [0, "analise"]) }),
  ST("EF06MA10", "Adição com denominadores diferentes",
   "Em uma receita de waffle, usamos {1/2} de xícara de leite e {1/3} de xícara de água. Para somar, escrevemos frações equivalentes com o mesmo denominador, 6: {1/2} é igual a {3/6}, e {1/3} é igual a {2/6}. Então, {3/6} mais {2/6} é igual a {5/6} de xícara.",
   ["Denominadores diferentes: use *equivalentes*.", "{1/2} + {1/3} = {3/6} + {2/6} = *{5/6}*"],
   "f10_waffle", [0, "{1/2} é igual a {3/6}", "então"]),
  ST("EF06MA10", "Subtração com denominadores diferentes",
   "Uma fita de cetim mede {5/6} de metro. Foram cortados {1/4} de metro para fazer um laço. Usando o denominador 12, temos {10/12} menos {3/12}, que é igual a {7/12}. Sobraram {7/12} de metro de fita.",
   ["{5/6} − {1/4} = {10/12} − {3/12}", "Sobraram *{7/12}* de metro."],
   "f10_fita", [0, "usando o denominador 12", "sobraram"]),
 ], q: [],
},
/* Cena 11 — Ampliação e redução */
{
 g: "6º ano", t: "Frações em ampliação e redução", m: "c11", bn: "EF06MA09",
 n: [
  ST("EF06MA09", "Reduzindo com uma fração",
   "Em uma malha quadriculada, um retângulo mede 8 quadradinhos de comprimento e 6 de largura. Para reduzi-lo, multiplicamos as medidas por {1/2}: {1/2} de 8 é 4, e {1/2} de 6 é 3. O novo retângulo mede 4 por 3. É uma redução que mantém a mesma forma.",
   ["Medidas × {1/2} → *redução*.", "8 × 6 vira *4 × 3*."],
   "f11_red", [0, "para reduzi-lo", "{1/2} de 8 é 4"],
   { r: RQ("Avaliar",
     "Dani propôs multiplicar todas as medidas de uma figura por {3/2}. Avalie: a nova figura será uma ampliação ou uma redução?",
     ["Redução, pois toda multiplicação por fração diminui as medidas.",
      "Nem uma nem outra, pois a figura ficará igual.",
      "Ampliação, pois {3/2} é maior que 1 inteiro."],
     2,
     [["Não é bem isso. | Multiplicar por {1/2} diminui as medidas, porque {1/2} é menor que 1. | Calcule {3/2} de 8 e compare com 8. | Tente outra opção.", "f11_ha", [0, "calcule"]],
      ["Não é bem isso. | A figura só fica igual quando multiplicamos as medidas por 1. | {3/2} é igual a 1? | Tente outra opção.", "f11_hb", [0, "{3/2} é igual"]],
      ["Isso mesmo! | {3/2} é igual a 1{1/2}, maior que 1 inteiro. | Por exemplo, {3/2} de 8 é 12, um valor maior que 8. | As medidas aumentam: é uma ampliação.", "f11_ok", [0, "por exemplo", "as medidas"]]],
     "f11_q", [0, "avalie"]) }),
  ST("EF06MA09", "Ampliando com uma fração",
   "Quando multiplicamos as medidas por uma fração maior que 1, obtemos uma ampliação. Um retângulo de 4 por 2 quadradinhos, multiplicado por {3/2}, passa a medir 6 por 3, pois {3/2} de 4 é 6, e {3/2} de 2 é 3. Fração menor que 1 reduz; fração maior que 1 amplia.",
   ["Fração *menor que 1*: reduz.", "Fração *maior que 1*: amplia."],
   "f11_amp", [0, "um retângulo de 4", "pois {3/2} de 4"]),
 ], q: [],
},
/* Cena 12 — Porcentagem */
{
 g: "6º ano", t: "Porcentagem", m: "c12", bn: "EF06MA08",
 n: [
  ST("EF06MA08", "Porcentagem e fração centesimal",
   "Porcentagem quer dizer por cento, ou seja, partes de 100. Em uma malha com 100 quadradinhos, 37 foram pintados: isso é 37%, que é igual a {37/100} e também a 0,37.",
   ["*%* = partes de 100.", "37% = {37/100} = *0,37*"],
   "f12_grid", [0, "37 foram pintados", "isso é"],
   { r: RQ("Analisar",
     "Em uma pesquisa, 50% dos estudantes preferem esportes. Analise: qual fração irredutível representa essa porcentagem?",
     ["{1/2}", "{50/10}", "{1/50}"],
     0,
     [["Isso mesmo! | 50% é igual a {50/100}. | Dividindo os dois termos por 50, obtemos {1/2}. | Metade dos estudantes prefere esportes.", "f12_ok", [0, "dividindo", "metade"]],
      ["Ainda não. | {50/10} é igual a 5 inteiros! | Porcentagem sempre se relaciona com o denominador 100. | Tente outra opção.", "f12_hb", [0, "porcentagem"]],
      ["Ainda não. | {1/50} é igual a {2/100}, ou seja, 2%. | Escreva 50% como {50/100} e simplifique. | Tente outra opção.", "f12_hc", [0, "escreva"]]],
     "f12_q", [0]) }),
  ST("EF06MA09", "Porcentagem de uma quantidade",
   "Uma escola tem 360 estudantes, e 25% deles participam do coral. Como 25% é {25/100}, que é equivalente a {1/4}, calculamos {1/4} de 360: 360 dividido por 4 é igual a 90. Então, 90 estudantes participam do coral.",
   ["25% = {25/100} = *{1/4}*.", "{1/4} de 360 = *90*."],
   "f12_coral", [0, "como 25%", "calculamos", "então"],
   { v: ["10% de 360 = 36"], vq: ["então"], vc: ["bg-violet-600"] }),
 ], q: [],
},
/* Cena 13 — Desafio final */
{
 g: "6º ano", t: "Desafio final", m: "c13", bn: "EF06MA07 · EF06MA08 · EF06MA09 · EF06MA10",
 n: [],
 q: [
  QZ("EF06MA07", "O círculo foi dividido em partes iguais. Que fração do círculo não está pintada?",
   ["{3/8}", "{8/5}", "{5/8}"], 2,
   [["Não é isso. | {3/8} representa a parte pintada. | A pergunta pede a parte que não está pintada. | Tente outra opção.", "q1a", [0, "a pergunta"]],
    ["Não é isso. | {8/5} seria maior que 1 inteiro! | O denominador deve ser o total de partes do círculo: 8. | Tente outra opção.", "q1b", [0, "o denominador"]],
    ["Isso mesmo! | O círculo tem 8 partes iguais, e 3 estão pintadas. | Então, 8 menos 3 é igual a 5 partes sem pintura. | A fração é {5/8}.", "q1ok", [0, "a fração"]]],
   "q1", [0]),
  QZ("EF06MA07", "Um saquinho tem 12 bolinhas de gude: 5 azuis, 4 verdes e 3 brancas. Sorteando uma bolinha sem olhar, qual é a probabilidade de sair uma verde?",
   ["{4/12}, ou seja, {1/3}", "{4/8}", "{1/4}"], 0,
   [["Isso mesmo! | Há 4 bolinhas verdes em um total de 12. | A probabilidade é 4 em 12, ou seja, {4/12}. | Simplificando, obtemos {1/3}.", "q2a", [0, "há 4", "simplificando"]],
    ["Não é isso. | 8 é a quantidade de bolinhas que não são verdes. | Na probabilidade, o denominador é o total de bolinhas: 12. | Tente outra opção.", "q2b", [0, "na probabilidade"]],
    ["Não é isso. | 4 é a quantidade de bolinhas verdes, e não o total. | Pense em 4 em 12 e simplifique. | Tente outra opção.", "q2c", [0, "pense"]]],
   "q2", [0]),
  QZ("EF06MA09", "Uma corrida escolar teve 210 inscritos, e {3/7} deles eram do 6º ano. Quantos inscritos eram do 6º ano?",
   ["70", "90", "30"], 1,
   [["Não é isso. | 70 é o resultado de 210 dividido por 3. | Para calcular {3/7}, divida primeiro pelo denominador, 7. | Tente outra opção.", "q3a", [0, "para calcular"]],
    ["Isso mesmo! | 210 dividido por 7 é igual a 30: esse é {1/7} dos inscritos. | 30 vezes 3 é igual a 90. | Então, 90 inscritos eram do 6º ano.", "q3ok", [0, "30 vezes 3", "então"]],
    ["Não é isso. | 30 é apenas {1/7} de 210. | Queremos {3/7}: multiplique esse valor por 3. | Tente outra opção.", "q3c", [0, "queremos"]]],
   "q3", [0]),
  QZ("EF06MA09", "Qual destes problemas pode ser resolvido calculando {2/5} de 45?",
   ["Leio 2 páginas a cada 5 minutos. Em quanto tempo leio um livro de 45 páginas?",
    "Um pomar tem 45 árvores, e {2/5} delas são mangueiras. Quantas mangueiras há?",
    "Uma sala tinha 45 cadeiras. Foram retiradas 2 e depois 5. Quantas restaram?"], 1,
   [["Não é isso. | Esse problema trata de velocidade de leitura, que é outra ideia. | Procure um problema que pergunte quanto é {2/5} de 45 de alguma coisa. | Tente outra opção.", "q4a", [0, "procure"]],
    ["Isso mesmo! | O problema pede {2/5} das 45 árvores. | 45 dividido por 5 é igual a 9, e 9 vezes 2 é igual a 18. | Há 18 mangueiras no pomar.", "q4ok", [0, "45 dividido", "há 18"]],
    ["Não é isso. | Esse problema se resolve só com subtrações: 45 menos 2 menos 5. | Procure um problema que envolva uma fração de 45. | Tente outra opção.", "q4c", [0, "procure"]]],
   "q4", [0]),
  QZ("EF06MA07", "Cinco metros de tecido foram divididos igualmente entre 2 costureiras. Quanto cada uma recebeu?",
   ["{2/5} de metro", "3 metros", "2{1/2} metros"], 2,
   [["Não é isso. | {2/5} representa 2 dividido por 5. | Aqui são 5 metros para 2 pessoas: 5 dividido por 2. | Tente outra opção.", "q5a", [0, "aqui são"]],
    ["Não é isso. | Se cada uma recebesse 3 metros, seriam 6 metros, mais que 5. | 5 dividido por 2 dá 2 e sobra 1 metro, que também deve ser repartido. | Tente outra opção.", "q5b", [0, "5 dividido"]],
    ["Isso mesmo! | 5 dividido por 2 dá quociente 2 e resto 1. | O metro que sobra é repartido ao meio. | Cada uma recebe {5/2}, ou seja, 2{1/2} metros.", "q5ok", [0, "cada uma recebe"]]],
   "q5", [0]),
  QZ("EF06MA07", "Qual é a forma irredutível da fração {24/36}?",
   ["{2/3}", "{12/18}", "{4/6}"], 0,
   [["Isso mesmo! | 24 e 36 são divisíveis por 12. | Dividindo os dois termos por 12, obtemos {2/3}. | Como 2 e 3 só têm o divisor comum 1, {2/3} é irredutível.", "q6ok", [0, "dividindo", "como 2 e 3"]],
    ["Quase! | {12/18} é equivalente a {24/36}, mas ainda pode ser simplificada. | 12 e 18 são divisíveis por 6. | Tente outra opção.", "q6b", [0, "12 e 18"]],
    ["Quase! | {4/6} é equivalente, mas 4 e 6 ainda são números pares. | Divida mais uma vez por 2. | Tente outra opção.", "q6c", [0, "divida"]]],
   "q6", [0]),
  QZ("EF06MA08", "Qual é a forma decimal da fração {9/20}?",
   ["0,45", "0,9", "9,20"], 0,
   [["Isso mesmo! | Multiplicando os termos de {9/20} por 5, obtemos {45/100}. | {45/100} são 45 centésimos, ou seja, 0,45. | Também podemos dividir 9 por 20 e obter 0,45.", "q7ok", [0, "{45/100} são"]],
    ["Não é isso. | 0,9 é igual a {9/10}. | O denominador da fração é 20, e não 10. | Tente outra opção.", "q7b", [0, "o denominador"]],
    ["Não é isso. | 9,20 é maior que 9 inteiros, e {9/20} é menor que 1. | Procure uma fração equivalente com denominador 100. | Tente outra opção.", "q7c", [0, "procure"]]],
   "q7", [0]),
  QZ("EF06MA08", "A reta numérica está dividida em terços. Que número o ponto P representa?",
   ["{3/5}", "{5/3}, ou seja, 1{2/3}", "{2/3}"], 1,
   [["Não é isso. | {3/5} é menor que 1, então fica antes do 1. | O ponto P está depois do 1. | Tente outra opção.", "q8a", [0, "o ponto p"]],
    ["Isso mesmo! | Cada inteiro foi dividido em 3 partes iguais. | Do zero até P, contamos 5 terços. | P representa {5/3}, que é igual a 1{2/3}.", "q8ok", [0, "do zero", "p representa"]],
    ["Não é isso. | {2/3} fica entre 0 e 1. | O ponto P está depois do 1: conte os terços desde o zero. | Tente outra opção.", "q8c", [0, "o ponto p"]]],
   "q8", [0]),
  QZ("EF06MA07", "Qual opção mostra as frações {5/8}, {1/2} e {3/4} em ordem crescente?",
   ["{3/4}, {5/8}, {1/2}", "{5/8}, {1/2}, {3/4}", "{1/2}, {5/8}, {3/4}"], 2,
   [["Quase! | Essa ordem vai da maior para a menor: é decrescente. | Em ordem crescente, começamos pela menor. | Tente outra opção.", "q9a", [0, "em ordem"]],
    ["Ainda não. | {1/2} é igual a {4/8}, que é menor que {5/8}. | Escreva todas as frações em oitavos e compare. | Tente outra opção.", "q9b", [0, "escreva"]],
    ["Isso mesmo! | Em oitavos: {1/2} é {4/8}, e {3/4} é {6/8}. | Como 4 é menor que 5, que é menor que 6, a ordem é {1/2}, {5/8}, {3/4}. | Essa é a ordem crescente.", "q9ok", [0, "em oitavos", "como 4"]]],
   "q9", [0]),
  QZ("EF06MA10", "Em uma gincana, a equipe azul completou {1/3} das tarefas no sábado e {2/5} no domingo. Que fração das tarefas foi completada no fim de semana?",
   ["{3/8}", "{3/15}", "{11/15}"], 2,
   [["Não é isso. | Não podemos somar os denominadores. | Escreva as frações com o denominador comum 15. | Tente outra opção.", "q10a", [0, "escreva"]],
    ["Não é isso. | Depois de usar o denominador 15, some os numeradores das frações equivalentes. | {1/3} é {5/15}, e {2/5} é {6/15}. | Tente outra opção.", "q10b", [0, "{1/3} é"]],
    ["Isso mesmo! | {1/3} é igual a {5/15}, e {2/5} é igual a {6/15}. | Somando, {5/15} mais {6/15} é igual a {11/15}. | A equipe completou {11/15} das tarefas.", "q10ok", [0, "{2/5} é igual", "somando"]]],
   "q10", [0]),
  QZ("EF06MA10", "Um reservatório estava com {9/10} de sua capacidade. Foram usados {2/5} da capacidade. Que fração da capacidade ficou no reservatório?",
   ["{7/5}", "{1/2}", "{7/10}"], 1,
   [["Não é isso. | {7/5} é maior que 1: o reservatório estaria transbordando! | Escreva {2/5} em décimos antes de subtrair. | Tente outra opção.", "q11a", [0, "escreva"]],
    ["Isso mesmo! | {2/5} é igual a {4/10}. | {9/10} menos {4/10} é igual a {5/10}. | Simplificando, ficou {1/2} da capacidade.", "q11ok", [0, "{9/10} menos", "simplificando"]],
    ["Não é isso. | {2/5} não é igual a {2/10}. | Multiplique os termos de {2/5} por 2 para obter décimos. | Tente outra opção.", "q11c", [0, "multiplique"]]],
   "q11", [0, "foram usados"]),
  QZ("EF06MA09", "Um fone de ouvido custa R$ 240,00 e está com 10% de desconto. Qual é o valor do desconto?",
   ["R$ 24,00", "R$ 10,00", "R$ 216,00"], 0,
   [["Isso mesmo! | 10% é igual a {10/100}, que é igual a {1/10}. | {1/10} de 240 é 240 dividido por 10, que dá 24. | O desconto é de R$ 24,00.", "q12ok", [0, "{1/10} de 240", "o desconto"]],
    ["Não é isso. | 10 reais não corresponde a 10% de 240 reais. | 10% é {1/10}: divida 240 por 10. | Tente outra opção.", "q12b", [0, "10% é"]],
    ["Não é isso. | R$ 216,00 é o preço do fone depois do desconto. | A pergunta pede o valor do desconto. | Tente outra opção.", "q12c", [0, "a pergunta"]]],
   "q12", [0, 0]),
 ],
},
];


/* ===== PATCH planilha 11/12 (textos de áudio e de tela) ===== */
(() => {
const P = {
 "r4-0": {
  "q": "Dois sanduíches iguais serão repartidos igualmente entre 3 pessoas. Analise a situação e determine que fração de um sanduíche cada pessoa receberá."
 },
 "q7-4": {
  "q": "Quatro barras de cereal iguais foram repartidas igualmente entre 5 crianças. Que fração de uma barra de cereal cada criança recebeu?"
 },
 "r0-0-dA": {
  "t": "Ainda não. | Contar as partes não basta: para representar uma parte de um inteiro por meio de uma fração, esse inteiro deve ser dividido em partes iguais. | Compare o tamanho da parte pintada com o das demais. | Tente outra opção."
 },
 "r0-0-dC": {
  "t": "Ainda não. | Para representar uma parte de um inteiro por meio de uma fração, esse inteiro deve ser dividido em partes iguais. | Compare o tamanho da parte pintada com o das demais. | Observe a figura e tente outra opção."
 },
 "r2-0-dB": {
  "t": "Quase! | A fração {4/5} representa a razão entre a quantidade de peixes dourados e a de peixes não dourados. | A pergunta pede a razão entre a quantidade de peixes não dourados e o total de peixes, que é 9. | Tente outra opção."
 },
 "r4-0-dA": {
  "t": "Não é isso. | A fração {3/2} representa a divisão de 3 sanduíches igualmente entre 2 pessoas. | Tente outra opção."
 },
 "r4-0-dB": {
  "t": "Ainda não. | A fração {1/3} representa a divisão de 1 sanduíche igualmente entre 3 pessoas. | Tente outra opção."
 },
 "q7-4-dA": {
  "t": "Não é isso. | A fração {5/4} representa a divisão de 5 barras igualmente entre 4 crianças. | Tente outra opção."
 },
 "q7-5-dC": {
  "t": "Não é isso. | 19 dividido por 6 dá 3 com resto 1. | Logo, a divisão não é exata. | {19/6} é uma fração imprópria, mas não é aparente. | Tente outra opção."
 },
 "q7-6-dA": {
  "t": "Não é isso. | A fração {23/4} pode ser representada geometricamente com 6 inteiros em 4 partes iguais, e em seguida, destacando 23 partes. | Observe que estão pintados 5 inteiros e {3/4} de outro inteiro. | Tente outra opção."
 },
 "q7-7-dA": {
  "t": "Não é isso. | {6/9} foi obtida adicionando 2 ao numerador e ao denominador de {4/7}. | Adicionar o mesmo número aos dois termos não garante a obtenção de uma fração equivalente. | Multiplique os dois termos pelo mesmo número não nulo. | Tente outra opção."
 },
 "r2-0-ok": {
  "t": "Isso mesmo! | O aquário tem 9 peixes, sendo 4 dourados e 5 não dourados. | Então, comparando a quantidade de peixes não dourados com o total de peixes tem-se que 5 peixes de um total de 9 que não são dourados. | Assim: 5 em 9 peixes não são dourados, ou seja, {5/9} dos peixes não são dourados."
 },
 "r4-0-ok": {
  "t": "Isso mesmo! | Nessa situação, cada sanduíche é dividido em 3 partes iguais, e cada pessoa recebe 1 parte de cada sanduíche. | Como são 2 sanduíches, cada pessoa recebe 2 partes de {1/3}. | Portanto, cada uma recebe {2/3} de um sanduíche."
 },
 "r6-1-ok": {
  "t": "Isso mesmo! | Para que duas frações sejam equivalentes, a proporção entre as partes precisa continuar exatamente a mesma. | Isso acontece quando multiplicamos o numerador e o denominador pelo mesmo número não nulo ou quando dividimos os dois termos pelo mesmo divisor comum."
 },
 "q7-0-ok": {
  "t": "Isso mesmo! | A malha tem 12 quadradinhos iguais, e 5 estão pintados. | Dizemos que 5 quadradinhos de um total de 12 estão pintados, ou seja, {5/12} da malha está pintada de verde."
 },
 "q7-2-ok": {
  "t": "Isso mesmo! | Há 5 fichas azuis em um total de 15 fichas. | Como todas têm a mesma chance de serem sorteadas, a probabilidade de retirar uma ficha azul é {5/15}. | Simplificando essa fração, obtemos {1/3}."
 },
 "q7-3-ok": {
  "t": "Isso mesmo! | Para calcular {3/8} de 120, primeiro dividimos 120 pelo denominador. | 120 dividido por 8 é igual a 15. | Em seguida, multiplicamos o resultado pelo numerador. | 15 vezes 3 é igual a 45. | Então, a escola recebeu 45 livros de aventura."
 },
 "q7-4-ok": {
  "t": "Isso mesmo! | Cada barra é dividida em 5 partes iguais. | Cada criança recebe 1 parte de cada barra. | Como são 4 barras, cada criança recebe 4 partes de tamanho {1/5}, totalizando {4/5} de uma barra."
 },
 "q7-6-ok": {
  "t": "Isso mesmo! | 23 dividido por 4 tem quociente 5 e resto 3. | Portanto, são 5 inteiros e mais {3/4}. | Então, {23/4} é igual a 5{3/4}."
 },
 "v0-0": {
  "a": "Fração como parte de um inteiro. Uma artista dividiu um painel retangular de azulejos em 6 partes iguais e pintou 5 delas de azul. O painel representa o inteiro, também chamado de unidade. Podemos utilizar uma fração para representar a parte pintada em relação ao total. Como foram pintadas 5 partes de um total dividido em 6 partes iguais, a parte pintada de azul é representada pela fração {5/6} do painel. Nessa fração, o número 6 é o denominador e indica em quantas partes iguais o inteiro foi dividido. O número 5 é o numerador e indica quantas dessas partes foram consideradas. Numerador e denominador são os termos da fração."
 },
 "v0-1": {
  "a": "Vimos que a parte pintada do painel corresponde a {5/6} do painel. Podemos verificar que a parte do painel que não foi pintada corresponde a {1/6} do painel, ou seja, uma das seis partes iguais do painel."
 },
 "v1-0": {
  "a": "Leitura de frações. O denominador determina como lemos a fração, enquanto o numerador indica a quantidade de partes consideradas. Observe como lemos as frações unitárias com denominadores de 2 a 9: um meio, um terço, um quarto, um quinto, um sexto, um sétimo, um oitavo e um nono."
 },
 "v1-2": {
  "a": "Existem também as frações com denominadores 10, 100 ou 1000, chamadas de frações decimais. Quando o denominador é 10, lemos a fração utilizando a palavra décimos; quando é 100, centésimos; e quando é 1000, milésimos. Observe: a primeira fração é lida como nove décimos; a segunda, como quarenta e um centésimos; e a terceira, como oito milésimos."
 },
 "v2-0": {
  "a": "Vamos analisar uma outra ideia da fração. No próximo exemplo, a fração será utilizada para representar uma razão entre duas quantidades. Observe: em um aquário há 9 peixes, e 4 deles são dourados. Dizemos que 4 em 9 peixes são dourados ou que {4/9} dos peixes são dourados. Nessa situação, a fração compara uma quantidade com o total de elementos."
 },
 "v2-1": {
  "a": "Agora, vamos aplicar essa ideia em outra situação. Nesse exemplo, a fração é utilizada para calcular uma probabilidade, que corresponde à razão entre o número de resultados favoráveis e o total de resultados possíveis, quando todos os resultados têm a mesma chance de ocorrer. Por exemplo, a roleta mostrada na figura foi dividida em 10 setores iguais, dos quais 3 são amarelos. Ao girar a roleta, a probabilidade de ela parar em um setor amarelo é de 3 em 10, ou seja, {3/10}."
 },
 "v3-0": {
  "a": "A fração também pode ser utilizada para calcular uma parte de determinada quantidade. Nesses casos, ela funciona como um operador que transforma ou calcula uma parte de um valor. Observe o seguinte exemplo. Mariana tem uma caixa com 18 lápis de cor e vai emprestar {1/3} deles para a Mila. Para calcular quantos lápis serão emprestados para a Mila, devemos calcular {1/3} de 18. Assim, como o denominador da fração é 3, separamos os 18 lápis em 3 grupos iguais: 18 dividido por 3 é igual a 6, ou seja, há 3 grupos com 6 lápis. Depois, como o numerador da fração é 1, separamos 1 desses grupos. Assim, {1/3} de 18 lápis é igual a 6 lápis."
 },
 "v3-1": {
  "a": "Vamos analisar mais uma situação. Uma playlist tem 24 músicas, e {5/6} delas são de rock. Vamos determinar quantas músicas são de rock. Primeiro, como o denominador da fração é 6, dividimos 24 por 6, que é igual a 4. Depois, como o numerador da fração é 5, pegamos 5 desses grupos. A quantidade de músicas desses 5 grupos pode ser calculada fazendo o produto da quantidade de grupos, que é 5, pela quantidade de músicas em cada grupo, que é 4. Assim, em 5 grupos temos 20 músicas. Então, concluímos que {5/6} de 24 músicas é igual a 20 músicas."
 },
 "v4-0": {
  "a": "Agora, vamos analisar outra ideia associada às frações: a de quociente entre números naturais. Observe a seguinte situação. Três tortas iguais serão repartidas igualmente entre 4 amigos. Qual fração das tortas cada amigo vai receber? Primeiro, dividimos cada torta em 4 partes iguais, pois elas serão repartidas entre 4 amigos. Assim, cada amigo recebe 1 pedaço de cada torta, ou seja, {1/4} de cada torta. Como são 3 tortas, cada amigo recebe 3 pedaços de {1/4} de torta. Portanto, cada amigo recebe {3/4} de torta. A fração {3/4} representa o quociente de 3 por 4."
 },
 "v5-1": {
  "a": "Quando o numerador é maior ou igual ao denominador, a fração é chamada de fração imprópria. Observe que na fração {7/4}, o numerador é 7 e o denominador é 4. Assim, como 7 é maior que 4, a fração {7/4} é uma fração imprópria. Agora, observe a fração {12/4}. Como o numerador é maior que o denominador, essa fração é imprópria. Mas observe que o numerador é múltiplo do denominador, ou seja, a fração representa um número natural. Esse tipo de fração é um caso especial de fração imprópria chamado de fração aparente."
 },
 "v6-1": {
  "a": "Podemos obter frações equivalentes multiplicando o numerador e o denominador pelo mesmo número natural diferente de zero ou dividindo ambos por um mesmo divisor comum. Por exemplo, multiplicando os termos da fração {3/5} por 2, obtemos {6/10}. Multiplicando os dois termos por 3, obtemos {9/15}. Assim, as frações {3/5}, {6/10} e {9/15} são frações equivalentes."
 },
 "v6-2": {
  "a": "Simplificar uma fração é dividir o numerador e o denominador pelo mesmo divisor comum, obtendo uma fração equivalente com termos menores. Por exemplo, podemos simplificar a fração {18/24} dividindo os dois termos por 2. Obtemos, assim, a fração {9/12}. Se dividirmos os termos dessa nova fração por 3, obteremos {3/4}. Como 3 e 4 não possuem divisores comuns além de 1, a fração {3/4} é irredutível."
 }
};
const L = { A: 0, B: 1, C: 2 };
for (const [code, v] of Object.entries(P)) {
  const m = code.match(/^([vrq])(\d+)-(\d+)(?:-(ok|d[ABC]))?$/);
  const s = S[+m[2]], i = +m[3];
  if (m[1] == "v") { s.n[i].a = v.a; continue; }
  const R = m[1] == "r" ? s.n[i].r : s.q[i];
  if (!m[4]) { R.q = v.q; R.qa = v.q; continue; }
  const d = m[4] == "ok" ? R.rs.find((x) => x.ok) : R.rs[L[m[4][1]]];
  d.t = v.t; delete d.a;
}
})();

(() => {
const FQ = {"v0-1": {"uma parte do painel": "uma das seis partes", "dividido em 6 partes iguais": "partes iguais do painel."}, "v2-1": {"10 setores iguais sendo": "10 setores iguais, dos quais", "ao girar a roleta, a chance": "ao girar a roleta, a probabilidade"}, "v4-0": {"dividimos as tortas em 4": "dividimos cada torta em 4", "torta. assim,": "torta. portanto,", "é uma representação,": "representa o quociente"}, "v6-2": {"dividindo os termos por 2": "dividindo os dois termos por 2", "como o único": "como 3 e 4 não"}, "r0-0-dC": {"observe os tamanhos": "observe a figura"}, "r4-0-dA": {"é uma fração que representa": "representa a divisão de 3"}, "r4-0-dB": {"uma fração que representa": "representa a divisão de 1"}, "r6-1-ok": {"isso só acontece": "isso acontece"}, "q7-4-ok": {"então": "como são 4 barras"}, "q7-5-dC": {"é imprópria": "é uma fração imprópria"}};
const L = { A: 0, B: 1, C: 2 };
for (const [code, rep] of Object.entries(FQ)) {
  const m = code.match(/^([vrq])(\d+)-(\d+)(?:-(ok|d[ABC]))?$/);
  const s = S[+m[2]], i = +m[3];
  let o;
  if (m[1] == "v") o = s.n[i];
  else { const R = m[1] == "r" ? s.n[i].r : s.q[i]; o = m[4] == "ok" ? R.rs.find((x) => x.ok) : R.rs[L[m[4][1]]]; }
  o.fq = o.fq.map((c) => (typeof c == "string" && rep[c] ? rep[c] : c));
}
})();

/* este arquivo contém apenas as cenas 1 a 8 */
S.splice(8);
S.splice(0, 0);

/* normalização: texto falado (a) = texto da tela sem as barras "|" */
const unbar = (t) => String(t).split(/\s*\|\s*/).filter(Boolean).join(" ");
const normQ = (R) => { R.qa = R.qa || R.q; R.rs.forEach((d) => { d.a = d.a || unbar(d.t); }); };
S.forEach((s) => { s.n.forEach((t) => { if (t.r) normQ(t.r); }); (s.q || []).forEach(normQ); });
/* Habilidade da BNCC: cada passo indica a sua (bn); a pergunta reflexiva usa a do passo em que aparece.
   EF06MA07, EF06MA08, EF06MA09 e EF06MA10 (frações). */
S.forEach((s) => s.n.forEach((t) => { if (t.r) t.r.bn = t.r.bn || t.bn || s.bn; }));
/* Mídias (áudio/vídeo): código → arquivo, início (s), fim (s).
   Sem entrada aqui, o programa procura automaticamente os arquivos na mesma pasta do HTML:
   - vídeo de cada passo:          c01p1.mp4, c01p2.mp4 ... (cena 1, passo 1, 2 ...)
   - reflexão (pergunta):          c01p2r.mp3   (cena 1, passo 2)
     acerto / dicas:               c01p2r-ok.mp3, c01p2r-dicaA.mp3, c01p2r-dicaB.mp3, c01p2r-dicaC.mp3
   - desafio final (pergunta 1):   c13q1.mp3, c13q1-ok.mp3, c13q1-dicaA.mp3, c13q1-dicaB.mp3, c13q1-dicaC.mp3
   Se o arquivo não existir, a narração é feita pela voz do navegador.
   Para recortar trechos de um arquivo único, use o formato do exemplo:
   "v0-0": {"src": "meu-video.mp4", "s": 0.0, "e": 11.2}   (v = vídeo do passo; r = reflexão; q = desafio; índices começam em 0) */
const MED = {
  "r0-0": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 0.5, "e": 13.0},
  "r1-2": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 13.0, "e": 20.5},
  "r2-0": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 20.5, "e": 29.0},
  "r3-1": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 29.0, "e": 45.0},
  "r4-0": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 45.0, "e": 57.0},
  "r5-1": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 57.0, "e": 76.0},
  "r6-1": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 76.0, "e": 90.0},
  "q7-0": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 90.0, "e": 97.0},
  "q7-1": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 97.0, "e": 100.0},
  "q7-2": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 100.0, "e": 112.5},
  "q7-3": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 112.5, "e": 121.5},
  "q7-4": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 121.5, "e": 131.0},
  "q7-5": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 131.0, "e": 136.0},
  "q7-6": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 136.0, "e": 141.0},
  "q7-7": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 141.0, "e": 147.0},
  "q7-8": {"src": "src/IMG/6 ano/unidade8/6ano_frações_perguntas.mp3", "s": 147.0, "e": 152.5},
  "r0-0-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 0.0, "e": 14.5},
  "r0-0-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 14.5, "e": 28.0},
  "r1-2-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 28.0, "e": 37.5},
  "r1-2-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 37.5, "e": 47.0},
  "r2-0-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 47.0, "e": 63.0},
  "r2-0-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 63.0, "e": 76.5},
  "r3-1-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 76.5, "e": 83.5},
  "r3-1-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 83.5, "e": 90.0},
  "r4-0-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 90.0, "e": 100.0},
  "r4-0-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 100.0, "e": 108.0},
  "r5-1-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 108.0, "e": 127.5},
  "r5-1-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 127.5, "e": 141.5},
  "r6-1-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 141.5, "e": 158.5},
  "r6-1-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 158.5, "e": 174.0},
  "q7-0-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 174.0, "e": 185.5},
  "q7-0-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 185.5, "e": 197.0},
  "q7-1-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 197.0, "e": 201.5},
  "q7-1-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 201.5, "e": 209.5},
  "q7-2-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 209.5, "e": 216.0},
  "q7-2-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 216.0, "e": 224.5},
  "q7-3-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 224.5, "e": 239.5},
  "q7-3-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 239.5, "e": 247.5},
  "q7-4-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 247.5, "e": 257.0},
  "q7-4-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 257.0, "e": 269.5},
  "q7-5-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 269.5, "e": 286.5},
  "q7-5-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 286.5, "e": 300.0},
  "q7-6-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 300.0, "e": 318.5},
  "q7-6-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 318.5, "e": 331.0},
  "q7-7-dA": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 331.0, "e": 350.0},
  "q7-7-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 350.0, "e": 361.5},
  "q7-8-dB": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 361.5, "e": 371.5},
  "q7-8-dC": {"src": "src/IMG/6 ano/unidade8/6ano_frações_erros.mp3", "s": 371.5, "e": 385.5},
  "r0-0-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 0.5, "e": 23.5},
  "r1-2-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 23.5, "e": 36.0},
  "r2-0-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 36.0, "e": 58.0},
  "r3-1-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 58.0, "e": 68.0},
  "r4-0-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 68.0, "e": 85.0},
  "r5-1-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 85.0, "e": 109.5},
  "r6-1-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 109.5, "e": 127.0},
  "q7-0-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 127.0, "e": 142.0},
  "q7-1-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 142.0, "e": 157.0},
  "q7-2-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 157.0, "e": 173.5},
  "q7-3-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 173.5, "e": 195.0},
  "q7-4-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 195.0, "e": 210.5},
  "q7-5-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 210.5, "e": 232.5},
  "q7-6-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 232.5, "e": 247.5},
  "q7-7-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 247.5, "e": 263.0},
  "q7-8-ok": {"src": "src/IMG/6 ano/unidade8/6ano_frações_acertos.mp3", "s": 263.0, "e": 278.5},
  "v0-0": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 1.0, "e": 49.5},
  "v0-1": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 49.5, "e": 66.6},
  "v1-0": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 66.6, "e": 89.5},
  "v1-1": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 89.5, "e": 107.5},
  "v1-2": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 107.5, "e": 137.0},
  "v1-3": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 137.0, "e": 171.5},
  "v2-0": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 171.5, "e": 199.5},
  "v2-1": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 199.5, "e": 235.0},
  "v3-0": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 1.0, "e": 51.5},
  "v3-1": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 51.5, "e": 96.5},
  "v3-2": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 96.5, "e": 130.0},
  "v4-0": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 130.0, "e": 174.0},
  "v4-1": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_2.mp4", "s": 174.0, "e": 207.0},
  "v5-0": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_3.mp4", "s": 1.0, "e": 28.0},
  "v5-1": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_3.mp4", "s": 28.0, "e": 69.5},
  "v5-2": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_3.mp4", "s": 69.5, "e": 132.5},
  "v6-0": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_3.mp4", "s": 132.5, "e": 175.5},
  "v6-1": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_3.mp4", "s": 175.5, "e": 207.5},
  "v6-2": {"src": "src/IMG/6 ano/unidade8/Introdução às Frações_3.mp4", "s": 207.5, "e": 242.0},
  fim: { src: "src/IMG/6 ano/unidade2/audio_Parabéns.mp3", s: 0.5, e: 6 },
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

/* texto com frações em pé (HTML) */
const fx = (s) => esc(s).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
const DEN = { 2: ["meio", "meios"], 3: ["terço", "terços"], 4: ["quarto", "quartos"], 5: ["quinto", "quintos"], 6: ["sexto", "sextos"], 7: ["sétimo", "sétimos"], 8: ["oitavo", "oitavos"], 9: ["nono", "nonos"], 10: ["décimo", "décimos"], 100: ["centésimo", "centésimos"], 1000: ["milésimo", "milésimos"] };
const frw = (n, d) => (DEN[d] ? n + " " + DEN[d][n === "1" ? 0 : 1] : n + " " + d + " avos");
/* resposta/dica com título e linhas que entram junto com a narração */
function fbR(d, ico, cls) {
  const P = String(d.t).split(/\s*\|\s*/).filter(Boolean);
  if (P.length < 2) return `<div class="rtitle pop">${ico}</div><div class="rhint">${ww(d.t, d.a.length)}</div>`;
  const sc = d.a.length / Math.max(1, unbar(d.t).length);
  let pos = P[0].length + 1;
  return `<div class="rtitle pop">${ico} ${fx(P[0])}</div>` + P.slice(1).map((l) => { const c = Math.round(pos * sc); pos += l.length + 1; return `<div class="tl hid rl" data-c="${c}">${fx(l)}</div>`; }).join("");
}
const $ = (id) => document.getElementById(id);
const STAR = /\*([^*]+)\*/g;
const plain = (s) => s.replace(STAR, "$1").replace(/\[\[([^\]]+)\]\]/g, "$1");
const pad = (n) => String(n).padStart(2, "0");
const ovl = (s) => s.replace(/\[\[([^\]]+)\]\]/g, '<span style="text-decoration:overline">$1</span>');
function rend(s, h) {
  let n = 0;
  return String(s)
    .split(STAR)
    .map((p, i) =>
      i % 2
        ? `<span class="hs" data-s="${(h[n] || [0, 0])[0]}" data-e="${(h[n++] || [0, 0])[1]}">${ovl(fx(p))}</span>`
        : ovl(fx(p)),
    )
    .join("");
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const nl = (s) => esc(s).replace(/\n/g, "<br>");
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
    const fid = String(t.f || "").split(":"),
      m = t.f && FIG[fid[0]] ? (fid[1] ? Math.min(+fid[1], FIG[fid[0]].length) : FIG[fid[0]].length) : 0;
    t.fc = cuesAt(a, t.fq, m, (i) => Math.round(L * (0.06 + (0.62 * i) / Math.max(m, 1))));
    t.ci = cuesAt(a, t.vq, t.v.length, (i) => Math.round(L * (0.25 + (0.55 * i) / Math.max(t.v.length, 1))));
    t.vh = t.v.map(() => []);
  }),
);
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
  ei = 0,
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
  md($("aud"), "q" + cur + "-" + qi + suf.replace("-dica", "-d"), {
    el: $("aud"),
    src: `${S[cur].m}q${qi + 1}${suf}.mp3`,
    s: 0,
    e: null,
  });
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
    if (c === "{") {
      const r = /^\{([^{}\/]+)\/([^{}]+)\}/.exec(t.slice(i));
      if (r) {
        const p1 = t[i - 1] || "",
          pre = /\d/.test(p1) ? (p1 === "1" && !/\d/.test(t[i - 2] || "") ? " inteiro e " : " inteiros e ") : "";
        put(pre + frw(r[1], r[2]), i);
        i += r[0].length - 1;
        continue;
      }
    }
    if (c === "%") {
      put(" por cento", i);
      continue;
    }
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
    } catch (x) {}
  });
  try {
    speechSynthesis.cancel();
    speechSynthesis.resume();
  } catch (e) {}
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
      } catch (e) {}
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
  } catch (e) {}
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
    } catch (e) {}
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
    o +=
      esc(t.slice(l, i)).replace(/\n/g, "<br>") +
      `<span class="qw hid" data-c="${Math.round((i / n) * alen)}">${fx(w)}</span>`;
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
        `<span class="qw hid${H ? " hs" : ""}" data-c="${base + pos + idx}"${H ? ` data-s="${h[0]}" data-e="${h[1]}"` : ""}>${fx(w)}</span>`;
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
}
/* ---------- legenda e elementos animados ---------- */
function showCap(t) {
  W = [];
  hw = -1;
  let h = "",
    p = 0;
  t.replace(/\S+/g, (w, i) => {
    W.push(i);
    h += t.slice(p, i) + `<span>${fx(w)}</span>`;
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
  el.innerHTML =
    A +
    B.replace(
      new RegExp("(^|[^\\d])(" + tok + ")(?!\\d)"),
      (m, p, t) => p + '<mark class="hlm">' + t + "</mark>",
    ) +
    R;
}
function applyHL(e) {
  const s = e.dataset.hl;
  e.dataset.done = 1;
  const v = [...document.querySelectorAll("#v .vi")];
  if (s.startsWith("§hln:")) {
    const [nums, ids] = s.slice(5).split("|");
    nums
      .split(",")
      .forEach((n, k) => setTimeout(() => ids.split(",").forEach((i) => hlTok(v[+i], n)), k * 600));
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
    if (d.hl && !d.done) applyHL(e);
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
const PAL = [
  "bg-indigo-500",
  "bg-pink-500",
  "bg-emerald-600",
  "bg-sky-600",
  "bg-fuchsia-600",
  "bg-orange-600",
  "bg-teal-600",
  "bg-violet-600",
];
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
        if (String(x0).startsWith("§div:")) return DIVH(x0);
        if (String(x0).startsWith("§hl"))
          return `<div class="vi hid" data-hl="${x0}" style="display:none"></div>`;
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
  $("count").textContent = hasN(cur)
    ? is6(cur)
      ? "6º ano"
      : `7º ano · Missão ${mi(cur)} de ${mt(cur)}`
    : s.t;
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
const bnl = () => {
  const t = k >= 0 ? S[cur].n[k] : null,
    b = (t && t.bn) || S[cur].bn;
  return b ? " · " + b : "";
};
const yr = (i) => S[i].g,
  hasN = (i) => S[i].n.length;
const mi = (i) => S.filter((s, x) => x <= i && s.g === S[i].g && s.n.length).length,
  mt = (i) => S.filter((s) => s.g === S[i].g && s.n.length).length;
const nx = (i) => (hasN(i) ? (yr(i).startsWith("6") ? "Próxima cena" : "Próxima missão") : "Continuar");
const is6 = (i) => yr(i).startsWith("6");
const gl = (p, qq) =>
  is6(cur) ? "6º ano" : `7º ano - missão ${mi(cur)} - ${qq ? "pergunta" : "passo"} ${p}`;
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
  $("cap").textContent =
    (TQ ? `Fim! Você acertou de primeira ${hits} de ${TQ} perguntas e ${rhits} de ${TR} reflexões.` : `Fim! Você acertou de primeira ${rhits} de ${TR} reflexões.`);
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
  {
    const qz = $("quiz"),
      stg = $("stage"),
      want = qz.classList.contains("hidden") ? "" : qz.scrollHeight + "px";
    if (stg.style.minHeight !== want) stg.style.minHeight = want;
  }
  const dt = (now - last) / 1000;
  last = now;
  if (busy && k >= 0 && !paused) {
    lineT += dt * spd;
    if (!vox() && !mediaOn) hi(Math.floor(Math.min(1, lineT / thr) * S[cur].n[k].a.length));
    else if (!bseen && lineT > 1.5) hi(Math.floor(lineT * 13));
  }
  const n = S[cur].n.length;
  if (k >= 0 && busy)
    $("bar").children[cur].firstChild.style.transform =
      `scaleX(${Math.min(1, (k + Math.min(1, lineT / thr)) / n)})`;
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
    `<p class="qk">Pergunta ${qi + 1} de ${N}${q.bn ? " · " + q.bn : ""}</p><h2 class="up">${q.qa ? ww(q.q, q.qa.length) : qline(q.q, 0, [])}</h2><div id="qf" class="qfig mx-auto w-full max-w-[400px]"></div>` +
    q.o
      .map(
        (o, x) =>
          `<button class="opt up" style="animation-delay:${x * 0.15}s" data-k="${x}">${"ABCD"[x]}) ${ovl(fx(o))}</button>`,
      )
      .join("") +
    `<div class="fb" id="fb"></div><button id="qn" class="hidden" disabled>${lbl}</button>`;
  b.querySelectorAll(".opt").forEach((x) => (x.onclick = () => pick(x, +x.dataset.k, q)));
  $("qn").onclick = nextQ;
  optsOn(false);
  lock(false);
  HS = [];
  const tx = q.qa || q.q + " " + q.o.map((o, x) => "Opção " + "ABCD"[x] + ": " + o + ".").join(" ");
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
  document.querySelectorAll("#quiz h2 .qw.hid").forEach((e) => e.classList.remove("hid"));
  const key = cur + "-" + qi;
  tries[key] = (tries[key] || 0) + 1;
  if (q.rs) {
    const d = q.rs[x];
    if (!d.ok) {
      wrong.add(x);
      btn.classList.add("no", "shake");
      optsOn(false);
      $("fb").innerHTML = `<div class="qfb">${fbR(d, "💡")}</div>`;
      TL = [...$("fb").querySelectorAll(".qw,.tl")];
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
        aud("-dica" + "ABCD"[x]),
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
    $("fb").innerHTML = `<div class="qfb">${fbR(d, "🎉")}</div>`;
    TL = [...$("fb").querySelectorAll(".qw,.tl")];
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
  $("score").textContent = TQ ? `Acertos de primeira: ${hits}/${TQ} · Reflexões: ${rhits}/${TR}` : `Reflexões: ${rhits}/${TR}`;
}
const raud = (suf) =>
  md($("aud"), "r" + cur + "-" + k + suf.replace("-dica", "-d"), {
    el: $("aud"),
    src: `${S[cur].m}p${k + 1}r${suf}.mp3`,
    s: 0,
    e: null,
  });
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
  } catch (e) {}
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
    `<div class="rhead"><span class="rbadge pop">${R.b === "Avaliar" ? "⚖️ Avaliar" : R.b === "Aplicar" ? "🛠️ Aplicar" : "🔎 Analisar"}</span>${R.bn ? `<span class="rcode">${esc(R.bn)}</span>` : ""}<span class="qk">Pausa para refletir</span></div>` +
    `<div class="rgrid"><div class="rcol"><h2 class="up">${R.qa ? ww(R.q, R.qa.length) : qline(R.q, 0, [])}</h2>` +
    R.o
      .map(
        (o, x) =>
          `<button class="opt ropt up" style="animation-delay:${0.3 + x * 0.15}s" data-k="${x}">${"ABCD"[x]}) ${ovl(fx(o))}</button>`,
      )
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
  const tx = R.qa || R.q + " " + R.o.map((o, x) => "Opção " + "ABCD"[x] + ": " + o + ".").join(" ");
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
  document.querySelectorAll("#quiz h2 .qw.hid").forEach((e) => e.classList.remove("hid"));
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
      fb.innerHTML = fbR(d, "💡");
      TL = [...fb.querySelectorAll(".qw,.tl")];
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
        raud("-dica" + "ABCD"[x]),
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
    fb.innerHTML = fbR(d, "🎉");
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
        `<div class="rcard tl hid ${j === R.a ? "good" : "bad"}" data-c="${Math.round(L * (0.6 + 0.12 * j))}"><b>${j === R.a ? "✔" : "✘"} ${"ABCD"[j]}) ${ovl(fx(o))}</b><span>${esc(R.r[j])}</span></div>`,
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
    } catch (e) {}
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