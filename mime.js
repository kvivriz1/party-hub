(() => {
  "use strict";

  const wordPacks = {
    comida: ["Pizza", "Sushi", "Coxinha", "Lasanha", "Hambúrguer", "Pipoca", "Brigadeiro", "Pastel", "Churrasco", "Sorvete", "Tapioca", "Açaí"],
    animais: ["Capivara", "Pinguim", "Girafa", "Polvo", "Morcego", "Golfinho", "Canguru", "Coruja", "Jacaré", "Tubarão", "Panda", "Camaleão"],
    lugares: ["Praia", "Aeroporto", "Hospital", "Shopping", "Escola", "Cinema", "Biblioteca", "Estádio", "Museu", "Fazenda", "Hotel", "Parque"],
    objetos: ["Guarda-chuva", "Controle remoto", "Liquidificador", "Skate", "Relógio", "Mochila", "Fone de ouvido", "Lanterna", "Tesoura", "Câmera", "Ventilador", "Óculos"],
    personagens: ["Batman", "Homem-Aranha", "Shrek", "Mario", "Goku", "Darth Vader", "Harry Potter", "Barbie", "Bob Esponja", "Mickey", "Naruto", "Pikachu"],
    filmes: ["Titanic", "Matrix", "Stranger Things", "Breaking Bad", "Friends", "Avatar", "Jurassic Park", "Toy Story", "Divertida Mente", "Interestelar", "Wandinha", "Round 6"],
    jogos: ["Minecraft", "Roblox", "Fortnite", "GTA V", "The Sims", "Mario Kart", "Pokémon", "Free Fire", "God of War", "Among Us", "Stardew Valley", "Brawl Stars"],
    esportes: ["Futebol", "Basquete", "Vôlei", "Tênis", "Natação", "Surfe", "Boxe", "Judô", "Fórmula 1", "Ciclismo", "Handebol", "Ginástica"]
  };

  const state = { players: [], category: "all", seconds: 60, match: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  let overlay = null;
  let timerId = null;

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

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function show(html) {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays("mime-game-overlay");
    stopTimer();
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "mime-game-overlay";
      overlay.className = "sub-screen impostor-overlay hidden";
      document.body.append(overlay);
    }
    ["#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#impostor-overlay",
      "#sync-game-overlay", "#detective-game-overlay", "#stop-game-overlay", "#whoami-game-overlay", "#battleship-game-overlay"].forEach((selector) => {
      const el = $(selector);
      if (el) el.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner impostor-stage">' + html + '</div>';
    if ($("#ranking-open")) $("#ranking-open").classList.add("hidden");
    if ($("#rules-open")) $("#rules-open").classList.add("hidden");
    overlay.querySelectorAll("[data-mime-action]").forEach((button) =>
      button.addEventListener("click", handleAction)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function home() {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays();
    stopTimer();
    state.match = null;
    state.players = [];
    if (overlay) overlay.classList.add("hidden");
    ["#setup-screen", "#lobby-screen", "#ranking-screen", "#impostor-overlay",
      "#sync-game-overlay", "#detective-game-overlay", "#stop-game-overlay", "#whoami-game-overlay", "#battleship-game-overlay"].forEach((selector) => {
      const el = $(selector);
      if (el) el.classList.add("hidden");
    });
    $("#app").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    $("#rules-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSetup() {
    const categoryOptions = [
      ["all", "Todas as categorias"], ["comida", "Comida"], ["animais", "Animais"],
      ["lugares", "Lugares"], ["objetos", "Objetos"], ["personagens", "Personagens"],
      ["filmes", "Filmes e séries"], ["jogos", "Jogos"], ["esportes", "Esportes"]
    ].map(([value, label]) => '<option value="' + value + '">' + label + '</option>').join("");
    show(
      '<button class="back-button" data-mime-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">MÍMICA · CONFIGURAÇÃO</p><h1>Quem vai atuar?</h1><p>Cada participante recebe uma palavra secreta, faz a mímica e o grupo tenta acertar antes do tempo acabar.</p></div>' +
      '<div class="setup-panel">' +
        '<label class="field-label" for="mime-category">Tema das palavras</label><select class="settings-select" id="mime-category">' + categoryOptions + '</select>' +
        '<label class="field-label mime-field-gap" for="mime-seconds">Tempo por pessoa</label><select class="settings-select" id="mime-seconds"><option value="45">45 segundos</option><option value="60" selected>60 segundos</option><option value="90">90 segundos</option></select>' +
        '<form id="mime-player-form" class="module-player-form"><label class="field-label" for="mime-player-name">Nome do participante</label><div class="add-player-row"><input id="mime-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required><button class="add-button" type="submit" aria-label="Adicionar">+</button></div></form>' +
        '<div class="player-list-heading"><span>PARTICIPANTES</span><b id="mime-player-count">0</b></div><ul id="mime-player-list" class="player-list"><li class="empty-players">Adicione pelo menos 3 pessoas.</li></ul>' +
        '<p class="privacy-note"><span>♢</span> A palavra aparece apenas para quem vai fazer a mímica.</p>' +
        '<p id="mime-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="mime-start" data-mime-action="start" disabled>Sortear ordem <span>→</span></button>' +
      '</div>'
    );
    $("#mime-player-form", overlay).addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#mime-player-list", overlay);
    if (!list) return;
    $("#mime-player-count", overlay).textContent = String(state.players.length);
    $("#mime-start", overlay).disabled = state.players.length < 3;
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
    const input = $("#mime-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((entry) => entry.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#mime-error", overlay).textContent = "Esse nome já está na lista.";
      return;
    }
    if (state.players.length >= 20) {
      $("#mime-error", overlay).textContent = "O limite é de 20 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#mime-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function pickWord() {
    const pool = state.category === "all" ? Object.values(wordPacks).flat() : wordPacks[state.category];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function startMatch() {
    state.category = $("#mime-category", overlay).value;
    state.seconds = Number($("#mime-seconds", overlay).value);
    state.match = {
      categoryLabel: state.category === "all" ? "Variado" : ({
        comida: "Comida", animais: "Animais", lugares: "Lugares", objetos: "Objetos",
        personagens: "Personagens", filmes: "Filmes e séries", jogos: "Jogos", esportes: "Esportes"
      })[state.category],
      order: shuffle(state.players.map((_, index) => index)),
      turn: 0,
      scores: state.players.map(() => 0),
      word: "",
      remaining: state.seconds,
      completed: []
    };
    renderTurnHandoff();
  }

  function renderTurnHandoff() {
    const m = state.match;
    const player = state.players[m.order[m.turn]];
    show(
      '<div class="game-progress"><span>MÍMICA · RODADA ' + (m.turn + 1) + ' DE ' + state.players.length + '</span><b>ORDEM SORTEADA</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PRÓXIMO ATOR</p><h1>Passe para <span class="game-gradient">' + escapeHTML(player) + '.</span></h1><p>Somente essa pessoa deve ver a palavra. O grupo não pode olhar para esta tela agora.</p></div>' +
      '<div class="privacy-card"><div class="privacy-icon">✳</div><strong>Preparado para interpretar?</strong><p>Quando estiver sozinho com o celular, toque para receber sua palavra.</p><button class="primary-button full-button" data-mime-action="reveal">Ver minha palavra <span>◉</span></button></div>'
    );
  }

  function renderWord() {
    const m = state.match;
    const player = state.players[m.order[m.turn]];
    m.word = pickWord();
    show(
      '<div class="game-progress"><span>MÍMICA · PALAVRA SECRETA</span><b>' + (m.turn + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">SÓ VOCÊ PODE VER</p><h1>Sua vez, <span class="game-gradient">' + escapeHTML(player) + '.</span></h1><p>Não fale, não escreva no ar e não mostre a palavra. Use apenas gestos e movimentos.</p></div>' +
      '<div class="mime-secret-card"><small>SUA PALAVRA</small><strong>' + escapeHTML(m.word) + '</strong><span>Tema: ' + escapeHTML(m.categoryLabel) + '</span></div>' +
      '<button class="primary-button full-button" data-mime-action="start-timer">Já vi a palavra — começar! <span>→</span></button>'
    );
  }

  function renderTimer() {
    const m = state.match;
    m.remaining = state.seconds;
    const player = state.players[m.order[m.turn]];
    show(
      '<div class="game-progress"><span>MÍMICA EM ANDAMENTO</span><b>' + escapeHTML(player) + ' ESTÁ ATUANDO</b></div>' +
      '<div class="mime-timer-stage"><p class="eyebrow">O GRUPO TEM</p><div id="mime-clock" class="mime-clock">' + m.remaining + '</div><span>SEGUNDOS</span><p>Celular à vista para todos. Não há palavra na tela!</p></div>' +
      '<button class="primary-button full-button" data-mime-action="correct">Acertaram! <span>✓</span></button>' +
      '<button class="secondary-button full-button" data-mime-action="skip">Pular palavra</button>' +
      '<p class="game-footnote">Qualquer pessoa pode tocar em “Acertaram!” quando o grupo descobrir.</p>'
    );
    timerId = window.setInterval(() => {
      m.remaining -= 1;
      const clock = $("#mime-clock", overlay);
      if (clock) clock.textContent = String(Math.max(0, m.remaining));
      if (m.remaining <= 0) {
        stopTimer();
        renderTurnResult(false, "O tempo acabou!");
      }
    }, 1000);
  }

  function renderTurnResult(correct, title) {
    const m = state.match;
    const actorIndex = m.order[m.turn];
    if (correct) m.scores[actorIndex] += 1;
    m.completed.push({ actorIndex, word: m.word, correct });
    show(
      '<div class="game-progress"><span>FIM DA MÍMICA</span><b>' + (m.turn + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="result-hero ' + (correct ? "result-group" : "result-draw") + '"><p class="eyebrow">RESULTADO DA VEZ DE ' + escapeHTML(state.players[actorIndex].toLocaleUpperCase("pt-BR")) + '</p><div class="result-symbol">' + (correct ? "✓" : "↻") + '</div><h1>' + title + '</h1><p>' + (correct ? "Ponto para quem fez a mímica!" : "Não teve ponto nesta vez. A próxima pessoa assume.") + '</p></div>' +
      '<div class="mime-secret-card"><small>A PALAVRA ERA</small><strong>' + escapeHTML(m.word) + '</strong></div>' +
      '<button class="primary-button full-button" data-mime-action="next">' + (m.turn === m.order.length - 1 ? "Ver placar final" : "Próximo participante") + ' <span>→</span></button>'
    );
  }

  function finishMatch() {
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
    const history = m.completed.map((entry) =>
      '<div class="result-vote-row"><span>' + escapeHTML(state.players[entry.actorIndex]) + ' — ' + escapeHTML(entry.word) +
      '</span><strong>' + (entry.correct ? "Acertou" : "Não acertou") + '</strong></div>'
    ).join("");
    show(
      '<div class="game-progress"><span>MÍMICA CONCLUÍDA</span><b>PLACAR FINAL</b></div>' +
      '<div class="result-hero ' + (winners.length ? "result-group" : "result-draw") + '"><p class="eyebrow">RESULTADO</p><div class="result-symbol">✳</div><h1>' +
      (winners.length ? (winners.length === 1 ? "Mestre da mímica!" : "Empate na liderança!") : "Sem pontos desta vez.") +
      '</h1><p>Quem acertou durante seu turno marcou um ponto. Empates no topo também vencem.</p></div>' +
      '<div class="result-section"><div class="result-section-title">PLACAR</div><div class="ranking-list">' + rows + '</div></div>' +
      '<div class="result-section"><div class="result-section-title">PALAVRAS DA PARTIDA</div><div class="result-votes">' + history + '</div></div>' +
      '<button class="primary-button full-button" data-mime-action="rematch">Jogar novamente <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-mime-action="home">Voltar ao início</button>'
    );
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.mimeAction;
    const m = state.match;
    if (action === "home") home();
    else if (action === "start") startMatch();
    else if (action === "reveal") renderWord();
    else if (action === "start-timer") renderTimer();
    else if (action === "correct") renderTurnResult(true, "Acertaram!");
    else if (action === "skip") renderTurnResult(false, "Palavra pulada.");
    else if (action === "next") {
      m.turn += 1;
      if (m.turn >= m.order.length) finishMatch();
      else renderTurnHandoff();
    } else if (action === "rematch") renderSetup();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="mime"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    state.players = [];
    state.match = null;
    renderSetup();
  }, true);
})();