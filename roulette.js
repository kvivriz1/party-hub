(() => {
  "use strict";
  const UI = window.partyHubGameUI;
  if (!UI) return;
  const OUTCOMES = [
    { title: "JACKPOT", detail: "+6 pontos", points: 6, color: "gold" },
    { title: "BOA FASE", detail: "+4 pontos", points: 4, color: "good" },
    { title: "SORTE GRANDE", detail: "+3 pontos", points: 3, color: "good" },
    { title: "PRÊMIO", detail: "+2 pontos", points: 2, color: "good" },
    { title: "NA MOSCA", detail: "+1 ponto", points: 1, color: "good" },
    { title: "PASSOU PERTO", detail: "0 pontos", points: 0, color: "neutral" },
    { title: "AZAR", detail: "−2 pontos", points: -2, color: "bad" },
    { title: "DESASTRE", detail: "−4 pontos", points: -4, color: "bad" }
  ];
  const state = { players: [], match: null };
  const ID = "roulette-game-overlay";
  const $ = (selector) => document.querySelector(selector);
  function show(html) {
    if (!html.includes('data-roulette-action="home"')) html += '<button class="secondary-button full-button" data-roulette-action="home">Encerrar partida</button>';
    return UI.show(ID, html, "data-roulette-action", action, "roulette-game-overlay");
  }
  function home() { state.players = []; state.match = null; UI.home(); }
  function setup() {
    state.players = [];
    show('<button class="back-button" data-roulette-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">ROLETA DA SORTE · ALEATORIEDADE</p><h1>Hoje a sorte escolhe.</h1><p>Gire a roleta e aceite o resultado. Pode vir um jackpot ou um belo azar — não existe habilidade que salve.</p></div>' +
      '<div class="setup-panel"><div class="spy-how-card"><b>◉</b><div><strong>Oito resultados possíveis</strong><p>Prêmios e penalidades têm a mesma chance. A pontuação nunca fica abaixo de zero.</p></div></div>' +
      '<form id="roulette-player-form"><label class="field-label" for="roulette-player-name">Participantes (2 a 12)</label><div class="add-player-row"><input id="roulette-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>' +
      '<div class="player-list-heading"><span>JOGADORES</span><b id="roulette-player-count">0 / 12</b></div><div id="roulette-player-list"></div>' +
      '<label class="field-label" for="roulette-turns">Giros por pessoa</label><select class="settings-select" id="roulette-turns"><option value="1">1 giro</option><option value="2" selected>2 giros</option><option value="3">3 giros</option></select>' +
      '<p id="roulette-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="roulette-start" data-roulette-action="start" disabled>Montar a roleta <span>↗</span></button></div>');
    $("#roulette-player-form").addEventListener("submit", addPlayer);
    renderPlayers();
  }
  function addPlayer(event) {
    event.preventDefault();
    const input = $("#roulette-player-name");
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((item) => UI.normalize(item) === UI.normalize(name))) {
      $("#roulette-error").textContent = "Esse nome já está na lista."; return;
    }
    if (state.players.length >= 12) { $("#roulette-error").textContent = "Limite de 12 participantes."; return; }
    state.players.push(name); input.value = ""; renderPlayers(); input.focus();
  }
  function renderPlayers() {
    const list = $("#roulette-player-list");
    if (!list) return;
    $("#roulette-player-count").textContent = state.players.length + " / 12";
    $("#roulette-start").disabled = state.players.length < 2;
    list.innerHTML = state.players.map((name, index) =>
      '<div class="stop-player-row"><span class="player-number">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong></div>'
    ).join("") || '<p class="empty-players">Adicione pelo menos duas pessoas.</p>';
  }
  function start() {
    state.match = {
      players: state.players.slice(), turnsPerPlayer: Number($("#roulette-turns").value),
      scores: state.players.map(() => 0), turn: 0, total: state.players.length * Number($("#roulette-turns").value),
      lastOutcome: null, spinning: false
    };
    handoff();
  }
  function currentPlayer() { return state.match.turn % state.match.players.length; }
  function handoff() {
    const m = state.match, index = currentPlayer();
    show('<div class="game-progress"><span>ROLETA DA SORTE · GIRO ' + (m.turn + 1) + ' / ' + m.total + '</span><b>' + (m.turnsPerPlayer) + ' POR PESSOA</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>É sua vez, <span class="game-gradient">' + UI.escape(m.players[index]) + '.</span></h1><p>Prepare-se: todos os resultados são aleatórios e cada giro pode mudar a classificação.</p></div>' +
      '<div class="roulette-score-card"><small>SEU PLACAR</small><strong>' + m.scores[index] + '</strong><span>pontos</span></div>' +
      '<button class="primary-button full-button" data-roulette-action="ready">Girar a roleta <span>↗</span></button>');
  }
  function wheel() {
    const m = state.match;
    show('<div class="game-progress"><span>GIRO ' + (m.turn + 1) + ' / ' + m.total + '</span><b>' + UI.escape(m.players[currentPlayer()]) + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">A SORTE ESTÁ LANÇADA</p><h1>Vai dar bom?</h1><p>Os oito setores têm a mesma probabilidade. O resultado só aparece quando a roleta parar.</p></div>' +
      '<div class="roulette-wrap"><span class="roulette-pointer">▼</span><div class="roulette-wheel" id="roulette-wheel" aria-label="Roleta com oito resultados aleatórios"><strong>GIRE</strong></div></div>' +
      '<div class="roulette-legend">' + OUTCOMES.map((item) => '<span>' + UI.escape(item.detail) + '</span>').join("") + '</div>' +
      '<button class="primary-button full-button" id="roulette-spin" data-roulette-action="spin">Girar agora <span>↻</span></button>');
  }
  function spin() {
    const m = state.match;
    if (m.spinning) return;
    m.spinning = true;
    const index = Math.floor(Math.random() * OUTCOMES.length);
    m.lastOutcome = OUTCOMES[index];
    const wheelElement = $("#roulette-wheel");
    const button = $("#roulette-spin");
    if (button) button.disabled = true;
    if (wheelElement) wheelElement.style.transform = "rotate(" + (1080 + 360 - (index * 45 + 22.5)) + "deg)";
    UI.sound("reveal");
    setTimeout(() => {
      if (state.match !== m) return;
      m.scores[currentPlayer()] = Math.max(0, m.scores[currentPlayer()] + m.lastOutcome.points);
      m.spinning = false;
      renderResult();
    }, 1250);
  }
  function rows() {
    const m = state.match;
    return m.players.map((name, index) => ({ name, score: m.scores[index], index }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((item, index) => '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' + UI.escape(item.name) + '</strong><b>' + item.score + ' pts</b></div>').join("");
  }
  function renderResult() {
    const m = state.match, result = m.lastOutcome, player = m.players[currentPlayer()];
    show('<div class="game-progress"><span>ROLETA DA SORTE · RESULTADO</span><b>GIRO ' + (m.turn + 1) + '</b></div>' +
      '<div class="result-hero ' + (result.points > 0 ? "result-group" : result.points < 0 ? "result-draw" : "result-group") + '"><p class="eyebrow">' + UI.escape(player) + '</p><div class="result-symbol">' + (result.points > 0 ? "★" : result.points < 0 ? "☠" : "○") + '</div><h1>' + result.title + '</h1><p>' + result.detail + '. Seu placar agora: ' + m.scores[currentPlayer()] + ' ponto(s).</p></div>' +
      '<div class="result-section"><div class="result-section-title">CLASSIFICAÇÃO ATUAL</div><div class="ranking-list">' + rows() + '</div></div>' +
      '<button class="primary-button full-button" data-roulette-action="next">' + (m.turn + 1 < m.total ? "Passar para a próxima pessoa" : "Ver resultado final") + ' <span>→</span></button>');
  }
  function finish() {
    const m = state.match, high = Math.max(...m.scores);
    const winners = high > 0 ? m.players.filter((_, index) => m.scores[index] === high) : [];
    UI.award(winners);
    show('<div class="game-progress"><span>ROLETA DA SORTE · FIM DE JOGO</span><b>' + m.total + ' GIROS</b></div>' +
      '<div class="result-hero ' + (winners.length ? "result-group" : "result-draw") + '"><p class="eyebrow">A SORTE SORRIU PARA</p><div class="result-symbol">♛</div><h1>' + (winners.length ? UI.escape(winners.join(", ")) : "Ninguém pontuou.") + '</h1><p>' + high + ' ponto(s) no placar final.</p></div>' +
      '<div class="ranking-list">' + rows() + '</div><button class="primary-button full-button" data-roulette-action="rematch">Outra partida <span>↻</span></button><button class="secondary-button full-button" data-roulette-action="home">Voltar aos jogos</button>');
  }
  function action(event) {
    const name = event.currentTarget.dataset.rouletteAction;
    if (name === "home") home();
    else if (name === "start") start();
    else if (name === "ready") wheel();
    else if (name === "spin") spin();
    else if (name === "next") { state.match.turn += 1; if (state.match.turn < state.match.total) handoff(); else finish(); }
    else if (name === "rematch") start();
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="roulette"]');
    if (!button) return;
    event.preventDefault(); event.stopImmediatePropagation(); setup();
  }, true);
})();