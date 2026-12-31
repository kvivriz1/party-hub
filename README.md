# Party Hub

Plataforma web mobile-first de party games presenciais, feita para um grupo compartilhar um único celular.

## Versão 0.12.2 — entrega do novo fluxo noturno

- Corrigido o vínculo dos botões de seleção de alvo na noite; cada ação agora encaminha explicitamente para a confirmação privada correspondente.
- Atualizados o identificador do cache offline e o número da versão para garantir que celulares com a versão anterior recebam o novo script.

## Versão 0.12.1 — chamada noturna no Lobisomem

- Refeito o turno noturno do Lobisomem para jogar com o celular no centro da roda, mantendo os demais de olhos fechados.
- Adicionado sinal sonoro de chamada em volume elevado, teste de áudio na configuração e aviso diferente para o amanhecer.
- Contagem inicial configurável de 3, 5 ou 7 segundos e intervalo de 3 segundos entre papéis para recolocar o aparelho no centro.
- As escolhas de lobisomens e médico são confirmadas em privado; a vidente vê o resultado em uma tela privada. O celular tenta manter a tela ativa durante a noite.
- Atualizados o guia de regras e os testes de navegador.

## Versão 0.12.0 — sorte, dados e jogos de traição

- Stop agora soma bônus de velocidade de 0 a 10 pontos por rodada, calculado pelo tempo real e pela proporção de respostas válidas; folhas encerradas pelo cronômetro recebem zero de bônus.
- Adicionados Roleta da Sorte (oito resultados equiprováveis), Corrida dos Dados (arriscar ou guardar), A Resistência (missões secretas e sabotagem) e Lobisomem (papéis ocultos, noite, investigação, proteção e votação).
- Catálogo atualizado para 18 jogos, com filtro dedicado a jogos de sorte.
- Ampliada a suíte Playwright e o cache offline para os quatro novos módulos.

## Versão 0.11.1 — correções de privacidade, navegação e ranking
- Corrigida a distribuição de números do Ito e o envio de pistas do Just One para excluir o adivinhador.
- Corrigida a passagem de votação no Duas Verdades e Uma Mentira quando o autor seria o primeiro a votar.
- Unificado o ranking da visita para todos os jogos; removido o handler antigo que interceptava o botão global.
- Adicionada saída explícita de qualquer etapa do Detetive e padronizada a navegação do Impostor.
- Empate de zero pontos no Wavelength não é mais registrado como vitória.
- Expandida a suíte Playwright para os 14 jogos, filtros, ranking e funcionamento offline.

## Versão 0.11.0 — 14 jogos, catálogo pesquisável e ranking funcional

### Impostor
- Configuração de 3 a 20 participantes.
- Temas: variada, comida, animais, lugares, objetos, personagens, profissões, tecnologia, transportes, esportes, filmes e séries, jogos, música, natureza, marcas, roupas, escola ou lista personalizada.
- O impostor não recebe a categoria: recebe uma palavra associada à palavra secreta.
- Na lista personalizada, cada entrada usa o formato `Palavra=Associação` (ex.: `Minecraft=Blocos`).
- Configuração de um ou mais impostores e opção para eles conhecerem ou não seus aliados.
- Partida por rodadas: dicas, votação secreta, abstenção, eliminações e condições de vitória.
- Eventos surpresa secretos (30% de chance por partida): todos impostores, associação trocada, palavra diferente ou impostor extra.

### Sincronia
- De 3 a 20 participantes e partidas de 3, 5 ou 7 rodadas.
- Cada rodada sorteia uma pergunta comum.
- Cada participante registra uma resposta privada no celular compartilhado.
- Respostas idênticas dão 1 ponto a cada pessoa do grupo sincronizado.
- Placar final e ranking temporário da visita.

### Detetive
- De 3 a 8 jogadores; cada participante escolhe um personagem diferente entre os oito suspeitos.
- 8 suspeitos, 8 armas e 11 locais. Três cartas (uma de cada categoria) ficam no envelope confidencial; as outras 24 são distribuídas em mãos privadas.
- Tabuleiro digital próprio com salas ilustradas, corredores conectados, peões com retratos e imagens para as armas.
- Movimento por dado com controle direcional grande, atalhos para entrar em salas, casas visitadas destacadas e opção de desfazer o último passo.
- Personagens ativos começam em casas próprias nos corredores; personagens não selecionados ficam em suas posições de espera.
- Passagens secretas entre Prefeitura e Hospital, e entre Estação de trem e Mansão; limite de três usos por jogador.
- Sugestões feitas dentro da sala atual movem o peão do suspeito e a arma citados para essa sala.
- Refutação privada: a primeira pessoa com uma carta correspondente mostra apenas uma carta para quem fez a sugestão.
- Bloco de anotações individual, com cartas da própria mão pré-marcadas e espaço para marcar deduções.
- Uma acusação por jogador. Acusação incorreta elimina o jogador das jogadas, mas ele continua mostrando cartas para refutar sugestões.
- O mapa e os nomes dos locais são uma adaptação digital própria inspirada no Detetive da Estrela; não reproduzem o tabuleiro gráfico físico.

### Mímica
- De 3 a 20 participantes.
- Temas variados e tempo configurável de 45, 60 ou 90 segundos por pessoa.
- A palavra aparece somente para o participante que vai atuar.
- Depois, a tela mostra apenas o cronômetro para o grupo.
- O grupo marca quando acertar; também é possível pular a palavra.
- Placar por participante e ranking temporário da visita.

### Stop! (Adedonha)
- De 2 a 12 participantes, com 4 a 10 categorias personalizáveis.
- Partidas de 3, 5 ou 7 rodadas e 45, 60 ou 90 segundos por participante.
- Letras sorteadas sem repetição; cada pessoa preenche sua folha em segredo no celular compartilhado.
- Conferência coletiva por categoria, com opção de contestar respostas.
- Pontuação: 10 pontos por resposta válida única, 5 por resposta válida repetida e 0 por resposta vazia, com letra errada ou invalidada.

### Quem Sou Eu?
- De 2 a 12 participantes, com baralhos de animais, personagens, profissões, comidas, objetos, lugares, filmes/séries e jogos.
- Tempo configurável de 45, 60, 90 ou 120 segundos por participante.
- A palavra fica visível para o grupo; a pessoa da vez segura o celular voltado para os demais e tenta adivinhar pelas pistas.
- Cada acerto vale 1 ponto; é possível pular palavras ou encerrar o turno antes do tempo.

### Batalha Naval
- Dois participantes, com frota privada de uma Fragata (3 casas), um Submarino (2) e um Patrulha (2).
- Grade de 7×7, coordenadas A–G e 1–7.
- Frotas sorteadas sem sobreposição, com opção de sortear novamente durante a etapa privada.
- Ataques alternados por coordenada; acertos, água e navios afundados são identificados.
- Vitória ao atingir todas as sete casas da frota adversária.

### Ito
- De 3 a 10 participantes; cada pessoa recebe um número secreto diferente de 1 a 100.
- Tema sorteado, pistas curtas em segredo e ordenação crescente coletiva.
- A equipe vence se a sequência inteira estiver correta.

### Spyfall
- De 3 a 10 participantes; local e função são distribuídos em segredo, com um espião sem conhecimento do local.
- Discussão temporizada, tentativa de adivinhar o local e votação secreta.
- Placar por rodadas.

### Just One
- De 3 a 10 participantes; uma pessoa adivinha e as demais enviam uma pista de uma palavra.
- Pistas repetidas são canceladas; pistas inválidas podem ser removidas antes da tentativa única.
- Pontuação cooperativa por palavra descoberta.

### Wavelength
- De 4 a 12 participantes, divididos em duas equipes.
- O guia vê um alvo secreto numa escala de 0 a 100 e escreve uma pista; a equipe posiciona o controle.
- Seis rodadas, com pontos baseados na distância do alvo.

### 5 Segundos
- De 2 a 12 participantes, com um a três turnos por pessoa.
- Cada desafio pede três respostas em cinco segundos.
- O grupo julga se a tentativa foi válida; cada sucesso vale um ponto.

### Duas Verdades e Uma Mentira
- De 3 a 12 participantes; cada pessoa escreve três afirmações e marca a mentira em segredo.
- Os demais votam privadamente. Quem acerta pontua; quem engana a maioria recebe bônus.

### Quem é Mais Provável?
- De 3 a 20 participantes, com 5, 10 ou 15 situações.
- Votos secretos, sem votar em si mesmo, com revelação coletiva por situação.
- O placar final mostra quem recebeu mais votos.

## Guia de regras
A interface tem uma aba **Regras** para cada um dos 14 jogos, com preparação, objetivo, turnos e condições de vitória. O catálogo também tem busca e filtros por categoria.

## Instalação e uso offline
- O Party Hub pode ser instalado como aplicativo pelo navegador compatível.
- Após a primeira abertura online, o service worker mantém a interface, os jogos e as ilustrações em cache para uso offline.
- Efeitos sonoros são opcionais e podem ser desligados no topo da página.

## Privacidade e dados
- Sem cadastro, login ou backend.
- Nomes, cartas e pontuação ficam somente na memória da página.
- Recarregar a página reinicia a visita e o ranking.
- O celular é compartilhado: informações privadas aparecem apenas nas telas de passagem do aparelho entre participantes.

## Executar
Abra `index.html` em um navegador. O projeto não exige dependências nem etapa de build.

## Publicar com GitHub Pages
1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde a publicação.

## Arquivos
- `index.html` — estrutura da aplicação, navegação e guia de regras.
- `styles.css` — identidade visual, responsividade e tabuleiro.
- `app.js` — fluxo geral, ranking e navegação das regras.
- `impostor.js` — lógica do Impostor e associações semânticas.
- `sync.js` — lógica de Sincronia.
- `detective.js` — tabuleiro digital, cartas ilustradas, controles direcionais, sugestões, refutações e acusações.
- `assets/detective/characters.webp` — retratos dos personagens.
- `assets/detective/rooms.svg` — ilustrações dos locais.
- `assets/detective/weapons.svg` — ilustrações das armas.
- `mime.js` — palavras, cronômetro e pontuação da Mímica.
- `stop.js` — Stop/Adedonha com folhas privadas, conferência e pontuação.
- `whoami.js` — Quem Sou Eu com baralhos, cronômetro e pontuação por acertos.
- `battleship.js` — Batalha Naval com frotas privadas e combate em grade 7×7.
- `game-core.js` — navegação comum dos overlays e utilitários dos novos jogos.
- `ito.js`, `spyfall.js`, `justone.js`, `wavelength.js`, `fivesecond.js`, `twotruths.js`, `mostlikely.js`, `roulette.js`, `dice-race.js`, `resistance.js` e `werewolf.js` — modos adicionais pass-and-play.
- `sound.js` — efeitos sonoros leves, com controle para ligar/desligar.
- `pwa.js`, `manifest.webmanifest` e `service-worker.js` — instalação e cache offline.
- `tests/smoke.cjs` e `.github/workflows/qa.yml` — testes automáticos de navegador.
- `README.md` — documentação do projeto.
