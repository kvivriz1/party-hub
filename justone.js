(() => {
  "use strict";
  const UI=window.partyHubGameUI;
  if(!UI)return;
  const WORDS=[
    "Abacaxi","Astronauta","Bicicleta","Chocolate","Dinossauro","Elefante","Fantasma","Girassol","Hambúrguer","Iceberg",
    "Jacaré","Labirinto","Microfone","Nuvem","Orquestra","Pipoca","Quebra-cabeça","Robô","Satélite","Travesseiro",
    "Unicórnio","Vulcão","Whisky","Xadrez","Zumbi","Aeroporto","Biblioteca","Cachoeira","Diamante","Elevador",
    "Farol","Guitarra","Helicóptero","Impressora","Jardim","Kart","Lanterna","Mochila","Navio","Óculos",
    "Pinguim","Quimono","Relógio","Sorvete","Telescópio","Universidade","Violino","Wi-Fi","Yoga","Zoológico",
    "Aniversário","Bússola","Canguru","Detetive","Esmeralda","Foguete","Geladeira","Hipopótamo","Ilha","Janela",
    "Koala","Limonada","Mágico","Notebook","Oceano","Planeta","Queijo","Rinoceronte","Sapato","Tempestade",
    "Uva","Ventilador","Waffle","Xampu","Zíper","Arco-íris","Balão","Cometa","Drácula","Encanador",
    "Flauta","Gladiador","Holograma","Iglu","Jangada","Kiwi","Lápis","Mosaico","Ninja","Observatório",
    "Pirâmide","Quarto","Rádio","Semáforo","Tornado","Urso","Vampiro","Webcam","Xerife","Zebra"
  ];
  const state={players:[],match:null};
  const id="justone-game-overlay", $=s=>document.querySelector(s);
  function show(html){return UI.show(id,html,"data-just-action",action,"justone-game-overlay");}
  function home(){state.match=null;state.players=[];UI.home();}
  function setup(){
    state.players=[];
    show('<button class="back-button" data-just-action="home">← Voltar aos jogos</button>'+
      '<div class="setup-heading"><p class="eyebrow">JUST ONE · UMA PISTA SÓ</p><h1>Sejam originais.</h1><p>Ajude uma pessoa a adivinhar a palavra com uma única pista. Se duas pessoas escreverem a mesma coisa, as pistas desaparecem.</p></div>'+
      '<div class="setup-panel"><div class="spy-how-card"><b>✎</b><div><strong>Cooperativo</strong><p>Uma pessoa adivinha. As outras escrevem pistas de uma palavra em segredo. Pistas iguais são canceladas.</p></div></div>'+
      '<form id="just-player-form"><label class="field-label" for="just-player-name">Participantes (3 a 10)</label><div class="add-player-row"><input id="just-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>'+
      '<div class="player-list-heading"><span>JOGADORES</span><b id="just-player-count">0 / 10</b></div><div id="just-player-list" class="just-player-list"></div>'+
      '<label class="field-label" for="just-rounds">Rodadas</label><select class="settings-select" id="just-rounds"><option value="5">5 rodadas</option><option value="7">7 rodadas</option><option value="10">10 rodadas</option></select>'+
      '<p id="just-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="just-start" data-just-action="start" disabled>Preparar palavras <span>↗</span></button></div>');
    $("#just-player-form").addEventListener("submit",addPlayer);renderPlayers();
  }
  function addPlayer(event){
    event.preventDefault();const input=$("#just-player-name"),name=input.value.trim().replace(/\s+/g," ");
    if(!name)return;
    if(state.players.some(p=>UI.normalize(p)===UI.normalize(name))){$("#just-error").textContent="Nome repetido.";return;}
    if(state.players.length>=10){$("#just-error").textContent="Limite de 10 participantes.";return;}
    state.players.push(name);input.value="";renderPlayers();input.focus();
  }
  function renderPlayers(){
    const list=$("#just-player-list");if(!list)return;
    $("#just-player-count").textContent=state.players.length+" / 10";$("#just-start").disabled=state.players.length<3;list.innerHTML="";
    state.players.forEach((name,index)=>{
      const row=document.createElement("div");row.className="stop-player-row";
      const n=document.createElement("span");n.className="player-number";n.textContent=String(index+1).padStart(2,"0");
      const label=document.createElement("strong");label.textContent=name;
      const remove=document.createElement("button");remove.type="button";remove.className="remove-player";remove.textContent="×";
      remove.addEventListener("click",()=>{state.players.splice(index,1);renderPlayers();});row.append(n,label,remove);list.append(row);
    });
  }
  function start(){
    state.match={players:state.players.slice(),rounds:Number($("#just-rounds").value),round:0,scores:0,deck:UI.shuffle(WORDS),guesser:0,clueIndex:0,clues:[],word:""};
    nextRound();
  }
  function nextRound(){
    const m=state.match;
    if(m.round>=m.rounds){finish();return;}
    m.word=m.deck.pop();m.guesser=m.round%m.players.length;m.clueIndex=0;m.clues=[];
    clueHandoff();
  }
  function nextCluePlayer(){
    const m=state.match;
    while(m.clueIndex===m.guesser)m.clueIndex++;
    if(m.clueIndex>=m.players.length){revealClues();return;}
    clueHandoff();
  }
  function clueHandoff(){
    const m=state.match,writer=m.players[m.clueGivers[m.clueIndex]];
    show('<div class="game-progress"><span>JUST ONE · RODADA '+(m.round+1)+' / '+m.rounds+'</span><b>PISTA PRIVADA</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>'+UI.escape(writer)+'.</h1><p>Você vai escrever uma pista. Não mostre a palavra nem sua resposta aos outros.</p></div>'+
      '<button class="primary-button full-button" data-just-action="see-word">Ver palavra secreta <span>◉</span></button>');
  }
  function seeWord(){
    const m=state.match;
    show('<div class="game-progress"><span>JUST ONE · NÃO MOSTRE A TELA</span><b>SEGREDO</b></div>'+
      '<div class="just-secret-word"><small>PALAVRA MISTERIOSA</small><strong>'+UI.escape(m.word)+'</strong></div>'+
      '<form id="just-clue-form"><label class="field-label" for="just-clue">Sua pista (uma palavra)</label><input id="just-clue" maxlength="28" placeholder="Uma palavra apenas" required>'+
      '<button class="primary-button full-button" type="submit">Enviar pista em segredo <span>→</span></button></form>'+
      '<p class="privacy-note"><span>♢</span> Não use a palavra secreta, parte dela, tradução ou uma pista que seja apenas uma variação dela.</p>');
    $("#just-clue-form").addEventListener("submit",saveClue);
  }
  function saveClue(event){
    event.preventDefault();const m=state.match,input=$("#just-clue"),clue=input.value.trim().replace(/\s+/g," ");
    if(!clue)return;
    input.setCustomValidity("");
    if(/\s/.test(clue)){
      input.setCustomValidity("Use apenas uma palavra como pista.");input.reportValidity();return;
    }
    if(UI.normalize(clue)===UI.normalize(m.word)||UI.normalize(m.word).includes(UI.normalize(clue))){
      input.setCustomValidity("Essa pista revela parte da palavra secreta.");input.reportValidity();return;
    }
    m.clues.push({playerIndex:m.clueGivers[m.clueIndex],text:clue,valid:true});m.clueIndex++;
    if(m.clueIndex>=m.clueGivers.length)revealClues();else clueHandoff();
  }
  function revealClues(){
    const m=state.match,groups=new Map();
    m.clues.forEach((entry)=>{const key=UI.normalize(entry.text);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(entry);});
    groups.forEach(group=>{if(group.length>1)group.forEach(entry=>entry.valid=false);});
    const valid=m.clues.filter(entry=>entry.valid);
    const cancelled=m.clues.length-valid.length;
    show('<div class="game-progress"><span>JUST ONE · PISTAS REVELADAS</span><b>'+valid.length+' RESTANTES</b></div>'+
      '<div class="game-heading"><p class="eyebrow">ADIVINHADOR(A): '+UI.escape(m.players[m.guesser].toLocaleUpperCase("pt-BR"))+'</p><h1>Estas pistas <span class="game-gradient">sobreviveram.</span></h1>'+
      '<p>As pistas repetidas foram canceladas automaticamente. O grupo também pode marcar uma pista inválida.</p></div>'+
      '<div class="just-clue-list">'+m.clues.map((entry,index)=>'<label class="just-clue-chip '+(entry.valid?"":"is-cancelled")+'"><input type="checkbox" data-just-valid="'+index+'" '+(entry.valid?"checked":"")+'><span>'+UI.escape(entry.text)+'</span><small>'+(entry.valid?"VÁLIDA":"CANCELADA")+'</small></label>').join("")+'</div>'+
      '<p class="game-footnote">'+cancelled+' pista(s) cancelada(s) por repetição.</p>'+
      '<button class="primary-button full-button" data-just-action="guess-ready">Entregar pistas ao adivinhador <span>→</span></button>');
    $("#justone-game-overlay").querySelectorAll("[data-just-valid]").forEach(input=>{
      input.addEventListener("change",()=>{const entry=m.clues[Number(input.dataset.justValid)];entry.valid=input.checked;input.closest(".just-clue-chip").classList.toggle("is-cancelled",!entry.valid);input.nextElementSibling.nextElementSibling.textContent=entry.valid?"VÁLIDA":"CANCELADA";});
    });
  }
  function guessReady(){
    const m=state.match,clues=m.clues.filter(x=>x.valid);
    show('<div class="game-progress"><span>JUST ONE · HORA DE ADIVINHAR</span><b>UMA TENTATIVA</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>'+UI.escape(m.players[m.guesser])+'.</h1><p>Leia as pistas e tente descobrir a palavra. Você tem apenas um palpite.</p></div>'+
      '<div class="just-visible-clues">'+(clues.length?clues.map(x=>'<span>'+UI.escape(x.text)+'</span>').join(""):"<p>Nenhuma pista sobreviveu.</p>")+'</div>'+
      '<form id="just-guess-form"><label class="field-label" for="just-guess">Seu palpite</label><input id="just-guess" maxlength="50" placeholder="O que você acha?" required><button class="primary-button full-button" type="submit">Confirmar palpite <span>→</span></button></form>'+
      '<button class="vote-skip" data-just-action="pass">Passar esta palavra</button>');
    $("#just-guess-form").addEventListener("submit",event=>{event.preventDefault();resolveGuess($("#just-guess").value);});
  }
  function resolveGuess(answer){
    const m=state.match,correct=UI.normalize(answer)===UI.normalize(m.word);
    finishRound(correct,correct?"Palavra descoberta!":"Não foi dessa vez.");
  }
  function finishRound(correct,message){
    const m=state.match;
    if(correct)m.scores++;
    UI.sound(correct?"success":"warning");
    show('<div class="game-progress"><span>JUST ONE · RESULTADO</span><b>RODADA '+(m.round+1)+'</b></div>'+
      '<div class="result-hero '+(correct?"result-group":"result-draw")+'"><p class="eyebrow">'+(correct?"ACERTO COLETIVO":"RODADA PERDIDA")+'</p><div class="result-symbol">'+(correct?"✦":"✕")+'</div>'+
      '<h1>'+UI.escape(message)+'</h1><p>A palavra era <strong>'+UI.escape(m.word)+'</strong>.</p></div>'+
      '<div class="just-score-strip"><span>ACERTOS DO GRUPO</span><b>'+m.scores+' / '+m.rounds+'</b></div>'+
      '<button class="primary-button full-button" data-just-action="next">'+(m.round+1<m.rounds?"Próxima palavra":"Ver resultado final")+' <span>→</span></button><button class="secondary-button full-button" data-just-action="home">Voltar aos jogos</button>');
  }
  function finish(){
    const m=state.match,perfect=m.scores===m.rounds;
    if(perfect)UI.award(m.players);
    show('<div class="game-progress"><span>JUST ONE · FIM DE JOGO</span><b>PLACAR FINAL</b></div>'+
      '<div class="result-hero '+(perfect?"result-group":"result-draw")+'"><p class="eyebrow">RESULTADO COLETIVO</p><div class="result-symbol">✎</div>'+
      '<h1>'+m.scores+' de '+m.rounds+' palavras!</h1><p>'+(perfect?"Campanha perfeita. Todo mundo venceu.":"Vocês conseguiram "+m.scores+" acertos. Tentem superar na próxima.")+'</p></div>'+
      '<button class="primary-button full-button" data-just-action="rematch">Jogar novamente <span>↻</span></button><button class="secondary-button full-button" data-just-action="home">Voltar aos jogos</button>');
  }
  function action(event){
    const name=event.currentTarget.dataset.justAction;
    if(name==="home")home();else if(name==="start")start();else if(name==="see-word")seeWord();else if(name==="guess-ready")guessReady();else if(name==="pass")finishRound(false,"Palavra passada.");else if(name==="next"){state.match.round++;nextRound();}else if(name==="rematch")start();
  }
  document.addEventListener("click",event=>{
    const button=event.target.closest('[data-game="justone"]');if(!button)return;
    event.preventDefault();event.stopImmediatePropagation();setup();
  },true);
})();