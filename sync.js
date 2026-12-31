(() => {
  "use strict";

  const prompts = [
    "Uma comida que combina com domingo.",
    "Algo que você levaria para uma ilha deserta.",
    "Uma cor que transmite tranquilidade.",
    "Um animal que seria um ótimo bichinho de estimação.",
    "Uma coisa que não pode faltar numa festa.",
    "Um sabor clássico de sorvete.",
    "Um lugar perfeito para passar as férias.",
    "Um superpoder útil no dia a dia.",
    "Algo que sempre some dentro de casa.",
    "Uma comida típica de aniversário.",
    "Um aplicativo que muita gente usa todos os dias.",
    "Uma coisa que dá medo durante a noite.",
    "Um objeto indispensável numa viagem.",
    "Uma bebida boa para um dia quente.",
    "Um personagem muito conhecido.",
    "Uma coisa que faz barulho de manhã.",
    "Um esporte que combina com a praia.",
    "Uma desculpa clássica para chegar atrasado.",
    "Algo que você encontra em quase toda cozinha.",
    "Uma coisa que representa o Brasil.",
    "Um presente que quase todo mundo gostaria de ganhar.",
    "Uma atividade boa para fazer com amigos.",
    "Algo que é difícil fazer sem internet.",
    "Uma coisa que você costuma esquecer em casa.",
    "Um item que não pode faltar numa mochila."
  ];

  const state = { players: [], match: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  let overlay = null;

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function normalize(answer) {
    return String(answer).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR").replace(/[^\p{L}\p{N}\s]/gu, "")
      .trim().replace(/\s+/g, " ");
  }

  function show(html) {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays("sync-game-overlay");
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "sync-game-overlay";
      overlay.className = "sub-screen impostor-overlay hidden";
      document.body.append(overlay);
    }
    ["#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#impostor-overlay",
      "#detective-game-overlay", "#mime-game-overlay", "#battleship-game-overlay", "#battleship-game-overlay"].forEach((selector) => {
      const el = $(selector);
      if (el) el.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner impostor-stage">' + html + '</div>';
    if ($("#ranking-open")) $("#ranking-open").classList.add("hidden");
    if ($("#rules-open")) $("#rules-open").classList.add("hidden");
    overlay.querySelectorAll("[data-sync-action]").forEach((button) =>
      button.addEventListener("click", handleAction)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function home() {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays();
    state.match = null;
    state.players = [];
    if (overlay) overlay.classList.add("hidden");
    ["#setup-screen", "#lobby-screen", "#ranking-screen", "#impostor-overlay",
      "#detective-game-overlay", "#mime-game-overlay"].forEach((selector) => {
      const el = $(selector);
      if (el) el.classList.add("hidden");
    });
    $("#app").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    $("#rules-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSetup() {
    show(
      '<button class="back-button" data-sync-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">SINCRONIA · CONFIGURAÇÃO</p><h1>Quem pensa igual?</h1><p>Adicione a galera. Todos responderão à mesma pergunta, um por vez, sem ver as respostas anteriores.</p></div>' +
      '<div class="setup-panel">' +
        '<label class="field-label" for="sync-rounds">Quantidade de rodadas</label><select class="settings-select" id="sync-rounds"><option value="3">3 rodadas</option><option value="5" selected>5 rodadas</option><option value="7">7 rodadas</option></select>' +
        '<form id="sync-player-form" class="module-player-form"><label class="field-label" for="sync-player-name">Nome do participante</label><div class="add-player-row"><input id="sync-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required><button class="add-button" type="submit" aria-label="Adicionar">+</button></div></form>' +
        '<div class="player-list-heading"><span>PARTICIPANTES</span><b id="sync-player-count">0</b></div><ul id="sync-player-list" class="player-list"><li class="empty-players">Adicione pelo menos 3 pessoas.</li></ul>' +
        '<p id="sync-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="sync-start" data-sync-action="start" disabled>Começar Sincronia <span>→</span></button>' +
      '</div>'
    );
    $("#sync-player-form", overlay).addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#sync-player-list", overlay);
    if (!list) return;
    $("#sync-player-count", overlay).textContent = String(state.players.length);
    $("#sync-start", overlay).disabled = state.players.length < 3;
    if (!state.players.length) {
      list.innerHTML = '<li class="empty-players">Adicione pelo menos 3 pessoas.</li>';
      return;
    }
    list.innerHTML = "";
    state.players.forEach((name, index) => {
      const row = document.createElement("li");
      row.innerHTML = '<span class="player-number">' + String(index + 1).padStart(2, "0") +
        '</span><span></span><button class="remove-player" type="button" aria-label="Remover">×</button>';
      $("span:nth-child(2)", row).textContent = name;
      $("button", row).addEventListener("click", () => {
        state.players.splice(index, 1);
        renderPlayers();
      });
      list.append(row);
    });
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#sync-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((entry) => entry.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#sync-error", overlay).textContent = "Esse nome já está na lista.";
      return;
    }
    if (state.players.length >= 20) {
      $("#sync-error", overlay).textContent = "O limite é de 20 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#sync-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function startMatch() {
    const rounds = Number($("#sync-rounds", overlay).value);
    state.match = {
      rounds,
      round: 1,
      scores: state.players.map(() => 0),
      prompt: "",
      order: [],
      index: 0,
      answers: [],
      groups: []
    };
    startRound();
  }

  function startRound() {
    const m = state.match;
    m.prompt = prompts[Math.floor(Math.random() * prompts.length)];
    m.order = shuffle(state.players.map((_, index) => index));
    m.index = 0;
    m.answers = Array(state.players.length).fill("");
    renderPass();
  }

  function renderPass() {
    const m = state.match;
    const name = state.players[m.order[m.index]];
    show(
      '<div class="game-progress"><span>RODADA ' + m.round + ' DE ' + m.rounds + '</span><b>' + (m.index + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">RESPOSTA PRIVADA</p><h1>Passe para <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>Somente essa pessoa deve olhar para a tela. As respostas anteriores ficam escondidas.</p></div>' +
      '<div class="privacy-card"><div class="privacy-icon">⌁</div><strong>Todo mundo recebe a mesma pergunta.</strong><p>Não conversem sobre a resposta antes de todos responderem.</p><button class="primary-button full-button" data-sync-action="answer">Estou com o celular <span>→</span></button></div>'
    );
  }

  function renderAnswer() {
    const m = state.match;
    const name = state.players[m.order[m.index]];
    show(
      '<div class="game-progress"><span>RODADA ' + m.round + '</span><b>RESPOSTA ' + (m.index + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">PERGUNTA DA RODADA</p><h1>' + escapeHTML(m.prompt) + '</h1><p>' + escapeHTML(name) + ', escreva uma resposta curta. Os outros não verão sua resposta agora.</p></div>' +
      '<form id="sync-answer-form" class="answer-form"><label class="field-label" for="sync-answer">Sua resposta</label><input id="sync-answer" maxlength="40" autocomplete="off" placeholder="Digite uma palavra ou expressão..." required><button class="primary-button full-button" type="submit">Enviar resposta <span>→</span></button></form>'
    );
    $("#sync-answer-form", overlay).addEventListener("submit", (event) => {
      event.preventDefault();
      const answer = $("#sync-answer", overlay).value.trim();
      if (!answer) return;
      m.answers[m.order[m.index]] = answer;
      m.index += 1;
      if (m.index >= m.order.length) renderRoundResult();
      else renderPass();
    });
    $("#sync-answer", overlay).focus({ preventScroll: true });
  }

  function renderRoundResult() {
    const m = state.match;
    const groups = new Map();
    m.answers.forEach((answer, index) => {
      const key = normalize(answer);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(index);
    });
    m.groups = Array.from(groups.values()).filter((group) => group.length > 1);
    m.groups.forEach((group) => group.forEach((index) => { m.scores[index] += 1; }));
    const matched = new Set(m.groups.flat());
    const answerHTML = state.players.map((name, index) =>
      '<div class="sync-answer-row ' + (matched.has(index) ? "in-sync" : "") + '"><span class="player-number">' +
      String(index + 1).padStart(2, "0") + '</span><strong>' + escapeHTML(name) + '</strong><span class="sync-answer-value">' +
      escapeHTML(m.answers[index]) + '</span>' + (matched.has(index) ? '<b class="sync-match-mark">SINCRONIZOU +1</b>' : '<small>SEM PAR</small>') + '</div>'
    ).join("");
    show(
      '<div class="game-progress"><span>RESULTADO DA RODADA ' + m.round + '</span><b>' + m.groups.length + ' GRUPOS EM SINTONIA</b></div>' +
      '<div class="game-heading"><p class="eyebrow">RESPOSTAS REVELADAS</p><h1>Quem pensou <span class="game-gradient">igual?</span></h1><p>' + escapeHTML(m.prompt) + '</p></div>' +
      '<div class="sync-answer-list">' + answerHTML + '</div>' +
      '<div class="next-step-note"><span>✦</span><div><strong>Como pontua?</strong><p>Quem escreveu exatamente a mesma resposta que outra pessoa ganha 1 ponto. Respostas únicas não pontuam.</p></div></div>' +
      '<button class="primary-button full-button" data-sync-action="' + (m.round >= m.rounds ? "finish" : "next") + '">' +
      (m.round >= m.rounds ? "Ver resultado final" : "Próxima rodada") + ' <span>→</span></button>'
    );
  }

  function finish() {
    const m = state.match;
    const highest = Math.max(...m.scores);
    const winners = highest > 0 ? m.scores.map((score, index) => score === highest ? index : -1).filter((index) => index >= 0) : [];
    if (winners.length) {
      const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
      winners.forEach((index) => {
        const name = state.players[index];
        scores[name] = (scores[name] || 0) + 1;
      });
    }
    const ranking = state.players.map((name, index) => ({ name, score: m.scores[index] }))
      .sort((a, b) => b.score - a.score);
    const rows = ranking.map((entry, index) =>
      '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' +
      escapeHTML(entry.name) + '</strong><b>' + entry.score + (entry.score === 1 ? " ponto" : " pontos") + '</b></div>'
    ).join("");
    show(
      '<div class="game-progress"><span>SINCRONIA CONCLUÍDA</span><b>' + m.rounds + ' RODADAS</b></div>' +
      '<div class="result-hero ' + (winners.length ? "result-group" : "result-draw") + '"><p class="eyebrow">RESULTADO FINAL</p><div class="result-symbol">⌁</div><h1>' +
      (winners.length ? (winners.length === 1 ? "Sintonia perfeita!" : "Conexão em grupo!") : "Ninguém pontuou.") +
      '</h1><p>' + (winners.length ? "Quem mais combinou respostas levou a rodada. Empates no topo também vencem." : "Ninguém conseguiu repetir uma resposta. Tentem de novo!") + '</p></div>' +
      '<div class="result-section"><div class="result-section-title">PLACAR FINAL</div><div class="ranking-list">' + rows + '</div></div>' +
      '<button class="primary-button full-button" data-sync-action="rematch">Jogar novamente <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-sync-action="home">Voltar ao início</button>'
    );
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.syncAction;
    if (action === "home") home();
    else if (action === "start") startMatch();
    else if (action === "answer") renderAnswer();
    else if (action === "next") {
      state.match.round += 1;
      startRound();
    } else if (action === "finish") finish();
    else if (action === "rematch") renderSetup();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="sync"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    state.players = [];
    state.match = null;
    renderSetup();
  }, true);
})();