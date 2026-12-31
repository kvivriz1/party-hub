(() => {
  "use strict";

  const packs = {
    comida: ["Pizza", "Sushi", "Coxinha", "Lasanha", "Hambúrguer", "Açaí", "Pipoca", "Feijoada", "Brigadeiro", "Pastel", "Churrasco", "Panqueca", "Tapioca", "Sorvete", "Pão de queijo"],
    animais: ["Capivara", "Pinguim", "Girafa", "Polvo", "Morcego", "Golfinho", "Canguru", "Coruja", "Jacaré", "Tubarão", "Panda", "Camaleão", "Lontra", "Lobo", "Flamingo"],
    lugares: ["Praia", "Aeroporto", "Hospital", "Shopping", "Escola", "Cinema", "Parque de diversões", "Biblioteca", "Estádio", "Museu", "Academia", "Restaurante", "Fazenda", "Delegacia", "Hotel"],
    objetos: ["Guarda-chuva", "Controle remoto", "Liquidificador", "Skate", "Relógio", "Mochila", "Fone de ouvido", "Lanterna", "Tesoura", "Câmera", "Ventilador", "Chave", "Óculos", "Travesseiro", "Carregador"],
    personagens: ["Batman", "Homem-Aranha", "Shrek", "Mario", "Goku", "Darth Vader", "Harry Potter", "Barbie", "Homer Simpson", "Bob Esponja", "Mickey", "Naruto", "Elsa", "Coringa", "Pikachu"],
    profissoes: ["Bombeiro", "Chef de cozinha", "Detetive", "Astronauta", "Professor", "Piloto", "Veterinário", "Mágico", "Programador", "Mecânico", "Jornalista", "Arquiteto", "Enfermeiro", "Fotógrafo", "Padeiro"],
    tecnologia: ["Smartphone", "Notebook", "Teclado", "Mouse", "Videogame", "Drone", "Impressora", "Smartwatch", "Fone Bluetooth", "Roteador", "Tablet", "Câmera digital", "Console", "Pendrive", "Robô"],
    transportes: ["Bicicleta", "Ônibus", "Metrô", "Trem", "Avião", "Helicóptero", "Barco", "Patinete", "Caminhão", "Trator", "Submarino", "Carro", "Moto", "Navio", "Balão"],
    esportes: ["Futebol", "Basquete", "Vôlei", "Tênis", "Skate", "Natação", "Surfe", "Boxe", "Judô", "Fórmula 1", "Ciclismo", "Handebol", "Atletismo", "Escalada", "Ginástica"],
    filmesSeries: ["Titanic", "Matrix", "Stranger Things", "Breaking Bad", "Friends", "The Office", "Avatar", "Jurassic Park", "The Last of Us", "Round 6", "Toy Story", "Divertida Mente", "Interestelar", "Wandinha", "La Casa de Papel"],
    jogos: ["Minecraft", "Roblox", "Fortnite", "GTA V", "The Sims", "Mario Kart", "Pokémon", "Free Fire", "The Legend of Zelda", "God of War", "Among Us", "Stardew Valley", "EA Sports FC", "Brawl Stars", "Clash Royale"],
    musica: ["Violão", "Guitarra", "Bateria", "Piano", "Flauta", "Saxofone", "Microfone", "DJ", "Ópera", "Rock", "Samba", "Funk", "Rap", "Pagode", "Karaokê"],
    natureza: ["Vulcão", "Cachoeira", "Floresta", "Deserto", "Geleira", "Arco-íris", "Tempestade", "Oceano", "Caverna", "Aurora boreal", "Terremoto", "Tornado", "Ilha", "Montanha", "Pantanal"],
    marcas: ["Nike", "Adidas", "Apple", "Samsung", "Coca-Cola", "McDonald's", "LEGO", "Netflix", "Nintendo", "PlayStation", "Xbox", "Google", "Disney", "IKEA", "Puma"],
    roupas: ["Camiseta", "Calça jeans", "Moletom", "Tênis", "Chinelo", "Boné", "Jaqueta", "Vestido", "Meias", "Gravata", "Pijama", "Uniforme", "Cachecol", "Luvas", "Óculos de sol"],
    escola: ["Lousa", "Mochila", "Caderno", "Prova", "Estojo", "Lápis", "Borracha", "Recreio", "Professor", "Biblioteca", "Calculadora", "Régua", "Cola", "Tesoura", "Uniforme"]
  };

  const categoryNames = {
    all: "Variada", comida: "Comida", animais: "Animais", lugares: "Lugares",
    objetos: "Objetos", personagens: "Personagens", profissoes: "Profissões",
    tecnologia: "Tecnologia", transportes: "Transportes", esportes: "Esportes",
    filmesSeries: "Filmes e séries", jogos: "Jogos", musica: "Música",
    natureza: "Natureza", marcas: "Marcas", roupas: "Roupas", escola: "Escola",
    custom: "Personalizada"
  };


  const normalizeWord = (word) => String(word).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
  const associationMap = {
    "pizza":"Orégano","sushi":"Wasabi","coxinha":"Catupiry","lasanha":"Molho de tomate","hamburguer":"Ketchup","acai":"Granola","pipoca":"Cinema","feijoada":"Couve","brigadeiro":"Chocolate","pastel":"Feira","churrasco":"Carvão","panqueca":"Mel","tapioca":"Coco","sorvete":"Casquinha","pao de queijo":"Café",
    "capivara":"Rio","pinguim":"Gelo","girafa":"Pescoço","polvo":"Tentáculos","morcego":"Caverna","golfinho":"Mar","canguru":"Bolsa","coruja":"Noite","jacare":"Pântano","tubarao":"Dentes","panda":"Bambu","camaleao":"Camuflagem","lontra":"Pedras","lobo":"Alcateia","flamingo":"Uma perna",
    "praia":"Areia","aeroporto":"Embarque","hospital":"Plantão","shopping":"Vitrine","escola":"Recreio","cinema":"Pipoca","parque de diversoes":"Montanha-russa","biblioteca":"Silêncio","estadio":"Torcida","museu":"Relíquia","academia":"Halteres","restaurante":"Cardápio","fazenda":"Celeiro","delegacia":"Distintivo","hotel":"Recepção",
    "guarda-chuva":"Chuva","controle remoto":"Pilhas","liquidificador":"Vitamina","skate":"Manobra","relogio":"Ponteiro","mochila":"Zíper","fone de ouvido":"Playlist","lanterna":"Escuridão","tesoura":"Papel","camera":"Fotografia","ventilador":"Hélice","chave":"Fechadura","oculos":"Lentes","travesseiro":"Sono","carregador":"Bateria",
    "batman":"Gotham","homem-aranha":"Teia","shrek":"Pântano","mario":"Cogumelo","goku":"Dragon Ball","darth vader":"Sabre de luz","harry potter":"Hogwarts","barbie":"Ken","homer simpson":"Donuts","bob esponja":"Abacaxi","mickey":"Disney","naruto":"Konoha","elsa":"Gelo","coringa":"Gotham","pikachu":"Choque",
    "bombeiro":"Mangueira","chef de cozinha":"Faca","detetive":"Lupa","astronauta":"Gravidade","professor":"Lousa","piloto":"Cabine","veterinario":"Clínica","magico":"Cartola","programador":"Código","mecanico":"Oficina","jornalista":"Manchete","arquiteto":"Planta","enfermeiro":"Termômetro","fotografo":"Flash","padeiro":"Fermento",
    "smartphone":"Aplicativo","notebook":"Trackpad","teclado":"Atalho","mouse":"Cursor","videogame":"Controle","drone":"Hélice","impressora":"Cartucho","smartwatch":"Pulso","fone bluetooth":"Pareamento","roteador":"Wi-Fi","tablet":"Tela sensível","camera digital":"Zoom","console":"Partida","pendrive":"USB","robo":"Circuito",
    "bicicleta":"Pedal","onibus":"Ponto","metro":"Estação","trem":"Trilho","aviao":"Asa","helicoptero":"Rotor","barco":"Âncora","patinete":"Guidão","caminhao":"Carga","trator":"Plantação","submarino":"Periscópio","carro":"Volante","moto":"Capacete","navio":"Porto","balao":"Ar quente",
    "futebol":"Gol","basquete":"Cesta","volei":"Rede","tenis":"Raquete","natacao":"Piscina","surfe":"Prancha","boxe":"Ringue","judo":"Tatame","formula 1":"Pit stop","ciclismo":"Pelotão","handebol":"Arremesso","atletismo":"Pista","escalada":"Mosquetão","ginastica":"Trave",
    "titanic":"Iceberg","matrix":"Pílula vermelha","stranger things":"Mundo invertido","breaking bad":"Química","friends":"Café","the office":"Escritório","avatar":"Pandora","jurassic park":"Dinossauro","the last of us":"Fungo","round 6":"Boneca","toy story":"Brinquedo","divertida mente":"Emoções","interestelar":"Buraco negro","wandinha":"Mãozinha","la casa de papel":"Dalí",
    "minecraft":"Blocos","roblox":"Obby","fortnite":"Construção","gta v":"Los Santos","the sims":"Simoleon","mario kart":"Casco","pokemon":"Pokébola","free fire":"Booyah","the legend of zelda":"Hyrule","god of war":"Kratos","among us":"Sabotagem","stardew valley":"Fazendinha","ea sports fc":"Cartão vermelho","brawl stars":"Gemas","clash royale":"Arena",
    "violao":"Cordas","guitarra":"Amplificador","bateria":"Baqueta","piano":"Teclas","flauta":"Sopro","saxofone":"Jazz","microfone":"Voz","dj":"Mixagem","opera":"Palco","rock":"Guitarra","samba":"Pandeiro","funk":"Batida","rap":"Rima","pagode":"Cavaquinho","karaoke":"Letra",
    "vulcao":"Lava","cachoeira":"Queda d'água","floresta":"Árvore","deserto":"Oásis","geleira":"Iceberg","arco-iris":"Cores","tempestade":"Trovão","oceano":"Maré","caverna":"Estalactite","aurora boreal":"Polo","terremoto":"Abalo","tornado":"Redemoinho","ilha":"Arquipélago","montanha":"Escalada","pantanal":"Jacaré",
    "nike":"Swoosh","adidas":"Três listras","apple":"iPhone","samsung":"Galaxy","coca-cola":"Refrigerante","mcdonald's":"McLanche Feliz","lego":"Peças","netflix":"Streaming","nintendo":"Mario","playstation":"DualSense","xbox":"Game Pass","google":"Busca","disney":"Castelo","ikea":"Móveis","puma":"Felino",
    "camiseta":"Estampa","calca jeans":"Denim","moletom":"Capuz","tenis":"Cadarço","chinelo":"Praia","bone":"Aba","jaqueta":"Zíper","vestido":"Saia","meias":"Par","gravata":"Terno","pijama":"Dormir","uniforme":"Equipe","cachecol":"Inverno","luvas":"Dedos","oculos de sol":"Lente escura",
    "lousa":"Giz","caderno":"Anotações","prova":"Questão","estojo":"Canetas","lapis":"Grafite","borracha":"Apagar","recreio":"Intervalo","calculadora":"Conta","regua":"Centímetros","cola":"Papel","tesoura":"Recorte"
  };
  const associationFor = (word) => associationMap[normalizeWord(word)] || "";

  const state = {
    players: [],
    category: "all",
    customWords: "",
    impostorCount: 1,
    knowTeammates: false,
    eventsEnabled: true,
    match: null
  };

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

  function showOverlay(html) {
    if (window.partyHubGameUI) window.partyHubGameUI.hideOverlays("impostor-overlay");
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "impostor-overlay";
      overlay.className = "sub-screen impostor-overlay hidden";
      overlay.setAttribute("aria-live", "polite");
      document.body.append(overlay);
    }
    ["#app", "#setup-screen", "#lobby-screen", "#ranking-screen", "#battleship-game-overlay"].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner impostor-stage">' + html + '</div>';
    const rankingButton = $("#ranking-open");
    if (rankingButton) rankingButton.classList.add("hidden");
    const rulesButton = $("#rules-open");
    if (rulesButton) rulesButton.classList.add("hidden");
    overlay.querySelectorAll("[data-imp-action]").forEach((button) => {
      button.addEventListener("click", handleAction);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHome() {
    state.match = null;
    state.players = [];
    if (window.partyHubGameUI) {
      window.partyHubGameUI.home();
      return;
    }
    if (overlay) overlay.classList.add("hidden");
    ["#setup-screen", "#lobby-screen", "#ranking-screen", "#battleship-game-overlay"].forEach((selector) => {
      const element = $(selector);
      if (element) element.classList.add("hidden");
    });
    $("#app").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    $("#rules-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateImpostorCountOptions() {
    const select = $("#imp-amount", overlay);
    if (!select) return;
    const maximum = state.knowTeammates
      ? Math.max(1, Math.floor((state.players.length - 1) / 2))
      : Math.max(1, Math.min(4, state.players.length - 1));
    const selected = Math.min(state.impostorCount, maximum);
    select.innerHTML = "";
    for (let amount = 1; amount <= maximum; amount += 1) {
      const option = document.createElement("option");
      option.value = String(amount);
      option.textContent = amount === 1 ? "1 impostor" : amount + " impostores";
      select.append(option);
    }
    select.value = String(selected);
    state.impostorCount = selected;
  }

  function renderSetup() {
    const categories = [
      ["all", "Todas as categorias"], ["comida", "Comida"], ["animais", "Animais"],
      ["lugares", "Lugares"], ["objetos", "Objetos"], ["personagens", "Personagens"],
      ["profissoes", "Profissões"], ["tecnologia", "Tecnologia"], ["transportes", "Transportes"],
      ["esportes", "Esportes"], ["filmesSeries", "Filmes e séries"], ["jogos", "Jogos"],
      ["musica", "Música"], ["natureza", "Natureza"], ["marcas", "Marcas"],
      ["roupas", "Roupas"], ["escola", "Escola"], ["custom", "Lista personalizada"]
    ];
    const categoryOptions = categories.map(([value, label]) =>
      '<option value="' + value + '">' + label + '</option>'
    ).join("");

    showOverlay(
      '<button class="back-button" data-imp-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">IMPOSTOR · CONFIGURAÇÃO</p><h1>Quem vai jogar?</h1><p>Adicione a galera e defina as regras. Os nomes não serão salvos.</p></div>' +
      '<div class="setup-panel">' +
        '<div class="impostor-settings-block"><div class="settings-title"><span>⚙</span><div><strong>Regras da rodada</strong><small>PERSONALIZE A PARTIDA</small></div></div>' +
          '<label class="field-label" for="imp-category">Categoria da palavra</label>' +
          '<select class="settings-select" id="imp-category">' + categoryOptions + '</select>' +
          '<div id="imp-custom-wrap" class="custom-words-wrap hidden"><label class="field-label" for="imp-custom">Suas palavras</label><textarea id="imp-custom" class="settings-textarea" rows="3" placeholder="Minecraft=Blocos, Praia=Areia&#10;Separe por vírgula ou linha."></textarea><small>Use o formato Palavra=Associação (uma por vírgula ou linha). Ex.: Minecraft=Blocos, Praia=Areia.</small></div>' +
          '<label class="field-label impostor-count-label" for="imp-amount">Quantidade de impostores</label><select class="settings-select" id="imp-amount"><option value="1">1 impostor</option></select>' +
          '<label class="field-label teammate-label" for="imp-know">Os impostores sabem quem são os outros?</label>' +
          '<select class="settings-select" id="imp-know"><option value="no">Não, cada um joga por conta própria</option><option value="yes">Sim, conhecem os aliados</option></select>' +
          '<p class="settings-hint" id="imp-know-hint">A partida só termina quando todos os impostores forem eliminados.</p>' +
          '<label class="field-label teammate-label" for="imp-events">Eventos surpresa</label>' +
          '<select class="settings-select" id="imp-events"><option value="yes">Ativados — 30% de chance por partida</option><option value="no">Desativados</option></select>' +
          '<p class="settings-hint">Quando um evento acontece, o jogo aplica o efeito sem anunciar qual foi sorteado.</p>' +
        '</div>' +
        '<form id="imp-player-form"><label class="field-label" for="imp-player-name">Nome do participante</label><div class="add-player-row"><input id="imp-player-name" maxlength="18" autocomplete="off" placeholder="Ex.: Ana" required><button type="submit" class="add-button" aria-label="Adicionar participante">+</button></div></form>' +
        '<div class="player-list-heading"><span>PARTICIPANTES</span><b id="imp-player-count">0</b></div><ul id="imp-player-list" class="player-list"><li class="empty-players">Adicione pelo menos 3 pessoas para começar.</li></ul>' +
        '<p class="privacy-note"><span>♢</span> Os nomes ficam somente nesta sessão. Nada de cadastro.</p>' +
        '<p id="imp-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="imp-start" data-imp-action="start" disabled>Distribuir papéis <span>→</span></button>' +
      '</div>', false
    );
    $("#imp-category", overlay).value = state.category;
    $("#imp-custom", overlay).value = state.customWords;
    $("#imp-custom-wrap", overlay).classList.toggle("hidden", state.category !== "custom");
    $("#imp-know", overlay).value = state.knowTeammates ? "yes" : "no";
    $("#imp-events", overlay).value = state.eventsEnabled ? "yes" : "no";
    $("#imp-category", overlay).addEventListener("change", (event) => {
      state.category = event.target.value;
      $("#imp-custom-wrap", overlay).classList.toggle("hidden", state.category !== "custom");
    });
    $("#imp-custom", overlay).addEventListener("input", (event) => { state.customWords = event.target.value; });
    $("#imp-amount", overlay).addEventListener("change", (event) => { state.impostorCount = Number(event.target.value); });
    $("#imp-know", overlay).addEventListener("change", (event) => {
      state.knowTeammates = event.target.value === "yes";
      $("#imp-know-hint", overlay).textContent = state.knowTeammates
        ? "Os impostores conhecem os aliados. Eles vencem quando sua quantidade alcança a de jogadores normais restantes."
        : "A partida só termina quando todos os impostores forem eliminados.";
      updateImpostorCountOptions();
    });
    $("#imp-events", overlay).addEventListener("change", (event) => {
      state.eventsEnabled = event.target.value === "yes";
    });
    $("#imp-player-form", overlay).addEventListener("submit", addPlayer);
    updateImpostorCountOptions();
    renderPlayers();
  }

  function renderPlayers() {
    const list = $("#imp-player-list", overlay);
    const count = $("#imp-player-count", overlay);
    const start = $("#imp-start", overlay);
    if (!list || !count || !start) return;
    count.textContent = String(state.players.length);
    start.disabled = state.players.length < 3;
    if (!state.players.length) {
      list.innerHTML = '<li class="empty-players">Adicione pelo menos 3 pessoas para começar.</li>';
    } else {
      list.innerHTML = "";
      state.players.forEach((name, index) => {
        const item = document.createElement("li");
        item.innerHTML = '<span class="player-number">' + String(index + 1).padStart(2, "0") + '</span><span></span><button class="remove-player" type="button" aria-label="Remover participante">×</button>';
        $("span:nth-child(2)", item).textContent = name;
        $("button", item).addEventListener("click", () => {
          state.players.splice(index, 1);
          renderPlayers();
        });
        list.append(item);
      });
    }
    updateImpostorCountOptions();
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#imp-player-name", overlay);
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (state.players.some((player) => player.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      $("#imp-error", overlay).textContent = "Esse nome já está na lista.";
      input.focus();
      return;
    }
    if (state.players.length >= 20) {
      $("#imp-error", overlay).textContent = "O limite desta sala é de 20 participantes.";
      return;
    }
    state.players.push(name);
    input.value = "";
    $("#imp-error", overlay).textContent = "";
    renderPlayers();
    input.focus();
  }

  function getWordPool() {
    if (state.category === "custom") {
      return state.customWords.split(/[,\n;]+/).map((entry) => {
        const pair = entry.split(/->|=/);
        return { word: (pair[0] || "").trim(), association: (pair[1] || "").trim() };
      }).filter((entry) => entry.word);
    }
    const words = state.category === "all" ? Object.values(packs).flat() : (packs[state.category] || []);
    return words.map((word) => ({ word, association: associationFor(word) }));
  }

  function chooseEvent(pool) {
    if (!state.eventsEnabled || Math.random() >= 0.30) return null;
    const choices = ["all_impostors", "false_association"];
    if (pool.length >= 2) choices.push("different_word");
    const extraCount = state.impostorCount + 1;
    const extraLeavesMoreNormals = extraCount < state.players.length - extraCount;
    const extraAllowed = extraCount < state.players.length - 1 &&
      (!state.knowTeammates || extraLeavesMoreNormals);
    if (extraAllowed) choices.push("extra_impostor");
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function startMatch() {
    const pool = getWordPool();
    if (!pool.length) {
      $("#imp-error", overlay).textContent = "Adicione pelo menos uma palavra à lista personalizada.";
      return;
    }
    if (state.category === "custom" && pool.some((entry) => !entry.association)) {
      $("#imp-error", overlay).textContent = "Na lista personalizada, use o formato Palavra=Associação em cada item. Ex.: Minecraft=Blocos.";
      return;
    }
    if (pool.some((entry) => !entry.association)) {
      $("#imp-error", overlay).textContent = "Há uma palavra sem associação cadastrada. Escolha outra categoria ou complete a associação.";
      return;
    }
    if (state.category === "custom" && pool.length < 2 && state.eventsEnabled) {
      $("#imp-error", overlay).textContent = "Adicione pelo menos duas palavras personalizadas ou desative os eventos surpresa.";
      return;
    }

    const selectedEntry = pool[Math.floor(Math.random() * pool.length)];
    const word = selectedEntry.word;
    let association = selectedEntry.association;
    const event = chooseEvent(pool);
    if (event === "false_association") {
      const decoys = pool.filter((entry) => entry.word !== word && entry.association !== association);
      const fallbackDecoys = pool.filter((entry) => entry.word !== word);
      const availableDecoys = decoys.length ? decoys : fallbackDecoys;
      if (availableDecoys.length) {
        const decoy = availableDecoys[Math.floor(Math.random() * availableDecoys.length)];
        association = decoy.association;
      }
    }
    let impostorCount = state.impostorCount;
    if (event === "extra_impostor") impostorCount += 1;
    const impostorIds = event === "all_impostors"
      ? new Set(state.players.map((_, index) => index))
      : new Set(shuffle(state.players.map((_, index) => index)).slice(0, impostorCount));

    let undercoverIndex = null;
    let undercoverWord = null;
    if (event === "different_word") {
      const normals = state.players.map((_, index) => index).filter((index) => !impostorIds.has(index));
      if (normals.length) {
        undercoverIndex = normals[Math.floor(Math.random() * normals.length)];
        const alternatives = pool.filter((candidate) => candidate.word !== word);
        undercoverWord = alternatives[Math.floor(Math.random() * alternatives.length)].word;
      }
    }

    state.match = {
      word,
      category: categoryNames[state.category],
      association,
      impostorIds,
      knowTeammates: state.knowTeammates,
      event,
      allImpostorsEvent: event === "all_impostors",
      
      undercoverIndex,
      undercoverWord,
      alive: state.players.map((_, index) => index),
      roleOrder: shuffle(state.players.map((_, index) => index)),
      roleIndex: 0,
      round: 1,
      hintOrder: [],
      hintIndex: 0,
      voteOrder: [],
      voteIndex: 0,
      selectedVote: null,
      votes: Object.create(null),
      skips: 0,
      roundParticipants: [],
      history: [],
      scored: false,
      result: null,
      specialLoser: null,
      specialNoWinnerReason: ""
    };
    renderRoleHandoff();
  }

  function renderRoleHandoff() {
    const m = state.match;
    const name = state.players[m.roleOrder[m.roleIndex]];
    showOverlay(
      '<div class="game-progress"><span>REVELAÇÃO DE PAPÉIS</span><b>' + (m.roleIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">MODO SIGILO ATIVADO</p><h1>É sua vez, <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>Pegue o celular. Ninguém além de você deve olhar para a tela.</p></div>' +
      '<div class="privacy-card"><div class="privacy-icon">⌑</div><strong>Não deixe ninguém ver seu papel.</strong><p>Quando estiver a sós com a tela, toque para revelar sua identidade.</p><button class="primary-button full-button" data-imp-action="reveal">Revelar meu papel <span>◉</span></button></div>' +
      '<p class="game-footnote">O papel fica escondido até você tocar no botão.</p>'
    );
  }

  function renderRoleReveal() {
    const m = state.match;
    const index = m.roleOrder[m.roleIndex];
    const name = state.players[index];
    const impostor = m.impostorIds.has(index);
    let role;
    if (impostor) {
      const allies = Array.from(m.impostorIds).filter((id) => id !== index).map((id) => state.players[id]);
      const alliesHTML = m.knowTeammates && !m.allImpostorsEvent
        ? '<div class="allies-card"><small>SEUS ALIADOS</small><strong>' + (allies.length ? allies.map(escapeHTML).join(", ") : "Você é o único impostor.") + '</strong></div>'
        : "";
      const associationHTML = '<div class="association-card"><small>PALAVRA RELACIONADA</small><strong>' + escapeHTML(m.association) + '</strong><span>Esta palavra tem uma conexão com a palavra secreta.</span></div>';
      const description = "Você não conhece a palavra secreta. Use esta associação para tentar deduzir o que os outros sabem e disfarçar suas dicas.";
      role = '<div class="role-symbol impostor-symbol">☻</div><p class="role-label">SEU PAPEL</p><h2 class="role-title impostor-title">Você é o impostor.</h2><p class="role-description">' + description + '</p>' + associationHTML + alliesHTML;
    } else {
      const personalWord = index === m.undercoverIndex ? m.undercoverWord : m.word;
      role = '<div class="role-symbol civilian-symbol">✦</div><p class="role-label">SEU PAPEL</p><h2 class="role-title civilian-title">Você não é o impostor.</h2><p class="role-description">Memorize a palavra e dê uma dica que ajude o grupo, mas não entregue tudo de bandeja.</p><div class="secret-word"><small>PALAVRA SECRETA</small><strong>' + escapeHTML(personalWord) + '</strong></div>';
    }
    showOverlay(
      '<div class="game-progress"><span>REVELAÇÃO DE PAPÉIS</span><b>' + (m.roleIndex + 1) + ' / ' + state.players.length + '</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">VISUALIZAÇÃO PRIVADA</p><h1>Seu papel, ' + escapeHTML(name) + '.</h1><p>Memorize sua informação. Não conte a ninguém.</p></div>' +
      '<div class="role-card ' + (impostor ? "role-impostor" : "role-civilian") + '">' + role + '</div>' +
      '<button class="primary-button full-button" data-imp-action="next-role">Esconder e passar o celular <span>→</span></button>' +
      '<p class="game-footnote">A próxima pessoa só deve revelar o papel quando estiver com o aparelho.</p>'
    );
  }

  function renderHintsIntro() {
    const m = state.match;
    m.hintOrder = shuffle(m.alive);
    m.hintIndex = 0;
    const intro = "Cada pessoa que continua na partida deve falar uma dica curta relacionada à palavra. Os eliminados não participam mais.";
    showOverlay(
      '<div class="game-progress"><span>FASE 02 · RODADA ' + m.round + '</span><b>' + m.alive.length + ' NA PARTIDA</b></div>' +
      '<div class="game-heading"><p class="eyebrow">TODO MUNDO NA RODA</p><h1>Hora das <span class="game-gradient">dicas.</span></h1><p>' + intro + '</p></div>' +
      '<div class="rule-card"><span>01</span><div><strong>Uma dica por pessoa</strong><p>Sigam a ordem aleatória que aparecer na tela.</p></div></div>' +
      '<div class="rule-card"><span>02</span><div><strong>Não entregue a palavra</strong><p>A dica não pode ser a palavra secreta nem o tema/categoria sorteado antes da partida.</p></div></div>' +
      '<div class="rule-card"><span>03</span><div><strong>Preste atenção</strong><p>As dicas ajudam a identificar quem está fingindo. Não vale simplesmente repetir o tema.</p></div></div>' +
      '<button class="primary-button full-button" data-imp-action="start-hints">Começar rodada de dicas <span>→</span></button>'
    );
  }

  function renderHintTurn() {
    const m = state.match;
    const name = state.players[m.hintOrder[m.hintIndex]];
    const last = m.hintIndex === m.hintOrder.length - 1;
    showOverlay(
      '<div class="game-progress"><span>FASE 02 · RODADA ' + m.round + '</span><b>' + (m.hintIndex + 1) + ' / ' + m.hintOrder.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VEZ DE FALAR</p><h1>Passe para <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>Dê uma dica em voz alta. Não escreva no celular e não use o tema/categoria sorteado nem a palavra secreta como dica.</p></div>' +
      '<div class="turn-card"><span class="turn-avatar">✦</span><strong>' + escapeHTML(name) + '</strong><small>É SUA VEZ DE DAR UMA DICA</small></div>' +
      '<button class="primary-button full-button" data-imp-action="' + (last ? "finish-hints" : "next-hint") + '">' + (last ? "Finalizar dicas e votar" : "Próximo jogador") + ' <span>→</span></button>' +
      '<p class="game-footnote">Todo mundo que continua na partida participa, inclusive os impostores.</p>'
    );
  }

  function beginVoting() {
    const m = state.match;
    m.roundParticipants = m.alive.slice();
    m.voteOrder = shuffle(m.alive);
    m.voteIndex = 0;
    m.votes = Object.create(null);
    m.skips = 0;
    m.selectedVote = null;
    renderVoteHandoff();
  }

  function renderVoteHandoff() {
    const m = state.match;
    const name = state.players[m.voteOrder[m.voteIndex]];
    showOverlay(
      '<div class="game-progress"><span>FASE 03 · RODADA ' + m.round + '</span><b>' + (m.voteIndex + 1) + ' / ' + m.voteOrder.length + '</b></div>' +
      '<div class="game-heading"><p class="eyebrow">VOTO INDIVIDUAL</p><h1>Passe para <span class="game-gradient">' + escapeHTML(name) + '.</span></h1><p>Somente essa pessoa deve registrar seu voto. Os votos anteriores não serão mostrados.</p></div>' +
      '<div class="privacy-card"><div class="privacy-icon">▣</div><strong>Não mostre sua escolha.</strong><p>Conversem antes, mas cada pessoa registra seu próprio voto ou escolhe se abster.</p><button class="primary-button full-button" data-imp-action="open-vote">Estou com o celular <span>→</span></button></div>'
    );
  }

  function renderVoteTurn() {
    const m = state.match;
    const voterIndex = m.voteOrder[m.voteIndex];
    const voter = state.players[voterIndex];
    m.selectedVote = null;
    const candidates = m.alive.map((index) => {
      if (index === voterIndex) return "";
      const name = state.players[index];
      return '<button class="vote-option" type="button" data-vote-target="' + index + '"><span class="vote-avatar">' + escapeHTML(name.charAt(0).toUpperCase()) + '</span><span>' + escapeHTML(name) + '</span><i>○</i></button>';
    }).join("");
    showOverlay(
      '<div class="game-progress"><span>VOTAÇÃO · RODADA ' + m.round + '</span><b>' + (m.voteIndex + 1) + ' / ' + m.voteOrder.length + '</b></div>' +
      '<div class="game-heading compact-heading"><p class="eyebrow">SEU VOTO</p><h1>Quem é o <span class="game-gradient">impostor?</span></h1><p>' + escapeHTML(voter) + ', escolha uma pessoa ou pule seu voto. Você não pode votar em si mesmo.</p></div>' +
      '<div class="vote-list">' + candidates + '</div>' +
      '<button class="vote-skip" type="button" data-vote-skip>↷ Pular meu voto nesta rodada</button>' +
      '<button class="primary-button full-button" id="imp-confirm-vote" data-imp-action="confirm-vote" disabled>Confirmar escolha <span>→</span></button>' +
      '<p class="game-footnote">Se os votos pulados superarem os votos do mais votado, ninguém será eliminado.</p>'
    );
    overlay.querySelectorAll("[data-vote-target]").forEach((button) => {
      button.addEventListener("click", () => {
        m.selectedVote = Number(button.dataset.voteTarget);
        overlay.querySelectorAll("[data-vote-target]").forEach((option) => {
          option.classList.toggle("selected", option === button);
          $("i", option).textContent = option === button ? "●" : "○";
        });
        $("[data-vote-skip]", overlay).classList.remove("selected");
        $("#imp-confirm-vote", overlay).disabled = false;
      });
    });
    $("[data-vote-skip]", overlay).addEventListener("click", (event) => {
      m.selectedVote = "skip";
      overlay.querySelectorAll("[data-vote-target]").forEach((option) => {
        option.classList.remove("selected");
        $("i", option).textContent = "○";
      });
      event.currentTarget.classList.add("selected");
      $("#imp-confirm-vote", overlay).disabled = false;
    });
  }

  function resolveRound() {
    const m = state.match;
    const tally = m.roundParticipants.map((index) => ({
      index,
      name: state.players[index],
      votes: Number(m.votes[index] || 0)
    }));
    const highest = Math.max(0, ...tally.map((entry) => entry.votes));
    const leaders = highest > 0 ? tally.filter((entry) => entry.votes === highest) : [];
    let eliminated = null;
    let noEliminationReason = "";

    if (m.skips > highest) {
      noEliminationReason = "Os votos pulados superaram os votos recebidos pelo mais votado. Ninguém foi eliminado.";
    } else if (leaders.length > 1) {
      noEliminationReason = "Empate na votação. Ninguém foi eliminado nesta rodada.";
    } else if (leaders.length === 0) {
      noEliminationReason = "Todos pularam o voto. Ninguém foi eliminado nesta rodada.";
    } else {
      const candidate = leaders[0].index;
      const remainingAfterVote = m.alive.filter((index) => index !== candidate);
      const impostorsAfterVote = remainingAfterVote.filter((index) => m.impostorIds.has(index));
      const normalsAfterVote = remainingAfterVote.filter((index) => !m.impostorIds.has(index));
      const wouldLeaveOnlyImpostors = !m.knowTeammates &&
        impostorsAfterVote.length > 0 && normalsAfterVote.length === 0;

      if (wouldLeaveOnlyImpostors) {
        noEliminationReason = "Ninguém foi eliminado: ainda precisa restar alguém normal na partida.";
      } else {
        eliminated = candidate;
        m.alive = remainingAfterVote;
      }
    }

    const record = {
      round: m.round,
      tally,
      skips: m.skips,
      highest,
      eliminated,
      eliminatedWasImpostor: eliminated !== null && m.impostorIds.has(eliminated),
      reason: noEliminationReason
    };
    m.history.push(record);

    if (m.allImpostorsEvent) {
      if (eliminated !== null) {
        m.specialLoser = eliminated;
        m.result = "all_impostors_loser";
      } else {
        m.specialNoWinnerReason = noEliminationReason || "A votação terminou sem um único mais votado.";
        m.result = "all_impostors_draw";
      }
      finishMatch();
      return;
    }

    const impostorsAlive = m.alive.filter((index) => m.impostorIds.has(index)).length;
    const normalsAlive = m.alive.filter((index) => !m.impostorIds.has(index)).length;

    if (impostorsAlive === 0) {
      m.result = "group";
      finishMatch();
    } else if (m.knowTeammates && impostorsAlive === normalsAlive) {
      m.result = "impostor";
      finishMatch();
    } else {
      renderRoundSummary(record);
    }
  }

  function renderRoundSummary(record) {
    const m = state.match;
    const eliminationHTML = record.eliminated === null
      ? '<div class="round-outcome no-elimination"><span>↻</span><strong>Ninguém foi eliminado.</strong><p>' + escapeHTML(record.reason) + '</p></div>'
      : '<div class="round-outcome ' + (record.eliminatedWasImpostor ? "impostor-out" : "normal-out") + '"><span>' + (record.eliminatedWasImpostor ? "✦" : "○") + '</span><strong>' + escapeHTML(state.players[record.eliminated]) + ' foi eliminado(a).</strong><p>' + (record.eliminatedWasImpostor ? "Era um impostor! Ainda restam " + m.alive.filter((index) => m.impostorIds.has(index)).length + "." : "Não era impostor. A partida continua.") + '</p></div>';
    const tallyHTML = record.tally.map((entry) =>
      '<div class="result-vote-row"><span>' + escapeHTML(entry.name) + '</span><strong>' + entry.votes + (entry.votes === 1 ? ' voto' : ' votos') + '</strong></div>'
    ).join("") + '<div class="result-vote-row abstention-row"><span>Votos pulados</span><strong>' + record.skips + (record.skips === 1 ? ' abstenção' : ' abstenções') + '</strong></div>';
    showOverlay(
      '<div class="game-progress"><span>FIM DA RODADA ' + m.round + '</span><b>' + m.alive.length + ' AINDA NA PARTIDA</b></div>' +
      '<div class="game-heading"><p class="eyebrow">RESULTADO DA VOTAÇÃO</p><h1>A rodada <span class="game-gradient">acabou.</span></h1><p>Confira o resultado. Os jogadores eliminados não participam das próximas rodadas.</p></div>' +
      eliminationHTML +
      '<div class="result-section"><div class="result-section-title">CONTAGEM DE VOTOS</div><div class="result-votes">' + tallyHTML + '</div></div>' +
      '<button class="primary-button full-button" data-imp-action="next-round">Começar rodada ' + (m.round + 1) + ' <span>→</span></button>' +
      '<button class="secondary-button full-button" data-imp-action="home">Encerrar partida</button>'
    );
  }

  function finishMatch() {
    const m = state.match;
    if (m.scored) return;
    const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
    let winners = [];
    if (m.result === "group") {
      winners = state.players.map((_, index) => index).filter((index) => !m.impostorIds.has(index));
    } else if (m.result === "impostor") {
      winners = Array.from(m.impostorIds);
    } else if (m.result === "all_impostors_loser" && m.specialLoser !== null) {
      winners = state.players.map((_, index) => index).filter((index) => index !== m.specialLoser);
    }
    winners.forEach((index) => {
      const name = state.players[index];
      scores[name] = (scores[name] || 0) + 1;
    });
    m.scored = true;
    renderFinalResult();
  }

  function renderFinalResult() {
    const m = state.match;
    const allImpostorsSpecial = m.allImpostorsEvent;
    let title;
    let description;
    let resultClass;
    let label;

    if (allImpostorsSpecial && m.specialLoser !== null) {
      title = state.players[m.specialLoser] + " foi o mais votado!";
      description = "A pessoa mais votada perdeu esta rodada. Os demais participantes venceram.";
      resultClass = "result-impostor";
      label = "RESULTADO FINAL";
    } else if (allImpostorsSpecial) {
      title = "Ninguém foi eliminado!";
      description = m.specialNoWinnerReason || "A votação terminou sem um único mais votado. Não houve vencedor nesta rodada.";
      resultClass = "result-draw";
      label = "RESULTADO FINAL";
    } else {
      const groupWon = m.result === "group";
      title = groupWon ? "Todos os impostores foram eliminados!" : "Os impostores dominaram!";
      description = groupWon
        ? "O grupo conseguiu identificar e eliminar todos os impostores."
        : "Os impostores chegaram ao mesmo número de jogadores normais e venceram.";
      resultClass = groupWon ? "result-group" : "result-impostor";
      label = groupWon ? "VITÓRIA DO GRUPO" : "VITÓRIA DOS IMPOSTORES";
    }

    const rolesHTML = state.players.map((name, index) => {
      const impostor = m.impostorIds.has(index);
      const alive = m.alive.includes(index);
      return '<span class="revealed-player ' + (impostor ? "is-impostor" : "") + '">' +
        escapeHTML(name) + (impostor ? ' <b>IMPOSTOR</b>' : '') +
        (allImpostorsSpecial && m.specialLoser === index ? ' <small>PERDEU</small>' : (!alive && !allImpostorsSpecial ? ' <small>ELIMINADO</small>' : '')) + '</span>';
    }).join("");
    const historyHTML = m.history.map((record) => {
      const outcome = record.eliminated === null
        ? "Ninguém eliminado"
        : escapeHTML(state.players[record.eliminated]) + (record.eliminatedWasImpostor ? " — impostor" : " — não era impostor");
      return '<div class="result-vote-row"><span>Rodada ' + record.round + '</span><strong>' + outcome + '</strong></div>';
    }).join("");
    const secretLabel = allImpostorsSpecial ? "A PALAVRA SORTEADA ERA" : "A PALAVRA SECRETA ERA";

    showOverlay(
      '<div class="game-progress"><span>FIM DA PARTIDA</span><b>RESULTADO FINAL</b></div>' +
      '<div class="result-hero ' + resultClass + '"><p class="eyebrow">' + label + '</p><div class="result-symbol">' + (m.result === "group" ? "✦" : (m.result === "impostor" || allImpostorsSpecial ? "☻" : "＝")) + '</div><h1>' + escapeHTML(title) + '</h1><p>' + escapeHTML(description) + '</p></div>' +
      '<div class="result-word"><small>' + secretLabel + '</small><strong>' + escapeHTML(m.word) + '</strong><span>Categoria: ' + escapeHTML(m.category) + '</span></div>' +
      '<div class="result-section"><div class="result-section-title">QUEM ERA QUEM?</div><div class="revealed-players">' + rolesHTML + '</div></div>' +
      '<div class="result-section"><div class="result-section-title">HISTÓRICO</div><div class="result-votes">' + historyHTML + '</div></div>' +
      '<button class="primary-button full-button" data-imp-action="rematch">Outra partida com a mesma galera <span>↻</span></button>' +
      '<button class="secondary-button full-button" data-imp-action="home">Voltar ao início</button>'
    );
  }

  function renderRanking() {
    const scores = window.partyHubVisitWins || {};
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
    const root = $(".setup-panel", $("#ranking-screen"));
    if (!root) return;
    root.innerHTML = entries.length
      ? '<div class="visit-ranking"><div class="ranking-list">' + entries.map((entry, index) =>
          '<div class="ranking-row"><span class="ranking-position">' + (index + 1) + '</span><strong>' + escapeHTML(entry[0]) + '</strong><b>' + entry[1] + (entry[1] === 1 ? ' vitória' : ' vitórias') + '</b></div>'
        ).join("") + '</div><p class="ranking-disclaimer">Placar temporário: ao recarregar a página, o ranking reinicia.</p></div>'
      : '<div class="empty-ranking"><span>♛</span><strong>Nenhuma vitória por enquanto.</strong><p>As vitórias do Impostor aparecerão aqui durante esta visita.</p></div>';
    $("#app").classList.add("hidden");
    if (overlay) overlay.classList.add("hidden");
    ["#setup-screen", "#lobby-screen"].forEach((selector) => $(selector).classList.add("hidden"));
    $("#ranking-screen").classList.remove("hidden");
    $("#ranking-open").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAction(event) {
    const action = event.currentTarget.dataset.impAction;
    const m = state.match;
    if (action === "home") {
      goHome();
    } else if (action === "start") {
      startMatch();
    } else if (action === "reveal") {
      renderRoleReveal();
    } else if (action === "next-role") {
      m.roleIndex += 1;
      if (m.roleIndex >= m.roleOrder.length) renderHintsIntro();
      else renderRoleHandoff();
    } else if (action === "start-hints") {
      renderHintTurn();
    } else if (action === "next-hint") {
      m.hintIndex += 1;
      renderHintTurn();
    } else if (action === "finish-hints") {
      beginVoting();
    } else if (action === "open-vote") {
      renderVoteTurn();
    } else if (action === "confirm-vote") {
      if (m.selectedVote === null) return;
      if (m.selectedVote === "skip") m.skips += 1;
      else m.votes[m.selectedVote] = (m.votes[m.selectedVote] || 0) + 1;
      m.voteIndex += 1;
      if (m.voteIndex >= m.voteOrder.length) resolveRound();
      else renderVoteHandoff();
    } else if (action === "next-round") {
      m.round += 1;
      renderHintsIntro();
    } else if (action === "rematch") {
      startMatch();
    }
  }

  document.addEventListener("click", (event) => {
    const impostorButton = event.target.closest('[data-game="impostor"]');
    if (impostorButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      state.players = [];
      state.category = "all";
      state.customWords = "";
      state.impostorCount = 1;
      state.knowTeammates = false;
      state.eventsEnabled = true;
      state.match = null;
      renderSetup();
      return;
    }
    if (event.target.closest("#ranking-open")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      renderRanking();
      return;
    }
    if (event.target.closest("#ranking-back")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      goHome();
    }
  }, true);
})();