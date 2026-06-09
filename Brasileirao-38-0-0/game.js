/* ====================================================================
 * 38-0-0 Brasileirão — lógica do jogo
 * ==================================================================== */

const estado = {
  formacao: "4-3-3",
  modo: "classico",
  slots: [],        // [{pos, jogador|null, clube|null}]
  clubeAtual: null, // clube sorteado no momento
};

/* ---------- utilidades ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function trocarTela(id) {
  $$(".tela").forEach((t) => t.classList.remove("ativa"));
  $("#" + id).classList.add("ativa");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function corContraste(hex) {
  const c = hex.replace("#", "");
  const r = parseInt(c.substr(0, 2), 16);
  const g = parseInt(c.substr(2, 2), 16);
  const b = parseInt(c.substr(4, 2), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? "#111" : "#fff";
}

function estrelas(overall) {
  // 0 a 5 estrelas em meio em meio, baseado no overall (70-95 -> 1-5)
  const n = Math.max(0, Math.min(10, Math.round(((overall - 68) / 27) * 10)));
  const cheias = Math.floor(n / 2);
  const meia = n % 2;
  return "★".repeat(cheias) + (meia ? "⯨" : "") + "☆".repeat(5 - cheias - meia);
}

/* ---------- TELA 1: configuração ---------- */
function montarFormacoes() {
  const grade = $("#grade-formacoes");
  grade.innerHTML = "";
  Object.entries(FORMACOES).forEach(([nome, comp]) => {
    const div = document.createElement("button");
    div.className = "formacao" + (nome === estado.formacao ? " selecionado" : "");
    div.dataset.formacao = nome;
    div.innerHTML = `${nome}<small>${comp.DEF} def · ${comp.MEI} meio · ${comp.ATA} ata</small>`;
    div.onclick = () => {
      estado.formacao = nome;
      $$(".formacao").forEach((f) => f.classList.toggle("selecionado", f.dataset.formacao === nome));
    };
    grade.appendChild(div);
  });
}

$$(".modo").forEach((b) => {
  b.onclick = () => {
    estado.modo = b.dataset.modo;
    $$(".modo").forEach((m) => m.classList.toggle("selecionado", m === b));
  };
});

/* ---------- construir slots a partir da formação ---------- */
function construirSlots() {
  const comp = FORMACOES[estado.formacao];
  const slots = [{ pos: "GOL", jogador: null, clube: null }];
  ["DEF", "MEI", "ATA"].forEach((pos) => {
    for (let i = 0; i < comp[pos]; i++) slots.push({ pos, jogador: null, clube: null });
  });
  estado.slots = slots;
}

/* ---------- TELA 2: campo ---------- */
function desenharCampo() {
  const campo = $("#campo");
  campo.innerHTML = "";
  // posições verticais por linha (de cima/ataque para baixo/gol)
  const linhas = [
    { pos: "ATA", top: 16 },
    { pos: "MEI", top: 42 },
    { pos: "DEF", top: 70 },
    { pos: "GOL", top: 90 },
  ];
  linhas.forEach((linha) => {
    const slotsLinha = estado.slots.filter((s) => s.pos === linha.pos);
    if (!slotsLinha.length) return;
    const div = document.createElement("div");
    div.className = "linha-campo";
    div.style.top = linha.top + "%";
    slotsLinha.forEach((s) => div.appendChild(criarSlotEl(s)));
    campo.appendChild(div);
  });
}

function criarSlotEl(slot) {
  const idx = estado.slots.indexOf(slot);
  const el = document.createElement("div");
  el.className = "slot" + (slot.jogador ? " preenchido" : "");
  el.dataset.idx = idx;

  let conteudoBola, nome, rating;
  if (slot.jogador) {
    conteudoBola = iniciais(slot.jogador.nome);
    nome = slot.jogador.nome;
    rating = estado.modo === "classico" ? slot.jogador.rating : "";
  } else {
    conteudoBola = POS_LABEL[slot.pos].slice(0, 3).toUpperCase();
    nome = "Vaga";
    rating = "";
  }

  el.innerHTML = `
    <div class="bola" ${slot.jogador && slot.clube ? `style="background:${slot.clube.cores[0]};color:${corContraste(slot.clube.cores[0])}"` : ""}>${conteudoBola}</div>
    <div class="nome-slot">${nome}</div>
    <div class="rating-slot">${rating}</div>`;
  return el;
}

function iniciais(nome) {
  const p = nome.split(" ");
  if (p.length === 1) return p[0].slice(0, 4);
  return (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function atualizarContador() {
  const feitos = estado.slots.filter((s) => s.jogador).length;
  $("#contador-picks").textContent = `${feitos} / ${estado.slots.length} escolhidos`;
  $("#btn-simular").disabled = feitos < estado.slots.length;
}

/* quais categorias ainda têm vaga */
function categoriasAbertas() {
  const set = new Set();
  estado.slots.forEach((s) => { if (!s.jogador) set.add(s.pos); });
  return set;
}

function primeiraVagaDe(pos) {
  return estado.slots.find((s) => s.pos === pos && !s.jogador);
}

/* ---------- sorteio de clube ---------- */
function girarClube() {
  const btn = $("#btn-girar");
  btn.classList.add("girando");
  setTimeout(() => btn.classList.remove("girando"), 400);

  // evita repetir o clube/temporada imediatamente anterior
  let clube;
  do {
    clube = CLUBES[Math.floor(Math.random() * CLUBES.length)];
  } while (estado.clubeAtual && clube === estado.clubeAtual && CLUBES.length > 1);

  estado.clubeAtual = clube;
  renderPainelClube(clube);
}

function renderPainelClube(clube) {
  const abertas = categoriasAbertas();
  const painel = $("#painel-clube");
  painel.classList.remove("vazio");
  const [c1, c2] = clube.cores;

  const jogadoresHtml = clube.jogadores.map((j) => {
    const disp = abertas.has(j.pos);
    const rt = estado.modo === "classico" ? `<span class="rt">${j.rating}</span>` : "";
    return `
      <div class="jogador ${disp ? "disponivel" : "indisponivel"}" data-nome="${j.nome}" data-pos="${j.pos}" data-rating="${j.rating}">
        <span class="pos">${j.pos}</span>
        <span class="nome">${j.nome}</span>
        ${rt}
      </div>`;
  }).join("");

  painel.innerHTML = `
    <div class="cabecalho-clube" style="background:linear-gradient(90deg, ${c1}, ${c2})">
      <div class="escudo" style="background:${c1};color:${corContraste(c1)}">${siglaClube(clube.nome)}</div>
      <div style="color:${corContraste(c1)}">
        <h3>${clube.nome}</h3>
        <div class="temp">${clube.temporada} · ${clube.apelido}</div>
      </div>
    </div>
    <div class="lista-jogadores">${jogadoresHtml}</div>`;

  painel.querySelectorAll(".jogador.disponivel").forEach((el) => {
    el.onclick = () => escolherJogador(el.dataset, clube);
  });
}

function siglaClube(nome) {
  const mapa = {
    "Santos": "SAN", "Flamengo": "FLA", "São Paulo": "SPF", "Corinthians": "COR",
    "Palmeiras": "PAL", "Grêmio": "GRE", "Cruzeiro": "CRU", "Internacional": "INT",
    "Vasco da Gama": "VAS", "Atlético-MG": "CAM", "Fluminense": "FLU", "Botafogo": "BOT",
  };
  return mapa[nome] || nome.slice(0, 3).toUpperCase();
}

/* ---------- escolher jogador ---------- */
function escolherJogador(dados, clube) {
  const slot = primeiraVagaDe(dados.pos);
  if (!slot) return;
  slot.jogador = { nome: dados.nome, pos: dados.pos, rating: Number(dados.rating) };
  slot.clube = clube;

  desenharCampo();
  marcarProximoAlvo();
  atualizarContador();

  // limpa o painel e pede novo giro, exceto se acabou
  estado.clubeAtual = null;
  const feitos = estado.slots.filter((s) => s.jogador).length;
  if (feitos < estado.slots.length) {
    $("#painel-clube").classList.add("vazio");
    $("#painel-clube").innerHTML = `<p class="dica-sorteio">Boa escolha! Gire novamente para sortear o próximo clube.</p>`;
  } else {
    $("#painel-clube").classList.add("vazio");
    $("#painel-clube").innerHTML = `<p class="dica-sorteio">XI completo! Clique em <b>Simular temporada</b>. 🏆</p>`;
    $("#btn-girar").disabled = true;
  }
}

function marcarProximoAlvo() {
  // destaque na próxima vaga (apenas visual)
  const prox = estado.slots.find((s) => !s.jogador);
  const els = $$("#campo .slot");
  els.forEach((el) => el.classList.remove("alvo"));
  if (prox) {
    const idx = estado.slots.indexOf(prox);
    const el = document.querySelector(`#campo .slot[data-idx="${idx}"]`);
    if (el) el.classList.add("alvo");
  }
}

/* ---------- iniciar draft ---------- */
function iniciarDraft() {
  construirSlots();
  estado.clubeAtual = null;
  $("#btn-girar").disabled = false;
  $("#modo-atual").textContent = estado.modo === "classico" ? "Modo Clássico" : "Modo Especialista";
  $("#painel-clube").classList.add("vazio");
  $("#painel-clube").innerHTML = `<p class="dica-sorteio">Gire para sortear um clube lendário e escolha um jogador para uma vaga aberta.</p>`;
  desenharCampo();
  marcarProximoAlvo();
  atualizarContador();
  trocarTela("tela-draft");
}

/* ====================================================================
 * SIMULAÇÃO DA TEMPORADA (38 rodadas)
 * ==================================================================== */
function simularTemporada() {
  const ratings = estado.slots.map((s) => s.jogador.rating);
  const overall = ratings.reduce((a, b) => a + b, 0) / ratings.length;

  // probabilidade de vitória por jogo a partir do overall do time
  let pVit = 0.5 + (overall - 70) * 0.025;
  pVit = Math.max(0.1, Math.min(0.99, pVit));
  const pEmp = (1 - pVit) * 0.6;

  let v = 0, e = 0, d = 0;
  for (let i = 0; i < 38; i++) {
    const r = Math.random();
    if (r < pVit) v++;
    else if (r < pVit + pEmp) e++;
    else d++;
  }
  const pontos = v * 3 + e;
  const perfeito = v === 38;

  mostrarResultado({ overall, v, e, d, pontos, perfeito });
}

function mostrarResultado({ overall, v, e, d, pontos, perfeito }) {
  const caixa = $("#caixa-resultado");

  let titulo, sub;
  if (perfeito) {
    titulo = "🏆 TEMPORADA PERFEITA!";
    sub = "Você conseguiu o impossível: 38 jogos, 38 vitórias, invicto. Para a história do Brasileirão!";
  } else if (d === 0) {
    titulo = "Invicto, mas com tropeços";
    sub = `Sua equipe não perdeu nenhum jogo, mas empatou ${e}. Faltou o killer instinct para o 38-0-0.`;
  } else if (pontos >= 80) {
    titulo = "Campeão com folga!";
    sub = `${pontos} pontos dariam o título com facilidade — mas o 38-0-0 segue intocável.`;
  } else if (pontos >= 65) {
    titulo = "Briga pelo título";
    sub = `${pontos} pontos. Um bom Brasileirão, longe da temporada perfeita.`;
  } else if (pontos >= 50) {
    titulo = "Meio de tabela";
    sub = `${pontos} pontos. Seu XI ficou no aceitável. Reforce o elenco!`;
  } else {
    titulo = "Zona de rebaixamento 😬";
    sub = `${pontos} pontos. Esse time não vai longe — bora montar outro.`;
  }

  const escalacao = estado.slots.map((s) =>
    `<span class="chip">${s.jogador.nome} <b>${s.jogador.pos}</b></span>`
  ).join("");

  caixa.innerHTML = `
    <div class="resultado-placar ${perfeito ? "perfeito" : ""}">${v}-${e}-${d}</div>
    <div class="resultado-titulo">${titulo}</div>
    <div class="resultado-sub">${sub}</div>
    <div class="barras">
      <div class="barra v"><div class="n">${v}</div><div class="l">Vitórias</div></div>
      <div class="barra e"><div class="n">${e}</div><div class="l">Empates</div></div>
      <div class="barra d"><div class="n">${d}</div><div class="l">Derrotas</div></div>
    </div>
    <div class="overall-final">Overall do XI: <b>${overall.toFixed(1)}</b> · ${pontos} pontos em 38 jogos</div>
    <div class="estrelas-final">${estrelas(overall)}</div>
    <div class="escalacao-final">${escalacao}</div>`;

  trocarTela("tela-resultado");
  if (perfeito) soltarConfete();
}

/* ---------- confete ---------- */
function soltarConfete() {
  const cont = $("#confete");
  const cores = ["#00a859", "#ffdf00", "#002776", "#ffffff", "#ff6b6b"];
  for (let i = 0; i < 120; i++) {
    const p = document.createElement("div");
    p.className = "confete-peca";
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = cores[Math.floor(Math.random() * cores.length)];
    p.style.animationDuration = 2 + Math.random() * 2 + "s";
    p.style.animationDelay = Math.random() * 0.6 + "s";
    cont.appendChild(p);
    setTimeout(() => p.remove(), 4500);
  }
}

/* ---------- eventos globais ---------- */
$("#btn-comecar").onclick = iniciarDraft;
$("#btn-girar").onclick = girarClube;
$("#btn-simular").onclick = simularTemporada;
$("#btn-recomecar").onclick = () => trocarTela("tela-config");
$("#btn-jogar-novamente").onclick = () => trocarTela("tela-config");

/* ---------- start ---------- */
montarFormacoes();
