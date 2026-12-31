(() => {
  "use strict";
  const UI = window.partyHubGameUI;
  if (!UI) return;
  const PLACES = [
    ["Aeroporto","Piloto","Comissário","Passageiro","Segurança"],
    ["Hospital","Médico","Enfermeiro","Paciente","Recepcionista"],
    ["Cassino","Crupiê","Jogador","Segurança","Gerente"],
    ["Navio pirata","Capitão","Marinheiro","Cozinheiro","Prisioneiro"],
    ["Estação espacial","Astronauta","Engenheiro","Comandante","Cientista"],
    ["Circo","Palhaço","Mágico","Acrobata","Apresentador"],
    ["Restaurante","Chef","Garçom","Cliente","Entregador"],
    ["Escola","Professor","Aluno","Diretor","Inspetor"],
    ["Cinema","Ator","Diretor","Bilheteiro","Espectador"],
    ["Praia","Salva-vidas","Turista","Vendedor","Surfista"],
    ["Delegacia","Detetive","Policial","Suspeito","Escrivão"],
    ["Museu","Guia","Curador","Visitante","Segurança"],
    ["Estádio","Jogador","Árbitro","Treinador","Torcedor"],
    ["Banco","Gerente","Caixa","Cliente","Segurança"],
    ["Supermercado","Caixa","Repositor","Cliente","Fiscal"],
    ["Hotel","Recepcionista","Hóspede","Camareiro","Gerente"],
    ["Fazenda","Fazendeiro","Veterinário","Trabalhador","Visitante"],
    ["Biblioteca","Bibliotecário","Estudante","Pesquisador","Visitante"],
    ["Parque de diversões","Operador","Mascote","Visitante","Técnico"],
    ["Estúdio de TV","Apresentador","Câmera","Diretor","Convidado"],
    ["Academia","Instrutor","Aluno","Recepcionista","Personal"],
    ["Laboratório","Pesquisador","Assistente","Diretor","Estagiário"],
    ["Embaixada","Embaixador","Diplomata","Tradutor","Visitante"],
    ["Metrô","Maquinista","Passageiro","Fiscal","Vendedor"],
    ["Acampamento","Monitor","Escoteiro","Cozinheiro","Visitante"],
    ["Loja de roupas","Vendedor","Cliente","Costureiro","Gerente"],
    ["Oficina","Mecânico","Cliente","Aprendiz","Dono"],
    ["Estação de trem","Maquinista","Passageiro","Fiscal","Vendedor"],
    ["Aquário","Biólogo","Mergulhador","Visitante","Veterinário"],
    ["Base militar","Soldado","Comandante","Médico","Recruta"],
    ["Padaria","Padeiro","Atendente","Cliente","Entregador"],
    ["Set de filmagem","Diretor","Ator","Figurinista","Produtor"]
  ];
  const state = { players: [], match: null };
  const overlayId = "spyfall-game-overlay";
  const $ = (selector) => document.querySelector(selector);
  function show(html) { return UI.show(overlayId, html, "data-spy-action", action, "spyfall-game-overlay"); }
  function stopTimer() {
    if (state.match && state.match.timerId) { clearInterval(state.match.timerId); state.match.timerId = null; }
  }
  function home() { stopTimer(); state.match = null; state.players = []; UI.home(); }

  function setup() {
    state.players = [];
    show(
      '<button class="back-button" data-spy-action="home">← Voltar aos jogos</button>' +
      '<div class="setup-heading"><p class="eyebrow">SPYFALL · BLEFE E INVESTIGAÇÃO</p><h1>Tem um espião entre vocês.</h1><p>Todos recebem o mesmo local secreto — menos uma pessoa. Perguntem, respondam e descubram quem está improvisando.</p></div>' +
      '<div class="setup-panel spyfall-setup">' +
      '<div class="spy-how-card"><b>?</b><div><strong>Um celular, cartas secretas</strong><p>Cada pessoa olha seu papel em particular. O espião não sabe o local e precisa deduzir pelas perguntas.</p></div></div>' +
      '<form id="spy-player-form"><label class="field-label" for="spy-player-name">Participantes (3 a 10)</label><div class="add-player-row"><input id="spy-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>' +
      '<div class="player-list-heading"><span>JOGADORES</span><b id="spy-player-count">0 / 10</b></div><div id="spy-player-list" class="spy-player-list"><p class="empty-players">Adicione pelo menos três pessoas.</p></div>' +
      '<label class="field-label" for="spy-rounds">Quantidade de rodadas</label><select class="settings-select" id="spy-rounds"><option value="3">3 rodadas</option><option value="5" selected>5 rodadas</option></select>' +
      '<label class="field-label" for="spy-duration">Tempo por rodada</label><select class="settings-select" id="spy-duration"><option value="180">3 minutos</option><option value="300" selected>5 minutos</option><option value="480">8 minutos</option></select>' +
      '<p id="spy-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="spy-start" data-spy-action="start" disabled>Distribuir papéis <span>↗</span></button>' +
      '<p class="privacy-note"><span>♢</span> Não mostre seu papel. Depois de memorizar, devolva o celular.</p></div>'
    );
    $("#spy-player-form").addEventListener("submit", addPlayer);
    renderPlayers();
  }

  function addPlayer(event) {
    event.preventDefault();
    const input = $("#spy-player-name");
    const name = input.value.trim().replace(/\s+/g," ");
    if (!name) return;
    if (state.players.some((p)=>UI.normalize(p)===UI.normalize(name))) { $("#spy-error").textContent="Nome repetido."; return; }
    if (state.players.length>=10) { $("#spy-error").textContent="Limite de 10 jogadores."; return; }
    state.players.push(name); input.value=""; renderPlayers(); input.focus();
  }

  function renderPlayers() {
    const list=$("#spy-player-list"); if(!list)return;
    $("#spy-player-count").textContent=state.players.length+" / 10";
    $("#spy-start").disabled=state.players.length<3;
    list.innerHTML="";
    state.players.forEach((name,index)=>{
      const row=document.createElement("div");row.className="stop-player-row";
      const n=document.createElement("span");n.className="player-number";n.textContent=String(index+1).padStart(2,"0");
      const label=document.createElement("strong");label.textContent=name;
      const remove=document.createElement("button");remove.type="button";remove.className="remove-player";remove.textContent="×";
      remove.addEventListener("click",()=>{state.players.splice(index,1);renderPlayers();});
      row.append(n,label,remove);list.append(row);
    });
    if(!state.players.length)list.innerHTML='<p class="empty-players">Adicione pelo menos três pessoas.</p>';
  }

  function startMatch() {
    state.match={
      players:state.players.slice(),rounds:Number($("#spy-rounds").value),duration:Number($("#spy-duration").value),
      round:0,scores:state.players.map(()=>0),timerId:null
    };
    prepareRound();
  }

  function prepareRound() {
    const m=state.match;
    const pack=UI.shuffle(PLACES)[0];
    const spyIndex=Math.floor(Math.random()*m.players.length);
    const roleOptions=UI.shuffle(pack.slice(1));
    m.location=pack[0];m.spy=spyIndex;
    m.roles=m.players.map((_,index)=>index===spyIndex?"ESPIÃO":roleOptions[index%roleOptions.length]);
    m.playerIndex=0;m.timeLeft=m.duration;m.votes=Array(m.players.length).fill(-1);
    renderHandoff();
  }

  function renderHandoff() {
    const m=state.match, player=m.players[m.playerIndex];
    show('<div class="game-progress"><span>SPYFALL · PAPEL PRIVADO</span><b>'+(m.playerIndex+1)+' / '+m.players.length+'</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Vez de <span class="game-gradient">'+UI.escape(player)+'.</span></h1><p>Olhe sua carta sem deixar ninguém ver. Memorize e entregue o aparelho.</p></div>'+
      '<div class="spy-handoff-card"><span>◉</span><strong>'+UI.escape(player)+'</strong><small>AGUARDANDO CARTA</small></div>'+
      '<button class="primary-button full-button" data-spy-action="see-card">Ver minha carta <span>◉</span></button>');
  }

  function seeCard() {
    const m=state.match, isSpy=m.playerIndex===m.spy;
    const details=isSpy
      ? '<div class="spy-secret-card is-spy"><small>SUA IDENTIDADE</small><strong>ESPIÃO</strong><p>Você não sabe o local. Ouça as perguntas, responda sem se entregar e tente descobrir onde todos estão.</p></div>'
      : '<div class="spy-secret-card"><small>LOCAL SECRETO</small><strong>'+UI.escape(m.location)+'</strong><p>Seu papel neste local: <b>'+UI.escape(m.roles[m.playerIndex])+'</b></p><p>Faça perguntas e respostas discretas. Não entregue o local de bandeja.</p></div>';
    show('<div class="game-progress"><span>SPYFALL · NÃO MOSTRE A TELA</span><b>SEGREDO</b></div>'+details+
      '<button class="primary-button full-button" data-spy-action="memorized">Memorizei <span>→</span></button>');
  }

  function roundStart() {
    const m=state.match;
    if(m.playerIndex+1<m.players.length){m.playerIndex+=1;renderHandoff();return;}
    m.playerIndex=0;
    show('<div class="game-progress"><span>SPYFALL · RODADA '+(m.round+1)+' / '+m.rounds+'</span><b>LOCAL: DESCONHECIDO</b></div>'+
      '<div class="game-heading"><p class="eyebrow">COMEÇOU A INVESTIGAÇÃO</p><h1>Façam as <span class="game-gradient">perguntas.</span></h1><p>Uma pessoa pergunta a outra sobre o local. Quem respondeu faz a próxima pergunta a alguém diferente de quem acabou de perguntar.</p></div>'+
      '<div class="spy-timer-card"><small>TEMPO RESTANTE</small><strong id="spy-time">'+UI.formatTime(m.timeLeft)+'</strong></div>'+
      '<div class="spy-round-controls"><button class="primary-button full-button" data-spy-action="start-clock">Iniciar cronômetro <span>▶</span></button>'+
      '<button class="secondary-button full-button" data-spy-action="guess-open">Sou o espião: tentar adivinhar</button>'+
      '<button class="vote-skip" data-spy-action="vote-open">Encerrar e votar em alguém</button></div>');
  }

  function startClock() {
    const m=state.match;
    if(m.timerId)return;
    m.timerId=setInterval(()=>{
      m.timeLeft=Math.max(0,m.timeLeft-1);
      const timer=$("#spy-time");if(timer)timer.textContent=UI.formatTime(m.timeLeft);
      if([60,30,10,5,3,2,1].includes(m.timeLeft))UI.sound("timer");
      if(m.timeLeft<=0){stopTimer();voteHandoff();}
    },1000);
    show('<div class="game-progress"><span>SPYFALL · RODADA '+(m.round+1)+' / '+m.rounds+'</span><b>INVESTIGAÇÃO</b></div>'+
      '<div class="game-heading"><p class="eyebrow">CONVERSEM</p><h1>Quem está <span class="game-gradient">blefando?</span></h1><p>Façam perguntas, respondam e observem contradições. Cada resposta deve manter o local em segredo.</p></div>'+
      '<div class="spy-timer-card"><small>TEMPO RESTANTE</small><strong id="spy-time">'+UI.formatTime(m.timeLeft)+'</strong></div>'+
      '<button class="secondary-button full-button" data-spy-action="guess-open">Sou o espião: tentar adivinhar</button>'+
      '<button class="primary-button full-button" data-spy-action="vote-open">Encerrar e votar em alguém</button>');
  }

  function guessOpen() {
    stopTimer();
    const m=state.match;
    show('<div class="game-progress"><span>SPYFALL · TENTATIVA FINAL</span><b>ACESSO DO ESPIÃO</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA O ESPIÃO</p><h1>Qual é o <span class="game-gradient">local?</span></h1><p>Selecione sua hipótese. Um palpite errado entrega a vitória aos demais.</p></div>'+
      '<div class="spy-location-grid">'+PLACES.map((place,index)=>'<button type="button" class="secondary-button" data-spy-location="'+index+'">'+UI.escape(place[0])+'</button>').join("")+'</div>'+
      '<button class="vote-skip" data-spy-action="guess-cancel">Voltar à discussão</button>');
    $("#spyfall-game-overlay").querySelectorAll("[data-spy-location]").forEach(button=>{
      button.addEventListener("click",()=>{
        const guess=PLACES[Number(button.dataset.spyLocation)][0];
        endRound(guess===m.location,guess===m.location?"O espião descobriu o local.":"O espião errou o local.",guess===m.location);
      });
    });
  }

  function voteHandoff() {
    stopTimer();
    const m=state.match;
    show('<div class="game-progress"><span>SPYFALL · VOTAÇÃO</span><b>PREPARAÇÃO</b></div>'+
      '<div class="game-heading"><p class="eyebrow">VOTO SECRETO</p><h1>Quem é o <span class="game-gradient">espião?</span></h1><p>O celular passará por cada pessoa. Escolha quem você suspeita ou se abstenha.</p></div>'+
      '<button class="primary-button full-button" data-spy-action="begin-vote">Começar votação <span>→</span></button>');
  }

  function votePlayer() {
    const m=state.match, playerIndex=m.playerIndex;
    show('<div class="game-progress"><span>SPYFALL · VOTO SECRETO</span><b>'+(playerIndex+1)+' / '+m.players.length+'</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>'+UI.escape(m.players[playerIndex])+'.</h1><p>Escolha uma pessoa diferente de você. Ninguém verá seu voto antes da apuração.</p></div>'+
      '<div class="spy-vote-list">'+m.players.map((name,index)=>index===playerIndex?"":'<button class="secondary-button full-button" data-spy-vote="'+index+'">'+UI.escape(name)+'</button>').join("")+'</div>'+
      '<button class="vote-skip" data-spy-vote="-1">Abster-se</button>');
    $("#spyfall-game-overlay").querySelectorAll("[data-spy-vote]").forEach(button=>{
      button.addEventListener("click",()=>saveVote(Number(button.dataset.spyVote)));
    });
  }

  function saveVote(vote) {
    const m=state.match;
    m.votes[m.playerIndex]=vote;
    m.playerIndex+=1;
    if(m.playerIndex<m.players.length)votePlayer();
    else resolveVote();
  }

  function resolveVote() {
    const m=state.match, counts=m.players.map(()=>0);
    m.votes.forEach(vote=>{if(vote>=0)counts[vote]+=1;});
    const highest=Math.max(...counts), leaders=counts.map((value,index)=>value===highest?index:-1).filter(index=>index>=0);
    if(highest===0||leaders.length!==1){m.voteTarget=-1;guessOpen();return;}
    m.voteTarget=leaders[0];
    if(m.voteTarget===m.spy)endRound(false,"O espião foi descoberto pela votação.",false);
    else endRound(true,m.players[m.voteTarget]+" foi acusado injustamente. O espião escapou.",true);
  }

  function endRound(spyWon,message,allowGuess) {
    stopTimer();
    const m=state.match;
    m.lastSpyWon=spyWon;
    if(spyWon)m.scores[m.spy]+=2;
    else m.players.forEach((_,index)=>{if(index!==m.spy)m.scores[index]+=1;});
    show('<div class="game-progress"><span>SPYFALL · RODADA CONCLUÍDA</span><b>'+(m.round+1)+' / '+m.rounds+'</b></div>'+
      '<div class="result-hero '+(spyWon?"result-draw":"result-group")+'"><p class="eyebrow">'+(spyWon?"O ESPIÃO VENCEU":"AGENTES VENCERAM")+'</p><div class="result-symbol">'+(spyWon?"◉":"⌕")+'</div>'+
      '<h1>'+UI.escape(message)+'</h1><p>O espião era '+UI.escape(m.players[m.spy])+". O local era "+UI.escape(m.location)+".</p></div>"+
      '<div class="result-section"><div class="result-section-title">PLACAR DA PARTIDA</div><div class="ranking-list">'+m.players.map((name,index)=>'<div class="ranking-row"><span class="ranking-position">'+(index+1)+'</span><strong>'+UI.escape(name)+'</strong><b>'+m.scores[index]+' pts</b></div>').join("")+'</div></div>'+
      '<button class="primary-button full-button" data-spy-action="next-round">'+(m.round+1<m.rounds?"Próxima rodada":"Ver classificação final")+' <span>→</span></button><button class="secondary-button full-button" data-spy-action="home">Voltar aos jogos</button>');
  }

  function finishGame() {
    const m=state.match, highest=Math.max(...m.scores);
    const winners=m.players.filter((_,index)=>m.scores[index]===highest);
    UI.award(winners);
    show('<div class="game-progress"><span>SPYFALL · FIM DE JOGO</span><b>CLASSIFICAÇÃO</b></div>'+
      '<div class="result-hero result-group"><p class="eyebrow">MAIOR PONTUAÇÃO</p><div class="result-symbol">★</div><h1>'+UI.escape(winners.join(", "))+'</h1><p>'+highest+' pontos</p></div>'+
      '<div class="ranking-list">'+m.players.map((name,index)=>({name,score:m.scores[index]})).sort((a,b)=>b.score-a.score).map((entry,index)=>'<div class="ranking-row"><span class="ranking-position">'+(index+1)+'</span><strong>'+UI.escape(entry.name)+'</strong><b>'+entry.score+' pts</b></div>').join("")+'</div>'+
      '<button class="primary-button full-button" data-spy-action="rematch">Jogar novamente <span>↻</span></button><button class="secondary-button full-button" data-spy-action="home">Voltar aos jogos</button>');
  }

  function action(event) {
    const name=event.currentTarget.dataset.spyAction,m=state.match;
    if(name==="home")home();
    else if(name==="start")startMatch();
    else if(name==="see-card")seeCard();
    else if(name==="memorized")roundStart();
    else if(name==="start-clock")startClock();
    else if(name==="guess-open")guessOpen();
    else if(name==="guess-cancel")startClock();
    else if(name==="vote-open")voteHandoff();
    else if(name==="begin-vote"){m.playerIndex=0;votePlayer();}
    else if(name==="next-round"){m.round+=1;if(m.round<m.rounds)prepareRound();else finishGame();}
    else if(name==="rematch")startMatch();
  }

  document.addEventListener("click",event=>{
    const button=event.target.closest('[data-game="spyfall"]');
    if(!button)return;
    event.preventDefault();event.stopImmediatePropagation();setup();
  },true);
})();