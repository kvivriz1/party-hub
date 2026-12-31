(() => {
  "use strict";
  const UI=window.partyHubGameUI;if(!UI)return;
  const PROMPTS=[
    "Quem é mais provável de dormir durante um filme?","Quem sobreviveria melhor numa ilha deserta?",
    "Quem ficaria famoso por acidente?","Quem se perderia mesmo usando GPS?","Quem gastaria todo o dinheiro numa viagem?",
    "Quem viraria meme na internet?","Quem adotaria um animal exótico?","Quem riria numa situação séria?",
    "Quem seria o primeiro a entrar numa casa mal-assombrada?","Quem esqueceria o próprio aniversário?",
    "Quem faria amizade com um desconhecido na fila?","Quem ganharia um reality show?","Quem seria um ótimo detetive?",
    "Quem esqueceria onde estacionou o carro?","Quem começaria uma banda do nada?","Quem teria mais chance de virar astronauta?",
    "Quem pediria comida e depois roubaria a dos outros?","Quem ficaria rico com uma ideia maluca?",
    "Quem sobreviveria melhor a um apocalipse zumbi?","Quem seria o pior espião?",
    "Quem faria uma compra por impulso às três da manhã?","Quem conseguiria convencer todo mundo de uma mentira?",
    "Quem seria o primeiro a dançar numa festa?","Quem teria mais chance de ganhar um prêmio Nobel?",
    "Quem chegaria atrasado ao próprio casamento?","Quem viraria professor sem querer?",
    "Quem teria mais chance de morar em outro país?","Quem falaria com animais como se eles respondessem?",
    "Quem conseguiria passar um dia inteiro sem celular?","Quem seria confundido com uma celebridade?",
    "Quem teria mais chance de esquecer o nome de alguém logo depois de conhecer?","Quem faria uma trilha e levaria coisas demais?",
    "Quem seria o melhor chef de cozinha?","Quem acabaria trabalhando num circo?",
    "Quem seria o primeiro a rir de uma piada ruim?","Quem mandaria mensagem no grupo errado?",
    "Quem teria mais chance de comprar um negócio só porque estava em promoção?","Quem faria amizade com o vilão de um filme?",
    "Quem venceria uma competição de karaokê?","Quem dormiria numa viagem de cinco minutos?",
    "Quem seria o melhor presidente de um país fictício?","Quem criaria uma teoria da conspiração?",
    "Quem teria mais chance de esquecer a senha de tudo?","Quem faria uma tatuagem por impulso?",
    "Quem conseguiria viver numa cabana sem internet?","Quem acabaria virando influenciador?",
    "Quem teria mais chance de adotar todos os animais de um abrigo?","Quem seria o pior motorista de fuga?",
    "Quem faria uma apresentação sem preparar nada?","Quem seria capaz de comer a mesma comida por uma semana?",
    "Quem se tornaria amigo de um robô?","Quem faria uma viagem só para experimentar uma sobremesa?",
    "Quem teria mais chance de vencer um jogo de estratégia?","Quem seria o primeiro a abrir a geladeira numa festa?",
    "Quem confundiria uma pessoa com outra e continuaria conversando?","Quem ficaria mais tempo numa loja de tecnologia?",
    "Quem inventaria uma desculpa muito elaborada?","Quem se tornaria famoso por um talento inútil?",
    "Quem teria mais chance de esquecer o motivo de ter entrado num cômodo?","Quem faria uma amizade improvável?"
  ];
  const state={players:[],match:null},id="mostlikely-game-overlay",$=s=>document.querySelector(s);
  function show(html){return UI.show(id,html,"data-most-action",action,"mostlikely-game-overlay");}
  function home(){state.match=null;state.players=[];UI.home();}
  function setup(){
    state.players=[];
    show('<button class="back-button" data-most-action="home">← Voltar aos jogos</button>'+
      '<div class="setup-heading"><p class="eyebrow">QUEM É MAIS PROVÁVEL? · VOTAÇÃO</p><h1>O grupo já tem uma opinião.</h1><p>Uma situação aparece, todo mundo escolhe em segredo quem mais combina com ela e os votos são revelados juntos.</p></div>'+
      '<div class="setup-panel"><div class="spy-how-card"><b>☝</b><div><strong>Votação secreta</strong><p>Não vale escolher a si mesmo. Os votos ficam ocultos até todo mundo responder.</p></div></div>'+
      '<form id="most-player-form"><label class="field-label" for="most-player-name">Participantes (3 a 20)</label><div class="add-player-row"><input id="most-player-name" maxlength="18" placeholder="Ex.: Ana" required><button class="add-button" type="submit">+</button></div></form>'+
      '<div class="player-list-heading"><span>JOGADORES</span><b id="most-player-count">0 / 20</b></div><div id="most-player-list"></div>'+
      '<label class="field-label" for="most-rounds">Quantidade de situações</label><select class="settings-select" id="most-rounds"><option value="5">5 situações</option><option value="10" selected>10 situações</option><option value="15">15 situações</option></select>'+
      '<p id="most-error" class="form-error" role="alert"></p><button class="primary-button full-button" id="most-start" data-most-action="start" disabled>Começar votação <span>↗</span></button></div>');
    $("#most-player-form").addEventListener("submit",addPlayer);renderPlayers();
  }
  function addPlayer(event){
    event.preventDefault();const input=$("#most-player-name"),name=input.value.trim().replace(/\s+/g," ");if(!name)return;
    if(state.players.some(p=>UI.normalize(p)===UI.normalize(name))){$("#most-error").textContent="Nome repetido.";return;}
    if(state.players.length>=20){$("#most-error").textContent="Limite de 20 participantes.";return;}
    state.players.push(name);input.value="";renderPlayers();input.focus();
  }
  function renderPlayers(){
    const list=$("#most-player-list");if(!list)return;$("#most-player-count").textContent=state.players.length+" / 20";$("#most-start").disabled=state.players.length<3;list.innerHTML="";
    state.players.forEach((name,index)=>{const row=document.createElement("div");row.className="stop-player-row";const n=document.createElement("span");n.className="player-number";n.textContent=String(index+1).padStart(2,"0");const label=document.createElement("strong");label.textContent=name;const remove=document.createElement("button");remove.type="button";remove.className="remove-player";remove.textContent="×";remove.addEventListener("click",()=>{state.players.splice(index,1);renderPlayers();});row.append(n,label,remove);list.append(row);});
  }
  function start(){
    const m=state.match={players:state.players.slice(),rounds:Number($("#most-rounds").value),round:0,totalVotes:state.players.map(()=>0),prompts:UI.shuffle(PROMPTS),votes:[],voter:0};
    nextRound();
  }
  function nextRound(){
    const m=state.match;if(m.round>=m.rounds){finish();return;}
    m.prompt=m.prompts.pop()||UI.shuffle(PROMPTS).pop();m.votes=Array(m.players.length).fill(-1);m.voter=0;voteHandoff();
  }
  function voteHandoff(){
    const m=state.match,name=m.players[m.voter];
    show('<div class="game-progress"><span>MAIS PROVÁVEL · SITUAÇÃO '+(m.round+1)+' / '+m.rounds+'</span><b>VOTO '+(m.voter+1)+' / '+m.players.length+'</b></div>'+
      '<div class="game-heading"><p class="eyebrow">PASSE O CELULAR PARA</p><h1>Vez de <span class="game-gradient">'+UI.escape(name)+'.</span></h1><p>Leia a situação e escolha quem mais combina com ela. Seu voto ficará escondido.</p></div>'+
      '<div class="most-prompt-card"><small>QUEM É MAIS PROVÁVEL?</small><strong>'+UI.escape(m.prompt)+'</strong></div>'+
      '<div class="most-vote-list">'+m.players.map((player,index)=>index===m.voter?"":'<button type="button" class="secondary-button full-button" data-most-vote="'+index+'">'+UI.escape(player)+'</button>').join("")+'</div>'+
      '<button class="vote-skip" data-most-vote="-1">Abster-se</button>');
    $("#mostlikely-game-overlay").querySelectorAll("[data-most-vote]").forEach(button=>button.addEventListener("click",()=>saveVote(Number(button.dataset.mostVote))));
  }
  function saveVote(value){
    const m=state.match;m.votes[m.voter]=value;if(value>=0)m.totalVotes[value]++;
    m.voter++;if(m.voter<m.players.length)voteHandoff();else reveal();
  }
  function reveal(){
    const m=state.match,counts=m.players.map((_,index)=>m.votes.filter(value=>value===index).length);
    const high=Math.max(...counts),winners=counts.map((count,index)=>count===high&&count>0?index:-1).filter(index=>index>=0);
    const result=m.players.map((name,index)=>({name,count:counts[index],index})).sort((a,b)=>b.count-a.count||a.index-b.index);
    UI.sound("reveal");
    show('<div class="game-progress"><span>MAIS PROVÁVEL · RESULTADO</span><b>RODADA '+(m.round+1)+'</b></div>'+
      '<div class="result-hero '+(winners.length?"result-group":"result-draw")+'"><p class="eyebrow">A OPINIÃO DA GALERA</p><div class="result-symbol">☝</div><h1>'+(winners.length?UI.escape(winners.map(index=>m.players[index]).join(", ")):"Ninguém recebeu votos.")+'</h1>'+
      '<p>'+(winners.length?high+' voto(s) nesta situação.':'Todo mundo se absteve.')+'</p></div>'+
      '<div class="most-prompt-card compact-most-prompt"><small>SITUAÇÃO</small><strong>'+UI.escape(m.prompt)+'</strong></div>'+
      '<div class="ranking-list">'+result.map((entry,index)=>'<div class="ranking-row"><span class="ranking-position">'+(index+1)+'</span><strong>'+UI.escape(entry.name)+'</strong><b>'+entry.count+' voto(s)</b></div>').join("")+'</div>'+
      '<button class="primary-button full-button" data-most-action="next">'+(m.round+1<m.rounds?"Próxima situação":"Ver resultado geral")+' <span>→</span></button><button class="secondary-button full-button" data-most-action="home">Voltar aos jogos</button>');
  }
  function finish(){
    const m=state.match,high=Math.max(...m.totalVotes),winners=m.players.filter((_,index)=>m.totalVotes[index]===high&&high>0);
    if(winners.length)UI.award(winners);
    show('<div class="game-progress"><span>MAIS PROVÁVEL · FIM DE JOGO</span><b>VOTOS TOTAIS</b></div>'+
      '<div class="result-hero result-group"><p class="eyebrow">A PESSOA MAIS VOTADA</p><div class="result-symbol">★</div><h1>'+(winners.length?UI.escape(winners.join(", ")):"Empate sem votos")+'</h1><p>'+high+' voto(s) recebidos ao longo da partida.</p></div>'+
      '<div class="ranking-list">'+m.players.map((name,index)=>({name,count:m.totalVotes[index],index})).sort((a,b)=>b.count-a.count||a.index-b.index).map((entry,index)=>'<div class="ranking-row"><span class="ranking-position">'+(index+1)+'</span><strong>'+UI.escape(entry.name)+'</strong><b>'+entry.count+' voto(s)</b></div>').join("")+'</div>'+
      '<button class="primary-button full-button" data-most-action="rematch">Jogar novamente <span>↻</span></button><button class="secondary-button full-button" data-most-action="home">Voltar aos jogos</button>');
  }
  function action(event){
    const name=event.currentTarget.dataset.mostAction;
    if(name==="home")home();else if(name==="start")start();else if(name==="next"){state.match.round++;nextRound();}else if(name==="rematch")start();
  }
  document.addEventListener("click",event=>{const button=event.target.closest('[data-game="mostlikely"]');if(!button)return;event.preventDefault();event.stopImmediatePropagation();setup();},true);
})();