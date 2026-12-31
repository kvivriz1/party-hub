(() => {
  "use strict";
  const UI=window.partyHubGameUI;if(!UI)return;
  const SPECTRA=[
    ["Quente","Frio"],["Fácil","Difícil"],["Barato","Caro"],["Comum","Raro"],["Inofensivo","Perigoso"],
    ["Sem graça","Engraçado"],["Feio","Bonito"],["Lento","Rápido"],["Fraco","Poderoso"],["Tranquilo","Caótico"],
    ["Desconhecido","Famoso"],["Inútil","Indispensável"],["Infantil","Adulto"],["Realista","Fantástico"],
    ["Pequeno","Gigante"],["Ruim","Excelente"],["Tímido","Extrovertido"],["Antigo","Moderno"],
    ["Subestimado","Superestimado"],["Silencioso","Barulhento"],["Simples","Luxuoso"],["Seguro","Arriscado"],
    ["Improvável","Certeza"],["Leve","Pesado"],["Chato","Empolgante"],["Fraco","Resistente"],
    ["Desorganizado","Organizado"],["Pouco saboroso","Delicioso"],["Desnecessário","Essencial"],["Nada assustador","Aterrorizante"]
  ];
  const state={players:[],match:null},id="wavelength-game-overlay",$=s=>document.querySelector(s);
  function show(html){return UI.show(id,html,"data-wave-action",action,"wavelength-game-overlay");}
  function home(){state.match=null;state.players=[];UI.home();}
  function setup(){
    state.players=[];
    show('<button class="back-button" data-wave-action="home">← Voltar aos jogos</button>'+
      '<div class="setup-heading"><p class="eyebrow">WAVELENGTH · SINTONIA DE EQUIPE</p><h1>Leiam a mesma onda.</h1><p>Uma pessoa sabe onde está o alvo numa escala. Ela dá uma pista e o time tenta adivinhar a posição.</p></div>'+
      '<div class="setup-panel"><div class="spy-how-card"><b>◉</b><div><strong>Duas equipes, uma mente coletiva</strong><p>O guia vê o alvo em segredo. O restante da equipe só vê os extremos da escala e a pista.</p></div></div>'+
      '<form id="wave-player-form"><label class="field-label" for="wave-player-name">Participantes (4 a 12)</label><div class="add-player-row"><input id="wave-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>'+
      '<div class="player-list-heading"><span>JOGADORES</span><b id="wave-player-count">0 / 12</b></div><div id="wave-player-list"></div>'+
      '<p id="wave-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="wave-start" data-wave-action="start" disabled>Montar equipes <span>↗</span></button></div>');
    $("#wave-player-form").addEventListener("submit",addPlayer);renderPlayers();
  }
  function addPlayer(event){
    event.preventDefault();const input=$("#wave-player-name"),name=input.value.trim().replace(/\s+/g," ");
    if(!name)return;if(state.players.some(p=>UI.normalize(p)===UI.normalize(name))){$("#wave-error").textContent="Nome repetido.";return;}
    if(state.players.length>=12){$("#wave-error").textContent="Limite de 12 participantes.";return;}
    state.players.push(name);input.value="";renderPlayers();input.focus();
  }
  function renderPlayers(){
    const list=$("#wave-player-list");if(!list)return;$("#wave-player-count").textContent=state.players.length+" / 12";$("#wave-start").disabled=state.players.length<4;list.innerHTML="";
    state.players.forEach((name,index)=>{const row=document.createElement("div");row.className="stop-player-row";const n=document.createElement("span");n.className="player-number";n.textContent=String(index+1).padStart(2,"0");const label=document.createElement("strong");label.textContent=name;const remove=document.createElement("button");remove.type="button";remove.className="remove-player";remove.textContent="×";remove.addEventListener("click",()=>{state.players.splice(index,1);renderPlayers();});row.append(n,label,remove);list.append(row);});
  }
  function start(){
    const teams=[[],[]];state.players.forEach((name,index)=>teams[index%2].push({name,index}));
    state.match={players:state.players.slice(),teams,round:0,total:6,scores:[0,0],used:[],target:50,team:0,clueGiver:0,clue:"",spectrum:null,guess:50};
    nextRound();
  }
  function nextRound(){
    const m=state.match;if(m.round>=m.total){finish();return;}
    m.team=m.round%2;
    const team=m.teams[m.team];
    m.clueGiver=team[(Math.floor(m.round/2))%team.length].index;
    m.spectrum=UI.shuffle(SPECTRA.filter((_,index)=>!m.used.includes(index)));
    const chosenIndex=SPECTRA.indexOf(m.spectrum[0]);m.used.push(chosenIndex);
    m.spectrum=m.spectrum[0];
    m.target=15+Math.floor(Math.random()*71);
    m.clue="";m.guess=50;
    handoff();
  }
  function handoff(){
    const m=state.match,teamName=m.team===0?"AZUL":"LARANJA";
    show('<div class="game-progress"><span>WAVELENGTH · RODADA '+(m.round+1)+' / '+m.total+'</span><b>EQUIPE '+teamName+'</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA O GUIA</p><h1>'+UI.escape(m.players[m.clueGiver])+'.</h1><p>Você vai ver a posição secreta. Memorize-a e escreva uma pista que combine com a escala.</p></div>'+
      '<div class="wave-team-pill '+(m.team===0?"team-blue":"team-orange")+'">EQUIPE '+teamName+'</div>'+
      '<button class="primary-button full-button" data-wave-action="see-target">Ver alvo secreto <span>◉</span></button>');
  }
  function seeTarget(){
    const m=state.match;
    show('<div class="game-progress"><span>WAVELENGTH · PRIVADO</span><b>GUIA</b></div>'+
      '<div class="wave-secret-spectrum"><div class="wave-extremes"><span>'+UI.escape(m.spectrum[0])+'</span><span>'+UI.escape(m.spectrum[1])+'</span></div>'+
      '<div class="wave-track"><i class="wave-secret-dot" style="left:'+m.target+'%"></i></div><strong>'+m.target+'%</strong><small>POSIÇÃO DO ALVO · NÃO REVELE O VALOR</small></div>'+
      '<form id="wave-clue-form"><label class="field-label" for="wave-clue">Sua pista para a equipe</label><input id="wave-clue" maxlength="60" placeholder="Ex.: café recém-passado" required>'+
      '<button class="primary-button full-button" type="submit">Enviar pista e passar o celular <span>→</span></button></form>'+
      '<p class="privacy-note"><span>♢</span> Não diga a posição nem a porcentagem. Dê um exemplo que se encaixe na escala.</p>');
    $("#wave-clue-form").addEventListener("submit",event=>{event.preventDefault();const clue=$("#wave-clue").value.trim();if(!clue)return;m.clue=clue;renderGuess();});
  }
  function renderGuess(){
    const m=state.match;
    show('<div class="game-progress"><span>WAVELENGTH · EQUIPE '+(m.team===0?"AZUL":"LARANJA")+'</span><b>ALVO OCULTO</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PISTA DE '+UI.escape(m.players[m.clueGiver].toLocaleUpperCase("pt-BR"))+'</p><h1>'+UI.escape(m.clue)+'</h1><p>Conversem e decidam onde a pista se encaixa entre os dois extremos.</p></div>'+
      '<div class="wave-guess-panel"><div class="wave-extremes"><span>'+UI.escape(m.spectrum[0])+'</span><span>'+UI.escape(m.spectrum[1])+'</span></div>'+
      '<input id="wave-slider" type="range" min="0" max="100" value="50" step="1" aria-label="Posição na escala"><div class="wave-slider-value"><small>POSIÇÃO ESCOLHIDA</small><strong id="wave-guess-value">50%</strong></div></div>'+
      '<button class="primary-button full-button" data-wave-action="reveal">Revelar o alvo <span>◉</span></button>');
    $("#wave-slider").addEventListener("input",event=>{$("#wave-guess-value").textContent=event.target.value+"%";m.guess=Number(event.target.value);});
  }
  function reveal(){
    const m=state.match,distance=Math.abs(m.guess-m.target);
    const points=distance<=5?4:distance<=10?3:distance<=20?2:distance<=30?1:0;
    m.scores[m.team]+=points;UI.sound(points>=3?"success":"reveal");
    show('<div class="game-progress"><span>WAVELENGTH · RESULTADO</span><b>RODADA '+(m.round+1)+'</b></div>'+
      '<div class="wave-reveal-card"><div class="wave-extremes"><span>'+UI.escape(m.spectrum[0])+'</span><span>'+UI.escape(m.spectrum[1])+'</span></div>'+
      '<div class="wave-track"><i class="wave-target-band" style="left:calc('+m.target+'% - 5%)"></i><i class="wave-secret-dot" style="left:'+m.target+'%"></i><i class="wave-guess-dot" style="left:'+m.guess+'%"></i></div>'+
      '<div class="wave-reveal-values"><span>Alvo: <b>'+m.target+'%</b></span><span>Palpite: <b>'+m.guess+'%</b></span></div></div>'+
      '<div class="result-hero '+(points>=2?"result-group":"result-draw")+'"><p class="eyebrow">'+points+' PONTOS</p><div class="result-symbol">'+(points?"✦":"↔")+'</div><h1>'+(points>=3?"Na mosca!":points?"Boa leitura!":"A onda passou longe.")+'</h1><p>Diferença de '+distance+' pontos na escala.</p></div>'+
      '<div class="wave-score-strip"><span>AZUL <b>'+m.scores[0]+'</b></span><span>LARANJA <b>'+m.scores[1]+'</b></span></div>'+
      '<button class="primary-button full-button" data-wave-action="next">'+(m.round+1<m.total?"Próxima equipe":"Ver resultado final")+' <span>→</span></button><button class="secondary-button full-button" data-wave-action="home">Voltar aos jogos</button>');
  }
  function finish(){
    const m=state.match,highest=Math.max(...m.scores),winners=highest>0?m.scores.map((score,index)=>score===highest?index:-1).filter(x=>x>=0):[];
    winners.forEach(team=>UI.award(m.teams[team].map(player=>player.name)));
    show('<div class="game-progress"><span>WAVELENGTH · FIM DE JOGO</span><b>PLACAR</b></div>'+
      '<div class="result-hero '+(winners.length?"result-group":"result-draw")+'"><p class="eyebrow">'+(winners.length?"VENCEDOR"+(winners.length>1?"ES":""):"SEM PONTOS")+'</p><div class="result-symbol">◉</div><h1>'+(winners.length?winners.map(t=>t===0?"Equipe Azul":"Equipe Laranja").join(" / "):"Nenhuma equipe pontuou.")+'</h1><p>'+highest+' pontos</p></div>'+
      '<div class="wave-score-strip"><span>AZUL <b>'+m.scores[0]+'</b></span><span>LARANJA <b>'+m.scores[1]+'</b></span></div>'+
      '<button class="primary-button full-button" data-wave-action="rematch">Outra partida <span>↻</span></button><button class="secondary-button full-button" data-wave-action="home">Voltar aos jogos</button>');
  }
  function action(event){
    const name=event.currentTarget.dataset.waveAction;
    if(name==="home")home();else if(name==="start")start();else if(name==="see-target")seeTarget();else if(name==="reveal")reveal();else if(name==="next"){state.match.round++;nextRound();}else if(name==="rematch")start();
  }
  document.addEventListener("click",event=>{
    const button=event.target.closest('[data-game="wavelength"]');if(!button)return;
    event.preventDefault();event.stopImmediatePropagation();setup();
  },true);
})();