(() => {
  "use strict";
  const UI = window.partyHubGameUI;
  if (!UI) return;
  const state = { players: [], match: null };
  const ID = "dicerace-game-overlay";
  const $ = (selector) => document.querySelector(selector);
  function show(html) {
    if (!html.includes('data-dice-action="home"')) html += '<button class="secondary-button full-button" data-dice-action="home">Encerrar partida</button>';
    return UI.show(ID, html, "data-dice-action", action, "dicerace-game-overlay");
  }
  function home() { state.players = []; state.match = null; UI.home(); }
  function setup() {
    state.players = [];
    show('<button class="back-button" data-dice-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">CORRIDA DOS DADOS · ARRISQUE OU GUARDE</p><h1>Mais uma rodada?</h1><p>Acumule pontos jogando o dado. Mas cuidado: se sair 1, você perde tudo o que juntou naquele turno.</p></div>' +
      '<div class="setup-panel"><div class="spy-how-card"><b>⚄</b><div><strong>Pressione a sorte</strong><p>Depois de cada lançamento, escolha continuar ou guardar seus pontos e passar a vez.</p></div></div>' +
      '<form id="dice-player-form"><label class="field-label" for="dice-player-name">Participantes (2 a 8)</label><div class="add-player-row"><input id="dice-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>' +
      '<div class="player-list-heading"><span>JOGADORES</span><b id="dice-player-count">0 / 8</b></div><div id="dice-player-list"></div>' +
      '<label class="field-label" for="dice-target">Pontuação para vencer</label><select class="settings-select" id="dice-target"><option value="20">20 pontos · partida rápida</option><option value="30" selected>30 pontos · padrão</option><option value="40">40 pontos · longa</option></select>' +
      '<p id="dice-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="dice-start" data-dice-action="start" disabled>Começar corrida <span>↗</span></button></div>');
    $("#dice-player-form").addEventListener("submit", addPlayer); renderPlayers();
  }
  function addPlayer(event) {
    event.preventDefault();
    const input = $("#dice-player-name"), name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((item) => UI.normalize(item) === UI.normalize(name))) { $("#dice-error").textContent = "Nome repetido."; return; }
    if (state.players.length >= 8) { $("#dice-error").textContent = "Limite de 8 participantes."; return; }
    state.players.push(name); input.value = ""; renderPlayers(); input.focus();
  }
  function renderPlayers() {
    const list = $("#dice-player-list"); if (!list) return;
    $("#dice-player-count").textContent = state.players.length + " / 8";
    $("#dice-start").disabled = state.players.length < 2;
    list.innerHTML = state.players.map((name, index) => '<div class="stop-player-row"><span class="player-number">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong></div>').join("") || '<p class="empty-players">Adicione pelo menos duas pessoas.</p>';
  }
  function start() {
    state.match = { players: state.players.slice(), target: Number($("#dice-target").value), scores: state.players.map(() => 0), turn: 0, turnPoints: 0, lastRoll: null };
    handoff();
  }
  function currentPlayer() { return state.match.turn % state.match.players.length; }
  function rows() {
    const m = state.match;
    return m.players.map((name, index) => ({ name, score: m.scores[index], index }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((item, index) => '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' + UI.escape(item.name) + '</strong><b>' + item.score + ' pts</b></div>').join("");
  }
  function handoff() {
    const m = state.match, index = currentPlayer();
    m.turnPoints = 0;
    show('<div class="game-progress"><span>CORRIDA DOS DADOS</span><b>ALVO: ' + m.target + ' PTS</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[index]) + '.</span></h1><p>Seu placar está em ' + m.scores[index] + ' ponto(s). Você precisa chegar a ' + m.target + ' para vencer.</p></div>' +
      '<div class="dice-score-card"><small>SEU TOTAL</small><strong>' + m.scores[index] + '</strong><span>pontos</span></div>' +
      '<button class="primary-button full-button" data-dice-action="ready">Estou pronto para lançar <span>⚄</span></button>');
  }
  function ready() {
    const m = state.match;
    show('<div class="game-progress"><span>CORRIDA DOS DADOS</span><b>' + UI.escape(m.players[currentPlayer()]) + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">SEU TURNO</p><h1>Até onde vai a sorte?</h1><p>O que você acumular fica em risco até guardar. Um 1 zera os pontos provisórios e encerra sua vez.</p></div>' +
      '<div class="dice-face" id="dice-face">⚄</div><div class="dice-pot"><small>NO POTE</small><strong id="dice-pot-value">' + m.turnPoints + '</strong><span>pontos não guardados</span></div>' +
      '<button class="primary-button full-button" data-dice-action="roll">Lançar o dado <span>⚄</span></button>');
  }
  function roll() {
    const m = state.match, value = 1 + Math.floor(Math.random() * 6);
    m.lastRoll = value;
    m.turnPoints += value === 1 ? 0 : value;
    UI.sound(value === 1 ? "warning" : "reveal");
    if (value === 1) {
      m.turnPoints = 0;
      show('<div class="game-progress"><span>CORRIDA DOS DADOS · AZAR</span><b>' + UI.escape(m.players[currentPlayer()]) + '</b></div>' +
        '<div class="result-hero result-draw"><p class="eyebrow">SAIU 1</p><div class="result-symbol">⚀</div><h1>Perdeu o pote!</h1><p>Os pontos provisórios deste turno foram perdidos. Seu placar continua em ' + m.scores[currentPlayer()] + '.</p></div>' +
        '<button class="primary-button full-button" data-dice-action="next-turn">Passar a vez <span>→</span></button>');
      return;
    }
    const reached = m.scores[currentPlayer()] + m.turnPoints >= m.target;
    show('<div class="game-progress"><span>CORRIDA DOS DADOS · LANÇAMENTO</span><b>' + UI.escape(m.players[currentPlayer()]) + '</b></div>' +
      '<div class="dice-face dice-pop">' + ["","⚀","⚁","⚂","⚃","⚄","⚅"][value] + '</div>' +
      '<div class="dice-pot"><small>' + (reached ? "VOCÊ JÁ PODE VENCER" : "NO POTE") + '</small><strong>' + m.turnPoints + '</strong><span>+' + value + ' neste lançamento · total guardado: ' + m.scores[currentPlayer()] + '</span></div>' +
      '<button class="primary-button full-button" data-dice-action="bank">' + (reached ? "Guardar e vencer" : "Guardar " + m.turnPoints + " pontos") + ' <span>✓</span></button>' +
      '<button class="secondary-button full-button" data-dice-action="roll">Arriscar outro lançamento <span>⚄</span></button>');
  }
  function bank() {
    const m = state.match, index = currentPlayer();
    m.scores[index] += m.turnPoints;
    m.turnPoints = 0;
    if (m.scores[index] >= m.target) { finish(index); return; }
    show('<div class="game-progress"><span>CORRIDA DOS DADOS · PONTOS GUARDADOS</span><b>' + UI.escape(m.players[index]) + '</b></div>' +
      '<div class="result-hero result-group"><p class="eyebrow">BOA DECISÃO</p><div class="result-symbol">✓</div><h1>Você garantiu os pontos.</h1><p>Placar agora: ' + m.scores[index] + ' de ' + m.target + ' pontos.</p></div>' +
      '<div class="result-section"><div class="result-section-title">CLASSIFICAÇÃO</div><div class="ranking-list">' + rows() + '</div></div>' +
      '<button class="primary-button full-button" data-dice-action="next-turn">Passar a vez <span>→</span></button>');
  }
  function finish(winnerIndex) {
    const m = state.match;
    UI.award(m.players[winnerIndex]);
    show('<div class="game-progress"><span>CORRIDA DOS DADOS · FIM DE JOGO</span><b>ALVO ATINGIDO</b></div>' +
      '<div class="result-hero result-group"><p class="eyebrow">VITÓRIA</p><div class="result-symbol">🏆</div><h1>' + UI.escape(m.players[winnerIndex]) + ' venceu!</h1><p>Chegou a ' + m.scores[winnerIndex] + ' pontos e cruzou a linha de chegada.</p></div>' +
      '<div class="ranking-list">' + rows() + '</div><button class="primary-button full-button" data-dice-action="rematch">Outra corrida <span>↻</span></button><button class="secondary-button full-button" data-dice-action="home">Voltar aos jogos</button>');
  }
  function action(event) {
    const name = event.currentTarget.dataset.diceAction;
    if (name === "home") home();
    else if (name === "start") start();
    else if (name === "ready") ready();
    else if (name === "roll") roll();
    else if (name === "bank") bank();
    else if (name === "next-turn") { state.match.turn += 1; handoff(); }
    else if (name === "rematch") start();
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="dicerace"]');
    if (!button) return;
    event.preventDefault(); event.stopImmediatePropagation(); setup();
  }, true);
})();