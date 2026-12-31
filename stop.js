(() => {
  "use strict";

  const DEFAULT_CATEGORIES = [
    "Nome", "Animal", "Cidade ou país", "Comida", "Objeto",
    "Profissão", "Marca", "Filme ou série"
  ];
  const LETTERS = "ABCDEFGHIJLMNOPQRSTUVZ".split("");
  const state = {
    players: [],
    categories: DEFAULT_CATEGORIES.slice(),
    rounds: 5,
    seconds: 60,
    match: null
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  let overlay = null;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function normalize(value) {
    return String(value || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim().replace(/\s+/g, " ");
  }

  function shuffle(items) {
    const list = items.slice();
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function sound(name) {
    if (window.partyHubSound) window.partyHubSound(name);
  }

  function stopTimer() {
    const m = state.match;
    if (m && m.timerId) {
      clearInterval(m.timerId);
      m.timerId = null;
    }
  }

  function show(html) {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays("stop-game-overlay");
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "stop-game-overlay";
      overlay.className = "sub-screen impostor-overlay stop-game-overlay hidden";
      document.body.append(overlay);
    }
    [
      "#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen",
      "#impostor-overlay", "#sync-game-overlay", "#detective-game-overlay", "#mime-game-overlay", "#whoami-game-overlay", "#battleship-game-overlay"
    ].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner stop-stage">' + html + "</div>";
    if ($("#ranking-open")) $("#ranking-open").classList.add("hidden");
    if ($("#rules-open")) $("#rules-open").classList.add("hidden");

    overlay.querySelectorAll("[data-stop-action]").forEach((button) =>
      button.addEventListener("click", handleAction)
    );
    overlay.querySelectorAll("[data-stop-category]").forEach((checkbox) =>
      checkbox.addEventListener("change", toggleCategory)
    );
    const playerForm = $("#stop-player-form", overlay);
    if (playerForm) playerForm.addEventListener("submit", addPlayer);
    const customForm = $("#stop-custom-category-form", overlay);
    if (customForm) customForm.addEventListener("submit", addCustomCategory);
    const answerForm = $("#stop-answer-form", overlay);
    if (answerForm) answerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      saveSheet(false);
    });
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
      "#impostor-overlay", "#sync-game-overlay", "#detective-game-overlay", "#mime-game-overlay", "#whoami-game-overlay", "#battleship-game-overlay"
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
    state.categories = DEFAULT_CATEGORIES.slice();
    state.rounds = 5;
    state.seconds = 60;
    show(
      '<button class="back-button" data-stop-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">STOP! · ADEDONHA</p><h1>Quem tem mais repertório?</h1>' +
      '<p>Uma letra, várias categorias e respostas que precisam ser rápidas — mas não óbvias.</p></div>' +
      '<div class="setup-panel stop-setup-panel">' +
        '<div class="stop-how-card"><span>ABC</span><div><strong>Como funciona no celular compartilhado?</strong><p>Cada pessoa recebe o aparelho, preenche sua folha em segredo e tem exatamente o mesmo tempo. Depois, o grupo confere as respostas junto.</p></div></div>' +
        '<form id="stop-player-form"><label class="field-label" for="stop-player-name">Participantes (2 a 12)</label>' +
          '<div class="add-player-row"><input id="stop-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required>' +
          '<button class="add-button" type="submit" aria-label="Adicionar">+</button></div></form>' +
        '<div class="player-list-heading"><span>QUEM VAI JOGAR</span><b id="stop-player-count">0 / 12</b></div>' +
        '<div id="stop-player-list" class="stop-player-list"><p class="empty-players">Adicione pelo menos duas pessoas.</p></div>' +
        '<div class="stop-setup-options">' +
          '<label class="field-label" for="stop-rounds">Quantidade de rodadas</label>' +
          '<select class="settings-select" id="stop-rounds"><option value="3">3 rodadas</option><option value="5" selected>5 rodadas</option><option value="7">7 rodadas</option></select>' +
          '<label class="field-label" for="stop-seconds">Tempo por participante</label>' +
          '<select class="settings-select" id="stop-seconds"><option value="45">45 segundos</option><option value="60" selected>1 minuto</option><option value="90">1 minuto e 30 segundos</option></select>' +
        '</div>' +
        '<div class="stop-category-heading"><div><span class="eyebrow">PERSONALIZE A FOLHA</span><strong>Categorias</strong></div><small>Escolha de 4 a 10</small></div>' +
        '<div id="stop-category-list" class="stop-category-list"></div>' +
        '<form id="stop-custom-category-form" class="stop-custom-category-form"><input id="stop-custom-category" maxlength="24" placeholder="Criar categoria própria">' +
          '<button class="secondary-button" type="submit">Adicionar</button></form>' +
        '<p id="stop-error" class="form-error" role="alert"></p>' +
        '<button class="primary-button full-button" id="stop-start" data-stop-action="start" disabled>Sortear a primeira letra <span>↗</span></button>' +
        '<p class="privacy-note"><span>♢</span> As respostas de cada pessoa ficam escondidas até todos terminarem.</p>' +
      '</div>'
    );
    $("#stop-rounds", overlay).value = String(state.rounds);
    $("#stop-seconds", overlay).value = String(state.seconds);
    $("#stop-rounds", overlay).addEventListener("change", (event) => { state.rounds = Number(event.target.value); });
    $("#stop-seconds", overlay).addEventListener("change", (event) => { state.seconds = Number(event.target.value); });
    renderPlayers();
    renderCategories();
  }

  function renderPlayers() {
    const list = $("#stop-player-list", overlay);
    if (!list) return;
    $("#stop-player-count", overlay).textContent = state.players.length + " / 12";
    $("#stop-start", overlay).disabled = state.players.length < 2 || state.categories.length < 4;
    if (!state.players.length) {
      list.innerHTML = '<p class="empty-players">Adicione pelo menos duas pessoas.</p>';
      return;
    }
    list.innerHTML = "";
    state.players.forEach((name, index) => {
      const row = document.createElement("div");
      row.className = "stop-player-row";
      const number = document.createElement("span");
      number.className = "player-number";
      number.textContent = String(index + 1).padStart(2, "0");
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
      row.append(number, label, remove);
      list.append(row);
    });
  }

  function renderCategories() {
    const list = $("#stop-category-list", overlay);
    if (!list) return;
    const all = Array.from(new Set(DEFAULT_CATEGORIES.concat(state.categories)));
    list.innerHTML = all.map((category) =>
      '<label class="stop-category-chip' + (state.categories.includes(category) ? " is-selected" : "") + '">' +
      '<input type="checkbox" data-stop-category="' + escapeHTML(category) + '"' +
      (state.categories.includes(category) ? " checked" : "") + '><span>' + escapeHTML(category) + "</span></label>"
    ).join("");
    $("#stop-start", overlay).disabled = state.players.length < 2 || state.categories.length < 4;
  }

  function toggleCategory(event) {
    const category = event.currentTarget.dataset.stopCategory;
    if (event.currentTarget.checked) {
      if (state.categories.length >= 10) {
        event.currentTarget.checked = false;
        $("#stop-error", overlay).textContent = "O limite é de 10 categorias.";
        return;
      }
      if (!state.categories.includes(category)) state.categories.push(category);
    } else {
      if (state.categories.length <= 4) {
        event.currentTarget.checked = true;
        $("#stop-error", overlay).textContent = "Escolha pelo menos 4 categorias.";
        return;
      }
      state.categories = state.categories.filter((item) => item !== category);
    }
    $("#stop-error", overlay).textContent = "";
    event.currentTarget.closest(".stop-category-chip").classList.toggle("is-selected", event.currentTarget.checked);
    $("#stop-start", overlay).disabled = state.players.length < 2 || state.categories.length < 4;
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#stop-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((player) => player.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#stop-error", overlay).textContent = "Esse nome já está na lista.";
      return;
    }
    if (state.players.length >= 12) {
      $("#stop-error", overlay).textContent = "O limite é de 12 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#stop-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function addCustomCategory(event) {
    event.preventDefault();
    const input = $("#stop-custom-category", overlay);
    const category = input.value.trim().replace(/\s+/g, " ");
    if (!category) return;
    if (state.categories.some((item) => normalize(item) === normalize(category))) {
      $("#stop-error", overlay).textContent = "Essa categoria já está selecionada.";
      return;
    }
    if (state.categories.length >= 10) {
      $("#stop-error", overlay).textContent = "O limite é de 10 categorias.";
      return;
    }
    if (category.length > 24) return;
    state.categories.push(category);
    input.value = "";
    $("#stop-error", overlay).textContent = "";
    renderCategories();
    renderPlayers();
  }

  function startMatch() {
    if (state.players.length < 2 || state.categories.length < 4) return;
    const rounds = Math.min(7, Math.max(3, state.rounds));
    const letters = shuffle(LETTERS).slice(0, rounds);
    state.match = {
      players: state.players.slice(),
      categories: state.categories.slice(),
      rounds,
      seconds: state.seconds,
      letters,
      roundIndex: 0,
      entryIndex: 0,
      answers: letters.map(() => state.players.map(() => Array(state.categories.length).fill(""))),
      invalid: letters.map(() => state.players.map(() => Array(state.categories.length).fill(false))),
      immutableInvalid: letters.map(() => state.players.map(() => Array(state.categories.length).fill(false))),
      scores: state.players.map(() => 0),
      baseScores: state.players.map(() => 0),
      timeScores: state.players.map(() => 0),
      timeBonuses: letters.map(() => state.players.map(() => 0)),
      elapsedSeconds: letters.map(() => state.players.map(() => 0)),
      roundScores: [],
      reviewCategoryIndex: 0,
      timeRemaining: state.seconds,
      startedAt: 0,
      timerId: null
    };
    renderEntryHandoff();
  }

  function currentLetter() {
    return state.match.letters[state.match.roundIndex];
  }

  function renderEntryHandoff() {
    const m = state.match;
    stopTimer();
    const player = m.players[m.entryIndex];
    const last = m.entryIndex === m.players.length - 1;
    show(
      '<div class="game-progress"><span>STOP! · RODADA ' + (m.roundIndex + 1) + " / " + m.rounds + '</span><b>LETRA ' + currentLetter() + "</b></div>" +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Vez de <span class="game-gradient">' + escapeHTML(player) + ".</span></h1>" +
      '<p>Confira se ninguém está olhando para a tela. Você terá ' + (m.seconds < 60 ? m.seconds + " segundos" : Math.floor(m.seconds / 60) + (m.seconds % 60 ? "min " + (m.seconds % 60) + "s" : " minuto")) + " para preencher sua folha.</p></div>" +
      '<div class="stop-letter-card"><small>LETRA DA RODADA</small><strong>' + currentLetter() + "</strong><span>" + m.categories.length + " categorias</span></div>" +
      '<div class="stop-private-notice"><span>◉</span><div><strong>Respostas privadas</strong><p>As respostas já enviadas não ficam visíveis para os próximos participantes.</p></div></div>' +
      '<button class="primary-button full-button" data-stop-action="begin-sheet">Começar meu tempo <span>▶</span></button>' +
      '<p class="game-footnote">' + (last ? "Depois desta folha, todos conferem as respostas." : "Ao terminar, passe o celular para " + escapeHTML(m.players[m.entryIndex + 1]) + ".") + "</p>"
    );
  }

  function renderAnswerSheet() {
    const m = state.match;
    const player = m.players[m.entryIndex];
    const fields = m.categories.map((category, index) =>
      '<label class="stop-answer-field"><span><b>' + String(index + 1).padStart(2, "0") + '</b>' + escapeHTML(category) + '</span>' +
      '<input type="text" maxlength="45" autocomplete="off" autocapitalize="sentences" name="answer-' + index + '" placeholder="Começa com ' + currentLetter() + '" aria-label="' + escapeHTML(category) + '">' +
      "</label>"
    ).join("");
    show(
      '<div class="game-progress"><span>FOLHA PRIVADA · ' + escapeHTML(player.toLocaleUpperCase("pt-BR")) + '</span><b>RODADA ' + (m.roundIndex + 1) + "</b></div>" +
      '<div class="stop-answer-header"><div><p class="eyebrow">SUA LETRA</p><strong>' + currentLetter() + '</strong></div>' +
      '<div class="stop-countdown"><small>TEMPO RESTANTE</small><b id="stop-time-left">' + formatTime(m.seconds) + "</b></div></div>" +
      '<div class="stop-timer-track"><span id="stop-timer-bar" style="width:100%"></span></div>' +
      '<form id="stop-answer-form" class="stop-answer-sheet">' + fields +
      '<button class="primary-button full-button" type="submit">Enviar minha folha <span>→</span></button></form>' +
      '<p class="privacy-note"><span>♢</span> Só você deve ver e preencher esta tela. O tempo encerra sua folha automaticamente.</p>'
    );
    startTimer();
    const first = $('input[name="answer-0"]', overlay);
    if (first) first.focus({ preventScroll: true });
  }

  function formatTime(seconds) {
    const safe = Math.max(0, seconds);
    return String(Math.floor(safe / 60)).padStart(2, "0") + ":" + String(safe % 60).padStart(2, "0");
  }

  function startTimer() {
    const m = state.match;
    m.timeRemaining = m.seconds;
    m.startedAt = Date.now();
    stopTimer();
    m.timerId = setInterval(() => {
      m.timeRemaining = Math.max(0, m.timeRemaining - 1);
      const display = $("#stop-time-left", overlay);
      const bar = $("#stop-timer-bar", overlay);
      if (display) display.textContent = formatTime(m.timeRemaining);
      if (bar) bar.style.width = (m.timeRemaining / m.seconds * 100) + "%";
      if ([10, 5, 3, 2, 1].includes(m.timeRemaining)) sound("timer");
      if (m.timeRemaining <= 0) saveSheet(true);
    }, 1000);
  }

  function saveSheet(timedOut) {
    const m = state.match;
    if (!m || !$("#stop-answer-form", overlay)) return;
    const answers = m.categories.map((_, index) => {
      const input = $('input[name="answer-' + index + '"]', overlay);
      return input ? input.value.trim().replace(/\s+/g, " ") : "";
    });
    const elapsed = Math.max(0, Math.min(m.seconds, (Date.now() - m.startedAt) / 1000));
    m.elapsedSeconds[m.roundIndex][m.entryIndex] = elapsed;
    stopTimer();
    m.answers[m.roundIndex][m.entryIndex] = answers;
    m.immutableInvalid[m.roundIndex][m.entryIndex] = answers.map((answer) =>
      !answer || !normalize(answer).startsWith(normalize(currentLetter()))
    );
    m.invalid[m.roundIndex][m.entryIndex] = m.immutableInvalid[m.roundIndex][m.entryIndex].slice();
    sound(timedOut ? "warning" : "success");
    m.entryIndex += 1;
    if (m.entryIndex >= m.players.length) {
      m.entryIndex = 0;
      m.reviewCategoryIndex = 0;
      renderReviewCategory();
    } else {
      renderEntryHandoff();
    }
  }

  function renderReviewCategory() {
    const m = state.match;
    const categoryIndex = m.reviewCategoryIndex;
    const category = m.categories[categoryIndex];
    const letter = currentLetter();
    const rows = m.players.map((player, playerIndex) => {
      const answer = m.answers[m.roundIndex][playerIndex][categoryIndex];
      const invalid = m.invalid[m.roundIndex][playerIndex][categoryIndex];
      const locked = m.immutableInvalid[m.roundIndex][playerIndex][categoryIndex];
      const status = !answer ? "EM BRANCO" : !normalize(answer).startsWith(normalize(letter)) ? "LETRA ERRADA" : invalid ? "CONTESTADA" : "VÁLIDA";
      return '<div class="stop-review-row' + (invalid ? " is-invalid" : "") + '">' +
        '<div class="stop-review-player"><span>' + String(playerIndex + 1).padStart(2, "0") + '</span><strong>' + escapeHTML(player) + "</strong></div>" +
        '<div class="stop-review-answer"><strong>' + escapeHTML(answer || "— sem resposta —") + '</strong><small>' + status + "</small></div>" +
        (locked
          ? '<span class="stop-review-locked">0 PTS</span>'
          : '<button type="button" class="stop-validity-toggle' + (invalid ? " is-invalid" : "") + '" data-stop-toggle-invalid="' + playerIndex + '">' +
            (invalid ? "Revalidar" : "Marcar inválida") + "</button>") +
      "</div>";
    }).join("");
    const last = categoryIndex === m.categories.length - 1;
    show(
      '<div class="game-progress"><span>CONFERÊNCIA COLETIVA</span><b>RODADA ' + (m.roundIndex + 1) + " / " + m.rounds + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">LETRA ' + letter + " · CATEGORIA " + (categoryIndex + 1) + " / " + m.categories.length + '</p><h1>Confiram <span class="game-gradient">' + escapeHTML(category) + ".</span></h1>" +
      '<p>Leiam as respostas em voz alta. O grupo pode marcar como inválida uma resposta que não faça sentido para a categoria.</p></div>' +
      '<div class="stop-review-list">' + rows + "</div>" +
      '<div class="stop-points-key"><span><b>10</b> única</span><span><b>5</b> repetida</span><span><b>0</b> vazia/invalidada</span></div>' +
      '<button class="primary-button full-button" data-stop-action="review-next">' + (last ? "Apurar pontuação da rodada" : "Próxima categoria") + " <span>→</span></button>"
    );
    overlay.querySelectorAll("[data-stop-toggle-invalid]").forEach((button) => {
      button.addEventListener("click", () => toggleInvalidAnswer(button));
    });
  }

  function toggleInvalidAnswer(button) {
    const m = state.match;
    const playerIndex = Number(button.dataset.stopToggleInvalid);
    const categoryIndex = m.reviewCategoryIndex;
    if (m.immutableInvalid[m.roundIndex][playerIndex][categoryIndex]) return;
    const invalid = !m.invalid[m.roundIndex][playerIndex][categoryIndex];
    m.invalid[m.roundIndex][playerIndex][categoryIndex] = invalid;
    const row = button.closest(".stop-review-row");
    row.classList.toggle("is-invalid", invalid);
    const status = $(".stop-review-answer small", row);
    status.textContent = invalid ? "CONTESTADA" : "VÁLIDA";
    button.textContent = invalid ? "Revalidar" : "Marcar inválida";
    button.classList.toggle("is-invalid", invalid);
  }

  function scoreRound() {
    const m = state.match, round = m.roundIndex;
    const baseScores = m.players.map(() => 0);
    m.categories.forEach((_, categoryIndex) => {
      const groups = new Map();
      m.players.forEach((_, playerIndex) => {
        const answer = m.answers[round][playerIndex][categoryIndex];
        if (!answer || m.invalid[round][playerIndex][categoryIndex]) return;
        const key = normalize(answer);
        if (!key) return;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(playerIndex);
      });
      groups.forEach((group) => group.forEach((playerIndex) => {
        baseScores[playerIndex] += group.length === 1 ? 10 : 5;
      }));
    });
    const timeBonuses = m.players.map((_, playerIndex) => {
      const validCount = m.answers[round][playerIndex].filter((answer, categoryIndex) =>
        Boolean(answer && !m.invalid[round][playerIndex][categoryIndex])
      ).length;
      const completion = m.categories.length ? validCount / m.categories.length : 0;
      const remaining = m.seconds ? Math.max(0, Math.min(1,
        (m.seconds - m.elapsedSeconds[round][playerIndex]) / m.seconds
      )) : 0;
      return Math.round(10 * remaining * completion);
    });
    m.timeBonuses[round] = timeBonuses.slice();
    const totalScores = baseScores.map((score, index) => score + timeBonuses[index]);
    baseScores.forEach((score, index) => { m.baseScores[index] += score; });
    timeBonuses.forEach((score, index) => { m.timeScores[index] += score; });
    totalScores.forEach((score, index) => { m.scores[index] += score; });
    m.roundScores.push({ base: baseScores.slice(), time: timeBonuses.slice(), total: totalScores.slice() });
    sound("success");
    renderRoundResult(totalScores, baseScores, timeBonuses);
  }

  function scoreRows(scores, baseScores, timeBonuses) {
    return state.match.players.map((player, index) => ({ player, score: scores[index], index }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((row, index) =>
        '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' +
        escapeHTML(row.player) + '</strong><div class="stop-score-value"><b>' + row.score + (row.score === 1 ? " ponto" : " pontos") + '</b>' +
        (baseScores ? '<small class="stop-score-detail">' + baseScores[row.index] + ' base + ' + (timeBonuses[row.index] || 0) + ' tempo</small>' : "") +
        '</div></div>'
      ).join("");
  }

  function renderRoundResult(scores, baseScores, timeBonuses) {
    const m = state.match, leaders = Math.max(...scores);
    const leadText = leaders > 0
      ? m.players.filter((_, index) => scores[index] === leaders).join(", ")
      : "Ninguém pontuou nesta rodada";
    show(
      '<div class="game-progress"><span>STOP! · RESULTADO</span><b>LETRA ' + currentLetter() + "</b></div>" +
      '<div class="result-hero ' + (leaders > 0 ? "result-group" : "result-draw") + '"><p class="eyebrow">RODADA ' + (m.roundIndex + 1) + '</p><div class="result-symbol">✎</div>' +
      '<h1>' + (leaders > 0 ? "Boa, " + escapeHTML(leadText) + "!" : "Rodada zerada.") + "</h1>" +
      "<p>Respostas únicas valem 10; repetidas, 5; inválidas, 0. O bônus de velocidade acrescenta até 10 pontos: quanto menos tempo você usar, maior o bônus.</p></div>" +
      '<div class="result-section"><div class="result-section-title">PONTOS DESTA RODADA</div><div class="ranking-list">' + scoreRows(scores, baseScores, timeBonuses) + "</div></div>" +
      '<button class="primary-button full-button" data-stop-action="' + (m.roundIndex + 1 >= m.rounds ? "finish" : "next-round") + '">' +
      (m.roundIndex + 1 >= m.rounds ? "Ver resultado final" : "Sortear próxima letra") + " <span>→</span></button>"
    );
  }
  function nextRound() {
    const m = state.match;
    m.roundIndex += 1;
    m.entryIndex = 0;
    m.reviewCategoryIndex = 0;
    renderEntryHandoff();
  }

  function finish() {
    const m = state.match;
    const highest = Math.max(...m.scores);
    const winners = highest > 0
      ? m.players.map((player, index) => ({ player, index, score: m.scores[index] }))
        .filter((entry) => entry.score === highest)
      : [];
    if (winners.length) {
      const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
      winners.forEach((winner) => { scores[winner.player] = (scores[winner.player] || 0) + 1; });
    }
    const rows = scoreRows(m.scores, m.baseScores, m.timeScores);
    show(
      '<div class="game-progress"><span>STOP! · FIM DE JOGO</span><b>' + m.rounds + " RODADAS</b></div>" +
      '<div class="result-hero ' + (winners.length ? "result-group" : "result-draw") + '"><p class="eyebrow">PLACAR FINAL</p><div class="result-symbol">✎</div>' +
      "<h1>" + (winners.length ? (winners.length === 1 ? escapeHTML(winners[0].player) + " venceu!" : "Empate no topo!") : "Ninguém pontuou.") + "</h1>" +
      "<p>" + (winners.length ? "Maior pontuação: " + highest + (highest === 1 ? " ponto." : " pontos.") : "Tentem outra partida com letras diferentes.") + " O placar combina respostas e bônus por velocidade.</p></div>" +
      '<div class="result-section"><div class="result-section-title">CLASSIFICAÇÃO</div><div class="ranking-list">' + rows + "</div></div>" +
      '<button class="primary-button full-button" data-stop-action="rematch">Jogar novamente <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-stop-action="home">Voltar aos jogos</button>'
    );
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.stopAction;
    const m = state.match;
    if (action === "home") home();
    else if (action === "start") startMatch();
    else if (action === "begin-sheet") renderAnswerSheet();
    else if (action === "review-next") {
      if (m.reviewCategoryIndex + 1 < m.categories.length) {
        m.reviewCategoryIndex += 1;
        renderReviewCategory();
      } else scoreRound();
    } else if (action === "next-round") nextRound();
    else if (action === "finish") finish();
    else if (action === "rematch") startMatch();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="stop"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    renderSetup();
  }, true);
})();