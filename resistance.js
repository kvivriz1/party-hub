(() => {
  "use strict";
  const UI = window.partyHubGameUI;
  if (!UI) return;
  const SPY_COUNTS = { 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 4 };
  const TEAM_SIZES = {
    5: [2, 3, 2, 3, 3], 6: [2, 3, 4, 3, 4], 7: [2, 3, 3, 4, 4],
    8: [3, 4, 4, 5, 5], 9: [3, 4, 4, 5, 5], 10: [3, 4, 4, 5, 5]
  };
  const state = { players: [], match: null };
  const ID = "resistance-game-overlay";
  const $ = (selector) => document.querySelector(selector);
  function show(html) {
    if (!html.includes('data-res-action="home"')) html += '<button class="secondary-button full-button" data-res-action="home">Encerrar partida</button>';
    return UI.show(ID, html, "data-res-action", action, "resistance-game-overlay");
  }
  function home() { state.players = []; state.match = null; UI.home(); }
  function setup() {
    state.players = [];
    show('<button class="back-button" data-res-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">A RESISTÊNCIA · TRAIÇÃO E DEDUÇÃO</p><h1>Em quem dá pra confiar?</h1><p>Formem equipes para missões secretas. Os espiões querem sabotar tudo sem serem descobertos.</p></div>' +
      '<div class="setup-panel"><div class="spy-how-card"><b>◉</b><div><strong>Identidades escondidas</strong><p>5 a 10 jogadores. A resistência precisa concluir três missões; os espiões precisam fazer três falharem.</p></div></div>' +
      '<form id="res-player-form"><label class="field-label" for="res-player-name">Participantes (5 a 10)</label><div class="add-player-row"><input id="res-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>' +
      '<div class="player-list-heading"><span>JOGADORES</span><b id="res-player-count">0 / 10</b></div><div id="res-player-list"></div>' +
      '<p id="res-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="res-start" data-res-action="start" disabled>Distribuir identidades <span>↗</span></button></div>');
    $("#res-player-form").addEventListener("submit", addPlayer); renderPlayers();
  }
  function addPlayer(event) {
    event.preventDefault();
    const input = $("#res-player-name"), name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((item) => UI.normalize(item) === UI.normalize(name))) { $("#res-error").textContent = "Nome repetido."; return; }
    if (state.players.length >= 10) { $("#res-error").textContent = "Limite de 10 participantes."; return; }
    state.players.push(name); input.value = ""; renderPlayers(); input.focus();
  }
  function renderPlayers() {
    const list = $("#res-player-list"); if (!list) return;
    $("#res-player-count").textContent = state.players.length + " / 10";
    $("#res-start").disabled = state.players.length < 5;
    list.innerHTML = state.players.map((name, index) => '<div class="stop-player-row"><span class="player-number">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong></div>').join("") || '<p class="empty-players">Adicione pelo menos cinco pessoas.</p>';
  }
  function start() {
    const count = state.players.length;
    const spyCount = SPY_COUNTS[count];
    const roles = Array(count - spyCount).fill("resistance").concat(Array(spyCount).fill("spy"));
    const shuffled = UI.shuffle(roles);
    state.match = {
      players: state.players.slice(), roles: shuffled, spies: shuffled.map((role, index) => role === "spy" ? index : -1).filter((index) => index >= 0),
      mission: 0, successes: 0, failures: 0, leader: Math.floor(Math.random() * count),
      roleIndex: 0, selectedTeam: [], votes: [], voteIndex: 0, failedProposals: 0,
      missionTeam: [], missionIndex: 0, missionCards: []
    };
    renderRole();
  }
  function renderRole() {
    const m = state.match, index = m.roleIndex, spy = m.roles[index] === "spy";
    const allies = m.spies.filter((item) => item !== index).map((item) => m.players[item]);
    show('<div class="game-progress"><span>A RESISTÊNCIA · IDENTIDADES</span><b>' + (index + 1) + ' / ' + m.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[index]) + '.</span></h1><p>Olhe sua identidade em segredo. Não mostre esta tela e não revele seu papel.</p></div>' +
      '<div class="role-card ' + (spy ? "role-impostor" : "role-civilian") + '"><div class="role-symbol ' + (spy ? "impostor-symbol" : "civilian-symbol") + '">' + (spy ? "◉" : "✦") + '</div><p class="role-label">SUA IDENTIDADE SECRETA</p><h2 class="role-title ' + (spy ? "impostor-title" : "civilian-title") + '">' + (spy ? "ESPIÃO" : "RESISTÊNCIA") + '</h2><p class="role-description">' + (spy ? "Sabote as missões discretamente. Você pode apoiar ou sabotar quando estiver numa equipe." : "Missões da resistência sempre precisam ser apoiadas. Descubra quem está sabotando.") + '</p>' +
      (spy ? '<div class="category-hint"><small>SEUS ALIADOS</small><strong>' + (allies.length ? UI.escape(allies.join(", ")) : "Você está sozinho.") + '</strong></div>' : '<div class="category-hint"><small>MISSÃO</small><strong>Observe votos, equipes e resultados.</strong></div>') + '</div>' +
      '<button class="primary-button full-button" data-res-action="next-role">' + (index + 1 === m.players.length ? "Começar a primeira missão" : "Memorizei · próximo jogador") + ' <span>→</span></button>');
  }
  function beginGameMissions() {
    const m = state.match; m.mission = 0; m.successes = 0; m.failures = 0; m.failedProposals = 0; m.leader = Math.floor(Math.random() * m.players.length); proposal();
  }
  function missionSize() { const m = state.match; return TEAM_SIZES[m.players.length][m.mission]; }
  function proposal(reset) {
    const m = state.match, size = missionSize();
    if (reset !== false) m.selectedTeam = [];
    show('<div class="game-progress"><span>A RESISTÊNCIA · MISSÃO ' + (m.mission + 1) + ' / 5</span><b>PROPOSTA DE EQUIPE</b></div>' +
      '<div class="game-heading"><p class="eyebrow">LÍDER ATUAL</p><h1>' + UI.escape(m.players[m.leader]) + ' escolhe.</h1><p>Selecione exatamente ' + size + ' pessoas para a missão. A equipe toda será votada em segredo.</p></div>' +
      '<div class="res-score-strip"><span>RESISTÊNCIA <b>' + m.successes + '</b></span><span>ESPIÕES <b>' + m.failures + '</b></span></div>' +
      '<div class="res-team-picker">' + m.players.map((name, index) => '<button type="button" class="res-player-pick" data-res-action="toggle-player" data-res-player="' + index + '">' + UI.escape(name) + '<span>' + (m.selectedTeam.includes(index) ? "✓" : "+") + '</span></button>').join("") + '</div>' +
      '<p class="game-footnote">Escolhidos: <b id="res-selected-count">' + m.selectedTeam.length + ' / ' + size + '</b></p>' +
      '<button class="primary-button full-button" id="res-propose" data-res-action="propose" ' + (m.selectedTeam.length !== size ? "disabled" : "") + '>Enviar equipe para votação <span>→</span></button>');
  }
  function togglePlayer(index) {
    const m = state.match;
    if (m.selectedTeam.includes(index)) m.selectedTeam = m.selectedTeam.filter((item) => item !== index);
    else if (m.selectedTeam.length < missionSize()) m.selectedTeam.push(index);
    proposal(false);
  }
  function propose() {
    const m = state.match;
    if (m.selectedTeam.length !== missionSize()) return;
    m.votes = []; m.voteIndex = 0; voteHandoff();
  }
  function voteHandoff() {
    const m = state.match, player = m.players[m.voteIndex];
    show('<div class="game-progress"><span>A RESISTÊNCIA · VOTAÇÃO</span><b>VOTO ' + (m.voteIndex + 1) + ' / ' + m.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VOTO SECRETO</p><h1>Vez de <span class="game-gradient">' + UI.escape(player) + '.</span></h1><p>Você aprova a equipe proposta para a missão?</p></div>' +
      '<div class="res-selected-team"><small>EQUIPE PROPOSTA</small><strong>' + UI.escape(m.selectedTeam.map((index) => m.players[index]).join(" · ")) + '</strong></div>' +
      '<button class="primary-button full-button" data-res-action="vote-yes">Aprovar equipe <span>✓</span></button><button class="secondary-button full-button" data-res-action="vote-no">Rejeitar equipe <span>×</span></button>');
  }
  function saveVote(value) {
    const m = state.match; m.votes.push(value); m.voteIndex += 1;
    if (m.voteIndex < m.players.length) voteHandoff(); else voteResult();
  }
  function voteResult() {
    const m = state.match, yes = m.votes.filter(Boolean).length, no = m.votes.length - yes;
    m.teamApproved = yes > m.players.length / 2;
    if (!m.teamApproved) m.failedProposals += 1;
    show('<div class="game-progress"><span>A RESISTÊNCIA · VOTAÇÃO ENCERRADA</span><b>MISSÃO ' + (m.mission + 1) + '</b></div>' +
      '<div class="result-hero ' + (m.teamApproved ? "result-group" : "result-draw") + '"><p class="eyebrow">' + (m.teamApproved ? "EQUIPE APROVADA" : "EQUIPE REJEITADA") + '</p><div class="result-symbol">' + (m.teamApproved ? "✓" : "×") + '</div><h1>' + (m.teamApproved ? "A missão vai começar." : "A liderança vai passar.") + '</h1><p>' + yes + ' aprovaram · ' + no + ' rejeitaram. ' + (m.teamApproved ? "" : "Rejeições seguidas nesta missão: " + m.failedProposals + " / 5.") + '</p></div>' +
      '<button class="primary-button full-button" data-res-action="' + (m.teamApproved ? "begin-mission" : "next-proposal") + '">' + (m.teamApproved ? "Iniciar missão secreta" : "Próxima proposta") + ' <span>→</span></button>');
    if (!m.teamApproved && m.failedProposals >= 5) finish("spies", "Cinco equipes rejeitadas. A resistência não conseguiu organizar uma missão.");
  }
  function beginMission() { const m = state.match; m.missionTeam = m.selectedTeam.slice(); m.missionIndex = 0; m.missionCards = []; missionHandoff(); }
  function missionHandoff() {
    const m = state.match, playerIndex = m.missionTeam[m.missionIndex], spy = m.roles[playerIndex] === "spy";
    show('<div class="game-progress"><span>A RESISTÊNCIA · CARTA DE MISSÃO</span><b>' + (m.missionIndex + 1) + ' / ' + m.missionTeam.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[playerIndex]) + '.</span></h1><p>Escolha sua carta em segredo. Ninguém verá a decisão individual.</p></div>' +
      '<div class="res-selected-team"><small>MISSÃO ' + (m.mission + 1) + '</small><strong>' + (spy ? "Você pode apoiar ou sabotar." : "Sua identidade exige apoiar a missão.") + '</strong></div>' +
      '<button class="primary-button full-button" data-res-action="support">Apoiar missão <span>✓</span></button>' +
      (spy ? '<button class="secondary-button full-button" data-res-action="sabotage">Sabotar missão <span>×</span></button>' : "") );
  }
  function saveMissionCard(sabotage) {
    const m = state.match, playerIndex = m.missionTeam[m.missionIndex];
    m.missionCards.push({ player: playerIndex, sabotage: Boolean(sabotage) });
    m.missionIndex += 1;
    if (m.missionIndex < m.missionTeam.length) missionHandoff(); else missionResult();
  }
  function missionResult() {
    const m = state.match, sabotageCount = m.missionCards.filter((card) => card.sabotage).length;
    const requiredFails = m.players.length >= 7 && m.mission === 3 ? 2 : 1;
    const success = sabotageCount < requiredFails;
    if (success) m.successes += 1; else m.failures += 1;
    m.missionSuccess = success;
    const ended = m.successes >= 3 || m.failures >= 3;
    show('<div class="game-progress"><span>A RESISTÊNCIA · RESULTADO</span><b>MISSÃO ' + (m.mission + 1) + ' / 5</b></div>' +
      '<div class="result-hero ' + (success ? "result-group" : "result-draw") + '"><p class="eyebrow">A MISSÃO ' + (success ? "FOI CONCLUÍDA" : "FOI SABOTADA") + '</p><div class="result-symbol">' + (success ? "✓" : "×") + '</div><h1>' + (success ? "A resistência avançou." : "Os espiões conseguiram.") + '</h1><p>O jogo revela apenas o resultado da missão, não quem sabotou.</p></div>' +
      '<div class="res-score-strip"><span>MISSÕES DA RESISTÊNCIA <b>' + m.successes + '</b></span><span>MISSÕES DOS ESPIÕES <b>' + m.failures + '</b></span></div>' +
      '<button class="primary-button full-button" data-res-action="next-mission">' + (ended ? "Revelar vencedor" : "Próxima missão") + ' <span>→</span></button>');
  }
  function finish(winner, reason) {
    const m = state.match;
    const winners = m.players.filter((_, index) => winner === "spies" ? m.roles[index] === "spy" : m.roles[index] === "resistance");
    UI.award(winners);
    show('<div class="game-progress"><span>A RESISTÊNCIA · FIM DE JOGO</span><b>IDENTIDADES REVELADAS</b></div>' +
      '<div class="result-hero result-group"><p class="eyebrow">' + (winner === "spies" ? "VITÓRIA DOS ESPIÕES" : "VITÓRIA DA RESISTÊNCIA") + '</p><div class="result-symbol">' + (winner === "spies" ? "◉" : "✦") + '</div><h1>' + (winner === "spies" ? "A sabotagem venceu." : "A resistência venceu.") + '</h1><p>' + UI.escape(reason || "Três missões decidiram a partida.") + '</p></div>' +
      '<div class="ranking-list">' + m.players.map((name, index) => '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong><b>' + (m.roles[index] === "spy" ? "ESPIÃO" : "RESISTÊNCIA") + '</b></div>').join("") + '</div>' +
      '<button class="primary-button full-button" data-res-action="rematch">Outra partida <span>↻</span></button><button class="secondary-button full-button" data-res-action="home">Voltar aos jogos</button>');
  }
  function nextMission() {
    const m = state.match;
    if (m.successes >= 3) { finish("resistance"); return; }
    if (m.failures >= 3) { finish("spies"); return; }
    m.mission += 1; m.leader = (m.leader + 1) % m.players.length; m.failedProposals = 0; proposal();
  }
  function action(event) {
    const button = event.currentTarget, name = button.dataset.resAction;
    if (name === "home") home();
    else if (name === "start") start();
    else if (name === "next-role") { state.match.roleIndex += 1; if (state.match.roleIndex < state.match.players.length) renderRole(); else beginGameMissions(); }
    else if (name === "toggle-player") togglePlayer(Number(button.dataset.resPlayer));
    else if (name === "propose") propose();
    else if (name === "vote-yes") saveVote(true);
    else if (name === "vote-no") saveVote(false);
    else if (name === "begin-mission") beginMission();
    else if (name === "support") saveMissionCard(false);
    else if (name === "sabotage") saveMissionCard(true);
    else if (name === "next-proposal") { state.match.leader = (state.match.leader + 1) % state.match.players.length; proposal(); }
    else if (name === "next-mission") nextMission();
    else if (name === "rematch") start();
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="resistance"]');
    if (!button) return;
    event.preventDefault(); event.stopImmediatePropagation(); setup();
  }, true);
})();