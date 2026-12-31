(() => {
  "use strict";

  const cases = [
    {
      title: "O troféu desaparecido",
      setting: "Clube Esportivo Central · 21h",
      story: "Na noite da final, o troféu ficou trancado na sala de reuniões. Quando a equipe voltou para comemorar, a vitrine estava vazia. Não havia sinal de arrombamento.",
      suspects: [
        { name: "Beto", role: "Auxiliar de limpeza", alibi: "Disse que terminou de limpar o corredor às 20h40." },
        { name: "Caio", role: "Zelador", alibi: "Afirmou que entregou a chave da sala às 20h30." },
        { name: "Nina", role: "Fisioterapeuta", alibi: "Disse que estava atendendo um atleta na enfermaria." },
        { name: "Rafael", role: "Capitão do time", alibi: "Afirmou que ficou no vestiário até a cerimônia." }
      ],
      clues: [
        "A vitrine foi aberta com a chave reserva; não há marcas de força na fechadura.",
        "O livro de controle registra a devolução da chave reserva às 21h12, não às 20h30 como Caio afirmou.",
        "A câmera do corredor mostra Caio entrando na sala às 21h05 com a chave reserva e saindo sem ela."
      ],
      culprit: "Caio",
      explanation: "Caio mentiu sobre o horário em que devolveu a chave. O registro e a câmera o colocam na sala com a chave reserva pouco antes do desaparecimento."
    },
    {
      title: "O colar da suíte 12",
      setting: "Hotel Mirante · 23h",
      story: "Um colar de família sumiu de um cofre durante a festa do hotel. A suíte estava trancada e quatro funcionários tinham acesso à área.",
      suspects: [
        { name: "Lara", role: "Recepcionista", alibi: "Disse que ficou no balcão atendendo hóspedes." },
        { name: "Marcos", role: "Mensageiro", alibi: "Afirmou que entregou toalhas no décimo andar às 22h40." },
        { name: "Sofia", role: "Governanta", alibi: "Disse que não entrou na suíte naquela noite." },
        { name: "Theo", role: "Técnico", alibi: "Afirmou que estava no subsolo verificando o elevador." }
      ],
      clues: [
        "O cofre não foi arrombado: ele foi aberto com o código temporário de serviço.",
        "O sistema registra que o código temporário foi solicitado no terminal da governança às 22h51.",
        "A escala mostra que apenas Sofia estava responsável pela governança naquele horário, e ela negou ter entrado no sistema."
      ],
      culprit: "Sofia",
      explanation: "O código foi solicitado no terminal sob responsabilidade de Sofia. A negativa dela contradiz o registro de acesso."
    },
    {
      title: "O manuscrito rasurado",
      setting: "Biblioteca Municipal · 18h",
      story: "A página final de um manuscrito histórico foi arrancada pouco antes de uma exposição. O arquivo estava fechado ao público, mas quatro pessoas tinham autorização para entrar.",
      suspects: [
        { name: "Dora", role: "Bibliotecária", alibi: "Disse que catalogava livros no balcão principal." },
        { name: "Ícaro", role: "Estagiário", alibi: "Afirmou que digitalizava documentos na sala ao lado." },
        { name: "Marta", role: "Restauradora", alibi: "Disse que não tocou no manuscrito e que o estojo de instrumentos permaneceu trancado." },
        { name: "Vítor", role: "Pesquisador", alibi: "Afirmou que saiu da biblioteca às 17h30." }
      ],
      clues: [
        "A página foi cortada com um bisturi de restauração, não com tesoura ou faca comum.",
        "O estojo de instrumentos de Marta foi encontrado aberto, e o bisturi número 4 estava faltando.",
        "O registro da porta mostra que o laboratório de restauração foi aberto com o cartão de Marta às 17h48, embora ela tenha dito que não saiu de lá."
      ],
      culprit: "Marta",
      explanation: "O instrumento usado pertence ao estojo de Marta e o cartão dela abriu o laboratório no horário do desaparecimento."
    },
    {
      title: "O apagão do aquário",
      setting: "Aquário Oceânico · 20h15",
      story: "Durante um apagão de quatro minutos, uma peça rara da exposição desapareceu. O gerador reserva deveria ter mantido as câmeras ligadas, mas o corredor ficou sem gravação.",
      suspects: [
        { name: "André", role: "Biólogo", alibi: "Disse que estava alimentando os animais no tanque principal." },
        { name: "Bianca", role: "Guia", alibi: "Afirmou que acompanhava o último grupo na saída." },
        { name: "Dênis", role: "Eletricista", alibi: "Disse que o gerador falhou sozinho e que não tocou no painel." },
        { name: "Elisa", role: "Segurança", alibi: "Afirmou que permaneceu na sala de monitoramento." }
      ],
      clues: [
        "O gerador não apresentou defeito: o interruptor de transferência foi desligado manualmente.",
        "O painel exige uma chave técnica guardada no armário de manutenção.",
        "A chave foi encontrada no bolso do uniforme de Dênis, que havia afirmado não ter tocado no painel."
      ],
      culprit: "Dênis",
      explanation: "O apagão foi provocado manualmente. A chave do painel estava com Dênis, contradizendo diretamente seu depoimento."
    }
  ];

  const state = { players: [], match: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  let overlay = null;

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function show(html) {
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "detective-game-overlay";
      overlay.className = "sub-screen impostor-overlay hidden";
      document.body.append(overlay);
    }
    ["#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#impostor-overlay",
      "#sync-game-overlay", "#mime-game-overlay"].forEach((selector) => {
      const el = $(selector);
      if (el) el.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner impostor-stage">' + html + '</div>';
    if ($("#ranking-open")) $("#ranking-open").classList.add("hidden");
    overlay.querySelectorAll("[data-detective-action]").forEach((button) =>
      button.addEventListener("click", handleAction)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function home() {
    state.match = null;
    state.players = [];
    if (overlay) overlay.classList.add("hidden");
    ["#setup-screen", "#lobby-screen", "#ranking-screen", "#impostor-overlay",
      "#sync-game-overlay", "#mime-game-overlay"].forEach((selector) => {
      const el = $(selector);
      if (el) el.classList.add("hidden");
    });
    $("#app").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSetup() {
    show(
      '<button class="back-button" data-detective-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">DETETIVE · CONFIGURAÇÃO</p><h1>Quem vai investigar?</h1><p>Um caso será sorteado. Leiam as evidências, conversem e decidam juntos quem é o culpado.</p></div>' +
      '<div class="setup-panel">' +
        '<form id="detective-player-form"><label class="field-label" for="detective-player-name">Nome do participante</label><div class="add-player-row"><input id="detective-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required><button class="add-button" type="submit" aria-label="Adicionar">+</button></div></form>' +
        '<div class="player-list-heading"><span>INVESTIGADORES</span><b id="detective-player-count">0</b></div><ul id="detective-player-list" class="player-list"><li class="empty-players">Adicione pelo menos 3 investigadores.</li></ul>' +
        '<p id="detective-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="detective-start" data-detective-action="start" disabled>Receber o caso <span>→</span></button>' +
      '</div>'
    );
    $("#detective-player-form", overlay).addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#detective-player-list", overlay);
    if (!list) return;
    $("#detective-player-count", overlay).textContent = String(state.players.length);
    $("#detective-start", overlay).disabled = state.players.length < 3;
    if (!state.players.length) {
      list.innerHTML = '<li class="empty-players">Adicione pelo menos 3 investigadores.</li>';
      return;
    }
    list.innerHTML = "";
    state.players.forEach((name, index) => {
      const row = document.createElement("li");
      row.innerHTML = '<span class="player-number">' + String(index + 1).padStart(2, "0") +
        '</span><span></span><button class="remove-player" type="button" aria-label="Remover">×</button>';
      $("span:nth-child(2)", row).textContent = name;
      $("button", row).addEventListener("click", () => {
        state.players.splice(index, 1);
        renderPlayers();
      });
      list.append(row);
    });
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#detective-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((entry) => entry.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#detective-error", overlay).textContent = "Esse nome já está na lista.";
      return;
    }
    if (state.players.length >= 20) {
      $("#detective-error", overlay).textContent = "O limite é de 20 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#detective-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function startCase() {
    const selected = cases[Math.floor(Math.random() * cases.length)];
    state.match = {
      case: selected,
      voteOrder: shuffle(state.players.map((_, index) => index)),
      voteIndex: 0,
      selectedVote: null,
      votes: Object.create(null),
      skips: 0
    };
    renderBriefing();
  }

  function renderBriefing() {
    const c = state.match.case;
    const suspects = c.suspects.map((suspect, index) =>
      '<div class="suspect-card"><div class="suspect-number">' + String(index + 1).padStart(2, "0") +
      '</div><div><strong>' + escapeHTML(suspect.name) + '</strong><small>' + escapeHTML(suspect.role) +
      '</small><p>' + escapeHTML(suspect.alibi) + '</p></div></div>'
    ).join("");
    const clues = c.clues.map((clue, index) =>
      '<div class="clue-card"><span>PISTA ' + (index + 1) + '</span><p>' + escapeHTML(clue) + '</p></div>'
    ).join("");
    show(
      '<div class="game-progress"><span>CASO ABERTO</span><b>INVESTIGAÇÃO</b></div>' +
      '<div class="game-heading"><p class="eyebrow">' + escapeHTML(c.setting) + '</p><h1>' + escapeHTML(c.title) + '</h1><p>' + escapeHTML(c.story) + '</p></div>' +
      '<div class="detective-section"><div class="result-section-title">SUSPEITOS E DEPOIMENTOS</div>' + suspects + '</div>' +
      '<div class="detective-section"><div class="result-section-title">EVIDÊNCIAS ENCONTRADAS</div>' + clues + '</div>' +
      '<div class="next-step-note"><span>⌕</span><div><strong>Hora de montar a teoria.</strong><p>Leiam tudo, discutam os álibis e decidam quem teve a oportunidade e mentiu.</p></div></div>' +
      '<button class="primary-button full-button" data-detective-action="begin-vote">Acusar um suspeito <span>→</span></button>'
    );
  }

  function renderVoteHandoff() {
    const m = state.match;
    const name = state.players[m.voteOrder[m.voteIndex]];
    show(
      '<div class="game-progress"><span>ACUSAÇÃO</span><b>' + (m.voteIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VOTO INDIVIDUAL E SECRETO</p><h1>Passe para <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>Somente essa pessoa deve registrar seu palpite. Os votos anteriores ficam escondidos.</p></div>' +
      '<div class="privacy-card"><div class="privacy-icon">⌕</div><strong>Quem você acusa?</strong><p>Escolha com base nas evidências. Também é possível se abster.</p><button class="primary-button full-button" data-detective-action="open-vote">Estou com o celular <span>→</span></button></div>'
    );
  }

  function renderVote() {
    const m = state.match;
    const voterIndex = m.voteOrder[m.voteIndex];
    const voter = state.players[voterIndex];
    m.selectedVote = null;
    const options = m.case.suspects.map((suspect, index) =>
      '<button class="vote-option" type="button" data-suspect="' + index + '"><span class="vote-avatar">' +
      escapeHTML(suspect.name.charAt(0)) + '</span><span>' + escapeHTML(suspect.name) +
      '<small class="vote-role">' + escapeHTML(suspect.role) + '</small></span><i>○</i></button>'
    ).join("");
    show(
      '<div class="game-progress"><span>ACUSAÇÃO SECRETA</span><b>' + (m.voteIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">SEU PALPITE</p><h1>Quem é o <span class="game-gradient">culpado?</span></h1><p>' + escapeHTML(voter) + ', escolha um suspeito ou pule seu voto.</p></div>' +
      '<div class="vote-list">' + options + '</div>' +
      '<button class="vote-skip" type="button" data-suspect-skip>↷ Abster meu voto</button>' +
      '<button class="primary-button full-button" id="detective-confirm" data-detective-action="confirm-vote" disabled>Confirmar acusação <span>→</span></button>'
    );
    overlay.querySelectorAll("[data-suspect]").forEach((button) => {
      button.addEventListener("click", () => {
        m.selectedVote = Number(button.dataset.suspect);
        overlay.querySelectorAll("[data-suspect]").forEach((option) => {
          option.classList.toggle("selected", option === button);
          $("i", option).textContent = option === button ? "●" : "○";
        });
        $("[data-suspect-skip]", overlay).classList.remove("selected");
        $("#detective-confirm", overlay).disabled = false;
      });
    });
    $("[data-suspect-skip]", overlay).addEventListener("click", (event) => {
      m.selectedVote = "skip";
      overlay.querySelectorAll("[data-suspect]").forEach((option) => {
        option.classList.remove("selected");
        $("i", option).textContent = "○";
      });
      event.currentTarget.classList.add("selected");
      $("#detective-confirm", overlay).disabled = false;
    });
  }

  function finishCase() {
    const m = state.match;
    const counts = m.case.suspects.map((_, index) => Number(m.votes[index] || 0));
    const highest = Math.max(0, ...counts);
    const leaders = highest > 0 ? counts.map((votes, index) => ({ votes, index })).filter((entry) => entry.votes === highest) : [];
    const noVerdict = m.skips > highest || leaders.length !== 1;
    const selected = noVerdict ? null : leaders[0].index;
    const correct = selected !== null && m.case.suspects[selected].name === m.case.culprit;
    if (correct) {
      const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
      state.players.forEach((name) => { scores[name] = (scores[name] || 0) + 1; });
    }
    const rows = m.case.suspects.map((suspect, index) =>
      '<div class="result-vote-row"><span>' + escapeHTML(suspect.name) + '</span><strong>' +
      Number(m.votes[index] || 0) + (Number(m.votes[index] || 0) === 1 ? " voto" : " votos") + '</strong></div>'
    ).join("") + '<div class="result-vote-row abstention-row"><span>Abstenções</span><strong>' + m.skips + '</strong></div>';
    show(
      '<div class="game-progress"><span>CASO ENCERRADO</span><b>VEREDITO</b></div>' +
      '<div class="result-hero ' + (correct ? "result-group" : "result-draw") + '"><p class="eyebrow">' +
      (correct ? "CASO SOLUCIONADO" : "INVESTIGAÇÃO CONCLUÍDA") + '</p><div class="result-symbol">' + (correct ? "✦" : "⌕") +
      '</div><h1>' + (correct ? "Vocês acertaram!" : "O caso ficou sem solução.") + '</h1><p>' +
      (correct ? "A equipe identificou o culpado corretamente." :
        (noVerdict ? "Não houve uma acusação única: empate ou abstenções demais." : "A acusação majoritária estava errada. O culpado escapou.")) + '</p></div>' +
      '<div class="result-word"><small>O CULPADO ERA</small><strong>' + escapeHTML(m.case.culprit) + '</strong><span>' + escapeHTML(m.case.explanation) + '</span></div>' +
      '<div class="result-section"><div class="result-section-title">CONTAGEM DAS ACUSAÇÕES</div><div class="result-votes">' + rows + '</div></div>' +
      '<button class="primary-button full-button" data-detective-action="rematch">Investigar outro caso <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-detective-action="home">Voltar ao início</button>'
    );
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.detectiveAction;
    const m = state.match;
    if (action === "home") home();
    else if (action === "start") startCase();
    else if (action === "begin-vote") {
      m.voteIndex = 0;
      renderVoteHandoff();
    } else if (action === "open-vote") renderVote();
    else if (action === "confirm-vote") {
      if (m.selectedVote === null) return;
      if (m.selectedVote === "skip") m.skips += 1;
      else m.votes[m.selectedVote] = (m.votes[m.selectedVote] || 0) + 1;
      m.voteIndex += 1;
      if (m.voteIndex >= m.voteOrder.length) finishCase();
      else renderVoteHandoff();
    } else if (action === "rematch") startCase();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-game="detective"]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    state.players = [];
    state.match = null;
    renderSetup();
  }, true);
})();