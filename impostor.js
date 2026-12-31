(() => {
  "use strict";

  const packs = {
    comida: ["Pizza", "Sushi", "Coxinha", "Lasanha", "Hambúrguer", "Açaí", "Pipoca", "Feijoada", "Brigadeiro", "Pastel", "Churrasco", "Panqueca", "Tapioca", "Sorvete", "Pão de queijo"],
    animais: ["Capivara", "Pinguim", "Girafa", "Polvo", "Morcego", "Golfinho", "Canguru", "Coruja", "Jacaré", "Tubarão", "Panda", "Camaleão", "Lontra", "Lobo", "Flamingo"],
    lugares: ["Praia", "Aeroporto", "Hospital", "Shopping", "Escola", "Cinema", "Parque de diversões", "Biblioteca", "Estádio", "Museu", "Academia", "Restaurante", "Fazenda", "Delegacia", "Hotel"],
    objetos: ["Guarda-chuva", "Controle remoto", "Liquidificador", "Skate", "Relógio", "Mochila", "Fone de ouvido", "Lanterna", "Tesoura", "Câmera", "Ventilador", "Chave", "Óculos", "Travesseiro", "Carregador"],
    personagens: ["Batman", "Homem-Aranha", "Shrek", "Mario", "Goku", "Darth Vader", "Harry Potter", "Barbie", "Homer Simpson", "Bob Esponja", "Mickey", "Naruto", "Elsa", "Coringa", "Pikachu"],
    profissões: ["Bombeiro", "Chef de cozinha", "Detetive", "Astronauta", "Professor", "Piloto", "Veterinário", "Mágico", "Programador", "Mecânico", "Jornalista", "Arquiteto", "Enfermeiro", "Fotógrafo", "Padeiro"]
  };
  const categoryNames = {
    all: "Variada", comida: "Comida", animais: "Animais", lugares: "Lugares",
    objetos: "Objetos", personagens: "Personagens", profissões: "Profissões", custom: "Personalizada"
  };
  const state = {
    players: [], category: "all", customWords: "", impostorCount: 1,
    match: null, phase: "setup"
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  let overlay;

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

  function showOverlay(html, inGame = false) {
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "impostor-overlay";
      overlay.className = "sub-screen impostor-overlay hidden";
      overlay.setAttribute("aria-live", "polite");
      document.body.append(overlay);
    }
    document.querySelectorAll("#app, #setup-screen, #lobby-screen, #ranking-screen").forEach((el) => el.classList.add("hidden"));
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner impostor-stage">' + html + '</div>';
    const rankingButton = $("#ranking-open");
    if (rankingButton) rankingButton.classList.toggle("hidden", inGame);
    overlay.querySelectorAll("[data-imp-action]").forEach((button) => {
      button.addEventListener("click", handleAction);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHome() {
    state.match = null;
    state.players = [];
    if (overlay) overlay.classList.add("hidden");
    document.querySelectorAll("#setup-screen, #lobby-screen, #ranking-screen").forEach((el) => el.classList.add("hidden"));
    $("#app").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateImpostorCountOptions() {
    const select = $("#imp-amount", overlay);
    if (!select) return;
    const max = Math.max(1, Math.min(4, Math.floor((state.players.length - 1) / 2)));
    const selected = Math.min(state.impostorCount, max);
    select.innerHTML = "";
    for (let amount = 1; amount <= max; amount += 1) {
      const option = document.createElement("option");
      option.value = String(amount);
      option.textContent = amount === 1 ? "1 impostor" : amount + " impostores";
      select.append(option);
    }
    select.value = String(selected);
    state.impostorCount = selected;
  }

  function renderSetup() {
    showOverlay(
      '<button class="back-button" data-imp-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">IMPOSTOR · CONFIGURAÇÃO</p><h1>Quem vai jogar?</h1><p>Adicione a galera e defina as regras. Os nomes não serão salvos.</p></div>' +
      '<div class="setup-panel">' +
        '<div class="impostor-settings-block"><div class="settings-title"><span>⚙</span><div><strong>Regras da rodada</strong><small>PERSONALIZE A PARTIDA</small></div></div>' +
          '<label class="field-label" for="imp-category">Categoria da palavra</label>' +
          '<select class="settings-select" id="imp-category"><option value="all">Todas as categorias</option><option value="comida">Comida</option><option value="animais">Animais</option><option value="lugares">Lugares</option><option value="objetos">Objetos</option><option value="personagens">Personagens</option><option value="profissões">Profissões</option><option value="custom">Lista personalizada</option></select>' +
          '<div id="imp-custom-wrap" class="custom-words-wrap hidden"><label class="field-label" for="imp-custom">Suas palavras</label><textarea id="imp-custom" class="settings-textarea" rows="3" placeholder="Ex.: Minecraft, praia, bicicleta...&#10;Separe por vírgula ou linha."></textarea><small>Adicione pelo menos uma palavra. O jogo sorteará uma delas.</small></div>' +
          '<label class="field-label impostor-count-label" for="imp-amount">Quantidade de impostores</label><select class="settings-select" id="imp-amount"><option value="1">1 impostor</option></select>' +
          '<p class="settings-hint">Sempre haverá pelo menos uma pessoa que conhece a palavra.</p>' +
        '</div>' +
        '<form id="imp-player-form"><label class="field-label" for="imp-player-name">Nome do participante</label><div class="add-player-row"><input id="imp-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required><button type="submit" class="add-button" aria-label="Adicionar participante">+</button></div></form>' +
        '<div class="player-list-heading"><span>PARTICIPANTES</span><b id="imp-player-count">0</b></div><ul id="imp-player-list" class="player-list"><li class="empty-players">Adicione pelo menos 3 pessoas para começar.</li></ul>' +
        '<p class="privacy-note"><span>♢</span> Os nomes ficam somente nesta sessão. Nada de cadastro.</p>' +
        '<p id="imp-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="imp-start" data-imp-action="start" disabled>Distribuir papéis <span>→</span></button>' +
      '</div>', false
    );
    $("#imp-category", overlay).value = state.category;
    $("#imp-custom", overlay).value = state.customWords;
    $("#imp-custom-wrap", overlay).classList.toggle("hidden", state.category !== "custom");
    $("#imp-category", overlay).addEventListener("change", (event) => {
      state.category = event.target.value;
      $("#imp-custom-wrap", overlay).classList.toggle("hidden", state.category !== "custom");
    });
    $("#imp-custom", overlay).addEventListener("input", (event) => { state.customWords = event.target.value; });
    $("#imp-amount", overlay).addEventListener("change", (event) => { state.impostorCount = Number(event.target.value); });
    $("#imp-player-form", overlay).addEventListener("submit", addPlayer);
    updateImpostorCountOptions();
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#imp-player-list", overlay);
    const count = $("#imp-player-count", overlay);
    const start = $("#imp-start", overlay);
    if (!list || !count || !start) return;
    count.textContent = String(state.players.length);
    start.disabled = state.players.length < 3;
    if (!state.players.length) {
      list.innerHTML = '<li class="empty-players">Adicione pelo menos 3 pessoas para começar.</li>';
    } else {
      list.innerHTML = "";
      state.players.forEach((name, index) => {
        const item = document.createElement("li");
        item.innerHTML = '<span class="player-number">' + String(index + 1).padStart(2, "0") + '</span><span></span><button class="remove-player" type="button" aria-label="Remover participante">×</button>';
        $("span:nth-child(2)", item).textContent = name;
        $("button", item).addEventListener("click", () => {
          state.players.splice(index, 1);
          renderPlayers();
          updateImpostorCountOptions();
        });
        list.append(item);
      });
    }
    updateImpostorCountOptions();
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#imp-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((player) => player.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#imp-error", overlay).textContent = "Esse nome já está na lista.";
      input.focus();
      return;
    }
    if (state.players.length >= 20) {
      $("#imp-error", overlay).textContent = "O limite desta sala é de 20 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#imp-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function pickWord() {
    let pool;
    if (state.category === "custom") {
      pool = state.customWords.split(/[,\n;]+/).map((word) => word.trim()).filter(Boolean);
    } else if (state.category === "all") {
      pool = Object.values(packs).flat();
    } else {
      pool = packs[state.category] || [];
    }
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }

  function startMatch() {
    const word = pickWord();
    if (!word) {
      $("#imp-error", overlay).textContent = "Adicione pelo menos uma palavra à lista personalizada.";
      return;
    }
    const roles = shuffle(state.players.map((_, index) => index)).slice(0, state.impostorCount);
    state.match = {
      word,
      category: categoryNames[state.category],
      impostors: new Set(roles),
      roleOrder: shuffle(state.players.map((_, index) => index)),
      roleIndex: 0,
      hintOrder: shuffle(state.players.map((_, index) => index)),
      hintIndex: 0,
      voteOrder: shuffle(state.players.map((_, index) => index)),
      voteIndex: 0,
      selectedVote: null,
      votes: Object.create(null),
      scored: false
    };
    renderRoleHandoff();
  }

  function renderRoleHandoff() {
    const m = state.match;
    const name = state.players[m.roleOrder[m.roleIndex]];
    showOverlay(
      '<div class="game-progress"><span>REVELAÇÃO DE PAPÉIS</span><b>' + (m.roleIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">MODO SIGILO ATIVADO</p><h1>É sua vez, <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>Pegue o celular. Ninguém além de você deve olhar para a tela.</p></div>' +
      '<div class="privacy-card"><div class="privacy-icon">⌑</div><strong>Não deixe ninguém ver seu papel.</strong><p>Quando estiver a sós com a tela, toque para revelar sua identidade.</p><button class="primary-button full-button" data-imp-action="reveal">Revelar meu papel <span>◉</span></button></div>' +
      '<p class="game-footnote">O papel fica escondido até você tocar no botão.</p>', true
    );
  }

  function renderRoleReveal() {
    const m = state.match;
    const index = m.roleOrder[m.roleIndex];
    const name = state.players[index];
    const impostor = m.impostors.has(index);
    const role = impostor
      ? '<div class="role-symbol impostor-symbol">☻</div><p class="role-label">SEU PAPEL</p><h2 class="role-title impostor-title">Você é o impostor.</h2><p class="role-description">Você não conhece a palavra secreta. Disfarce-se, acompanhe as dicas e tente não ser descoberto.</p><div class="category-hint"><small>CATEGORIA</small><strong>' + escapeHTML(m.category) + '</strong></div>'
      : '<div class="role-symbol civilian-symbol">✦</div><p class="role-label">SEU PAPEL</p><h2 class="role-title civilian-title">Você não é o impostor.</h2><p class="role-description">Memorize a palavra e dê uma dica que ajude o grupo, mas não entregue tudo de bandeja.</p><div class="secret-word"><small>PALAVRA SECRETA</small><strong>' + escapeHTML(m.word) + '</strong></div>';
    showOverlay(
      '<div class="game-progress"><span>REVELAÇÃO DE PAPÉIS</span><b>' + (m.roleIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">VISUALIZAÇÃO PRIVADA</p><h1>Seu papel, ' + escapeHTML(name) + '.</h1><p>Memorize sua informação. Não conte a ninguém.</p></div>' +
      '<div class="role-card ' + (impostor ? "role-impostor" : "role-civilian") + '">' + role + '</div>' +
      '<button class="primary-button full-button" data-imp-action="next-role">Esconder e passar o celular <span>→</span></button>' +
      '<p class="game-footnote">A próxima pessoa só deve revelar o papel quando estiver com o aparelho.</p>', true
    );
  }

  function renderHintsIntro() {
    showOverlay(
      '<div class="game-progress"><span>FASE 02</span><b>DICAS</b></div>' +
      '<div class="game-heading"><p class="eyebrow">TODO MUNDO NA RODA</p><h1>Hora das <span class="game-gradient">dicas.</span></h1><p>Cada pessoa deve falar uma dica curta relacionada à palavra. O impostor precisa improvisar sem saber qual é ela.</p></div>' +
      '<div class="rule-card"><span>01</span><div><strong>Uma dica por pessoa</strong><p>Sigam a ordem que aparecer na tela.</p></div></div>' +
      '<div class="rule-card"><span>02</span><div><strong>Não entregue a palavra</strong><p>Evite falar a palavra exata ou uma dica óbvia demais.</p></div></div>' +
      '<div class="rule-card"><span>03</span><div><strong>Preste atenção</strong><p>As dicas vão ajudar vocês a decidir quem está fingindo.</p></div></div>' +
      '<button class="primary-button full-button" data-imp-action="start-hints">Começar rodada de dicas <span>→</span></button>', true
    );
  }

  function renderHintTurn() {
    const m = state.match;
    const name = state.players[m.hintOrder[m.hintIndex]];
    const last = m.hintIndex === m.hintOrder.length - 1;
    showOverlay(
      '<div class="game-progress"><span>FASE 02 · DICAS</span><b>' + (m.hintIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VEZ DE FALAR</p><h1>Passe para <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>O jogador deve dar sua dica em voz alta. Não escreva a dica no celular.</p></div>' +
      '<div class="turn-card"><span class="turn-avatar">✦</span><strong>' + escapeHTML(name) + '</strong><small>É SUA VEZ DE DAR UMA DICA</small></div>' +
      '<button class="primary-button full-button" data-imp-action="' + (last ? "finish-hints" : "next-hint") + '">' + (last ? "Finalizar dicas e votar" : "Próximo jogador") + ' <span>→</span></button>' +
      '<p class="game-footnote">Todo mundo participa, inclusive o impostor.</p>', true
    );
  }

  function renderVoteHandoff() {
    const m = state.match;
    const name = state.players[m.voteOrder[m.voteIndex]];
    showOverlay(
      '<div class="game-progress"><span>FASE 03 · VOTAÇÃO</span><b>' + (m.voteIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VOTO INDIVIDUAL E SECRETO</p><h1>Passe para <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>Somente essa pessoa deve escolher em quem votar. Os votos anteriores não serão mostrados.</p></div>' +
      '<div class="privacy-card"><div class="privacy-icon">▣</div><strong>Não mostre sua escolha.</strong><p>Conversem antes, mas cada pessoa registra apenas um voto.</p><button class="primary-button full-button" data-imp-action="open-vote">Estou com o celular <span>→</span></button></div>', true
    );
  }

  function renderVoteTurn() {
    const m = state.match;
    const voterIndex = m.voteOrder[m.voteIndex];
    const voter = state.players[voterIndex];
    m.selectedVote = null;
    const candidates = state.players.map((name, index) => {
      if (index === voterIndex) return "";
      return '<button class="vote-option" type="button" data-vote-target="' + index + '"><span class="vote-avatar">' + escapeHTML(name.charAt(0).toUpperCase()) + '</span><span>' + escapeHTML(name) + '</span><i>○</i></button>';
    }).join("");
    showOverlay(
      '<div class="game-progress"><span>VOTAÇÃO SECRETA</span><b>' + (m.voteIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">SEU VOTO</p><h1>Quem é o <span class="game-gradient">impostor?</span></h1><p>' + escapeHTML(voter) + ', escolha uma pessoa. Você não pode votar em si mesmo.</p></div>' +
      '<div class="vote-list">' + candidates + '</div>' +
      '<button class="primary-button full-button" id="imp-confirm-vote" data-imp-action="confirm-vote" disabled>Confirmar meu voto <span>→</span></button>' +
      '<p class="game-footnote">Seu voto fica oculto dos próximos participantes.</p>', true
    );
    overlay.querySelectorAll("[data-vote-target]").forEach((button) => {
      button.addEventListener("click", () => {
        m.selectedVote = Number(button.dataset.voteTarget);
        overlay.querySelectorAll("[data-vote-target]").forEach((option) => {
          option.classList.toggle("selected", option === button);
          $("i", option).textContent = option === button ? "●" : "○";
        });
        $("#imp-confirm-vote", overlay).disabled = false;
      });
    });
  }

  function scoreAndResult() {
    const m = state.match;
    const counts = state.players.map((_, index) => Number(m.votes[index] || 0));
    const max = Math.max.apply(null, counts);
    const top = counts.map((count, index) => ({ count, index })).filter((item) => item.count === max);
    if (top.length !== 1) {
      m.result = { type: "draw", title: "Deu empate!", description: "A votação não teve um único nome como mais votado. Ninguém venceu esta rodada." };
    } else if (m.impostors.has(top[0].index)) {
      m.result = { type: "group", title: "Impostor descoberto!", description: "O grupo identificou corretamente quem estava sem a palavra." };
    } else {
      m.result = { type: "impostor", title: "O impostor escapou!", description: "O grupo acusou a pessoa errada. Ponto para o time dos impostores." };
    }
    if (!m.scored && m.result.type !== "draw") {
      const winners = m.result.type === "group"
        ? state.players.map((_, index) => index).filter((index) => !m.impostors.has(index))
        : Array.from(m.impostors);
      const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
      winners.forEach((index) => {
        const name = state.players[index];
        scores[name] = (scores[name] || 0) + 1;
      });
      m.scored = true;
    }
  }

  function renderResult() {
    const m = state.match;
    scoreAndResult();
    const r = m.result;
    const label = r.type === "draw" ? "RESULTADO NEUTRO" : (r.type === "group" ? "VITÓRIA DO GRUPO" : "VITÓRIA DOS IMPOSTORES");
    const tally = state.players.map((name, index) => ({
      name, count: Number(m.votes[index] || 0), impostor: m.impostors.has(index)
    })).sort((a, b) => b.count - a.count);
    const votesHTML = tally.map((entry) =>
      '<div class="result-vote-row"><span>' + escapeHTML(entry.name) + (entry.impostor ? '<em>IMPOSTOR</em>' : '') + '</span><strong>' + entry.count + (entry.count === 1 ? ' voto' : ' votos') + '</strong></div>'
    ).join("");
    const rolesHTML = state.players.map((name, index) =>
      '<span class="revealed-player ' + (m.impostors.has(index) ? "is-impostor" : "") + '">' + escapeHTML(name) + (m.impostors.has(index) ? ' <b>IMPOSTOR</b>' : '') + '</span>'
    ).join("");
    showOverlay(
      '<div class="game-progress"><span>FIM DA PARTIDA</span><b>RESULTADO</b></div>' +
      '<div class="result-hero result-' + r.type + '"><p class="eyebrow">' + label + '</p><div class="result-symbol">' + (r.type === "group" ? "✦" : (r.type === "impostor" ? "☻" : "＝")) + '</div><h1>' + r.title + '</h1><p>' + r.description + '</p></div>' +
      '<div class="result-word"><small>A PALAVRA SECRETA ERA</small><strong>' + escapeHTML(m.word) + '</strong><span>Categoria: ' + escapeHTML(m.category) + '</span></div>' +
      '<div class="result-section"><div class="result-section-title">QUEM ERA QUEM?</div><div class="revealed-players">' + rolesHTML + '</div></div>' +
      '<div class="result-section"><div class="result-section-title">CONTAGEM DE VOTOS</div><div class="result-votes">' + votesHTML + '</div></div>' +
      '<button class="primary-button full-button" data-imp-action="rematch">Outra rodada com a mesma galera <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-imp-action="home">Voltar ao início</button>', true
    );
  }

  function renderRanking() {
    const scores = window.partyHubVisitWins || {};
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
    const root = $(".setup-panel", $("#ranking-screen"));
    if (!root) return;
    root.innerHTML = entries.length
      ? '<div class="visit-ranking"><div class="ranking-list">' + entries.map((entry, index) =>
          '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' + escapeHTML(entry[0]) + '</strong><b>' + entry[1] + (entry[1] === 1 ? ' vitória' : ' vitórias') + '</b></div>'
        ).join("") + '</div><p class="ranking-disclaimer">Placar temporário: ao recarregar a página, o ranking reinicia.</p></div>'
      : '<div class="empty-ranking"><span>♛</span><strong>Nenhuma vitória por enquanto.</strong><p>As vitórias do Impostor aparecerão aqui durante esta visita.</p></div>';
    $("#app").classList.add("hidden");
    if (overlay) overlay.classList.add("hidden");
    $("#setup-screen").classList.add("hidden");
    $("#lobby-screen").classList.add("hidden");
    $("#ranking-screen").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.impAction;
    const m = state.match;
    if (action === "home") {
      goHome();
    } else if (action === "start") {
      startMatch();
    } else if (action === "reveal") {
      renderRoleReveal();
    } else if (action === "next-role") {
      m.roleIndex += 1;
      if (m.roleIndex >= m.roleOrder.length) renderHintsIntro();
      else renderRoleHandoff();
    } else if (action === "start-hints") {
      m.hintIndex = 0;
      renderHintTurn();
    } else if (action === "next-hint") {
      m.hintIndex += 1;
      renderHintTurn();
    } else if (action === "finish-hints") {
      m.voteIndex = 0;
      renderVoteHandoff();
    } else if (action === "open-vote") {
      renderVoteTurn();
    } else if (action === "confirm-vote") {
      if (m.selectedVote === null) return;
      const target = m.selectedVote;
      m.votes[target] = (m.votes[target] || 0) + 1;
      m.voteIndex += 1;
      if (m.voteIndex >= m.voteOrder.length) renderResult();
      else renderVoteHandoff();
    } else if (action === "rematch") {
      startMatch();
    }
  }

  document.addEventListener("click", (event) => {
    const gameButton = event.target.closest('[data-game="impostor"]');
    if (gameButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      state.players = [];
      state.category = "all";
      state.customWords = "";
      state.impostorCount = 1;
      state.match = null;
      renderSetup();
      return;
    }
    if (event.target.closest("#ranking-open")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      renderRanking();
      return;
    }
    if (event.target.closest("#ranking-back")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      goHome();
    }
  }, true);
})();