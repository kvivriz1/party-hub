(() => {
  "use strict";
  const UI = window.partyHubGameUI;
  if (!UI) return;

  const ROLE_NAMES = { wolf: "LOBISOMEM", seer: "VIDENTE", doctor: "MÉDICO", villager: "MORADOR" };
  const ROLE_DESCRIPTIONS = {
    wolf: "Você faz parte do grupo secreto de lobisomens. Durante a noite, escolha uma vítima sem revelar sua identidade.",
    seer: "Uma vez por noite, investigue uma pessoa e descubra em segredo se ela é lobisomem ou não.",
    doctor: "Durante a noite, escolha uma pessoa para proteger. Se ela for o alvo, sobreviverá.",
    villager: "Você não tem ação noturna. Observe as conversas e tente descobrir quem está mentindo."
  };
  const HANDOFF_SECONDS = 3;
  const state = { players: [], match: null };
  const ID = "werewolf-game-overlay";
  const $ = (selector) => document.querySelector(selector);

  function show(html) {
    if (!html.includes('data-wolf-action="home"')) {
      html += '<button class="secondary-button full-button" data-wolf-action="home">Encerrar partida</button>';
    }
    return UI.show(ID, html, "data-wolf-action", action, "werewolf-game-overlay");
  }

  function clearNightTimer() {
    const m = state.match;
    if (m && m.nightTimer) {
      clearInterval(m.nightTimer);
      m.nightTimer = null;
    }
  }

  function releaseWakeLock() {
    const m = state.match;
    if (!m || !m.wakeLock) return;
    const lock = m.wakeLock;
    m.wakeLock = null;
    lock.release().catch(() => {});
  }

  function requestWakeLock() {
    const m = state.match;
    if (!m || !navigator.wakeLock || !navigator.wakeLock.request) return;
    navigator.wakeLock.request("screen")
      .then((lock) => {
        if (state.match !== m) {
          lock.release().catch(() => {});
          return;
        }
        m.wakeLock = lock;
        lock.addEventListener("release", () => {
          if (m.wakeLock === lock) m.wakeLock = null;
        });
      })
      .catch(() => {});
  }

  function home() {
    clearNightTimer();
    releaseWakeLock();
    state.players = [];
    state.match = null;
    UI.home();
  }

  function setup() {
    state.players = [];
    show(
      '<button class="back-button" data-wolf-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">LOBISOMEM · PAPÉIS SECRETOS</p><h1>A vila tem um traidor.</h1><p>Descubram quem está caçando a vila antes que os lobisomens alcancem a maioria.</p></div>' +
      '<div class="setup-panel">' +
      '<div class="spy-how-card"><b>☾</b><div><strong>Noite com celular no centro da roda</strong><p>5 a 12 pessoas. Todos fecham os olhos; o jogo chama cada papel noturno por um sinal sonoro. Só quem foi chamado pega o aparelho.</p></div></div>' +
      '<form id="wolf-player-form"><label class="field-label" for="wolf-player-name">Participantes (5 a 12)</label><div class="add-player-row"><input id="wolf-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>' +
      '<div class="player-list-heading"><span>JOGADORES</span><b id="wolf-player-count">0 / 12</b></div><div id="wolf-player-list"></div>' +
      '<label class="field-label" for="wolf-prep-seconds">Tempo para colocar o celular no centro</label><select class="settings-select" id="wolf-prep-seconds"><option value="3">3 segundos</option><option value="5" selected>5 segundos · recomendado</option><option value="7">7 segundos</option></select>' +
      '<div class="wolf-audio-panel"><div><strong>Toque de chamada</strong><small>Um sinal alto e diferente marca a vez do próximo papel.</small></div><button type="button" class="secondary-button" data-wolf-action="test-sound">Testar sinal ♫</button></div>' +
      '<p id="wolf-sound-note" class="game-footnote">Aumentem o volume do aparelho. Testem o sinal antes de começar e mantenham o som ativado.</p>' +
      '<p id="wolf-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="wolf-start" data-wolf-action="start" disabled>Sortear papéis <span>↗</span></button></div>'
    );
    $("#wolf-player-form").addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#wolf-player-name"), name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((item) => UI.normalize(item) === UI.normalize(name))) {
      $("#wolf-error").textContent = "Nome repetido.";
      return;
    }
    if (state.players.length >= 12) {
      $("#wolf-error").textContent = "Limite de 12 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    renderPlayers();
    input.focus();
  }

  function renderPlayers() {
    const list = $("#wolf-player-list");
    if (!list) return;
    $("#wolf-player-count").textContent = state.players.length + " / 12";
    $("#wolf-start").disabled = state.players.length < 5;
    list.innerHTML = state.players.map((name, index) =>
      '<div class="stop-player-row"><span class="player-number">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong></div>'
    ).join("") || '<p class="empty-players">Adicione pelo menos cinco pessoas.</p>';
  }

  function testSound() {
    const note = $("#wolf-sound-note");
    if (window.partyHubSound && !window.partyHubSound.isEnabled()) {
      if (note) note.textContent = 'O som está desligado. Ative o botão "Som" no topo e teste novamente.';
      return;
    }
    UI.sound("wolf-turn");
    if (note) note.textContent = "Esse é o sinal de chamada. Ajustem o volume físico para que todos consigam ouvir.";
  }

  function start() {
    const prepInput = $("#wolf-prep-seconds");
    const prepSeconds = prepInput ? Number(prepInput.value) || 5 : (state.match && state.match.prepSeconds) || 5;
    const count = state.players.length;
    const wolfCount = count >= 7 ? 2 : 1;
    const roles = Array(wolfCount).fill("wolf")
      .concat(["seer", "doctor"], Array(count - wolfCount - 2).fill("villager"));
    const shuffled = UI.shuffle(roles);
    UI.sound("wolf-unlock");
    state.match = {
      players: state.players.slice(),
      roles: shuffled,
      alive: state.players.map(() => true),
      wolves: shuffled.map((role, index) => role === "wolf" ? index : -1).filter((index) => index >= 0),
      roleIndex: 0,
      night: 0,
      wolfVoters: [],
      wolfVotes: [],
      wolfTarget: null,
      doctorTarget: null,
      seerIndex: -1,
      seerResult: null,
      dayVoters: [],
      dayVotes: [],
      dayIndex: 0,
      nightQueue: [],
      nightQueueIndex: -1,
      pendingNightAction: null,
      nightTimer: null,
      wakeLock: null,
      prepSeconds,
      countdownRemaining: 0
    };
    renderRole();
  }

  function renderRole() {
    const m = state.match, index = m.roleIndex, role = m.roles[index];
    const allies = m.wolves.filter((item) => item !== index).map((item) => m.players[item]);
    show(
      '<div class="game-progress"><span>LOBISOMEM · DISTRIBUIÇÃO DE PAPÉIS</span><b>' + (index + 1) + ' / ' + m.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[index]) + '.</span></h1><p>Veja seu papel sem deixar ninguém espiar. Depois, entregue o aparelho ao próximo participante.</p></div>' +
      '<div class="role-card ' + (role === "wolf" ? "role-impostor" : "role-civilian") + '"><div class="role-symbol ' + (role === "wolf" ? "impostor-symbol" : "civilian-symbol") + '">' + (role === "wolf" ? "☾" : role === "seer" ? "⌕" : role === "doctor" ? "✚" : "✦") + '</div><p class="role-label">SEU PAPEL</p><h2 class="role-title ' + (role === "wolf" ? "impostor-title" : "civilian-title") + '">' + ROLE_NAMES[role] + '</h2><p class="role-description">' + ROLE_DESCRIPTIONS[role] + '</p>' +
      (role === "wolf" ? '<div class="category-hint"><small>SEUS ALIADOS</small><strong>' + (allies.length ? UI.escape(allies.join(", ")) : "Nenhum outro lobisomem.") + '</strong></div>' : "") + '</div>' +
      '<button class="primary-button full-button" data-wolf-action="next-role">' +
      (index + 1 === m.players.length ? "Terminar distribuição de papéis" : "Memorizei · passar o celular") + ' <span>→</span></button>'
    );
  }

  function nightBriefing() {
    const m = state.match;
    if (winner()) {
      finish(winner());
      return;
    }
    m.night += 1;
    m.wolfVotes = [];
    m.wolfTarget = null;
    m.doctorTarget = null;
    m.seerResult = null;
    m.pendingNightAction = null;
    m.wolfVoters = m.wolves.filter((index) => m.alive[index]);
    m.nightQueue = m.wolfVoters.map((playerIndex) => ({ kind: "wolf", playerIndex }));

    const doctor = m.roles.findIndex((role, index) => role === "doctor" && m.alive[index]);
    const seer = m.roles.findIndex((role, index) => role === "seer" && m.alive[index]);
    if (doctor >= 0) m.nightQueue.push({ kind: "doctor", playerIndex: doctor });
    if (seer >= 0) m.nightQueue.push({ kind: "seer", playerIndex: seer });
    m.nightQueueIndex = -1;

    show(
      '<div class="game-progress"><span>LOBISOMEM · NOITE ' + m.night + '</span><b>PREPARAÇÃO</b></div>' +
      '<div class="night-briefing-card"><div class="night-moon">☾</div><p class="eyebrow">ANTES DE ESCURECER</p><h1>Celular no centro da roda.</h1>' +
      '<p>Coloquem o aparelho no meio, com o som ligado. Todos fecham os olhos. O jogo chamará os papéis noturnos um de cada vez.</p>' +
      '<p><strong>Quando ouvirem o sinal:</strong> somente quem tem o papel chamado abre os olhos, pega o celular e faz sua ação em segredo. Ao confirmar, devolva o aparelho ao centro e feche os olhos novamente.</p></div>' +
      '<button class="primary-button full-button" data-wolf-action="begin-night">Celular posicionado · iniciar contagem <span>☾</span></button>'
    );
  }

  function runCountdown(seconds, mode, onComplete) {
    const m = state.match;
    clearNightTimer();
    let remaining = Math.max(1, Number(seconds) || 1);
    const isPrep = mode === "prep";
    show(
      '<div class="game-progress"><span>LOBISOMEM · NOITE ' + m.night + '</span><b>' + (isPrep ? "PREPARAÇÃO" : "TROCA DE TURNO") + '</b></div>' +
      '<div class="night-countdown-card">' +
      '<div class="night-countdown-icon">' + (isPrep ? "☾" : "◉") + '</div>' +
      '<p class="eyebrow">' + (isPrep ? "TODOS FECHAM OS OLHOS" : "AÇÃO REGISTRADA") + '</p>' +
      '<h1>' + (isPrep ? "Coloque o celular no centro." : "Devolva o celular ao centro.") + '</h1>' +
      '<p>' + (isPrep ? "O primeiro sinal vai chamar o papel noturno." : "Feche os olhos novamente. O próximo papel será chamado pelo sinal.") + '</p>' +
      '<strong class="night-countdown-number" id="wolf-countdown" aria-live="off">' + remaining + '</strong>' +
      '<small>' + (isPrep ? "SEGUNDOS PARA COMEÇAR" : "SEGUNDOS PARA O PRÓXIMO SINAL") + '</small></div>'
    );
    m.countdownRemaining = remaining;
    m.nightTimer = setInterval(() => {
      if (state.match !== m) {
        clearNightTimer();
        return;
      }
      remaining -= 1;
      m.countdownRemaining = remaining;
      const number = $("#wolf-countdown");
      if (number) number.textContent = String(Math.max(0, remaining));
      if (remaining <= 0) {
        clearNightTimer();
        onComplete();
      }
    }, 1000);
  }

  function announceNightTurn(index) {
    const m = state.match;
    if (index >= m.nightQueue.length) {
      finishNightSequence();
      return;
    }
    m.nightQueueIndex = index;
    m.pendingNightAction = null;
    UI.sound("wolf-turn");
    renderNightCall(m.nightQueue[index]);
  }

  function renderNightCall(turn) {
    let title, icon, text;
    if (turn.kind === "wolf") {
      title = "Lobisomens, acordem.";
      icon = "☾";
      text = "Somente os lobisomens abrem os olhos. Peguem o celular agora; os demais continuam de olhos fechados.";
    } else if (turn.kind === "doctor") {
      title = "Médico, acorde.";
      icon = "✚";
      text = "Somente o médico abre os olhos. Pegue o celular para escolher quem proteger.";
    } else {
      title = "Vidente, acorde.";
      icon = "⌕";
      text = "Somente a vidente abre os olhos. Pegue o celular para investigar uma pessoa.";
    }
    show(
      '<div class="game-progress"><span>LOBISOMEM · NOITE ' + state.match.night + '</span><b>SINAL TOCOU</b></div>' +
      '<div class="night-call-card"><div class="night-call-icon">' + icon + '</div><p class="eyebrow">É A SUA VEZ</p><h1>' + title + '</h1><p>' + text + '</p>' +
      '<button class="primary-button full-button" data-wolf-action="open-night-action">Estou com o celular · abrir ação <span>→</span></button></div>'
    );
  }

  function livingTargets(excluded) {
    const m = state.match;
    return m.players.map((name, index) => ({ name, index }))
      .filter((item) => m.alive[item.index] && !(excluded || []).includes(item.index));
  }

  function targetButtons(items, actionName) {
    return items.map((item) =>
      '<button type="button" class="secondary-button full-button" data-wolf-action="' + actionName + '" data-wolf-target="' + item.index + '">' +
      UI.escape(item.name) + '</button>'
    ).join("");
  }

  function openNightAction() {
    const m = state.match, turn = m.nightQueue[m.nightQueueIndex];
    let eyebrow, title, description, targets;
    if (turn.kind === "wolf") {
      eyebrow = "AÇÃO SECRETA · LOBISOMEM";
      title = "Escolha quem será atacado.";
      description = "Cada lobisomem registra um voto separado. O alvo final é decidido pelas escolhas secretas.";
      targets = livingTargets(m.wolves);
    } else if (turn.kind === "doctor") {
      eyebrow = "AÇÃO SECRETA · MÉDICO";
      title = "Quem você vai proteger?";
      description = "Escolha uma pessoa viva. Você também pode proteger a si mesmo.";
      targets = livingTargets([]);
    } else {
      eyebrow = "AÇÃO SECRETA · VIDENTE";
      title = "Quem você vai investigar?";
      description = "Escolha uma pessoa viva. Só você verá o resultado da investigação.";
      targets = livingTargets([turn.playerIndex]);
    }
    show(
      '<div class="game-progress"><span>LOBISOMEM · NOITE ' + m.night + '</span><b>ESCOLHA PRIVADA</b></div>' +
      '<div class="game-heading"><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1><p>' + description + '</p></div>' +
      '<div class="wolf-target-list">' + targetButtons(targets, "night-target") + '</div>'
    );
  }

  function chooseNightTarget(target) {
    const m = state.match, turn = m.nightQueue[m.nightQueueIndex];
    m.pendingNightAction = { kind: turn.kind, target };
    const labels = {
      wolf: "confirmar o ataque",
      doctor: "confirmar a proteção",
      seer: "confirmar a investigação"
    };
    show(
      '<div class="game-progress"><span>LOBISOMEM · NOITE ' + m.night + '</span><b>CONFIRMAÇÃO</b></div>' +
      '<div class="night-confirm-card"><p class="eyebrow">AÇÃO PRIVADA</p><div class="night-call-icon">' + (turn.kind === "wolf" ? "☾" : turn.kind === "doctor" ? "✚" : "⌕") + '</div>' +
      '<h1>' + UI.escape(m.players[target]) + '</h1><p>Confirme para ' + labels[turn.kind] + '. Sua escolha não será mostrada aos outros jogadores.</p></div>' +
      '<button class="primary-button full-button" data-wolf-action="confirm-night-action">Confirmar ação <span>✓</span></button>' +
      '<button class="secondary-button full-button" data-wolf-action="open-night-action">Escolher outra pessoa</button>'
    );
  }

  function confirmNightAction() {
    const m = state.match, pending = m.pendingNightAction;
    if (!pending) return;
    if (pending.kind === "wolf") {
      m.wolfVotes.push(pending.target);
      completeNightTurn();
    } else if (pending.kind === "doctor") {
      m.doctorTarget = pending.target;
      completeNightTurn();
    } else {
      revealSeer(pending.target);
    }
  }

  function resolveWolfVotes() {
    const m = state.match;
    if (!m.wolfVotes.length) {
      m.wolfTarget = null;
      return;
    }
    const counts = new Map();
    m.wolfVotes.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    const high = Math.max(...counts.values());
    const tied = Array.from(counts.entries()).filter((entry) => entry[1] === high).map((entry) => entry[0]);
    m.wolfTarget = tied[Math.floor(Math.random() * tied.length)];
  }

  function revealSeer(target) {
    const m = state.match, wolf = m.roles[target] === "wolf";
    m.seerResult = { target, wolf };
    show(
      '<div class="game-progress"><span>LOBISOMEM · NOITE ' + m.night + '</span><b>RESULTADO PRIVADO</b></div>' +
      '<div class="result-hero ' + (wolf ? "result-draw" : "result-group") + '"><p class="eyebrow">SÓ A VIDENTE DEVE VER</p><div class="result-symbol">' + (wolf ? "☾" : "✦") + '</div><h1>' + UI.escape(m.players[target]) + '</h1><p>' + (wolf ? "Esta pessoa é um LOBISOMEM." : "Esta pessoa não é lobisomem.") + '</p></div>' +
      '<p class="game-footnote">Memorize o resultado, feche os olhos e devolva o celular ao centro.</p>' +
      '<button class="primary-button full-button" data-wolf-action="finish-seer-action">Memorizei · encerrar minha ação <span>→</span></button>'
    );
  }

  function completeNightTurn() {
    const m = state.match;
    const current = m.nightQueue[m.nightQueueIndex];
    const nextIndex = m.nightQueueIndex + 1;
    const nextTurn = m.nightQueue[nextIndex];
    if (current && current.kind === "wolf" && (!nextTurn || nextTurn.kind !== "wolf")) {
      resolveWolfVotes();
    }
    m.pendingNightAction = null;
    runCountdown(HANDOFF_SECONDS, "handoff", () => {
      if (nextIndex < m.nightQueue.length) announceNightTurn(nextIndex);
      else finishNightSequence();
    });
  }

  function finishNightSequence() {
    UI.sound("wolf-night-end");
    resolveNight();
  }

  function resolveNight() {
    const m = state.match;
    m.nightVictim = m.wolfTarget !== null && m.wolfTarget !== m.doctorTarget ? m.wolfTarget : null;
    if (m.nightVictim !== null && m.alive[m.nightVictim]) m.alive[m.nightVictim] = false;
    releaseWakeLock();
    morning();
  }

  function morning() {
    const m = state.match, result = winner();
    const victim = m.nightVictim;
    const message = victim === null
      ? "Ninguém morreu nesta noite. A proteção pode ter funcionado."
      : UI.escape(m.players[victim]) + " foi eliminado. Papel: " + ROLE_NAMES[m.roles[victim]] + ".";
    show(
      '<div class="game-progress"><span>LOBISOMEM · DIA ' + m.night + '</span><b>AMANHECEU</b></div>' +
      '<div class="result-hero ' + (victim === null ? "result-group" : "result-draw") + '"><p class="eyebrow">TODOS PODEM ABRIR OS OLHOS</p><div class="result-symbol">☀</div><h1>' + (victim === null ? "Ninguém foi atacado." : "Uma pessoa foi encontrada.") + '</h1><p>' + message + '</p></div>' +
      (result ? '<p class="game-footnote">A partida terminou. O vencedor será revelado.</p>' : '<p class="game-footnote">Conversem, defendam suas suspeitas e tentem encontrar o traidor.</p>') +
      '<button class="primary-button full-button" data-wolf-action="' + (result ? "show-winner" : "day-start") + '">' + (result ? "Revelar resultado" : "Começar votação da vila") + ' <span>→</span></button>'
    );
  }

  function startDayVote() {
    const m = state.match;
    m.dayVoters = m.players.map((_, index) => index).filter((index) => m.alive[index]);
    m.dayVotes = [];
    m.dayIndex = 0;
    dayVoteHandoff();
  }

  function dayVoteHandoff() {
    const m = state.match, voter = m.dayVoters[m.dayIndex];
    show(
      '<div class="game-progress"><span>LOBISOMEM · VOTAÇÃO DO DIA</span><b>' + (m.dayIndex + 1) + ' / ' + m.dayVoters.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VOTO SECRETO · PASSE O CELULAR</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[voter]) + '.</span></h1><p>Escolha quem você suspeita ser lobisomem. Seu voto não será revelado individualmente.</p></div>' +
      '<div class="wolf-target-list">' + targetButtons(livingTargets([voter]), "day-vote") + '</div>'
    );
  }

  function saveDayVote(target) {
    const m = state.match;
    m.dayVotes.push(target);
    m.dayIndex += 1;
    if (m.dayIndex < m.dayVoters.length) dayVoteHandoff();
    else dayResult();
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
    show(
      '<div class="game-progress"><span>LOBISOMEM · RESULTADO DA VOTAÇÃO</span><b>DIA ' + m.night + '</b></div>' +
      '<div class="result-hero ' + (eliminated === null ? "result-draw" : "result-group") + '"><p class="eyebrow">VOTOS REVELADOS</p><div class="result-symbol">' + (eliminated === null ? "＝" : "⚖") + '</div><h1>' + (eliminated === null ? "A vila ficou dividida." : UI.escape(m.players[eliminated]) + " foi expulso.") + '</h1><p>' + (eliminated === null ? "Empate no maior número de votos. Ninguém saiu da vila." : "Papel revelado: " + ROLE_NAMES[m.roles[eliminated]] + ".") + '</p></div>' +
      '<button class="primary-button full-button" data-wolf-action="' + (result ? "show-winner" : "next-night") + '">' + (result ? "Revelar vencedor" : "Preparar a próxima noite") + ' <span>→</span></button>'
    );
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
    clearNightTimer();
    releaseWakeLock();
    const winningTeam = side === "wolves"
      ? m.wolves
      : m.players.map((_, index) => index).filter((index) => m.roles[index] !== "wolf");
    UI.award(winningTeam.map((index) => m.players[index]));
    show(
      '<div class="game-progress"><span>LOBISOMEM · FIM DE JOGO</span><b>IDENTIDADES REVELADAS</b></div>' +
      '<div class="result-hero result-group"><p class="eyebrow">' + (side === "wolves" ? "VITÓRIA DOS LOBISOMENS" : "VITÓRIA DA VILA") + '</p><div class="result-symbol">' + (side === "wolves" ? "☾" : "☀") + '</div><h1>' + (side === "wolves" ? "A vila caiu." : "O traidor foi descoberto.") + '</h1><p>' + (side === "wolves" ? "Os lobisomens alcançaram a maioria entre os sobreviventes." : "Todos os lobisomens foram eliminados.") + '</p></div>' +
      '<div class="ranking-list">' + m.players.map((name, index) =>
        '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' + UI.escape(name) + '</strong><b>' +
        (m.roles[index] === "wolf" ? "LOBISOMEM" : ROLE_NAMES[m.roles[index]]) + (m.alive[index] ? "" : " · ELIMINADO") + '</b></div>'
      ).join("") + '</div>' +
      '<button class="primary-button full-button" data-wolf-action="rematch">Outra partida <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-wolf-action="home">Voltar aos jogos</button>'
    );
  }

  function action(event) {
    const button = event.currentTarget, name = button.dataset.wolfAction;
    if (name === "home") home();
    else if (name === "test-sound") testSound();
    else if (name === "start") start();
    else if (name === "next-role") {
      state.match.roleIndex += 1;
      if (state.match.roleIndex < state.match.players.length) renderRole();
      else nightBriefing();
    } else if (name === "begin-night") {
      requestWakeLock();
      runCountdown(state.match.prepSeconds, "prep", () => announceNightTurn(0));
    } else if (name === "open-night-action") openNightAction();
    else if (name === "night-target") chooseNightTarget(Number(button.dataset.wolfTarget));
    else if (name === "confirm-night-action") confirmNightAction();
    else if (name === "finish-seer-action") completeNightTurn();
    else if (name === "day-start") startDayVote();
    else if (name === "day-vote") saveDayVote(Number(button.dataset.wolfTarget));
    else if (name === "next-night") nightBriefing();
    else if (name === "show-winner") finish(winner());
    else if (name === "rematch") start();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="werewolf"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setup();
  }, true);
})();