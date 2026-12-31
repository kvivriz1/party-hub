(() => {
  "use strict";

  const PACKS = {
    animais: {
      label: "Animais",
      words: ["Capivara","Ornitorrinco","Pinguim","Girafa","Polvo","Morcego","Axolote","Camaleão","Lontra","Flamingo","Tamanduá","Tubarão","Canguru","Coruja","Pavão","Suricato","Baleia","Falcão","Jabuti","Furão","Hiena","Preguiça","Rinoceronte","Caranguejo","Tartaruga"]
    },
    personagens: {
      label: "Personagens",
      words: ["Batman","Homem-Aranha","Shrek","Goku","Darth Vader","Harry Potter","Barbie","Homer Simpson","Bob Esponja","Naruto","Elsa","Coringa","Pikachu","Luffy","Wolverine","Sonic","Mario","Princesa Leia","Wednesday Addams","Deadpool","Mônica","Chaves","Scooby-Doo","Woody","Stitch"]
    },
    profissões: {
      label: "Profissões",
      words: ["Astronauta","Detetive","Veterinário","Chef de cozinha","Bombeiro","Arquiteto","Dublador","Paleontólogo","Mecânico","Ilusionista","Jornalista","Enfermeiro","Piloto","Padeiro","Programador","Coveiro","Maquiador","Fotógrafo","Juiz","Oceanógrafo"]
    },
    comidas: {
      label: "Comidas",
      words: ["Coxinha","Sushi","Feijoada","Açaí","Brigadeiro","Tapioca","Lasanha","Pastel","Pão de queijo","Pipoca","Panqueca","Churrasco","Sashimi","Canjica","Taco","Fondue","Rapadura","Hambúrguer","Cuscuz","Bolo de cenoura"]
    },
    objetos: {
      label: "Objetos",
      words: ["Guarda-chuva","Controle remoto","Liquidificador","Skate","Relógio","Mochila","Lanterna","Tesoura","Ventilador","Travesseiro","Carregador","Binóculo","Bússola","Gramofone","Abajur","Patins","Megafone","Ampulheta","Cofre","Extintor"]
    },
    lugares: {
      label: "Lugares",
      words: ["Aeroporto","Hospital","Shopping","Biblioteca","Estádio","Museu","Delegacia","Fazenda","Aquário","Parque de diversões","Deserto","Vulcão","Ilha","Metrô","Castelo","Cassino","Cemitério","Restaurante","Estação espacial","Zoológico"]
    },
    filmesSeries: {
      label: "Filmes e séries",
      words: ["Titanic","Matrix","Stranger Things","Breaking Bad","Friends","The Office","Avatar","Jurassic Park","The Last of Us","Round 6","Toy Story","Divertida Mente","Interestelar","Wandinha","La Casa de Papel","Harry Potter","Shrek","O Rei Leão","De Volta para o Futuro","Procurando Nemo"]
    },
    games: {
      label: "Jogos",
      words: ["Minecraft","Roblox","Fortnite","GTA V","The Sims","Mario Kart","Pokémon","Free Fire","Zelda","God of War","Among Us","Stardew Valley","EA Sports FC","Brawl Stars","Clash Royale","Hollow Knight","Terraria","Overcooked","Undertale","Fall Guys"]
    }
  };

  const state = { players: [], categories: Object.keys(PACKS), seconds: 60, match: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  let overlay = null;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function sound(name) {
    if (window.partyHubSound) window.partyHubSound(name);
  }

  function stopTimer() {
    if (state.match && state.match.timerId) {
      clearInterval(state.match.timerId);
      state.match.timerId = null;
    }
  }

  function show(html) {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays("whoami-game-overlay");
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "whoami-game-overlay";
      overlay.className = "sub-screen impostor-overlay whoami-game-overlay hidden";
      document.body.append(overlay);
    }
    [
      "#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen",
      "#impostor-overlay", "#sync-game-overlay", "#detective-game-overlay",
      "#mime-game-overlay", "#stop-game-overlay", "#battleship-game-overlay"
    ].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner whoami-stage">' + html + "</div>";
    if ($("#ranking-open")) $("#ranking-open").classList.add("hidden");
    if ($("#rules-open")) $("#rules-open").classList.add("hidden");
    overlay.querySelectorAll("[data-who-action]").forEach((button) =>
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
    [
      "#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen",
      "#impostor-overlay", "#sync-game-overlay", "#detective-game-overlay",
      "#mime-game-overlay", "#stop-game-overlay"
    ].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    $("#app").classList.remove("hidden");
    if ($("#ranking-open")) $("#ranking-open").classList.remove("hidden");
    if ($("#rules-open")) $("#rules-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSetup() {
    state.players = [];
    state.categories = Object.keys(PACKS);
    state.seconds = 60;
    show(
      '<button class="back-button" data-who-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">QUEM SOU EU? · TESTA QUENTE</p><h1>Descubra quem você é.</h1>' +
      '<p>O grupo vê a palavra na tela e dá pistas. A pessoa da vez tenta adivinhar sem olhar para o celular.</p></div>' +
      '<div class="setup-panel whoami-setup-panel">' +
        '<div class="whoami-how-card"><span>?</span><div><strong>Como jogar</strong><p>Segure o celular com a tela virada para o grupo, sem olhar. O grupo dá dicas sem falar o nome. Alguém toca em “Acertei!” ou “Pular”.</p></div></div>' +
        '<form id="who-player-form"><label class="field-label" for="who-player-name">Participantes (2 a 12)</label><div class="add-player-row">' +
          '<input id="who-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required><button class="add-button" type="submit" aria-label="Adicionar">+</button></div></form>' +
        '<div class="player-list-heading"><span>QUEM VAI JOGAR</span><b id="who-player-count">0 / 12</b></div>' +
        '<div id="who-player-list" class="who-player-list"><p class="empty-players">Adicione pelo menos duas pessoas.</p></div>' +
        '<label class="field-label" for="who-seconds">Tempo por pessoa</label>' +
        '<select class="settings-select" id="who-seconds"><option value="45">45 segundos</option><option value="60" selected>1 minuto</option><option value="90">1 minuto e 30 segundos</option><option value="120">2 minutos</option></select>' +
        '<div class="stop-category-heading"><div><span class="eyebrow">BARALHOS</span><strong>Escolha os temas</strong></div><small>Um ou mais</small></div>' +
        '<div class="who-category-list">' + Object.entries(PACKS).map(([id, pack]) =>
          '<label class="stop-category-chip is-selected"><input type="checkbox" data-who-category="' + id + '" checked><span>' + escapeHTML(pack.label) + "</span></label>"
        ).join("") + "</div>" +
        '<p id="who-error" class="form-error" role="alert"></p>' +
        '<button class="primary-button full-button" id="who-start" data-who-action="start" disabled>Preparar o baralho <span>↗</span></button>' +
        '<p class="privacy-note"><span>♢</span> A palavra fica visível para o grupo, não para quem está adivinhando.</p>' +
      "</div>"
    );
    $("#who-player-form", overlay).addEventListener("submit", addPlayer);
    $("#who-seconds", overlay).addEventListener("change", (event) => { state.seconds = Number(event.target.value); });
    overlay.querySelectorAll("[data-who-category]").forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const id = checkbox.dataset.whoCategory;
        if (checkbox.checked && !state.categories.includes(id)) state.categories.push(id);
        if (!checkbox.checked) state.categories = state.categories.filter((item) => item !== id);
        checkbox.closest(".stop-category-chip").classList.toggle("is-selected", checkbox.checked);
        $("#who-start", overlay).disabled = state.players.length < 2 || state.categories.length === 0;
      });
    });
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#who-player-list", overlay);
    if (!list) return;
    $("#who-player-count", overlay).textContent = state.players.length + " / 12";
    $("#who-start", overlay).disabled = state.players.length < 2 || state.categories.length === 0;
    if (!state.players.length) {
      list.innerHTML = '<p class="empty-players">Adicione pelo menos duas pessoas.</p>';
      return;
    }
    list.innerHTML = "";
    state.players.forEach((name, index) => {
      const row = document.createElement("div");
      row.className = "stop-player-row";
      row.innerHTML = '<span class="player-number">' + String(index + 1).padStart(2, "0") + "</span>";
      const label = document.createElement("strong");
      label.textContent = name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-player";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Remover " + name);
      remove.addEventListener("click", () => {
        state.players.splice(index, 1);
        renderPlayers();
      });
      row.append(label, remove);
      list.append(row);
    });
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#who-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((player) => player.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#who-error", overlay).textContent = "Esse nome já está na lista.";
      return;
    }
    if (state.players.length >= 12) {
      $("#who-error", overlay).textContent = "O limite é de 12 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#who-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function startMatch() {
    if (state.players.length < 2 || !state.categories.length) return;
    const deck = [];
    state.categories.forEach((categoryId) => {
      const pack = PACKS[categoryId];
      pack.words.forEach((word) => deck.push({ word, category: pack.label }));
    });
    state.match = {
      players: state.players.slice(),
      deck: shuffle(deck),
      used: [],
      scores: state.players.map(() => 0),
      current: 0,
      seconds: state.seconds,
      remaining: state.seconds,
      timerId: null,
      correctThisTurn: 0
    };
    renderTurnHandoff();
  }

  function renderTurnHandoff() {
    const m = state.match;
    stopTimer();
    const player = m.players[m.current];
    show(
      '<div class="game-progress"><span>QUEM SOU EU? · TURNO ' + (m.current + 1) + " / " + m.players.length + '</span><b>' + m.seconds + " SEGUNDOS</b></div>" +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>É sua vez, <span class="game-gradient">' + escapeHTML(player) + ".</span></h1>" +
      "<p>Prepare-se para adivinhar o máximo de palavras antes do tempo acabar.</p></div>" +
      '<div class="who-handoff-card"><span class="who-question-mark">?</span><strong>' + escapeHTML(player) + "</strong><small>ADIVINHADOR(A) DA VEZ</small></div>" +
      '<div class="who-group-instructions"><strong>Para o grupo</strong><p>Quando a palavra aparecer, dê pistas sem falar o nome, soletrar, traduzir ou dizer a primeira letra. Vale explicar, imitar e fazer gestos.</p></div>' +
      '<button class="primary-button full-button" data-who-action="begin-turn">Começar meu turno <span>▶</span></button>'
    );
  }

  function beginTurn() {
    const m = state.match;
    m.remaining = m.seconds;
    m.correctThisTurn = 0;
    m.timerId = setInterval(() => {
      m.remaining = Math.max(0, m.remaining - 1);
      const timer = $("#who-time-left", overlay);
      const bar = $("#who-timer-bar", overlay);
      if (timer) timer.textContent = formatTime(m.remaining);
      if (bar) bar.style.width = (m.remaining / m.seconds * 100) + "%";
      if ([10, 5, 3, 2, 1].includes(m.remaining)) sound("timer");
      if (m.remaining <= 0) finishTurn(true);
    }, 1000);
    drawNextWord();
  }

  function formatTime(seconds) {
    return String(Math.max(0, Math.floor(seconds / 60))).padStart(2, "0") + ":" +
      String(Math.max(0, seconds % 60)).padStart(2, "0");
  }

  function drawNextWord() {
    const m = state.match;
    if (!m.deck.length) {
      const previous = m.activeCard;
      m.deck = shuffle(m.used.filter((card) => !previous || card.word !== previous.word));
      m.used = previous ? [previous] : [];
      if (!m.deck.length) {
        finishTurn(false);
        return;
      }
    }
    const card = m.deck.pop();
    m.activeCard = card;
    m.used.push(card);
    renderWord();
  }

  function renderWord() {
    const m = state.match;
    const card = m.activeCard;
    show(
      '<div class="game-progress"><span>QUEM SOU EU? · ' + escapeHTML(m.players[m.current].toLocaleUpperCase("pt-BR")) + '</span><b id="who-time-left">' + formatTime(m.remaining) + "</b></div>" +
      '<div class="who-time-track"><span id="who-timer-bar" style="width:' + (m.remaining / m.seconds * 100) + '%"></span></div>' +
      '<div class="who-phone-card"><span class="who-phone-category">' + escapeHTML(card.category) + "</span><small>QUEM ESTÁ COM O CELULAR NÃO DEVE OLHAR</small>" +
      '<strong>' + escapeHTML(card.word) + "</strong><span class=\"who-phone-hint\">Dê pistas sem falar o nome</span></div>" +
      '<div class="who-score-strip"><span>ACERTOS DE ' + escapeHTML(m.players[m.current].toLocaleUpperCase("pt-BR")) + '</span><b>' + m.correctThisTurn + "</b></div>" +
      '<div class="who-action-buttons"><button class="primary-button" data-who-action="correct">✓ Acertei!</button><button class="secondary-button" data-who-action="skip">Pular ↷</button></div>' +
      '<button class="vote-skip who-end-turn" data-who-action="end-turn">Terminar meu turno</button>' +
      '<p class="game-footnote">O grupo deve tocar em “Acertei!” quando a pessoa descobrir a palavra. Cada acerto vale 1 ponto.</p>'
    );
  }

  function correctWord() {
    const m = state.match;
    m.scores[m.current] += 1;
    m.correctThisTurn += 1;
    sound("success");
    drawNextWord();
  }

  function skipWord() {
    sound("warning");
    drawNextWord();
  }

  function finishTurn(timedOut) {
    const m = state.match;
    if (!m || !m.timerId && m.turnEnded) return;
    stopTimer();
    m.turnEnded = true;
    sound(timedOut ? "warning" : "reveal");
    show(
      '<div class="game-progress"><span>QUEM SOU EU? · TURNO CONCLUÍDO</span><b>' + (m.current + 1) + " / " + m.players.length + "</b></div>" +
      '<div class="result-hero ' + (m.correctThisTurn > 0 ? "result-group" : "result-draw") + '"><p class="eyebrow">' +
      (timedOut ? "TEMPO ESGOTADO" : "VOCÊ ENCERROU") + '</p><div class="result-symbol">?</div><h1>' +
      m.correctThisTurn + (m.correctThisTurn === 1 ? " acerto!" : " acertos!") + "</h1><p>" +
      escapeHTML(m.players[m.current]) + " marcou " + m.correctThisTurn + (m.correctThisTurn === 1 ? " ponto neste turno." : " pontos neste turno.") + "</p></div>" +
      '<button class="primary-button full-button" data-who-action="next-player">' +
      (m.current + 1 >= m.players.length ? "Ver resultado final" : "Passar para " + escapeHTML(m.players[m.current + 1])) + " <span>→</span></button>"
    );
  }

  function finishGame() {
    const m = state.match;
    const highest = Math.max(...m.scores);
    const winners = highest > 0 ? m.players.filter((_, index) => m.scores[index] === highest) : [];
    if (winners.length) {
      const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
      winners.forEach((name) => { scores[name] = (scores[name] || 0) + 1; });
    }
    const rows = m.players.map((player, index) => ({ player, score: m.scores[index], index }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((entry, index) => '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + "</span><strong>" +
        escapeHTML(entry.player) + "</strong><b>" + entry.score + (entry.score === 1 ? " acerto" : " acertos") + "</b></div>").join("");
    show(
      '<div class="game-progress"><span>QUEM SOU EU? · FIM DE JOGO</span><b>PLACAR FINAL</b></div>' +
      '<div class="result-hero ' + (winners.length ? "result-group" : "result-draw") + '"><p class="eyebrow">RESULTADO</p><div class="result-symbol">?</div><h1>' +
      (winners.length ? (winners.length === 1 ? escapeHTML(winners[0]) + " venceu!" : "Empate no topo!") : "Ninguém acertou.") + "</h1><p>" +
      (winners.length ? "Maior pontuação: " + highest + (highest === 1 ? " acerto." : " acertos.") : "Joguem outra partida e tentem reconhecer mais palavras.") + "</p></div>" +
      '<div class="result-section"><div class="result-section-title">CLASSIFICAÇÃO</div><div class="ranking-list">' + rows + "</div></div>" +
      '<button class="primary-button full-button" data-who-action="rematch">Jogar novamente <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-who-action="home">Voltar aos jogos</button>'
    );
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.whoAction;
    const m = state.match;
    if (action === "home") home();
    else if (action === "start") startMatch();
    else if (action === "begin-turn") beginTurn();
    else if (action === "correct") correctWord();
    else if (action === "skip") skipWord();
    else if (action === "end-turn") finishTurn(false);
    else if (action === "next-player") {
      m.turnEnded = false;
      m.current += 1;
      if (m.current >= m.players.length) finishGame();
      else renderTurnHandoff();
    } else if (action === "rematch") startMatch();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="whoami"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    renderSetup();
  }, true);
})();