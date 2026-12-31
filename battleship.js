(() => {
  "use strict";

  const SIZE = 7;
  const SHIPS = [
    { id: "fragata", name: "Fragata", length: 3, icon: "▰" },
    { id: "submarino", name: "Submarino", length: 2, icon: "◒" },
    { id: "patrulha", name: "Patrulha", length: 2, icon: "▱" }
  ];
  const LETTERS = "ABCDEFG".split("");
  const state = { players: [], match: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  let overlay = null;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function sound(name) {
    if (window.partyHubSound) window.partyHubSound(name);
  }

  function shuffle(items) {
    const list = items.slice();
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function cellIndex(row, col) {
    return row * SIZE + col;
  }

  function cellLabel(index) {
    return LETTERS[index % SIZE] + (Math.floor(index / SIZE) + 1);
  }

  function buildFleet() {
    const cells = Array.from({ length: SIZE * SIZE }, () => ({ shipId: null, hit: false, wasShot: false }));
    const ships = SHIPS.map((ship) => ({ ...ship, cells: [] }));

    ships.forEach((ship) => {
      let placed = false;
      let attempts = 0;
      while (!placed && attempts < 1000) {
        attempts += 1;
        const horizontal = Math.random() < 0.5;
        const row = Math.floor(Math.random() * SIZE);
        const col = Math.floor(Math.random() * SIZE);
        const endRow = row + (horizontal ? 0 : ship.length - 1);
        const endCol = col + (horizontal ? ship.length - 1 : 0);
        if (endRow >= SIZE || endCol >= SIZE) continue;

        const positions = [];
        for (let offset = 0; offset < ship.length; offset += 1) {
          const r = row + (horizontal ? 0 : offset);
          const c = col + (horizontal ? offset : 0);
          positions.push(cellIndex(r, c));
        }
        if (positions.some((index) => cells[index].shipId !== null)) continue;

        positions.forEach((index) => {
          cells[index].shipId = ship.id;
          ship.cells.push(index);
        });
        placed = true;
      }
      if (!placed) throw new Error("Não foi possível posicionar a frota.");
    });

    return { cells, ships };
  }

  function show(html) {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays("battleship-game-overlay");
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "battleship-game-overlay";
      overlay.className = "sub-screen impostor-overlay battleship-game-overlay hidden";
      document.body.append(overlay);
    }
    [
      "#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen",
      "#impostor-overlay", "#sync-game-overlay", "#detective-game-overlay",
      "#mime-game-overlay", "#stop-game-overlay", "#whoami-game-overlay"
    ].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner battleship-stage">' + html + "</div>";
    if ($("#ranking-open")) $("#ranking-open").classList.add("hidden");
    if ($("#rules-open")) $("#rules-open").classList.add("hidden");
    overlay.querySelectorAll("[data-naval-action]").forEach((button) =>
      button.addEventListener("click", handleAction)
    );
    overlay.querySelectorAll("[data-naval-cell]").forEach((button) =>
      button.addEventListener("click", () => fireAt(Number(button.dataset.navalCell)))
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function home() {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays();
    state.match = null;
    state.players = [];
    if (overlay) overlay.classList.add("hidden");
    [
      "#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen",
      "#impostor-overlay", "#sync-game-overlay", "#detective-game-overlay",
      "#mime-game-overlay", "#stop-game-overlay", "#whoami-game-overlay"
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
    show(
      '<button class="back-button" data-naval-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">BATALHA NAVAL · ESTRATÉGIA</p><h1>Preparem suas frotas.</h1>' +
      '<p>Dois comandantes, dois oceanos secretos. Acerte as coordenadas e afunde a frota adversária.</p></div>' +
      '<div class="setup-panel battleship-setup-panel">' +
        '<div class="naval-how-card"><span>⌁</span><div><strong>Um celular, dois comandantes</strong><p>Cada pessoa vai receber o aparelho para memorizar sua frota. Durante os ataques, somente o mapa do adversário aparece — os navios ficam escondidos.</p></div></div>' +
        '<form id="naval-player-form"><label class="field-label" for="naval-player-name">Nome do comandante (exatamente 2)</label>' +
          '<div class="add-player-row"><input id="naval-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required>' +
          '<button class="add-button" type="submit" aria-label="Adicionar">+</button></div></form>' +
        '<div class="player-list-heading"><span>COMANDANTES</span><b id="naval-player-count">0 / 2</b></div>' +
        '<div id="naval-player-list" class="naval-player-list"><p class="empty-players">Adicione dois participantes.</p></div>' +
        '<p id="naval-error" class="form-error" role="alert"></p>' +
        '<button class="primary-button full-button" id="naval-start" data-naval-action="start" disabled>Sortear as frotas <span>↗</span></button>' +
        '<p class="privacy-note"><span>♢</span> As posições são privadas. Não mostre seu mapa ao adversário.</p>' +
      "</div>"
    );
    $("#naval-player-form", overlay).addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#naval-player-list", overlay);
    if (!list) return;
    $("#naval-player-count", overlay).textContent = state.players.length + " / 2";
    $("#naval-start", overlay).disabled = state.players.length !== 2;
    if (!state.players.length) {
      list.innerHTML = '<p class="empty-players">Adicione dois participantes.</p>';
      return;
    }
    list.innerHTML = "";
    state.players.forEach((name, index) => {
      const row = document.createElement("div");
      row.className = "naval-player-row";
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

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#naval-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((player) => player.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#naval-error", overlay).textContent = "Esse nome já está na lista.";
      return;
    }
    if (state.players.length >= 2) {
      $("#naval-error", overlay).textContent = "Batalha Naval é para dois comandantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#naval-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function startMatch() {
    if (state.players.length !== 2) return;
    state.match = {
      players: state.players.slice(),
      fleets: [buildFleet(), buildFleet()],
      shots: [
        Array(SIZE * SIZE).fill(null),
        Array(SIZE * SIZE).fill(null)
      ],
      current: 0,
      shotsTaken: 0,
      winner: null
    };
    renderFleetHandoff();
  }

  function renderFleetHandoff() {
    const m = state.match;
    const player = m.players[m.current];
    show(
      '<div class="game-progress"><span>BATALHA NAVAL · PREPARAÇÃO</span><b>COMANDANTE ' + (m.current + 1) + " / 2</b></div>" +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Frota de <span class="game-gradient">' + escapeHTML(player) + ".</span></h1>" +
      "<p>Confira seu mapa em segredo. Você pode sortear outra frota até gostar da distribuição.</p></div>" +
      '<div class="naval-setup-fleet-list">' + SHIPS.map((ship) =>
        '<span><b>' + ship.icon + "</b>" + escapeHTML(ship.name) + " · " + ship.length + (ship.length === 1 ? " casa" : " casas") + "</span>"
      ).join("") + "</div>" +
      '<div class="naval-handoff-card"><span>⚓</span><strong>Seu oceano está pronto.</strong><p>Somente você deve ver a próxima tela.</p></div>' +
      '<button class="primary-button full-button" data-naval-action="see-fleet">Ver minha frota <span>◉</span></button>'
    );
  }

  function ownGridMarkup(playerIndex, revealShips) {
    const fleet = state.match.fleets[playerIndex];
    return '<div class="naval-grid-wrap"><div class="naval-grid naval-private-grid" role="group" aria-label="Seu oceano">' +
      '<span class="naval-grid-corner">⌖</span>' +
      LETTERS.map((letter) => '<span class="naval-axis naval-axis-top">' + letter + "</span>").join("") +
      Array.from({ length: SIZE }, (_, row) =>
        '<span class="naval-axis naval-axis-side">' + (row + 1) + "</span>" +
        Array.from({ length: SIZE }, (_, col) => {
          const index = cellIndex(row, col);
          const cell = fleet.cells[index];
          const hit = cell.hit;
          const missed = cell.wasShot && !cell.shipId;
          const ship = revealShips && cell.shipId;
          return '<span class="naval-cell ' + (ship ? "has-ship" : "") + (hit ? " is-hit" : "") + (missed ? " is-miss" : "") + '">' +
            (hit ? "✕" : missed ? "·" : ship ? "▰" : "") + "</span>";
        }).join("")
      ).join("") +
    "</div></div>";
  }

  function rerollFleet() {
    state.match.fleets[state.match.current] = buildFleet();
    sound("reveal");
    renderPrivateFleet();
  }

  function renderPrivateFleet() {
    const m = state.match;
    const playerIndex = m.current;
    const fleet = m.fleets[playerIndex];
    const occupied = fleet.cells.filter((cell) => cell.shipId).length;
    show(
      '<div class="game-progress"><span>MAPA CONFIDENCIAL</span><b>SÓ ' + escapeHTML(m.players[playerIndex].toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">MEMORIZE SUAS POSIÇÕES</p><h1>Seu <span class="game-gradient">oceano.</span></h1>' +
      "<p>Os quadrados dourados são os espaços da sua frota. Os navios não serão mostrados durante os ataques.</p></div>" +
      ownGridMarkup(playerIndex, true) +
      '<div class="naval-own-legend"><span><i class="naval-legend-ship"></i> Seu navio</span><span><i class="naval-legend-empty"></i> Água</span></div>' +
      '<div class="naval-fleet-count">' + occupied + " casas ocupadas · " + SHIPS.length + " navios</div>" +
      '<button class="secondary-button full-button" data-naval-action="reroll-fleet">↻ Sortear outra frota</button>' +
      '<button class="primary-button full-button" data-naval-action="confirm-fleet">' +
      (playerIndex === 0 ? "Memorizei — passar ao outro comandante" : "Memorizei — iniciar batalha") + " <span>→</span></button>"
    );
  }

  function confirmFleet() {
    const m = state.match;
    if (m.current === 0) {
      m.current = 1;
      renderFleetHandoff();
    } else {
      m.current = 0;
      m.shotsTaken = 0;
      renderTurnHandoff();
    }
  }

  function renderTurnHandoff() {
    const m = state.match;
    const player = m.players[m.current];
    const opponent = m.players[1 - m.current];
    show(
      '<div class="game-progress"><span>BATALHA NAVAL · TURNO ' + (m.shotsTaken + 1) + '</span><b>VEZ DE ' + escapeHTML(player.toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Comandante <span class="game-gradient">' + escapeHTML(player) + ".</span></h1>" +
      "<p>Assuma o controle. Seu alvo é o oceano de " + escapeHTML(opponent) + ". A frota adversária fica oculta.</p></div>" +
      '<div class="naval-handoff-card"><span>⚓</span><strong>Pronto para disparar?</strong><p>Não deixe o adversário ver o mapa do ataque.</p></div>' +
      '<button class="primary-button full-button" data-naval-action="ready-turn">Assumir o comando <span>→</span></button>'
    );
  }

  function targetGridMarkup() {
    const m = state.match;
    const opponentIndex = 1 - m.current;
    const shots = m.shots[m.current];
    return '<div class="naval-grid-wrap"><div class="naval-grid naval-target-grid" role="group" aria-label="Oceano inimigo">' +
      '<span class="naval-grid-corner">⌖</span>' +
      LETTERS.map((letter) => '<span class="naval-axis naval-axis-top">' + letter + "</span>").join("") +
      Array.from({ length: SIZE }, (_, row) =>
        '<span class="naval-axis naval-axis-side">' + (row + 1) + "</span>" +
        Array.from({ length: SIZE }, (_, col) => {
          const index = cellIndex(row, col);
          const shot = shots[index];
          const classes = "naval-cell naval-target-cell" +
            (shot === "hit" ? " is-hit" : "") +
            (shot === "miss" ? " is-miss" : "");
          return '<button type="button" class="' + classes + '" data-naval-cell="' + index + '"' +
            (shot ? " disabled" : "") + ' aria-label="' + cellLabel(index) + (shot ? " já atacada" : " disparar") + '">' +
            (shot === "hit" ? "✕" : shot === "miss" ? "·" : "") + "</button>";
        }).join("")
      ).join("") +
    "</div></div>";
  }

  function renderTurn() {
    const m = state.match;
    const player = m.players[m.current];
    const opponent = m.players[1 - m.current];
    const shots = m.shots[m.current];
    const hits = shots.filter((shot) => shot === "hit").length;
    const misses = shots.filter((shot) => shot === "miss").length;
    show(
      '<div class="game-progress"><span>BATALHA NAVAL · COMBATE</span><b>' + escapeHTML(player.toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">ALVO: ' + escapeHTML(opponent.toLocaleUpperCase("pt-BR")) + '</p><h1>Escolha uma <span class="game-gradient">coordenada.</span></h1>' +
      "<p>Toque em uma casa que ainda não foi atacada. O adversário não verá sua frota neste mapa.</p></div>" +
      '<div class="naval-score-strip"><span>ACERTOS <b>' + hits + '</b></span><span>ÁGUA <b>' + misses + '</b></span><span>TIROS <b>' + (hits + misses) + "</b></span></div>" +
      targetGridMarkup() +
      '<div class="naval-key"><span><i class="naval-legend-hit"></i> Acerto</span><span><i class="naval-legend-miss"></i> Água</span><span><i class="naval-legend-unknown"></i> Não atacada</span></div>' +
      '<button class="secondary-button full-button" data-naval-action="view-own-fleet">Ver meu mapa (privado) <span>◉</span></button>' +
      '<p class="game-footnote">A frota do adversário é sempre oculta. Cada coordenada só pode ser atacada uma vez.</p>'
    );
  }

  function viewOwnFleet() {
    const m = state.match;
    const playerIndex = m.current;
    show(
      '<div class="game-progress"><span>MAPA CONFIDENCIAL</span><b>SÓ ' + escapeHTML(m.players[playerIndex].toLocaleUpperCase("pt-BR")) + "</b></div>" +
      '<div class="game-heading compact-heading"><p class="eyebrow">NÃO MOSTRE AO ADVERSÁRIO</p><h1>Seu <span class="game-gradient">oceano.</span></h1><p>Esta tela é privada. Os marcadores mostram sua frota e os danos sofridos.</p></div>' +
      ownGridMarkup(playerIndex, true) +
      '<button class="primary-button full-button" data-naval-action="return-to-target">Voltar ao ataque <span>→</span></button>'
    );
  }

  function fireAt(index) {
    const m = state.match;
    if (!Number.isInteger(index) || index < 0 || index >= SIZE * SIZE) return;
    if (m.shots[m.current][index]) return;
    const opponentIndex = 1 - m.current;
    const fleet = m.fleets[opponentIndex];
    const cell = fleet.cells[index];
    cell.wasShot = true;
    const hit = Boolean(cell.shipId);
    cell.hit = hit;
    m.shots[m.current][index] = hit ? "hit" : "miss";
    m.shotsTaken += 1;
    sound(hit ? "success" : "warning");

    const ship = hit ? fleet.ships.find((entry) => entry.id === cell.shipId) : null;
    const sunk = ship ? ship.cells.every((cellIndexValue) => fleet.cells[cellIndexValue].hit) : false;
    const allSunk = fleet.cells.filter((entry) => entry.shipId).every((entry) => entry.hit);
    renderShotResult({ hit, ship, sunk, allSunk, index });
  }

  function renderShotResult(result) {
    const m = state.match;
    const player = m.players[m.current];
    const opponent = m.players[1 - m.current];
    const icon = result.hit ? (result.sunk ? "☠" : "✦") : "○";
    const headline = result.allSunk ? "Frota destruída!" : result.sunk ? "Navio afundado!" : result.hit ? "Acertou!" : "Água!";
    const message = result.allSunk
      ? "Você destruiu todos os navios de " + escapeHTML(opponent) + "."
      : result.sunk
        ? "O navio " + escapeHTML(result.ship.name) + " de " + escapeHTML(opponent) + " foi afundado."
        : result.hit
          ? "Um navio de " + escapeHTML(opponent) + " foi atingido."
          : "Nenhum navio nessa coordenada.";
    show(
      '<div class="game-progress"><span>BATALHA NAVAL · RESULTADO DO TIRO</span><b>' + cellLabel(result.index) + "</b></div>" +
      '<div class="result-hero ' + (result.hit ? "result-group" : "result-draw") + '"><p class="eyebrow">' +
      (result.hit ? "DISPARO CONFIRMADO" : "SEM CONTATO") + '</p><div class="result-symbol">' + icon + "</div><h1>" +
      headline + "</h1><p>" + message + "</p></div>" +
      (result.allSunk
        ? '<button class="primary-button full-button" data-naval-action="finish">Ver vencedor <span>→</span></button>'
        : '<button class="primary-button full-button" data-naval-action="next-turn">Passar para ' + escapeHTML(opponent) + " <span>→</span></button>") +
      '<button class="secondary-button full-button" data-naval-action="home">Encerrar batalha e sair</button>'
    );
  }

  function advanceTurn() {
    const m = state.match;
    m.current = 1 - m.current;
    renderTurnHandoff();
  }

  function finishGame() {
    const m = state.match;
    const winnerIndex = m.current;
    const winner = m.players[winnerIndex];
    const loser = m.players[1 - winnerIndex];
    const winnerRemaining = m.fleets[winnerIndex].cells.filter((cell) => cell.shipId && !cell.hit).length;
    m.winner = winner;
    const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
    scores[winner] = (scores[winner] || 0) + 1;
    sound("success");
    show(
      '<div class="game-progress"><span>BATALHA NAVAL · FIM DE JOGO</span><b>FROTA DESTRUÍDA</b></div>' +
      '<div class="result-hero result-group"><p class="eyebrow">VITÓRIA NAVAL</p><div class="result-symbol">⚓</div><h1>' +
      escapeHTML(winner) + " venceu!</h1><p>A frota de " + escapeHTML(loser) + " foi completamente afundada.</p></div>" +
      '<div class="naval-final-fleets"><div><small>FROTA VENCEDORA</small><strong>' + escapeHTML(winner) + '</strong><span>' + winnerRemaining + ' casa(s) de navio ainda intacta(s)</span></div>' +
      "<div><small>FROTA DERROTADA</small><strong>" + escapeHTML(loser) + "</strong><span>0 de 7 casas de navio restantes</span></div></div>" +
      '<button class="primary-button full-button" data-naval-action="rematch">Nova batalha <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-naval-action="home">Voltar aos jogos</button>'
    );
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.navalAction;
    if (action === "home") home();
    else if (action === "start") startMatch();
    else if (action === "see-fleet") renderPrivateFleet();
    else if (action === "reroll-fleet") rerollFleet();
    else if (action === "confirm-fleet") confirmFleet();
    else if (action === "ready-turn") renderTurn();
    else if (action === "view-own-fleet") viewOwnFleet();
    else if (action === "return-to-target") renderTurn();
    else if (action === "next-turn") advanceTurn();
    else if (action === "finish") finishGame();
    else if (action === "rematch") startMatch();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="battleship"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    renderSetup();
  }, true);
})();