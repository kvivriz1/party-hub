(() => {
  "use strict";

  const games = {
    impostor: {
      name: "Impostor",
      icon: "◉",
      description: "Todo mundo recebe uma palavra secreta, menos o impostor. Descubram quem está blefando."
    },
    sync: {
      name: "Sincronia",
      icon: "⌁",
      description: "Pense parecido com os outros jogadores e descubra se vocês estão na mesma sintonia."
    },
    detective: {
      name: "Detetive",
      icon: "⌕",
      description: "Explore a cidade, receba cartas secretas, faça sugestões e descubra a combinação do envelope."
    },
    mime: {
      name: "Mímica",
      icon: "✳",
      description: "Faça a equipe acertar usando gestos e criatividade, sem falar."
    },
    stop: {
      name: "Stop! (Adedonha)",
      icon: "✎",
      description: "Uma letra, várias categorias. Preencha sua folha em segredo e dispute a maior pontuação."
    },
    whoami: {
      name: "Quem Sou Eu?",
      icon: "?",
      description: "O grupo vê a palavra, você não. Receba pistas e tente adivinhar antes do tempo acabar."
    },
    battleship: {
      name: "Batalha Naval",
      icon: "⚓",
      description: "Esconda sua frota, escolha coordenadas e afunde os navios do adversário."
    }
  };

  const state = {
    selectedGame: null,
    players: [],
    visitWins: Object.create(null)
  };

  const $ = (selector) => document.querySelector(selector);
  const secondaryScreens = ["#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen"];

  function showScreen(screen) {
    $("#app").classList.toggle("hidden", screen !== "#home-screen");
    secondaryScreens.forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.toggle("hidden", selector !== screen);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderPlayers() {
    const list = $("#player-list");
    const count = $("#player-count");
    const startButton = $("#create-match");
    count.textContent = String(state.players.length);
    startButton.disabled = state.players.length < 3;

    if (state.players.length === 0) {
      list.innerHTML = '<li class="empty-players">Adicione pelo menos 3 pessoas para começar.</li>';
      return;
    }

    list.innerHTML = "";
    state.players.forEach((name, index) => {
      const item = document.createElement("li");
      const number = document.createElement("span");
      number.className = "player-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const label = document.createElement("span");
      label.textContent = name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-player";
      remove.setAttribute("aria-label", `Remover ${name}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        state.players.splice(index, 1);
        renderPlayers();
      });
      item.append(number, label, remove);
      list.append(item);
    });
  }

  function openSetup(gameId) {
    const game = games[gameId];
    if (!game) return;
    state.selectedGame = gameId;
    state.players = [];
    $("#selected-game-icon").textContent = game.icon;
    $("#selected-game-name").textContent = game.name;
    $("#setup-description").textContent = game.description + " Os nomes ficam apenas nesta partida.";
    $("#player-name").value = "";
    $("#setup-error").textContent = "";
    renderPlayers();
    showScreen("#setup-screen");
    $("#player-name").focus({ preventScroll: true });
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#player-name");
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((player) => player.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#setup-error").textContent = "Esse nome já está na lista.";
      input.focus();
      return;
    }
    if (state.players.length >= 20) {
      $("#setup-error").textContent = "Por enquanto, o limite da sala é de 20 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#setup-error").textContent = "";
    renderPlayers();
    input.focus();
  }

  function createMatch() {
    if (!state.selectedGame || state.players.length < 3) return;
    const game = games[state.selectedGame];
    $("#lobby-game-icon").textContent = game.icon;
    $("#lobby-game-name").textContent = game.name;
    $("#lobby-player-count").textContent = String(state.players.length);
    const list = $("#lobby-player-list");
    list.innerHTML = "";
    state.players.forEach((name, index) => {
      const item = document.createElement("li");
      const number = document.createElement("span");
      number.className = "player-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const label = document.createElement("span");
      label.textContent = name;
      item.append(number, label);
      list.append(item);
    });
    showScreen("#lobby-screen");
  }

  document.querySelectorAll("[data-game]").forEach((button) => {
    button.addEventListener("click", () => openSetup(button.dataset.game));
  });
  $("#player-form").addEventListener("submit", addPlayer);
  $("#create-match").addEventListener("click", createMatch);
  $("#setup-back").addEventListener("click", () => showScreen("#home-screen"));
  $("#change-game").addEventListener("click", () => showScreen("#home-screen"));
  $("#lobby-back").addEventListener("click", () => showScreen("#setup-screen"));
  $("#finish-match").addEventListener("click", () => {
    state.selectedGame = null;
    state.players = [];
    showScreen("#home-screen");
  });
  $("#ranking-open").addEventListener("click", () => showScreen("#ranking-screen"));
  $("#ranking-back").addEventListener("click", () => showScreen("#home-screen"));
  $("#rules-open").addEventListener("click", () => showScreen("#rules-screen"));
  $("#rules-back").addEventListener("click", () => showScreen("#home-screen"));

  document.querySelectorAll("[data-rule-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const selected = tab.dataset.ruleTab;
      document.querySelectorAll("[data-rule-tab]").forEach((button) => {
        const active = button.dataset.ruleTab === selected;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll("[data-rule-panel]").forEach((panel) => {
        panel.classList.toggle("hidden", panel.dataset.rulePanel !== selected);
      });
    });
  });

  // All player names and visit scores deliberately live only in memory.
  // Reloading the page starts a fresh visit; no account or backend is used.
  window.addEventListener("beforeunload", () => {
    state.players = [];
    state.visitWins = Object.create(null);
  });
})();
