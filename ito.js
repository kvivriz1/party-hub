(() => {
  "use strict";
  const UI = window.partyHubGameUI;
  if (!UI) return;
  const themes = [
    "Do mais leve ao mais pesado","Do menos assustador ao mais assustador","Da pior à melhor comida",
    "Do mais barato ao mais caro","Do menos provável ao mais provável","Do mais fraco ao mais poderoso",
    "Do mais entediante ao mais divertido","Do menos conhecido ao mais famoso","Do mais frio ao mais quente",
    "Do menor ao maior","Do menos útil ao mais indispensável","Do mais lento ao mais rápido",
    "Do menos bonito ao mais bonito","Do mais tranquilo ao mais caótico","Do mais fácil ao mais difícil",
    "Do menos valioso ao mais valioso","Do menos perigoso ao mais perigoso","Do mais simples ao mais luxuoso",
    "Do menos irritante ao mais irritante","Do menos épico ao mais épico","Do menos importante ao mais importante",
    "Do mais tímido ao mais extrovertido","Do menos provável de vencer ao mais provável",
    "Do menos incrível ao mais incrível","Do mais comum ao mais raro","Do pior ao melhor superpoder"
  ];
  const state = { players: [], match: null };
  const id = "ito-game-overlay";
  const $ = (selector) => document.querySelector(selector);
  function show(html) { return UI.show(id, html, "data-ito-action", action, "ito-game-overlay"); }
  function home() { state.match = null; state.players = []; UI.home(); }

  function setup() {
    state.players = [];
    show(
      '<button class="back-button" data-ito-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">ITO · INTUIÇÃO COLETIVA</p><h1>Vocês pensam na mesma escala?</h1><p>Cada pessoa recebe um número secreto. Dê uma pista pelo tema e organizem todos em ordem crescente.</p></div>' +
      '<div class="setup-panel ito-setup-panel"><div class="ito-how-card"><b>1 → 100</b><div><strong>Cooperativo, não competitivo</strong><p>O segredo é entender como cada pessoa interpreta o tema.</p></div></div>' +
      '<form id="ito-player-form"><label class="field-label" for="ito-player-name">Participantes (3 a 10)</label><div class="add-player-row"><input id="ito-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>' +
      '<div class="player-list-heading"><span>JOGADORES</span><b id="ito-player-count">0 / 10</b></div><div id="ito-player-list" class="ito-player-list"><p class="empty-players">Adicione pelo menos três pessoas.</p></div>' +
      '<label class="field-label" for="ito-difficulty">Dificuldade</label><select class="settings-select" id="ito-difficulty"><option value="1">Clássico · 1 número por pessoa</option><option value="2">Difícil · 2 números por pessoa</option></select>' +
      '<p id="ito-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="ito-start" data-ito-action="start" disabled>Distribuir números secretos <span>↗</span></button>' +
      '<p class="privacy-note"><span>♢</span> Não diga números, quantidades ou valores na sua pista.</p></div>'
    );
    $("#ito-player-form").addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#ito-player-name");
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((entry) => UI.normalize(entry) === UI.normalize(name))) {
      $("#ito-error").textContent = "Esse nome já foi adicionado.";
      return;
    }
    if (state.players.length >= 10) {
      $("#ito-error").textContent = "O limite é de 10 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    renderPlayers();
    input.focus();
  }

  function renderPlayers() {
    const list = $("#ito-player-list");
    if (!list) return;
    $("#ito-player-count").textContent = state.players.length + " / 10";
    $("#ito-start").disabled = state.players.length < 3;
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
      remove.addEventListener("click", () => { state.players.splice(index, 1); renderPlayers(); });
      row.append(number, label, remove);
      list.append(row);
    });
    if (!state.players.length) list.innerHTML = '<p class="empty-players">Adicione pelo menos três pessoas.</p>';
  }

  function start() {
    const count = Number($("#ito-difficulty").value);
    const numbers = UI.shuffle(Array.from({ length: 100 }, (_, i) => i + 1)).slice(0, state.players.length * count);
    const hands = state.players.map((_, index) => numbers.slice(index * count, index * count + count).sort((a,b) => a-b));
    state.match = {
      players: state.players.slice(), hands, theme: UI.shuffle(themes)[0],
      clues: Array(state.players.length).fill(""), order: UI.shuffle(state.players.map((_,i)=>i)),
      playerIndex: 0, count
    };
    handoffNumber();
  }

  function handoffNumber() {
    const m = state.match;
    show('<div class="game-progress"><span>ITO · CARTA PRIVADA</span><b>' + (m.playerIndex + 1) + " / " + m.players.length + "</b></div>" +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Vez de <span class="game-gradient">' + UI.escape(m.players[m.playerIndex]) + ".</span></h1><p>Olhe o número sem deixar ninguém ver. Memorize e passe o celular.</p></div>" +
      '<div class="ito-theme-card"><small>TEMA DESTA RODADA</small><strong>' + UI.escape(m.theme) + "</strong></div>" +
      '<button class="primary-button full-button" data-ito-action="show-number">Ver meu número secreto <span>◉</span></button>');
  }

  function revealNumber() {
    const m = state.match;
    show('<div class="game-progress"><span>ITO · NÃO MOSTRE A TELA</span><b>SEGREDO</b></div>' +
      '<div class="ito-secret-card"><small>SEU NÚMERO</small><strong>' + m.hands[m.playerIndex].join(" · ") + '</strong><span>' + UI.escape(m.theme) + "</span></div>" +
      '<p class="privacy-note"><span>♢</span> Pense em um exemplo que represente a posição do seu número no tema.</p>' +
      '<button class="primary-button full-button" data-ito-action="memorized">Memorizei <span>→</span></button>');
  }

  function clueHandoff() {
    const m = state.match;
    show('<div class="game-progress"><span>ITO · PISTA PRIVADA</span><b>' + (m.playerIndex + 1) + " / " + m.players.length + "</b></div>" +
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>' + UI.escape(m.players[m.playerIndex]) + ".</h1><p>Escreva uma pista curta. Todas as pistas serão reveladas juntas, sem os números.</p></div>" +
      '<div class="ito-theme-card"><small>TEMA ESCOLHIDO</small><strong>' + UI.escape(m.theme) + "</strong></div>" +
      '<form id="ito-clue-form"><label class="field-label" for="ito-clue">Sua pista</label><input id="ito-clue" maxlength="55" placeholder="Ex.: uma bicicleta" required>' +
      '<button class="primary-button full-button" type="submit">Enviar pista em segredo <span>→</span></button></form>' +
      '<p class="privacy-note"><span>♢</span> Não escreva números, valores ou quantidades.</p>');
    $("#ito-clue-form").addEventListener("submit", saveClue);
  }

  function saveClue(event) {
    event.preventDefault();
    const clue = $("#ito-clue").value.trim().replace(/\s+/g, " ");
    if (!clue) return;
    if (/\d/.test(clue)) { $("#ito-clue").setCustomValidity("Não use algarismos."); $("#ito-clue").reportValidity(); return; }
    state.match.clues[state.match.playerIndex] = clue;
    state.match.playerIndex += 1;
    if (state.match.playerIndex < state.match.players.length) clueHandoff();
    else discussion();
  }

  function discussion() {
    const m = state.match;
    const rows = m.order.map((playerIndex, index) => '<article class="ito-order-card"><span class="ito-order-number">' + (index + 1) + '</span><div><small>' +
      UI.escape(m.players[playerIndex]) + "</small><strong>" + UI.escape(m.clues[playerIndex]) + "</strong></div><div class=\"ito-order-controls\">" +
      '<button type="button" data-ito-move="' + index + ':-1" ' + (index === 0 ? "disabled" : "") + ' aria-label="Mover para cima">↑</button>' +
      '<button type="button" data-ito-move="' + index + ':1" ' + (index === m.order.length - 1 ? "disabled" : "") + ' aria-label="Mover para baixo">↓</button></div></article>').join("");
    show('<div class="game-progress"><span>ITO · DISCUSSÃO</span><b>ORDEM CRESCENTE</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">TEMA: ' + UI.escape(m.theme.toLocaleUpperCase("pt-BR")) + '</p><h1>Organizem as <span class="game-gradient">pistas.</span></h1><p>Conversem e usem as setas para colocar os exemplos do menor para o maior.</p></div>' +
      '<div class="ito-order-list">' + rows + "</div><p class=\"ito-team-note\">Todos vencem juntos se a sequência estiver perfeita.</p>" +
      '<button class="primary-button full-button" data-ito-action="resolve">Revelar os números <span>◉</span></button><button class="secondary-button full-button" data-ito-action="home">Encerrar partida</button>');
    $("#ito-game-overlay").querySelectorAll("[data-ito-move]").forEach((button) => button.addEventListener("click", move));
  }

  function move(event) {
    const [rawIndex, rawDelta] = event.currentTarget.dataset.itoMove.split(":");
    const index = Number(rawIndex);
    const next = index + Number(rawDelta);
    const order = state.match.order;
    if (next < 0 || next >= order.length) return;
    [order[index], order[next]] = [order[next], order[index]];
    UI.sound("move");
    discussion();
  }

  function resolve() {
    const m = state.match;
    const rows = m.order.map((playerIndex, index) => ({
      player: m.players[playerIndex], value: m.hands[playerIndex][0]
    }));
    const correct = rows.every((row, index) => index === 0 || rows[index - 1].value < row.value);
    if (correct) UI.award(m.players);
    UI.sound(correct ? "success" : "warning");
    show('<div class="game-progress"><span>ITO · RESOLUÇÃO</span><b>RESULTADO</b></div>' +
      '<div class="result-hero ' + (correct ? "result-group" : "result-draw") + '"><p class="eyebrow">' + (correct ? "SINTONIA PERFEITA" : "QUASE LÁ") +
      '</p><div class="result-symbol">' + (correct ? "✦" : "↕") + "</div><h1>" + (correct ? "Vocês conseguiram!" : "A ordem não fechou.") +
      "</h1><p>" + (correct ? "Todas as cartas ficaram em ordem crescente." : "A sequência teve " + rows.filter((row,i)=>i===0||rows[i-1].value<row.value).length + " posições coerentes.") + "</p></div>" +
      '<div class="ito-reveal-list">' + rows.map((row,index)=>'<div class="ito-reveal-row"><span>'+(index+1)+'</span><strong>'+UI.escape(row.player)+'</strong><b>'+row.value+'</b></div>').join("") + "</div>" +
      '<button class="primary-button full-button" data-ito-action="rematch">Outra rodada <span>↻</span></button><button class="secondary-button full-button" data-ito-action="home">Voltar aos jogos</button>');
  }

  function action(event) {
    const name = event.currentTarget.dataset.itoAction;
    if (name === "home") home();
    else if (name === "start") start();
    else if (name === "show-number") revealNumber();
    else if (name === "memorized") {
      state.match.playerIndex += 1;
      if (state.match.playerIndex < state.match.players.length) handoffNumber();
      else { state.match.playerIndex = 0; clueHandoff(); }
    } else if (name === "resolve") resolve();
    else if (name === "rematch") start();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="ito"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setup();
  }, true);
})();