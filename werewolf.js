(() => {
  "use strict";
  const UI = window.partyHubGameUI;
  if (!UI) return;
  const ROLE_NAMES = { wolf: "LOBISOMEM", seer: "VIDENTE", doctor: "MÉDICO", villager: "VILAREJO" };
  const ROLE_DESCRIPTIONS = {
    wolf: "Você faz parte do grupo secreto de lobisomens. Durante a noite, escolha uma vítima junto dos outros lobisomens.",
    seer: "Uma vez por noite, investigue uma pessoa e descubra em segredo se ela é lobisomem ou não.",
    doctor: "Durante a noite, escolha uma pessoa para proteger. Se ela for o alvo, sobreviverá.",
    villager: "Você não tem ação noturna. Observe as conversas e tente descobrir quem está mentindo."
  };
  const state = { players: [], match: null };
  const ID = "werewolf-game-overlay";
  const $ = (selector) => document.querySelector(selector);
  function show(html) {
    if (!html.includes('data-wolf-action="home"')) html += '<button class="secondary-button full-button" data-wolf-action="home">Encerrar partida</button>';
    return UI.show(ID, html, "data-wolf-action", action, "werewolf-game-overlay");
  }
  function home() { state.players = []; state.match = null; UI.home(); }
  function setup() {
    state.players = [];
    show('<button class="back-button" data-wolf-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">LOBISOMEM · PAPÉIS SECRETOS</p><h1>A vila tem um traidor.</h1><p>Descubram quem está caçando a vila antes que os lobisomens alcancem a maioria.</p></div>' +
      '<div class="setup-panel"><div class="spy-how-card"><b>☾</b><div><strong>Noite e dia, sem moderador</strong><p>5 a 12 pessoas. O celular conduz as ações privadas, a noite e as votações secretas.</p></div></div>' +
      '<form id="wolf-player-form"><label class="field-label" for="wolf-player-name">Participantes (5 a 12)</label><div class="add-player-row"><input id="wolf-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>' +
      '<div class="player-list-heading"><span>JOGADORES</span><b id="wolf-player-count">0 / 12</b></div><div id="wolf-player-list"></div>' +
      '<p id="wolf-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="wolf-start" data-wolf-action="start" disabled>Sortear papéis <span>↗</span></button></div>');
    $("#wolf-player-form").addEventListener("submit", addPlayer); renderPlayers();
  }
  function addPlayer(event) {
    event.preventDefault();
    const input = $("#wolf-player-name"), name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((item) => UI.normalize(item) === UI.normalize(name))) { $("#wolf-error").textContent = "Nome repetido."; return; }
    if (state.players.length >= 12) { $("#wolf-error").textContent = "Limite de 12 participantes."; return; }
    state.players.push(name); input.value = ""; renderPlayers(); input.focus();
  }
  function renderPlayers() {
    const list = $("#wolf-player-list"); if (!list) return;
    $("#wolf-player-count").textContent = state.players.length + " / 12";
    $("#wolf-start").disabled = state.players.length < 5;
    list.innerHTML = state.players.map((name, index) => '<div class="stop-player-row"><span class="player-number">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong></div>').join("") || '<p class="empty-players">Adicione pelo menos cinco pessoas.</p>';
  }
  function start() {
    const count = state.players.length, wolfCount = count >= 7 ? 2 : 1;
    const roles = Array(wolfCount).fill("wolf").concat(["seer", "doctor"], Array(count - wolfCount - 2).fill("villager"));
    const shuffled = UI.shuffle(roles);
    state.match = {
      players: state.players.slice(), roles: shuffled, alive: state.players.map(() => true),
      wolves: shuffled.map((role, index) => role === "wolf" ? index : -1).filter((index) => index >= 0),
      roleIndex: 0, night: 0, wolfVoters: [], wolfVotes: [], wolfTarget: null,
      doctorTarget: null, seerIndex: -1, seerResult: null, dayVoters: [], dayVotes: [], dayIndex: 0
    };
    renderRole();
  }
  function renderRole() {
    const m = state.match, index = m.roleIndex, role = m.roles[index];
    const allies = m.wolves.filter((item) => item !== index).map((item) => m.players[item]);
    show('<div class="game-progress"><span>LOBISOMEM · PAPÉIS SECRETOS</span><b>' + (index + 1) + ' / ' + m.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[index]) + '.</span></h1><p>Veja seu papel sem deixar ninguém espiar. Todos os papéis são secretos.</p></div>' +
      '<div class="role-card ' + (role === "wolf" ? "role-impostor" : "role-civilian") + '"><div class="role-symbol ' + (role === "wolf" ? "impostor-symbol" : "civilian-symbol") + '">' + (role === "wolf" ? "☾" : role === "seer" ? "⌕" : role === "doctor" ? "✚" : "✦") + '</div><p class="role-label">SEU PAPEL</p><h2 class="role-title ' + (role === "wolf" ? "impostor-title" : "civilian-title") + '">' + ROLE_NAMES[role] + '</h2><p class="role-description">' + ROLE_DESCRIPTIONS[role] + '</p>' +
      (role === "wolf" ? '<div class="category-hint"><small>SEUS ALIADOS</small><strong>' + (allies.length ? UI.escape(allies.join(", ")) : "Nenhum outro lobisomem.") + '</strong></div>' : "") + '</div>' +
      '<button class="primary-button full-button" data-wolf-action="next-role">' + (index + 1 === m.players.length ? "Começar a noite" : "Memorizei · próximo jogador") + ' <span>→</span></button>');
  }
  function startNight() {
    const m = state.match;
    const result = winner();
    if (result) { finish(result); return; }
    m.night += 1; m.wolfVotes = []; m.wolfTarget = null; m.doctorTarget = null; m.seerResult = null;
    m.wolfVoters = m.wolves.filter((index) => m.alive[index]);
    if (m.wolfVoters.length) wolfHandoff(0); else afterWolves();
  }
  function livingTargets(excluded) {
    const m = state.match;
    return m.players.map((name, index) => ({ name, index }))
      .filter((item) => m.alive[item.index] && !(excluded || []).includes(item.index));
  }
  function targetButtons(items, actionName) {
    return items.map((item) => '<button type="button" class="secondary-button full-button" data-wolf-action="' + actionName + '" data-wolf-target="' + item.index + '">' + UI.escape(item.name) + '</button>').join("");
  }
  function wolfHandoff(position) {
    const m = state.match, index = m.wolfVoters[position];
    show('<div class="game-progress"><span>LOBISOMEM · NOITE ' + m.night + '</span><b>VOTO DOS LOBOS</b></div>' +
      '<div class="game-heading"><p class="eyebrow">AÇÃO PRIVADA</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[index]) + '.</span></h1><p>Escolha em segredo quem será atacado. Os outros jogadores não verão seu voto.</p></div>' +
      '<div class="wolf-target-list">' + targetButtons(livingTargets(m.wolves), "wolf-target") + '</div>');
    m.wolfPosition = position;
  }
  function saveWolfTarget(target) {
    const m = state.match;
    m.wolfVotes.push(target);
    const next = m.wolfPosition + 1;
    if (next < m.wolfVoters.length) wolfHandoff(next);
    else {
      const counts = new Map();
      m.wolfVotes.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
      const high = Math.max(...counts.values());
      const tied = Array.from(counts.entries()).filter((entry) => entry[1] === high).map((entry) => entry[0]);
      m.wolfTarget = tied[Math.floor(Math.random() * tied.length)];
      afterWolves();
    }
  }
  function afterWolves() {
    const m = state.match, doctor = m.roles.findIndex((role, index) => role === "doctor" && m.alive[index]);
    if (doctor >= 0) doctorHandoff(doctor);
    else afterDoctor();
  }
  function doctorHandoff(index) {
    show('<div class="game-progress"><span>LOBISOMEM · NOITE ' + state.match.night + '</span><b>PROTEÇÃO</b></div>' +
      '<div class="game-heading"><p class="eyebrow">AÇÃO PRIVADA</p><h1>Vez do médico.</h1><p>Escolha uma pessoa para proteger nesta noite. Você pode proteger a si mesmo.</p></div>' +
      '<div class="wolf-target-list">' + targetButtons(livingTargets([]), "doctor-target") + '</div>');
  }
  function afterDoctor() {
    const m = state.match, seer = m.roles.findIndex((role, index) => role === "seer" && m.alive[index]);
    if (seer >= 0) seerHandoff(seer);
    else resolveNight();
  }
  function seerHandoff(index) {
    state.match.seerIndex = index;
    show('<div class="game-progress"><span>LOBISOMEM · NOITE ' + state.match.night + '</span><b>INVESTIGAÇÃO</b></div>' +
      '<div class="game-heading"><p class="eyebrow">AÇÃO PRIVADA</p><h1>Vez da vidente.</h1><p>Investigue uma pessoa. Só você verá se ela faz parte dos lobisomens.</p></div>' +
      '<div class="wolf-target-list">' + targetButtons(livingTargets([index]), "seer-target") + '</div>');
  }
  function revealSeer(target) {
    const m = state.match, wolf = m.roles[target] === "wolf";
    m.seerResult = { target, wolf };
    show('<div class="game-progress"><span>LOBISOMEM · RESULTADO DA VIDÊNCIA</span><b>PRIVADO</b></div>' +
      '<div class="result-hero ' + (wolf ? "result-draw" : "result-group") + '"><p class="eyebrow">SÓ A VIDENTE DEVE VER</p><div class="result-symbol">' + (wolf ? "☾" : "✦") + '</div><h1>' + UI.escape(m.players[target]) + '</h1><p>' + (wolf ? "Esta pessoa é um LOBISOMEM." : "Esta pessoa não é lobisomem.") + '</p></div>' +
      '<button class="primary-button full-button" data-wolf-action="continue-night">Memorizei · encerrar noite <span>→</span></button>');
  }
  function resolveNight() {
    const m = state.match;
    m.nightVictim = m.wolfTarget !== null && m.wolfTarget !== m.doctorTarget ? m.wolfTarget : null;
    if (m.nightVictim !== null && m.alive[m.nightVictim]) m.alive[m.nightVictim] = false;
    morning();
  }
  function morning() {
    const m = state.match, result = winner();
    const victim = m.nightVictim;
    let message = victim === null
      ? "Ninguém morreu nesta noite. A proteção pode ter funcionado."
      : UI.escape(m.players[victim]) + " foi eliminado. Papel: " + ROLE_NAMES[m.roles[victim]] + ".";
    show('<div class="game-progress"><span>LOBISOMEM · DIA ' + m.night + '</span><b>AMANHECEU</b></div>' +
      '<div class="result-hero ' + (victim === null ? "result-group" : "result-draw") + '"><p class="eyebrow">A VILA DESPERTOU</p><div class="result-symbol">☀</div><h1>' + (victim === null ? "Ninguém foi atacado." : "Uma pessoa foi encontrada.") + '</h1><p>' + message + '</p></div>' +
      (result ? '<p class="game-footnote">A partida terminou. O vencedor será revelado.</p>' : '<p class="game-footnote">Conversem, defendam suas suspeitas e tentem encontrar o traidor.</p>') +
      '<button class="primary-button full-button" data-wolf-action="' + (result ? "show-winner" : "day-start") + '">' + (result ? "Revelar resultado" : "Começar votação da vila") + ' <span>→</span></button>');
  }
  function startDayVote() {
    const m = state.match;
    m.dayVoters = m.players.map((_, index) => index).filter((index) => m.alive[index]);
    m.dayVotes = []; m.dayIndex = 0; dayVoteHandoff();
  }
  function dayVoteHandoff() {
    const m = state.match, voter = m.dayVoters[m.dayIndex];
    show('<div class="game-progress"><span>LOBISOMEM · VOTAÇÃO DO DIA</span><b>' + (m.dayIndex + 1) + ' / ' + m.dayVoters.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VOTO SECRETO</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[voter]) + '.</span></h1><p>Escolha quem você suspeita ser lobisomem. Seu voto não será revelado individualmente.</p></div>' +
      '<div class="wolf-target-list">' + targetButtons(livingTargets([voter]), "day-vote") + '</div>');
  }
  function saveDayVote(target) {
    const m = state.match; m.dayVotes.push(target); m.dayIndex += 1;
    if (m.dayIndex < m.dayVoters.length) dayVoteHandoff(); else dayResult();
  }
  function dayResult() {
    const m = state.match, counts = new Map();
    m.dayVotes.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    const high = counts.size ? Math.max(...counts.values()) : 0;
    const leaders = Array.from(counts.entries()).filter((entry) => entry[1] === high).map((entry) => entry[0]);
    const eliminated = high > 0 && leaders.length === 1 ? leaders[0] : null;
    if (eliminated !== null) m.alive[eliminated] = false;
    m.dayEliminated = eliminated;
    const result = winner();
    show('<div class="game-progress"><span>LOBISOMEM · RESULTADO DA VOTAÇÃO</span><b>DIA ' + m.night + '</b></div>' +
      '<div class="result-hero ' + (eliminated === null ? "result-draw" : "result-group") + '"><p class="eyebrow">VOTOS REVELADOS</p><div class="result-symbol">' + (eliminated === null ? "＝" : "⚖") + '</div><h1>' + (eliminated === null ? "A vila ficou dividida." : UI.escape(m.players[eliminated]) + " foi expulso.") + '</h1><p>' + (eliminated === null ? "Empate no maior número de votos. Ninguém saiu da vila." : "Papel revelado: " + ROLE_NAMES[m.roles[eliminated]] + ".") + '</p></div>' +
      '<button class="primary-button full-button" data-wolf-action="' + (result ? "show-winner" : "next-night") + '">' + (result ? "Revelar vencedor" : "A próxima noite começa") + ' <span>→</span></button>');
  }
  function winner() {
    const m = state.match;
    const living = m.alive.filter(Boolean).length;
    const wolves = m.wolves.filter((index) => m.alive[index]).length;
    const villagers = living - wolves;
    if (wolves === 0) return "village";
    if (wolves >= villagers) return "wolves";
    return null;
  }
  function finish(side) {
    const m = state.match;
    const winningTeam = side === "wolves" ? m.wolves : m.players.map((_, index) => index).filter((index) => m.roles[index] !== "wolf");
    UI.award(winningTeam.map((index) => m.players[index]));
    show('<div class="game-progress"><span>LOBISOMEM · FIM DE JOGO</span><b>IDENTIDADES REVELADAS</b></div>' +
      '<div class="result-hero result-group"><p class="eyebrow">' + (side === "wolves" ? "VITÓRIA DOS LOBISOMENS" : "VITÓRIA DA VILA") + '</p><div class="result-symbol">' + (side === "wolves" ? "☾" : "☀") + '</div><h1>' + (side === "wolves" ? "A vila caiu." : "O traidor foi descoberto.") + '</h1><p>' + (side === "wolves" ? "Os lobisomens alcançaram a maioria entre os sobreviventes." : "Todos os lobisomens foram eliminados.") + '</p></div>' +
      '<div class="ranking-list">' + m.players.map((name, index) => '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong><b>' + (m.roles[index] === "wolf" ? "LOBISOMEM" : ROLE_NAMES[m.roles[index]]) + (m.alive[index] ? "" : " · ELIMINADO") + '</b></div>').join("") + '</div>' +
      '<button class="primary-button full-button" data-wolf-action="rematch">Outra partida <span>↻</span></button><button class="secondary-button full-button" data-wolf-action="home">Voltar aos jogos</button>');
  }
  function action(event) {
    const button = event.currentTarget, name = button.dataset.wolfAction;
    if (name === "home") home();
    else if (name === "start") start();
    else if (name === "next-role") { state.match.roleIndex += 1; if (state.match.roleIndex < state.match.players.length) renderRole(); else startNight(); }
    else if (name === "wolf-target") saveWolfTarget(Number(button.dataset.wolfTarget));
    else if (name === "doctor-target") { state.match.doctorTarget = Number(button.dataset.wolfTarget); afterDoctor(); }
    else if (name === "seer-target") revealSeer(Number(button.dataset.wolfTarget));
    else if (name === "continue-night") resolveNight();
    else if (name === "day-start") startDayVote();
    else if (name === "day-vote") saveDayVote(Number(button.dataset.wolfTarget));
    else if (name === "next-night") startNight();
    else if (name === "show-winner") finish(winner());
    else if (name === "rematch") start();
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="werewolf"]');
    if (!button) return;
    event.preventDefault(); event.stopImmediatePropagation(); setup();
  }, true);
})();