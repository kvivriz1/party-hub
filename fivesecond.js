(() => {
  "use strict";
  const UI=window.partyHubGameUI;if(!UI)return;
  const PROMPTS=[
    "Cite 3 sabores de sorvete","Cite 3 animais que vivem na água","Cite 3 coisas que existem numa cozinha",
    "Cite 3 países da América do Sul","Cite 3 personagens de desenho","Cite 3 marcas de celular",
    "Cite 3 coisas que fazem barulho","Cite 3 esportes com bola","Cite 3 frutas amarelas","Cite 3 profissões que usam uniforme",
    "Cite 3 coisas que ficam na praia","Cite 3 jogos de videogame","Cite 3 coisas que têm rodas","Cite 3 instrumentos musicais",
    "Cite 3 filmes de animação","Cite 3 coisas encontradas numa escola","Cite 3 animais que voam","Cite 3 comidas de festa junina",
    "Cite 3 capitais brasileiras","Cite 3 coisas que você leva numa viagem","Cite 3 super-heróis","Cite 3 coisas que brilham",
    "Cite 3 coisas que podem quebrar","Cite 3 meios de transporte","Cite 3 tipos de doce","Cite 3 objetos redondos",
    "Cite 3 coisas que dão medo","Cite 3 aplicativos de celular","Cite 3 coisas que têm tela","Cite 3 animais domésticos",
    "Cite 3 coisas que existem no banheiro","Cite 3 bebidas sem álcool","Cite 3 personagens de anime","Cite 3 bandas ou cantores",
    "Cite 3 coisas que você encontra num mercado","Cite 3 peças de roupa","Cite 3 comidas que levam queijo","Cite 3 coisas geladas",
    "Cite 3 cidades famosas","Cite 3 esportes olímpicos","Cite 3 coisas que têm teclas","Cite 3 coisas que abrem e fecham",
    "Cite 3 coisas que você não levaria para o espaço","Cite 3 animais selvagens","Cite 3 coisas que têm cheiro forte","Cite 3 coisas que podem voar",
    "Cite 3 personagens de jogos","Cite 3 coisas que você usa no inverno","Cite 3 comidas salgadas","Cite 3 coisas que existem num hospital",
    "Cite 3 objetos que cabem no bolso","Cite 3 coisas que fazem parte de um carro","Cite 3 coisas que você encontra num parque","Cite 3 invenções importantes",
    "Cite 3 coisas que têm bateria","Cite 3 coisas que são transparentes","Cite 3 coisas que podem afundar","Cite 3 coisas que você vê no céu",
    "Cite 3 coisas que têm cheiro bom","Cite 3 coisas que se usa para limpar","Cite 3 coisas que podem ser colecionadas"
  ];
  const state={players:[],match:null},id="fivesecond-game-overlay",$=s=>document.querySelector(s);
  function show(html){return UI.show(id,html,"data-five-action",action,"fivesecond-game-overlay");}
  function stopTimer(){if(state.match&&state.match.timerId){clearInterval(state.match.timerId);state.match.timerId=null;}}
  function home(){stopTimer();state.match=null;state.players=[];UI.home();}
  function setup(){
    state.players=[];
    show('<button class="back-button" data-five-action="home">← Voltar aos jogos</button>'+
      '<div class="setup-heading"><p class="eyebrow">5 SEGUNDOS · PRESSÃO E VELOCIDADE</p><h1>Pense rápido. Fale mais rápido.</h1><p>Você tem cinco segundos para citar três coisas do tema. Parece fácil até todo mundo olhar para você.</p></div>'+
      '<div class="setup-panel"><div class="spy-how-card"><b>5″</b><div><strong>Três respostas antes do tempo</strong><p>O grupo julga se as três respostas foram válidas e diferentes. Quem conseguir marca um ponto.</p></div></div>'+
      '<form id="five-player-form"><label class="field-label" for="five-player-name">Participantes (2 a 12)</label><div class="add-player-row"><input id="five-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>'+
      '<div class="player-list-heading"><span>JOGADORES</span><b id="five-player-count">0 / 12</b></div><div id="five-player-list"></div>'+
      '<label class="field-label" for="five-turns">Turnos por pessoa</label><select class="settings-select" id="five-turns"><option value="1">1 turno</option><option value="2" selected>2 turnos</option><option value="3">3 turnos</option></select>'+
      '<p id="five-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="five-start" data-five-action="start" disabled>Começar desafio <span>↗</span></button></div>');
    $("#five-player-form").addEventListener("submit",addPlayer);renderPlayers();
  }
  function addPlayer(event){
    event.preventDefault();const input=$("#five-player-name"),name=input.value.trim().replace(/\s+/g," ");if(!name)return;
    if(state.players.some(p=>UI.normalize(p)===UI.normalize(name))){$("#five-error").textContent="Nome repetido.";return;}
    if(state.players.length>=12){$("#five-error").textContent="Limite de 12 participantes.";return;}
    state.players.push(name);input.value="";renderPlayers();input.focus();
  }
  function renderPlayers(){
    const list=$("#five-player-list");if(!list)return;$("#five-player-count").textContent=state.players.length+" / 12";$("#five-start").disabled=state.players.length<2;list.innerHTML="";
    state.players.forEach((name,index)=>{const row=document.createElement("div");row.className="stop-player-row";const n=document.createElement("span");n.className="player-number";n.textContent=String(index+1).padStart(2,"0");const label=document.createElement("strong");label.textContent=name;const remove=document.createElement("button");remove.type="button";remove.className="remove-player";remove.textContent="×";remove.addEventListener("click",()=>{state.players.splice(index,1);renderPlayers();});row.append(n,label,remove);list.append(row);});
  }
  function start(){
    const m=state.match={players:state.players.slice(),turnsPerPlayer:Number($("#five-turns").value),turn:0,total:state.players.length*Number($("#five-turns").value),scores:state.players.map(()=>0),prompts:UI.shuffle(PROMPTS),timerId:null,left:5};
    renderHandoff();
  }
  function currentPlayer(){return state.match.turn%state.match.players.length;}
  function renderHandoff(){
    const m=state.match,player=m.players[currentPlayer()];
    stopTimer();show('<div class="game-progress"><span>5 SEGUNDOS · TURNO '+(m.turn+1)+' / '+m.total+'</span><b>'+UI.escape(player.toLocaleUpperCase("pt-BR"))+'</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>É sua vez, <span class="game-gradient">'+UI.escape(player)+'.</span></h1><p>Leia o desafio e tente falar três respostas antes do cronômetro zerar.</p></div>'+
      '<div class="five-turn-card"><strong>5</strong><small>SEGUNDOS</small></div><button class="primary-button full-button" data-five-action="ready">Estou pronto <span>▶</span></button>');
  }
  function begin(){
    const m=state.match;m.left=5;m.prompt=m.prompts.pop()||UI.shuffle(PROMPTS).pop();
    show('<div class="game-progress"><span>5 SEGUNDOS · RESPONDA!</span><b>'+UI.escape(m.players[currentPlayer()].toLocaleUpperCase("pt-BR"))+'</b></div>'+
      '<div class="five-question-card"><small>SEU DESAFIO</small><h1>'+UI.escape(m.prompt)+'</h1></div>'+
      '<div class="five-clock"><strong id="five-time">5</strong><small>SEGUNDOS</small></div>'+
      '<div class="five-actions"><button class="primary-button" data-five-action="success">Consegui! ✓</button><button class="secondary-button" data-five-action="fail">Não consegui</button></div>'+
      '<p class="game-footnote">Fale em voz alta. O grupo decide se as três respostas foram válidas e diferentes.</p>');
    m.timerId=setInterval(()=>{m.left=Math.max(0,m.left-1);const timer=$("#five-time");if(timer)timer.textContent=String(m.left);if(m.left<=3&&m.left>0)UI.sound("timer");if(m.left<=0){stopTimer();judge(false,"O tempo acabou.");}},1000);
  }
  function judge(success,message){
    const m=state.match;stopTimer();if(success)m.scores[currentPlayer()]++;
    UI.sound(success?"success":"warning");
    show('<div class="game-progress"><span>5 SEGUNDOS · RESULTADO</span><b>TURNO '+(m.turn+1)+'</b></div>'+
      '<div class="result-hero '+(success?"result-group":"result-draw")+'"><p class="eyebrow">'+(success?"DESAFIO CUMPRIDO":"DESAFIO PERDIDO")+'</p><div class="result-symbol">'+(success?"✓":"5")+'</div><h1>'+UI.escape(message||"Mandou bem!")+'</h1>'+
      '<p>'+UI.escape(m.players[currentPlayer()])+(success?" marcou um ponto.":" não marcou ponto neste turno.")+'</p></div>'+
      '<button class="primary-button full-button" data-five-action="next">'+(m.turn+1<m.total?"Passar para o próximo":"Ver classificação")+' <span>→</span></button><button class="secondary-button full-button" data-five-action="home">Encerrar partida</button>');
  }
  function finish(){
    const m=state.match,high=Math.max(...m.scores),winners=high>0?m.players.filter((_,index)=>m.scores[index]===high):[];
    UI.award(winners);
    show('<div class="game-progress"><span>5 SEGUNDOS · FIM DE JOGO</span><b>PLACAR</b></div>'+
      '<div class="result-hero result-group"><p class="eyebrow">MAIOR PONTUAÇÃO</p><div class="result-symbol">5″</div><h1>'+(winners.length?UI.escape(winners.join(", ")):"Ninguém pontuou.")+'</h1><p>'+high+' ponto(s)</p></div>'+
      '<div class="ranking-list">'+m.players.map((name,index)=>({name,score:m.scores[index]})).sort((a,b)=>b.score-a.score).map((entry,index)=>'<div class="ranking-row"><span class="ranking-position">'+(index+1)+'</span><strong>'+UI.escape(entry.name)+'</strong><b>'+entry.score+' pts</b></div>').join("")+'</div>'+
      '<button class="primary-button full-button" data-five-action="rematch">Jogar novamente <span>↻</span></button><button class="secondary-button full-button" data-five-action="home">Voltar aos jogos</button>');
  }
  function action(event){
    const name=event.currentTarget.dataset.fiveAction;
    if(name==="home")home();else if(name==="start")start();else if(name==="ready")begin();else if(name==="success")judge(true);else if(name==="fail")judge(false,"Não deu tempo.");else if(name==="next"){state.match.turn++;if(state.match.turn<state.match.total)renderHandoff();else finish();}else if(name==="rematch")start();
  }
  document.addEventListener("click",event=>{const button=event.target.closest('[data-game="fivesecond"]');if(!button)return;event.preventDefault();event.stopImmediatePropagation();setup();},true);
})();