(() => {
  "use strict";
  const UI=window.partyHubGameUI;if(!UI)return;
  const state={players:[],match:null},id="twotruths-game-overlay",$=s=>document.querySelector(s);
  function show(html){return UI.show(id,html,"data-truth-action",action,"twotruths-game-overlay");}
  function home(){state.match=null;state.players=[];UI.home();}
  function setup(){
    state.players=[];
    show('<button class="back-button" data-truth-action="home">← Voltar aos jogos</button>'+
      '<div class="setup-heading"><p class="eyebrow">DUAS VERDADES E UMA MENTIRA</p><h1>Quem consegue enganar a galera?</h1><p>Conte três histórias sobre você. Duas são verdadeiras e uma é mentira. Os outros tentam descobrir qual é a falsa.</p></div>'+
      '<div class="setup-panel"><div class="spy-how-card"><b>2 + 1</b><div><strong>Três afirmações, uma blefe</strong><p>Escreva tudo em segredo, marque qual é a mentira e deixe o grupo votar antes de revelar.</p></div></div>'+
      '<form id="truth-player-form"><label class="field-label" for="truth-player-name">Participantes (3 a 12)</label><div class="add-player-row"><input id="truth-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>'+
      '<div class="player-list-heading"><span>JOGADORES</span><b id="truth-player-count">0 / 12</b></div><div id="truth-player-list"></div>'+
      '<p id="truth-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="truth-start" data-truth-action="start" disabled>Começar a rodada <span>↗</span></button></div>');
    $("#truth-player-form").addEventListener("submit",addPlayer);renderPlayers();
  }
  function addPlayer(event){
    event.preventDefault();const input=$("#truth-player-name"),name=input.value.trim().replace(/\s+/g," ");if(!name)return;
    if(state.players.some(p=>UI.normalize(p)===UI.normalize(name))){$("#truth-error").textContent="Nome repetido.";return;}
    if(state.players.length>=12){$("#truth-error").textContent="Limite de 12 participantes.";return;}
    state.players.push(name);input.value="";renderPlayers();input.focus();
  }
  function renderPlayers(){
    const list=$("#truth-player-list");if(!list)return;$("#truth-player-count").textContent=state.players.length+" / 12";$("#truth-start").disabled=state.players.length<3;list.innerHTML="";
    state.players.forEach((name,index)=>{const row=document.createElement("div");row.className="stop-player-row";const n=document.createElement("span");n.className="player-number";n.textContent=String(index+1).padStart(2,"0");const label=document.createElement("strong");label.textContent=name;const remove=document.createElement("button");remove.type="button";remove.className="remove-player";remove.textContent="×";remove.addEventListener("click",()=>{state.players.splice(index,1);renderPlayers();});row.append(n,label,remove);list.append(row);});
  }
  function start(){
    state.match={players:state.players.slice(),current:0,submissions:[],scores:state.players.map(()=>0),voterIndex:0,votes:[]};
    statementHandoff();
  }
  function statementHandoff(){
    const m=state.match,player=m.players[m.current];
    show('<div class="game-progress"><span>DUAS VERDADES · '+(m.current+1)+' / '+m.players.length+'</span><b>PREPARAÇÃO PRIVADA</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR</p><h1>Vez de <span class="game-gradient">'+UI.escape(player)+'.</span></h1><p>Escreva três afirmações sobre você. Duas devem ser verdadeiras e uma deve ser inventada.</p></div>'+
      '<button class="primary-button full-button" data-truth-action="write">Escrever minhas afirmações <span>✎</span></button>');
  }
  function writeStatements(){
    const m=state.match;
    show('<div class="game-progress"><span>DUAS VERDADES · SEGREDO</span><b>'+UI.escape(m.players[m.current].toLocaleUpperCase("pt-BR"))+'</b></div>'+
      '<div class="game-heading compact-heading"><p class="eyebrow">SÓ VOCÊ DEVE VER</p><h1>Prepare o <span class="game-gradient">blefe.</span></h1><p>Escreva três frases curtas e marque exatamente uma como mentira. Não deixe ninguém ver esta tela.</p></div>'+
      '<form id="truth-statements-form" class="truth-statements-form">'+[0,1,2].map(index=>'<label class="truth-statement-field"><span>AFIRMAÇÃO '+(index+1)+'</span><textarea maxlength="160" rows="2" name="statement-'+index+'" placeholder="Escreva uma afirmação sobre você..." required></textarea><label class="truth-radio"><input type="radio" name="lie" value="'+index+'" '+(index===0?"checked":"")+'><span>Esta é a mentira</span></label></label>').join("")+
      '<button class="primary-button full-button" type="submit">Salvar em segredo <span>→</span></button></form>');
    $("#truth-statements-form").addEventListener("submit",saveStatements);
  }
  function saveStatements(event){
    event.preventDefault();const m=state.match;
    const statements=[0,1,2].map(index=>$('textarea[name="statement-'+index+'"]').value.trim());
    if(statements.some(text=>!text)){return;}
    if(new Set(statements.map(UI.normalize)).size!==3){$("#truth-statements-form").insertAdjacentHTML("afterbegin",'<p class="form-error">As três afirmações precisam ser diferentes.</p>');return;}
    const lie=Number($('input[name="lie"]:checked').value);
    m.submissions.push({owner:m.current,statements,lie});
    m.current++;
    if(m.current<m.players.length)statementHandoff();else{m.current=0;presentRound();}
  }
  function presentRound(){
    const m=state.match,entry=m.submissions[m.current];
    show('<div class="game-progress"><span>DUAS VERDADES · VOTAÇÃO</span><b>'+(m.current+1)+' / '+m.players.length+'</b></div>'+
      '<div class="game-heading"><p class="eyebrow">QUEM ESTÁ CONTANDO?</p><h1>Conhecem <span class="game-gradient">'+UI.escape(m.players[entry.owner])+'</span> mesmo?</h1><p>Leiam as três afirmações e conversem. Uma delas é mentira.</p></div>'+
      '<div class="truth-public-statements">'+entry.statements.map((text,index)=>'<div class="truth-public-statement"><b>'+(index+1)+'</b><span>'+UI.escape(text)+'</span></div>').join("")+'</div>'+
      '<button class="primary-button full-button" data-truth-action="vote-start">Começar votação secreta <span>→</span></button>');
  }
  function voteHandoff(){
    const m=state.match,entry=m.submissions[m.current],voter=m.voterIndex;
    while(voter===entry.owner){m.voterIndex++;if(m.voterIndex>=m.players.length){resolveRound();return;} }
    const active=m.players[m.voterIndex];
    show('<div class="game-progress"><span>DUAS VERDADES · VOTO '+(m.voterIndex+1)+' / '+m.players.length+'</span><b>SECRETO</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>'+UI.escape(active)+'.</h1><p>Qual das três afirmações você acha que é mentira?</p></div>'+
      '<div class="truth-public-statements">'+entry.statements.map((text,index)=>'<button type="button" class="truth-vote-option" data-truth-vote="'+index+'"><b>'+(index+1)+'</b><span>'+UI.escape(text)+'</span></button>').join("")+'</div>');
    $("#twotruths-game-overlay").querySelectorAll("[data-truth-vote]").forEach(button=>button.addEventListener("click",()=>saveVote(Number(button.dataset.truthVote))));
  }
  function saveVote(value){
    const m=state.match;m.votes.push({voter:m.voterIndex,choice:value});m.voterIndex++;
    const owner=m.submissions[m.current].owner;
    while(m.voterIndex<m.players.length&&m.voterIndex===owner)m.voterIndex++;
    if(m.voterIndex>=m.players.length)resolveRound();else voteHandoff();
  }
  function resolveRound(){
    const m=state.match,entry=m.submissions[m.current],counts=[0,0,0];
    m.votes.forEach(vote=>{counts[vote.choice]++;if(vote.choice===entry.lie)m.scores[vote.voter]++;});
    const correctVotes=counts[entry.lie],deceived=m.players.length-1-correctVotes;
    if(deceived>correctVotes)m.scores[entry.owner]++;
    const rows=entry.statements.map((text,index)=>'<div class="truth-result-statement '+(index===entry.lie?"is-lie":"")+'"><b>'+(index+1)+'</b><span>'+UI.escape(text)+'</span><strong>'+(index===entry.lie?"ERA A MENTIRA":"VERDADE")+'</strong></div>').join("");
    UI.sound("reveal");
    show('<div class="game-progress"><span>DUAS VERDADES · REVELAÇÃO</span><b>'+UI.escape(m.players[entry.owner])+'</b></div>'+
      '<div class="result-hero '+(correctVotes>deceived?"result-group":"result-draw")+'"><p class="eyebrow">A MENTIRA ERA A NÚMERO '+(entry.lie+1)+'</p><div class="result-symbol">◉</div><h1>'+correctVotes+' de '+(m.players.length-1)+' descobriram.</h1><p>'+(deceived>correctVotes?UI.escape(m.players[entry.owner])+" conseguiu enganar a maioria.": "A maioria percebeu o blefe.")+'</p></div>'+
      '<div class="truth-result-list">'+rows+'</div><div class="truth-vote-counts">'+counts.map((count,index)=>'<span><b>'+(index+1)+'</b>'+count+' voto(s)</span>').join("")+'</div>'+
      '<button class="primary-button full-button" data-truth-action="next">'+(m.current+1<m.players.length?"Próxima pessoa":"Ver classificação final")+' <span>→</span></button>');
  }
  function finish(){
    const m=state.match,high=Math.max(...m.scores),winners=m.players.filter((_,index)=>m.scores[index]===high);
    UI.award(winners);
    show('<div class="game-progress"><span>DUAS VERDADES · FIM DE JOGO</span><b>PLACAR</b></div>'+
      '<div class="result-hero result-group"><p class="eyebrow">DETECTIVES DO BLEFE</p><div class="result-symbol">★</div><h1>'+UI.escape(winners.join(", "))+'</h1><p>'+high+' ponto(s)</p></div>'+
      '<div class="ranking-list">'+m.players.map((name,index)=>({name,score:m.scores[index]})).sort((a,b)=>b.score-a.score).map((entry,index)=>'<div class="ranking-row"><span class="ranking-position">'+(index+1)+'</span><strong>'+UI.escape(entry.name)+'</strong><b>'+entry.score+' pts</b></div>').join("")+'</div>'+
      '<button class="primary-button full-button" data-truth-action="rematch">Jogar novamente <span>↻</span></button><button class="secondary-button full-button" data-truth-action="home">Voltar aos jogos</button>');
  }
  function action(event){
    const name=event.currentTarget.dataset.truthAction;
    if(name==="home")home();else if(name==="start")start();else if(name==="write")writeStatements();else if(name==="vote-start"){state.match.voterIndex=0;state.match.votes=[];voteHandoff();}else if(name==="next"){state.match.current++;state.match.voterIndex=0;state.match.votes=[];if(state.match.current<state.match.players.length)presentRound();else finish();}else if(name==="rematch")start();
  }
  document.addEventListener("click",event=>{const button=event.target.closest('[data-game="twotruths"]');if(!button)return;event.preventDefault();event.stopImmediatePropagation();setup();},true);
})();