(() => {
  "use strict";

  const suspects = [
    { id: "bigode", name: "Sargento Bigode", short: "Bigode", role: "Sargento", color: "#e7bd52", start: "prefeitura", startNode: "p-0-1" },
    { id: "branca", name: "Dona Branca", short: "D. Branca", role: "Floricultora", color: "#eee9df", start: "floricultura", startNode: "p-0-3" },
    { id: "tony", name: "Tony Gourmet", short: "Tony", role: "Chef", color: "#a87950", start: "restaurante", startNode: "p-2-0" },
    { id: "james", name: "Mordomo James", short: "James", role: "Mordomo", color: "#68a8e8", start: "mansao", startNode: "p-2-4" },
    { id: "violeta", name: "Dona Violeta", short: "Violeta", role: "Médica", color: "#d98bc6", start: "hospital", startNode: "p-4-1" },
    { id: "rosa", name: "Srta. Rosa", short: "Srta. Rosa", role: "Dançarina", color: "#ed767e", start: "boate", startNode: "p-4-3" },
    { id: "sergio", name: "Sérgio Soturno", short: "Sérgio", role: "Coveiro", color: "#888b98", start: "cemiterio", startNode: "p-1-2" },
    { id: "marinho", name: "Sr. Marinho", short: "Marinho", role: "Advogado", color: "#72b78d", start: "praca", startNode: "p-3-2" }
  ];

  const weapons = ["Pá", "Revólver", "Faca", "Corda", "Veneno", "Castiçal", "Machado", "Chave inglesa"];

  const rooms = [
    { id: "prefeitura", name: "Prefeitura", x: 2, y: 1, w: 23, h: 15, door: "p-0-0" },
    { id: "floricultura", name: "Floricultura", x: 38.5, y: 1, w: 23, h: 15, door: "p-0-2" },
    { id: "restaurante", name: "Restaurante", x: 75, y: 1, w: 23, h: 15, door: "p-0-4" },
    { id: "boate", name: "Boate", x: 1, y: 32, w: 20, h: 16, door: "p-1-0" },
    { id: "hospital", name: "Hospital", x: 1, y: 67, w: 20, h: 16, door: "p-3-0" },
    { id: "estacao", name: "Estação de trem", x: 79, y: 32, w: 20, h: 16, door: "p-1-4" },
    { id: "cemiterio", name: "Cemitério", x: 79, y: 67, w: 20, h: 16, door: "p-3-4" },
    { id: "mansao", name: "Mansão", x: 2, y: 84, w: 23, h: 15, door: "p-4-0" },
    { id: "banco", name: "Banco", x: 38.5, y: 84, w: 23, h: 15, door: "p-4-2" },
    { id: "hotel", name: "Hotel", x: 75, y: 84, w: 23, h: 15, door: "p-4-4" },
    { id: "praca", name: "Praça", x: 38, y: 42, w: 24, h: 16, center: true }
  ];

  const roomById = Object.fromEntries(rooms.map((room) => [room.id, room]));
  const suspectById = Object.fromEntries(suspects.map((suspect) => [suspect.id, suspect]));
  const secretPassages = { prefeitura: "hospital", hospital: "prefeitura", estacao: "mansao", mansao: "estacao" };
  const pathPoints = {};
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      if (r === 2 && c === 2) continue;
      pathPoints["p-" + r + "-" + c] = { x: [27, 38.5, 50, 61.5, 73][c], y: [23, 36.5, 50, 63.5, 77][r], row: r, col: c };
    }
  }

  const state = { players: [], match: null };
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

  function pick(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function buildGraph() {
    const graph = {};
    Object.keys(pathPoints).forEach((id) => { graph[id] = []; });
    rooms.forEach((room) => { graph[room.id] = []; });

    Object.entries(pathPoints).forEach(([id, point]) => {
      [[point.row - 1, point.col], [point.row + 1, point.col], [point.row, point.col - 1], [point.row, point.col + 1]]
        .forEach(([r, c]) => {
          const next = "p-" + r + "-" + c;
          if (pathPoints[next]) graph[id].push(next);
        });
    });

    rooms.filter((room) => room.door).forEach((room) => {
      graph[room.id].push(room.door);
      graph[room.door].push(room.id);
    });

    ["p-1-2", "p-2-1", "p-2-3", "p-3-2"].forEach((pathId) => {
      graph.praca.push(pathId);
      graph[pathId].push("praca");
    });
    return graph;
  }

  const graph = buildGraph();

  function makeCards() {
    const suspectCards = suspects.map((suspect) => ({
      id: "suspect:" + suspect.id, type: "suspect", group: "Suspeitos", name: suspect.name, ref: suspect.id
    }));
    const weaponCards = weapons.map((weapon, index) => ({
      id: "weapon:" + index, type: "weapon", group: "Armas", name: weapon, ref: index
    }));
    const roomCards = rooms.map((room) => ({
      id: "room:" + room.id, type: "room", group: "Locais", name: room.name, ref: room.id
    }));
    return { suspectCards, weaponCards, roomCards, all: suspectCards.concat(weaponCards, roomCards) };
  }

  const cardSet = makeCards();
  const cardById = Object.fromEntries(cardSet.all.map((card) => [card.id, card]));

  function makeMatch() {
    const secretSuspect = pick(cardSet.suspectCards);
    const secretWeapon = pick(cardSet.weaponCards);
    const secretRoom = pick(cardSet.roomCards);
    const selectedSuspects = new Set(state.players.map((player) => player.suspectId));
    const solution = [secretSuspect.id, secretWeapon.id, secretRoom.id];
    const deck = shuffle(cardSet.all.filter((card) => !solution.includes(card.id)));
    const hands = state.players.map(() => []);
    deck.forEach((card, index) => hands[index % hands.length].push(card));

    return {
      solution,
      hands,
      notes: hands.map((hand) => new Set(hand.map((card) => card.id))),
      pawns: Object.fromEntries(suspects.map((suspect) => [suspect.id, {
        position: selectedSuspects.has(suspect.id) ? suspect.startNode : suspect.start,
        pulled: false
      }])),
      weaponPositions: Object.fromEntries(weapons.map((_, index) => [index, null])),
      current: 0,
      dealIndex: 0,
      turn: 1,
      movement: null,
      pendingSuggestion: null,
      disproof: null,
      passageUses: state.players.map(() => 0),
      lastRoom: state.players.map(() => null),
      winner: null
    };
  }

  function show(html) {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays("detective-game-overlay");
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "detective-game-overlay";
      overlay.className = "sub-screen impostor-overlay detective-game-overlay hidden";
      document.body.append(overlay);
    }
    [
      "#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen",
      "#impostor-overlay", "#sync-game-overlay", "#mime-game-overlay", "#battleship-game-overlay", "#battleship-game-overlay"
    ].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner detective-stage">' + html + "</div>";
    if (!html.includes('data-detective-action="home"')) {
      overlay.querySelector(".detective-stage").insertAdjacentHTML("beforeend",
        '<button class="vote-skip detective-exit-button" type="button" data-detective-action="home">Encerrar investigação</button>');
    }
    if ($("#ranking-open")) $("#ranking-open").classList.add("hidden");
    if ($("#rules-open")) $("#rules-open").classList.add("hidden");
    overlay.querySelectorAll("[data-detective-action]").forEach((button) => {
      button.addEventListener("click", handleAction);
    });
    overlay.querySelectorAll("[data-step]").forEach((button) => {
      button.addEventListener("click", () => moveOneStep(button.dataset.step));
    });
    overlay.querySelectorAll("[data-note-id]").forEach((input) => {
      input.addEventListener("change", () => {
        const m = state.match;
        const playerIndex = Number(input.dataset.notePlayer);
        if (!m || !m.notes[playerIndex]) return;
        if (input.checked) m.notes[playerIndex].add(input.dataset.noteId);
        else m.notes[playerIndex].delete(input.dataset.noteId);
      });
    });
    overlay.querySelectorAll("[data-suggest-suspect]").forEach((button) => {
      button.addEventListener("click", () => {
        state.match.suggestionPick.suspectId = button.dataset.suggestSuspect;
        overlay.querySelectorAll("[data-suggest-suspect]").forEach((choice) =>
          choice.classList.toggle("is-selected", choice === button)
        );
      });
    });
    overlay.querySelectorAll("[data-suggest-weapon]").forEach((button) => {
      button.addEventListener("click", () => {
        state.match.suggestionPick.weaponIndex = Number(button.dataset.suggestWeapon);
        overlay.querySelectorAll("[data-suggest-weapon]").forEach((choice) =>
          choice.classList.toggle("is-selected", choice === button)
        );
      });
    });
    overlay.querySelectorAll("[data-accuse-suspect]").forEach((button) => {
      button.addEventListener("click", () => {
        state.match.accusationPick.suspectId = button.dataset.accuseSuspect;
        overlay.querySelectorAll("[data-accuse-suspect]").forEach((choice) =>
          choice.classList.toggle("is-selected", choice === button)
        );
      });
    });
    overlay.querySelectorAll("[data-accuse-weapon]").forEach((button) => {
      button.addEventListener("click", () => {
        state.match.accusationPick.weaponIndex = Number(button.dataset.accuseWeapon);
        overlay.querySelectorAll("[data-accuse-weapon]").forEach((choice) =>
          choice.classList.toggle("is-selected", choice === button)
        );
      });
    });
    overlay.querySelectorAll("[data-accuse-room]").forEach((button) => {
      button.addEventListener("click", () => {
        state.match.accusationPick.roomId = button.dataset.accuseRoom;
        overlay.querySelectorAll("[data-accuse-room]").forEach((choice) =>
          choice.classList.toggle("is-selected", choice === button)
        );
      });
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function home() {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays();
    state.match = null;
    state.players = [];
    if (overlay) overlay.classList.add("hidden");
    ["#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen", "#impostor-overlay",
      "#sync-game-overlay", "#mime-game-overlay"].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    $("#app").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    $("#rules-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSetup() {
    state.players = [];
    show(
      '<button class="back-button" data-detective-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">DETETIVE · PREPARAÇÃO</p><h1>Monte a investigação.</h1><p>Cadastre de 3 a 8 pessoas e escolha um personagem diferente para cada uma. Os oito suspeitos continuam no tabuleiro, mesmo quando não são controlados por ninguém.</p></div>' +
      '<div class="setup-panel detective-setup-panel">' +
        '<div class="detective-howto"><strong>Objetivo</strong><p>Descobrir qual suspeito, arma e local estão escondidos no envelope confidencial. As cartas distribuídas são suas informações privadas.</p></div>' +
        '<form id="detective-player-form"><label class="field-label" for="detective-player-name">Nome do participante</label><div class="add-player-row"><input id="detective-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required><button class="add-button" type="submit" aria-label="Adicionar">+</button></div></form>' +
        '<div class="player-list-heading"><span>JOGADORES E PERSONAGENS</span><b id="detective-player-count">0 / 8</b></div>' +
        '<div id="detective-player-list" class="detective-player-list"><p class="empty-players">Adicione pelo menos 3 participantes.</p></div>' +
        '<p id="detective-error" class="form-error" role="alert"></p>' +
        '<button class="primary-button full-button" id="detective-start" data-detective-action="start" disabled>Preparar cartas e envelope <span>→</span></button>' +
        '<p class="privacy-note"><span>♢</span> Cada pessoa verá suas cartas individualmente quando receber o celular.</p>' +
      '</div>'
    );
    $("#detective-player-form", overlay).addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#detective-player-list", overlay);
    if (!list) return;
    $("#detective-player-count", overlay).textContent = state.players.length + " / 8";
    $("#detective-start", overlay).disabled = state.players.length < 3;
    if (!state.players.length) {
      list.innerHTML = '<p class="empty-players">Adicione pelo menos 3 participantes.</p>';
      return;
    }
    list.innerHTML = "";
    state.players.forEach((player, index) => {
      const used = state.players.filter((entry, otherIndex) => otherIndex !== index).map((entry) => entry.suspectId);
      const row = document.createElement("div");
      row.className = "detective-player-row";
      const portrait = document.createElement("span");
      portrait.className = "detective-player-portrait";
      portrait.innerHTML = characterArt(player.suspectId);
      const name = document.createElement("span");
      name.className = "detective-player-name";
      name.textContent = String(index + 1).padStart(2, "0") + " · " + player.name;
      const select = document.createElement("select");
      select.className = "settings-select detective-character-select";
      select.setAttribute("aria-label", "Personagem de " + player.name);
      suspects.forEach((suspect) => {
        const option = document.createElement("option");
        option.value = suspect.id;
        option.textContent = suspect.name + " — " + suspect.role;
        option.disabled = used.includes(suspect.id);
        option.selected = player.suspectId === suspect.id;
        select.append(option);
      });
      select.addEventListener("change", () => {
        player.suspectId = select.value;
        renderPlayers();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-player";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Remover " + player.name);
      remove.addEventListener("click", () => {
        state.players.splice(index, 1);
        renderPlayers();
      });
      row.append(portrait, name, select, remove);
      list.append(row);
    });
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#detective-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((player) => player.name.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#detective-error", overlay).textContent = "Esse nome já está na lista.";
      return;
    }
    if (state.players.length >= 8) {
      $("#detective-error", overlay).textContent = "O Detetive comporta de 3 a 8 jogadores.";
      return;
    }
    const assigned = state.players.map((player) => player.suspectId);
    const available = suspects.find((suspect) => !assigned.includes(suspect.id));
    if (!available) return;
    state.players.push({ name, suspectId: available.id, eliminated: false, visitedFirstRoom: false });
    input.value = "";
    $("#detective-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function startMatch() {
    state.players.forEach((player) => {
      player.eliminated = false;
      player.visitedFirstRoom = false;
    });
    state.match = makeMatch();
    renderDealHandoff();
  }

  function renderDealHandoff() {
    const m = state.match;
    const player = state.players[m.dealIndex];
    const hand = m.hands[m.dealIndex];
    show(
      '<div class="game-progress"><span>DETETIVE · DISTRIBUIÇÃO</span><b>' + (m.dealIndex + 1) + " / " + state.players.length + "</b></div>" +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Agora é a vez de <span class="game-gradient">' + escapeHTML(player.name) + ".</span></h1><p>As cartas são secretas. Ninguém além desta pessoa deve olhar para a próxima tela.</p></div>" +
      '<div class="privacy-card"><div class="privacy-icon">▤</div><strong>Receber suas cartas</strong><p>' + hand.length + " cartas foram separadas para você. Memorize-as e marque essas informações no seu bloco de anotações.</p>" +
      '<button class="primary-button full-button" data-detective-action="deal-see">Ver minhas cartas <span>◉</span></button></div>'
    );
  }

  function notebookMarkup(playerIndex) {
    const m = state.match;
    const known = m.notes[playerIndex];
    const groups = [
      ["Suspeitos", cardSet.suspectCards],
      ["Armas", cardSet.weaponCards],
      ["Locais", cardSet.roomCards]
    ];
    return groups.map(([title, cards]) =>
      '<div class="detective-note-group"><h3>' + title + "</h3>" +
      cards.map((card) =>
        '<label class="detective-note-item"><input type="checkbox" data-note-id="' + card.id + '" data-note-player="' + playerIndex + '"' +
        (known.has(card.id) ? " checked" : "") + '><span class="detective-note-art">' + cardArt(card) + '</span><span>' + escapeHTML(card.name) + "</span></label>"
      ).join("") + "</div>"
    ).join("");
  }

  function renderPrivateHand(isDeal) {
    const m = state.match;
    const playerIndex = isDeal ? m.dealIndex : m.current;
    const player = state.players[playerIndex];
    const hand = m.hands[playerIndex];
    const cards = hand.map((card) =>
      '<div class="detective-hand-card"><span class="detective-card-visual">' + cardArt(card) + '</span><small>' + escapeHTML(card.group) + "</small><strong>" + escapeHTML(card.name) + "</strong></div>"
    ).join("");
    show(
      '<div class="game-progress"><span>INFORMAÇÃO CONFIDENCIAL</span><b>SÓ ' + escapeHTML(player.name.toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">NÃO MOSTRE PARA NINGUÉM</p><h1>Suas <span class="game-gradient">cartas.</span></h1><p>Estas cartas não estão no envelope. Use isso para eliminar possibilidades. Ninguém mais deve olhar para esta tela.</p></div>' +
      '<div class="detective-hand-grid">' + cards + "</div>" +
      '<div class="detective-notebook"><div class="result-section-title">BLOCO DE ANOTAÇÕES</div><p>Marque tudo que você sabe que não está no envelope. Suas cartas já aparecem marcadas.</p>' +
      notebookMarkup(playerIndex) + "</div>" +
      '<button class="primary-button full-button" data-detective-action="' + (isDeal ? "deal-next" : "private-return") + '">' +
      (isDeal ? (m.dealIndex === state.players.length - 1 ? "Terminei — iniciar investigação" : "Guardar e passar o celular") : "Guardar e voltar ao turno") + " <span>→</span></button>"
    );
  }

  function beginTurns() {
    const marinho = state.players.findIndex((player) => player.suspectId === "marinho");
    state.match.current = marinho >= 0 ? (marinho + 1) % state.players.length : 0;
    state.match.turn = 1;
    renderTurnStart();
  }

  function currentPlayer() {
    return state.players[state.match.current];
  }

  function activePlayerBadge() {
    const player = currentPlayer();
    const suspect = suspectById[player.suspectId];
    const position = currentPawn().position;
    return '<div class="detective-active-player">' + characterArt(player.suspectId) +
      '<span><small>SEU PEÃO NO TABULEIRO</small><strong>' + escapeHTML(suspect.name) +
      '</strong><em>' + escapeHTML(suspect.role) + ' · ' + escapeHTML(positionLabel(position)) + '</em></span>' +
      '<b class="detective-active-pin">VOCÊ</b></div>';
  }

  function currentPawn() {
    return state.match.pawns[currentPlayer().suspectId];
  }

  function roomName(roomId) {
    return roomById[roomId] ? roomById[roomId].name : "Corredor";
  }

  function positionLabel(nodeId) {
    if (roomById[nodeId]) return roomName(nodeId);
    const point = pathPoints[nodeId];
    if (point) return "Corredor " + String.fromCharCode(65 + point.col) + (point.row + 1);
    return "Corredor";
  }

  function characterArt(suspectId, extraClass = "") {
    const index = suspects.findIndex((suspect) => suspect.id === suspectId);
    const safeIndex = Math.max(0, index);
    const x = (safeIndex % 4) * 100 / 3;
    const y = Math.floor(safeIndex / 4) * 100;
    return '<span class="detective-character-art ' + extraClass + '" style="--portrait-x:' + x + '%;--portrait-y:' + y + '%" aria-hidden="true"></span>';
  }

  function roomArt(roomId, extraClass = "") {
    return '<svg class="detective-art-svg ' + extraClass + '" viewBox="0 0 120 88" aria-hidden="true"><use href="./assets/detective/rooms.svg#' + roomId + '"></use></svg>';
  }

  function weaponArt(weaponIndex, extraClass = "") {
    const ids = ["shovel", "revolver", "knife", "rope", "poison", "candlestick", "axe", "wrench"];
    const symbol = ids[weaponIndex] || "shovel";
    return '<svg class="detective-art-svg ' + extraClass + '" viewBox="0 0 100 100" aria-hidden="true"><use href="./assets/detective/weapons.svg#' + symbol + '"></use></svg>';
  }

  function cardArt(card, extraClass = "") {
    if (card.type === "suspect") return characterArt(card.ref, extraClass);
    if (card.type === "weapon") return weaponArt(card.ref, extraClass);
    return roomArt(card.ref, extraClass);
  }

  function nodeCoordinates(nodeId) {
    if (pathPoints[nodeId]) return { x: pathPoints[nodeId].x, y: pathPoints[nodeId].y };
    const room = roomById[nodeId];
    if (!room) return { x: 50, y: 50 };
    return { x: room.x + room.w / 2, y: room.y + room.h / 2 };
  }

  function renderTurnStart() {
    const m = state.match;
    const player = currentPlayer();
    if (player.eliminated) {
      show(
        '<div class="game-progress"><span>RODADA ' + m.turn + "</span><b>TURNO ELIMINADO</b></div>" +
        '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Vez de <span class="game-gradient">' + escapeHTML(player.name) + ".</span></h1><p>Sua acusação anterior estava errada. Você não pode mais mover o peão, sugerir ou acusar, mas ainda pode mostrar cartas para refutar sugestões dos outros.</p></div>" +
        '<button class="primary-button full-button" data-detective-action="next-turn">Passar para o próximo jogador <span>→</span></button>'
      );
      return;
    }

    const pawn = currentPawn();
    const positionName = positionLabel(pawn.position);
    const pulled = pawn.pulled === true && roomById[pawn.position];
    const passage = secretPassages[pawn.position] && m.passageUses[m.current] < 3;
    const pulledNotice = pulled
      ? '<div class="detective-status-note"><strong>Seu peão foi chamado para esta sala.</strong><p>Você pode fazer uma sugestão aqui sem rolar o dado.</p></div>'
      : "";
    const passageButton = passage
      ? '<button class="secondary-button full-button" data-detective-action="secret-passage">Usar passagem secreta para ' + escapeHTML(roomName(secretPassages[pawn.position])) + " (" + (3 - m.passageUses[m.current]) + " usos restantes) ↗</button>"
      : "";
    show(
      '<div class="game-progress"><span>DETETIVE · TURNO ' + m.turn + "</span><b>JOGADOR " + (m.current + 1) + " / " + state.players.length + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1><span class="game-gradient">' + escapeHTML(player.name) + ".</span></h1><p>Posição atual: " + escapeHTML(positionName) + ".</p></div>" +
      activePlayerBadge() + pulledNotice +
      '<button class="secondary-button full-button" data-detective-action="open-private">Ver minhas cartas e anotações <span>▤</span></button>' +
      (pulled ? '<button class="primary-button full-button" data-detective-action="suggest-open">Dar sugestão nesta sala <span>→</span></button>' : "") +
      '<button class="primary-button full-button" data-detective-action="roll">' + (roomById[pawn.position] ? "Rolar dado para sair da sala" : "Rolar o dado e mover") + " <span>🎲</span></button>" +
      passageButton +
      '<button class="vote-skip detective-accuse-button" data-detective-action="accuse-open">Fazer minha única acusação</button>' +
      '<p class="game-footnote">Você só pode sugerir o local onde está. Entrar em uma sala encerra seu movimento.</p>'
    );
  }

  function getNeighbors(nodeId) {
    return graph[nodeId] || [];
  }

  function occupiedPath(nodeId) {
    const activeSuspectId = currentPlayer().suspectId;
    return suspects.some((suspect) =>
      suspect.id !== activeSuspectId && state.match.pawns[suspect.id].position === nodeId
    );
  }

  function canStepTo(nodeId) {
    const m = state.match;
    if (!m.movement || m.movement.remaining < 1) return false;
    if (!getNeighbors(currentPawn().position).includes(nodeId)) return false;
    if (nodeId === m.movement.startNode || m.movement.visited.has(nodeId)) return false;
    if (pathPoints[nodeId] && occupiedPath(nodeId)) return false;
    if (roomById[nodeId]) {
      const room = roomById[nodeId];
      if (room.door && occupiedPath(room.door)) return false;
      const player = currentPlayer();
      const startingRoom = suspectById[player.suspectId].start;
      if (!player.visitedFirstRoom && nodeId === startingRoom) return false;
    }
    return true;
  }

  function mapLines() {
    const lines = [];
    Object.entries(pathPoints).forEach(([id, point]) => {
      getNeighbors(id).forEach((next) => {
        if (pathPoints[next] && id < next) {
          const target = pathPoints[next];
          const attrs = 'x1="' + point.x + '" y1="' + point.y + '" x2="' + target.x + '" y2="' + target.y + '"';
          lines.push('<line class="board-path-edge" ' + attrs + '/><line class="board-path-center" ' + attrs + '/>');
        }
      });
    });
    rooms.forEach((room) => {
      if (room.door) {
        const point = pathPoints[room.door];
        const centerX = room.x + room.w / 2;
        const centerY = room.y + room.h / 2;
        const attrs = 'x1="' + centerX + '" y1="' + centerY + '" x2="' + point.x + '" y2="' + point.y + '"';
        lines.push('<line class="board-door-edge" ' + attrs + '/><line class="board-door-center" ' + attrs + '/>');
      }
    });
    ["p-1-2", "p-2-1", "p-2-3", "p-3-2"].forEach((id) => {
      const point = pathPoints[id];
      const attrs = 'x1="50" y1="49" x2="' + point.x + '" y2="' + point.y + '"';
      lines.push('<line class="board-path-edge" ' + attrs + '/><line class="board-path-center" ' + attrs + '/>');
    });
    return lines.join("");
  }

  function roomTokens(roomId) {
    const occupants = suspects.filter((suspect) => state.match.pawns[suspect.id].position === roomId);
    const activeId = currentPlayer().suspectId;
    const active = occupants.find((suspect) => suspect.id === activeId);
    const others = occupants.filter((suspect) => suspect.id !== activeId);
    const pawnTokens = others.map((suspect) =>
      '<span class="detective-room-token" title="' + escapeHTML(suspect.name) + '">' + characterArt(suspect.id) + '</span>'
    ).join("");
    const activeToken = active
      ? '<span class="detective-room-token is-active" title="VOCÊ · ' + escapeHTML(active.name) + '">' +
        characterArt(active.id) + '<b>VOCÊ</b></span>'
      : "";
    const weaponTokens = weapons.map((weapon, index) => state.match.weaponPositions[index] === roomId
      ? '<span class="detective-room-weapon" title="' + escapeHTML(weapon) + '">' + weaponArt(index) + '</span>' : "").join("");
    return '<span class="detective-room-tokens">' + activeToken + pawnTokens + weaponTokens + "</span>";
  }

  function renderMap() {
    const m = state.match;
    const activePosition = currentPawn().position;
    const roomsHTML = rooms.map((room) => {
      const reachable = m.movement && canStepTo(room.id);
      const here = activePosition === room.id;
      const visited = m.movement && m.movement.visited.has(room.id);
      const classes = "detective-room-tile" + (reachable ? " is-reachable" : "") +
        (here ? " is-current" : "") + (visited ? " is-visited" : "");
      return '<button type="button" class="' + classes + '" style="left:' + room.x + "%;top:" + room.y + "%;width:" + room.w + "%;height:" + room.h + '" data-step="' + room.id + '"' +
        (reachable ? "" : " disabled") + ' aria-label="' + escapeHTML(room.name) + (reachable ? ", entrar" : "") + '">' +
        '<span class="detective-room-scene">' + roomArt(room.id) + '</span><span class="detective-room-label">' + escapeHTML(room.name) + "</span>" +
        roomTokens(room.id) + "</button>";
    }).join("");

    const pathsHTML = Object.entries(pathPoints).map(([id, point]) => {
      const reachable = m.movement && canStepTo(id);
      const occupants = suspects.filter((suspect) => m.pawns[suspect.id].position === id);
      const activeId = currentPlayer().suspectId;
      const activeOccupant = occupants.find((suspect) => suspect.id === activeId);
      const otherOccupants = occupants.filter((suspect) => suspect.id !== activeId);
      const marker = (activeOccupant
        ? '<span class="detective-path-avatar is-active" title="VOCÊ · ' + escapeHTML(activeOccupant.name) + '">' +
          characterArt(activeOccupant.id) + '<b>VOCÊ</b></span>'
        : "") + otherOccupants.map((suspect, index) =>
          '<span class="detective-path-avatar is-other other-' + (index % 3) + '" title="' + escapeHTML(suspect.name) + '">' + characterArt(suspect.id) + "</span>"
        ).join("");
      const visited = m.movement && m.movement.visited.has(id);
      return '<button type="button" class="detective-path-tile' + (reachable ? " is-reachable" : "") +
        (activePosition === id ? " is-current" : "") + (visited ? " is-visited" : "") + (activeOccupant ? " has-active-player" : "") +
        '" style="left:' + point.x + "%;top:" + point.y + '%" data-step="' + id + '"' +
        (reachable ? "" : " disabled") + ' aria-label="' + (activeOccupant ? "SEU PERSONAGEM: " + escapeHTML(activeOccupant.name) + ". " : "") +
        "Corredor " + (point.row + 1) + ", " + (point.col + 1) + '">' + marker + "</button>";
    }).join("");

    return '<div class="detective-map-legend"><span><i class="legend-corridor"></i> Caminho</span><span><i class="legend-door"></i> Sala</span><span><i class="legend-active"></i> Sua posição</span><span>Toque no mapa ou use as setas</span></div>' +
      '<div class="detective-board-frame"><div class="detective-board" role="group" aria-label="Mapa interativo da cidade">' +
      '<svg class="detective-board-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + mapLines() + "</svg>" +
      roomsHTML + pathsHTML + '</div></div>';
  }

  function directionFor(fromId, toId) {
    const from = nodeCoordinates(fromId);
    const to = nodeCoordinates(toId);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
    return dy < 0 ? "up" : "down";
  }

  function renderMovementControls() {
    const m = state.match;
    const position = currentPawn().position;
    const neighbors = getNeighbors(position).filter((nodeId) => canStepTo(nodeId));
    if (m.movement.remaining <= 0) {
      return '<div class="detective-move-controls"><p class="detective-controls-title">MOVIMENTO CONCLUÍDO</p><p class="detective-blocked-message">Você usou todos os passos do dado.</p></div>';
    }
    if (roomById[position]) {
      const exit = neighbors[0];
      return '<div class="detective-move-controls"><p class="detective-controls-title">SAÍDA DA SALA</p>' +
        (exit
          ? '<button class="detective-exit-control" data-step="' + exit + '"><span>↗</span><b>Sair para o corredor</b><small>1 passo · ' + (m.movement.remaining - 1) + ' restantes depois</small></button>'
          : '<p class="detective-blocked-message">A porta está bloqueada por outro peão.</p>') + '</div>';
    }

    const labels = { up: "Cima", left: "Esquerda", down: "Baixo", right: "Direita" };
    const arrows = { up: "↑", left: "←", down: "↓", right: "→" };
    const options = { up: null, left: null, down: null, right: null };
    const roomEntries = [];
    neighbors.forEach((nodeId) => {
      if (roomById[nodeId]) {
        roomEntries.push(nodeId);
        return;
      }
      const direction = directionFor(position, nodeId);
      options[direction] = nodeId;
    });
    const dpad = ["up", "left", "down", "right"].map((direction) => {
      const target = options[direction];
      return '<button type="button" class="detective-direction-button dir-' + direction + '" data-step="' + (target || "") + '"' +
        (target ? "" : " disabled") + ' aria-label="' + labels[direction] + '">' +
        '<strong>' + arrows[direction] + '</strong><small>' + labels[direction] + '</small></button>';
    }).join("");
    const rooms = roomEntries.map((roomId) =>
      '<button type="button" class="detective-enter-room" data-step="' + roomId + '">' +
      roomArt(roomId) + '<span>Entrar em ' + escapeHTML(roomName(roomId)) + '</span><b>↗</b></button>'
    ).join("");
    return '<div class="detective-move-controls"><p class="detective-controls-title">ESCOLHA O PRÓXIMO PASSO</p>' +
      '<div class="detective-direction-pad">' + dpad + '</div>' +
      (rooms ? '<div class="detective-room-shortcuts">' + rooms + '</div>' : "") +
      '</div>';
  }

  function renderMovement() {
    const m = state.match;
    const move = m.movement;
    const active = currentPlayer();
    const currentPos = currentPawn().position;
    const remaining = move.remaining;
    const hasNextStep = getNeighbors(currentPos).some((nodeId) => canStepTo(nodeId));
    const canEndHere = remaining === 0 || !hasNextStep;
    show(
      '<div class="game-progress"><span>DETETIVE · MOVIMENTAÇÃO</span><b>' + escapeHTML(active.name.toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">RESULTADO DO DADO</p><h1>Você tirou <span class="game-gradient">' + move.roll + ".</span></h1><p>Escolha uma direção com as setas ou toque em uma casa destacada no tabuleiro.</p></div>" +
      activePlayerBadge() +
      '<div class="detective-move-counter"><span>VOCÊ TIROU NO DADO</span><strong>' + move.roll + '</strong><small>' + remaining + ' passos restantes · ' + escapeHTML(roomName(currentPos)) + "</small></div>" +
      renderMap() +
      renderMovementControls() +
      (move.history.length ? '<button class="secondary-button full-button detective-undo" data-detective-action="undo-step">↶ Desfazer último passo</button>' : "") +
      (canEndHere ? '<button class="secondary-button full-button" data-detective-action="end-move">' + (remaining > 0 ? "Sem casas livres — encerrar turno" : "Encerrar turno") + '</button>' :
        (remaining === 0 ? '<p class="game-footnote">Movimento concluído.</p>' : "")) +
      '<button class="vote-skip" data-detective-action="accuse-open">Fazer acusação antes de encerrar o turno</button>'
    );
  }

  function startRoll() {
    const m = state.match;
    const player = currentPlayer();
    const pawn = currentPawn();
    const roll = Math.floor(Math.random() * 6) + 1;
    if (window.partyHubSound) window.partyHubSound("dice");
    m.movement = {
      roll,
      remaining: roll,
      startNode: pawn.position,
      stepsTaken: 0,
      visited: new Set([pawn.position]),
      history: []
    };
    pawn.pulled = false;
    renderMovement();
  }

  function moveOneStep(nodeId) {
    const m = state.match;
    if (!canStepTo(nodeId)) return;
    if (window.partyHubSound) window.partyHubSound("move");
    const pawn = currentPawn();
    const previousPosition = pawn.position;
    m.movement.history.push({
      from: previousPosition,
      to: nodeId,
      hadVisitedFirstRoom: currentPlayer().visitedFirstRoom,
      remaining: m.movement.remaining,
      stepsTaken: m.movement.stepsTaken
    });
    pawn.position = nodeId;
    m.movement.remaining -= 1;
    m.movement.stepsTaken += 1;
    m.movement.visited.add(nodeId);

    if (roomById[nodeId]) {
      currentPlayer().visitedFirstRoom = true;
      m.movement.remaining = 0;
      renderSuggestion();
    } else {
      renderMovement();
    }
  }

  function undoStep() {
    const m = state.match;
    if (!m.movement || !m.movement.history.length) return;
    const last = m.movement.history.pop();
    if (window.partyHubSound) window.partyHubSound("move");
    currentPawn().position = last.from;
    currentPlayer().visitedFirstRoom = last.hadVisitedFirstRoom;
    m.movement.visited.delete(last.to);
    m.movement.remaining = last.remaining;
    m.movement.stepsTaken = last.stepsTaken;
    renderMovement();
  }

  function endMovement() {
    const m = state.match;
    const position = currentPawn().position;
    if (roomById[position]) {
      if (m.movement && m.movement.stepsTaken > 0) renderSuggestion();
      else if (!getNeighbors(position).some((nodeId) => canStepTo(nodeId))) advanceTurn();
      else renderMovement();
      return;
    }
    advanceTurn();
  }

  function renderSuggestion() {
    const m = state.match;
    const roomId = currentPawn().position;
    if (!roomById[roomId]) {
      advanceTurn();
      return;
    }
    m.suggestionPick = m.suggestionPick || { suspectId: suspects[0].id, weaponIndex: 0 };
    const suspectOptions = suspects.map((suspect) =>
      '<button type="button" class="detective-choice-card' + (m.suggestionPick.suspectId === suspect.id ? " is-selected" : "") + '" data-suggest-suspect="' + suspect.id + '">' +
      characterArt(suspect.id) + '<strong>' + escapeHTML(suspect.name) + '</strong></button>'
    ).join("");
    const weaponOptions = weapons.map((weapon, index) =>
      '<button type="button" class="detective-choice-card weapon-choice' + (m.suggestionPick.weaponIndex === index ? " is-selected" : "") + '" data-suggest-weapon="' + index + '">' +
      weaponArt(index) + '<strong>' + escapeHTML(weapon) + '</strong></button>'
    ).join("");
    show(
      '<div class="game-progress"><span>DETETIVE · SUGESTÃO</span><b>VOCÊ ESTÁ EM ' + escapeHTML(roomName(roomId).toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">INVESTIGUE ESTE LOCAL</p><h1>Quem esteve aqui?</h1><p>Escolha um suspeito e uma arma. O local da sugestão é obrigatoriamente a sala onde seu peão está.</p></div>' +
      activePlayerBadge() +
      '<div class="detective-suggestion-card"><span class="detective-card-visual">' + roomArt(roomId) + '</span><small>LOCAL FIXO DA SUGESTÃO</small><strong>' + escapeHTML(roomName(roomId)) + "</strong></div>" +
      '<p class="field-label">Escolha o suspeito</p><div class="detective-choice-grid suspect-choice-grid">' + suspectOptions + "</div>" +
      '<p class="field-label detective-field-gap">Escolha a arma</p><div class="detective-choice-grid weapon-choice-grid">' + weaponOptions + "</div>" +
      '<p class="game-footnote">Seu palpite move o peão do suspeito e a arma escolhidos para esta sala. Depois, os outros jogadores tentam mostrar uma carta que refute a hipótese.</p>' +
      '<button class="primary-button full-button" data-detective-action="suggest-confirm">Fazer sugestão <span>→</span></button>' +
      (m.movement && m.movement.history.length ? '<button class="secondary-button full-button" data-detective-action="undo-step">↶ Voltar um passo no mapa</button>' : "") +
      '<button class="secondary-button full-button" data-detective-action="skip-suggestion">Pular sugestão e encerrar o turno</button>' +
      '<button class="vote-skip" data-detective-action="accuse-open">Em vez disso, fazer acusação final</button>'
    );
  }

  function confirmSuggestion() {
    const m = state.match;
    const suspectId = m.suggestionPick && m.suggestionPick.suspectId;
    const weaponIndex = m.suggestionPick && m.suggestionPick.weaponIndex;
    const roomId = currentPawn().position;
    if (!suspectById[suspectId] || !Number.isInteger(weaponIndex) || !weapons[weaponIndex] || !roomById[roomId]) return;

    const playerIndex = m.current;
    m.pawns[suspectId].position = roomId;
    m.pawns[suspectId].pulled = suspectId !== currentPlayer().suspectId;
    const pulledPlayer = state.players.find((player) => player.suspectId === suspectId);
    if (pulledPlayer) pulledPlayer.visitedFirstRoom = true;
    m.weaponPositions[weaponIndex] = roomId;
    m.pawns[currentPlayer().suspectId].pulled = false;
    m.lastRoom[playerIndex] = roomId;

    m.pendingSuggestion = {
      playerIndex,
      suspectId,
      weaponIndex,
      roomId,
      cardIds: ["suspect:" + suspectId, "weapon:" + weaponIndex, "room:" + roomId]
    };
    findDisprover();
  }

  function findDisprover() {
    const m = state.match;
    const suggestion = m.pendingSuggestion;
    let found = null;
    for (let offset = 1; offset < state.players.length; offset += 1) {
      const index = (suggestion.playerIndex + offset) % state.players.length;
      const matches = m.hands[index].filter((card) => suggestion.cardIds.includes(card.id));
      if (matches.length) {
        found = { holderIndex: index, cards: matches };
        break;
      }
    }
    m.disproof = found;
    if (found) renderDisproofHandoff();
    else renderNoDisproofHandoff();
  }

  function suggestionSummary() {
    const s = state.match.pendingSuggestion;
    return '<div class="detective-suggestion-summary"><span class="suggestion-summary-item">' + characterArt(s.suspectId) + '<small>' + escapeHTML(suspectById[s.suspectId].name) + "</small></span><b>+</b><span class=\"suggestion-summary-item\">" +
      weaponArt(s.weaponIndex) + '<small>' + escapeHTML(weapons[s.weaponIndex]) + "</small></span><b>+</b><span class=\"suggestion-summary-item\">" +
      roomArt(s.roomId) + '<small>' + escapeHTML(roomName(s.roomId)) + "</small></span></div>";
  }

  function renderDisproofHandoff() {
    const m = state.match;
    const holder = state.players[m.disproof.holderIndex];
    const suggester = state.players[m.pendingSuggestion.playerIndex];
    show(
      '<div class="game-progress"><span>SUGESTÃO FEITA</span><b>REFUTAÇÃO</b></div>' +
      '<div class="game-heading"><p class="eyebrow">CARTA EM MÃO</p><h1>Passe para <span class="game-gradient">' + escapeHTML(holder.name) + ".</span></h1><p>Você tem pelo menos uma das cartas mencionadas. Escolha apenas uma para mostrar em segredo a " + escapeHTML(suggester.name) + ".</p></div>" +
      suggestionSummary() +
      '<div class="privacy-card"><div class="privacy-icon">▤</div><strong>Não mostre sua carta ao grupo.</strong><p>O celular vai voltar para quem fez a sugestão. Só essa pessoa poderá ver a carta escolhida.</p><button class="primary-button full-button" data-detective-action="disproof-open">Escolher carta para mostrar <span>→</span></button></div>'
    );
  }

  function renderDisproofChoice() {
    const m = state.match;
    const matches = m.disproof.cards;
    const options = matches.map((card) =>
      '<label class="detective-disproof-option"><input type="radio" name="detective-disproof-card" value="' + card.id + '"' +
      (matches.length === 1 ? " checked" : "") + '<span class="detective-card-visual">' + cardArt(card) + '</span><span><small>' + escapeHTML(card.group) + "</small><strong>" + escapeHTML(card.name) + "</strong></span></label>"
    ).join("");
    show(
      '<div class="game-progress"><span>REFUTAÇÃO</span><b>ESCOLHA UMA CARTA</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">SÓ QUEM ESTÁ COM O CELULAR</p><h1>Qual carta você vai <span class="game-gradient">mostrar?</span></h1><p>Escolha apenas uma das cartas que contradizem a sugestão.</p></div>' +
      '<div class="detective-disproof-list">' + options + "</div>" +
      '<button class="primary-button full-button" data-detective-action="disproof-confirm">Mostrar esta carta em segredo <span>→</span></button>'
    );
  }

  function renderDisproofReturn() {
    const suggester = state.players[state.match.pendingSuggestion.playerIndex];
    show(
      '<div class="game-progress"><span>REFUTAÇÃO REGISTRADA</span><b>INFORMAÇÃO PRIVADA</b></div>' +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR DE VOLTA</p><h1>Agora, <span class="game-gradient">' + escapeHTML(suggester.name) + ".</span></h1><p>Somente quem fez a sugestão deve ver a carta. Não deixe os outros participantes olharem.</p></div>" +
      '<button class="primary-button full-button" data-detective-action="disproof-reveal">Ver a carta mostrada <span>◉</span></button>'
    );
  }

  function renderDisproofResult() {
    const m = state.match;
    const suggesterIndex = m.pendingSuggestion.playerIndex;
    const card = cardById[m.disproof.selectedCard];
    m.notes[suggesterIndex].add(card.id);
    const holder = state.players[m.disproof.holderIndex];
    show(
      '<div class="game-progress"><span>PISTA RECEBIDA</span><b>SÓ PARA ' + escapeHTML(state.players[suggesterIndex].name.toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">CARTA MOSTRADA POR ' + escapeHTML(holder.name.toLocaleUpperCase("pt-BR")) + "</p><h1>Esta carta <span class=\"game-gradient\">não está no envelope.</span></h1><p>Marque-a no seu bloco de anotações. Não revele o conteúdo aos demais.</p></div>" +
      '<div class="detective-hand-card detective-shown-card"><span class="detective-card-visual">' + cardArt(card) + '</span><small>' + escapeHTML(card.group) + "</small><strong>" + escapeHTML(card.name) + "</strong></div>" +
      '<button class="primary-button full-button" data-detective-action="disproof-done">Guardar pista e continuar <span>→</span></button>'
    );
  }

  function renderNoDisproofHandoff() {
    const suggester = state.players[state.match.pendingSuggestion.playerIndex];
    show(
      '<div class="game-progress"><span>SUGESTÃO FEITA</span><b>NENHUMA REFUTAÇÃO</b></div>' +
      '<div class="game-heading"><p class="eyebrow">INFORMAÇÃO IMPORTANTE</p><h1>Passe de volta para <span class="game-gradient">' + escapeHTML(suggester.name) + ".</span></h1><p>Nenhum outro participante conseguiu mostrar uma das três cartas da sugestão. Só quem sugeriu deve confirmar essa informação.</p></div>" +
      suggestionSummary() +
      '<button class="primary-button full-button" data-detective-action="no-disproof-reveal">Confirmar informação privada <span>→</span></button>'
    );
  }

  function renderNoDisproofResult() {
    const suggester = state.players[state.match.pendingSuggestion.playerIndex];
    show(
      '<div class="game-progress"><span>PISTA RECEBIDA</span><b>SÓ PARA ' + escapeHTML(suggester.name.toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">NENHUMA CARTA FOI MOSTRADA</p><h1>Uma pista <span class="game-gradient">forte.</span></h1><p>Ninguém tinha carta para refutar essa combinação. Isso não prova sozinho que ela é a solução, mas elimina possibilidades.</p></div>' +
      '<div class="detective-no-card"><span>∅</span><strong>Nenhuma refutação</strong><small>Suspeito · arma · local</small></div>' +
      '<button class="primary-button full-button" data-detective-action="disproof-done">Guardar pista e continuar <span>→</span></button>'
    );
  }

  function renderAccusation() {
    const m = state.match;
    m.accusationPick = m.accusationPick || { suspectId: suspects[0].id, weaponIndex: 0, roomId: rooms[0].id };
    const suspectsOptions = cardSet.suspectCards.map((card) =>
      '<button type="button" class="detective-choice-card' + (m.accusationPick.suspectId === card.ref ? " is-selected" : "") + '" data-accuse-suspect="' + card.ref + '">' +
      cardArt(card) + '<strong>' + escapeHTML(card.name) + '</strong></button>'
    ).join("");
    const weaponOptions = cardSet.weaponCards.map((card) =>
      '<button type="button" class="detective-choice-card weapon-choice' + (m.accusationPick.weaponIndex === card.ref ? " is-selected" : "") + '" data-accuse-weapon="' + card.ref + '">' +
      cardArt(card) + '<strong>' + escapeHTML(card.name) + '</strong></button>'
    ).join("");
    const roomOptions = cardSet.roomCards.map((card) =>
      '<button type="button" class="detective-choice-card room-choice' + (m.accusationPick.roomId === card.ref ? " is-selected" : "") + '" data-accuse-room="' + card.ref + '">' +
      cardArt(card) + '<strong>' + escapeHTML(card.name) + '</strong></button>'
    ).join("");
    show(
      '<div class="game-progress"><span>ACUSAÇÃO FINAL</span><b>UMA CHANCE POR JOGADOR</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">ATENÇÃO: É DEFINITIVO</p><h1>Resolva o <span class="game-gradient">crime.</span></h1><p>Escolha o suspeito, a arma e o local. A acusação errada tira você das jogadas, mas ainda poderá mostrar cartas.</p></div>' +
      '<p class="field-label">Suspeito</p><div class="detective-choice-grid suspect-choice-grid">' + suspectsOptions + "</div>" +
      '<p class="field-label detective-field-gap">Arma</p><div class="detective-choice-grid weapon-choice-grid">' + weaponOptions + "</div>" +
      '<p class="field-label detective-field-gap">Local</p><div class="detective-choice-grid room-choice-grid">' + roomOptions + "</div>" +
      '<button class="primary-button full-button" data-detective-action="accuse-confirm">Conferir o envelope confidencial <span>▤</span></button>' +
      '<button class="secondary-button full-button" data-detective-action="cancel-accuse">Voltar ao turno</button>'
    );
  }

  function confirmAccusation() {
    const pick = state.match.accusationPick;
    const suspectId = pick && pick.suspectId;
    const weaponIndex = pick && pick.weaponIndex;
    const roomId = pick && pick.roomId;
    const guess = ["suspect:" + suspectId, "weapon:" + weaponIndex, "room:" + roomId];
    const m = state.match;
    if (guess.every((id) => m.solution.includes(id))) {
      if (window.partyHubSound) window.partyHubSound("success");
      finishGame(currentPlayer());
      return;
    }
    if (window.partyHubSound) window.partyHubSound("warning");
    currentPlayer().eliminated = true;
    show(
      '<div class="game-progress"><span>ENVELOPE CONFIDENCIAL</span><b>RESULTADO PRIVADO</b></div>' +
      '<div class="result-hero result-draw"><p class="eyebrow">ACUSAÇÃO INCORRETA</p><div class="result-symbol">×</div><h1>Você está fora das jogadas.</h1><p>Não revele sua combinação. Você não pode mais mover, sugerir ou acusar, mas continuará mostrando cartas quando puder refutar sugestões.</p></div>' +
      '<button class="primary-button full-button" data-detective-action="next-turn">Guardar o envelope e passar o celular <span>→</span></button>'
    );
  }

  function advanceTurn() {
    const m = state.match;
    const alive = state.players.filter((player) => !player.eliminated);
    if (!alive.length) {
      finishGame(null);
      return;
    }
    m.current = (m.current + 1) % state.players.length;
    m.turn += 1;
    m.movement = null;
    m.pendingSuggestion = null;
    m.disproof = null;
    renderTurnStart();
  }

  function finishGame(winner) {
    const m = state.match;
    m.winner = winner ? winner.name : null;
    if (winner) {
      const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
      scores[winner.name] = (scores[winner.name] || 0) + 1;
    }
    const solutionCards = m.solution.map((id) => cardById[id]);
    const solutionMarkup = solutionCards.map((card) =>
      '<div class="detective-solution-card"><span class="detective-card-visual">' + cardArt(card) + '</span><small>' + escapeHTML(card.group) + "</small><strong>" + escapeHTML(card.name) + "</strong></div>"
    ).join("");
    show(
      '<div class="game-progress"><span>DETETIVE · FIM DE JOGO</span><b>ENVELOPE ABERTO</b></div>' +
      '<div class="result-hero ' + (winner ? "result-group" : "result-draw") + '"><p class="eyebrow">' +
      (winner ? "CASO SOLUCIONADO" : "NINGUÉM RESOLVEU O CRIME") + '</p><div class="result-symbol">' + (winner ? "♛" : "⌕") + "</div><h1>" +
      (winner ? escapeHTML(winner.name) + " venceu!" : "O mistério continua.") + "</h1><p>" +
      (winner ? "A acusação estava correta. Você descobriu quem, com qual arma e onde." : "Todos os jogadores ativos foram eliminados antes de descobrir a solução.") + "</p></div>" +
      '<div class="detective-solution-grid">' + solutionMarkup + "</div>" +
      '<button class="primary-button full-button" data-detective-action="rematch">Novo mistério <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-detective-action="home">Voltar aos jogos</button>'
    );
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.detectiveAction;
    const m = state.match;
    if (action === "home") home();
    else if (action === "start") startMatch();
    else if (action === "deal-see") renderPrivateHand(true);
    else if (action === "deal-next") {
      m.dealIndex += 1;
      if (m.dealIndex >= state.players.length) beginTurns();
      else renderDealHandoff();
    } else if (action === "open-private") renderPrivateHand(false);
    else if (action === "private-return") renderTurnStart();
    else if (action === "roll") startRoll();
    else if (action === "end-move") endMovement();
    else if (action === "undo-step") undoStep();
    else if (action === "suggest-open") renderSuggestion();
    else if (action === "suggest-confirm") confirmSuggestion();
    else if (action === "skip-suggestion") advanceTurn();
    else if (action === "disproof-open") renderDisproofChoice();
    else if (action === "disproof-confirm") {
      const selected = $('input[name="detective-disproof-card"]:checked', overlay);
      if (!selected) return;
      m.disproof.selectedCard = selected.value;
      renderDisproofReturn();
    } else if (action === "disproof-reveal") renderDisproofResult();
    else if (action === "no-disproof-reveal") renderNoDisproofResult();
    else if (action === "disproof-done") advanceTurn();
    else if (action === "accuse-open") renderAccusation();
    else if (action === "accuse-confirm") confirmAccusation();
    else if (action === "cancel-accuse") {
      if (roomById[currentPawn().position] && (!m.movement || m.movement.stepsTaken > 0)) renderSuggestion();
      else if (m.movement) renderMovement();
      else renderTurnStart();
    }
    else if (action === "next-turn") advanceTurn();
    else if (action === "secret-passage") {
      const destination = secretPassages[currentPawn().position];
      if (!destination || m.passageUses[m.current] >= 3) return;
      m.passageUses[m.current] += 1;
      currentPawn().position = destination;
      currentPawn().pulled = false;
      m.movement = null;
      renderSuggestion();
    } else if (action === "rematch") startMatch();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="detective"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    renderSetup();
  }, true);
})();