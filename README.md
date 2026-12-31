# Party Hub

Plataforma web mobile-first de party games presenciais, feita para um grupo compartilhar um único celular.

## Versão 0.5.1 — quatro jogos jogáveis

### Impostor
- Configuração de 3 a 20 participantes.
- Temas: variada, comida, animais, lugares, objetos, personagens, profissões, tecnologia, transportes, esportes, filmes e séries, jogos, música, natureza, marcas, roupas, escola ou lista personalizada.
- O impostor não recebe a categoria: recebe uma palavra associada à palavra secreta.
- Na lista personalizada, cada entrada usa o formato `Palavra=Associação` (ex.: `Minecraft=Blocos`).
- Configuração de um ou mais impostores e opção para eles conhecerem ou não seus aliados.
- Partida por rodadas: dicas, votação secreta, abstenção, eliminações e condições de vitória.
- Eventos surpresa secretos (30% de chance por partida): todos impostores, associação trocada (pista plausível ligada a outra palavra), palavra diferente ou impostor extra. O jogo nunca anuncia qual evento foi sorteado.
- Histórico de rodadas e pontuação temporária.

### Sincronia
- De 3 a 20 participantes e partidas de 3, 5 ou 7 rodadas.
- Cada rodada sorteia uma pergunta comum.
- Cada participante registra uma resposta privada no celular compartilhado.
- As respostas são reveladas ao final da rodada.
- Respostas idênticas dão 1 ponto a cada pessoa do grupo sincronizado.
- Placar final e ranking temporário da visita.

### Detetive
- De 3 a 20 investigadores.
- Um caso é sorteado automaticamente.
- Cada caso traz história, suspeitos, depoimentos e evidências.
- O grupo discute as pistas e cada participante registra uma acusação secreta.
- Abstenções, empates e contagem de votos são tratados automaticamente.
- O resultado revela o culpado e a explicação das evidências.
- Resolver o caso concede uma vitória a todos os investigadores.

### Mímica
- De 3 a 20 participantes.
- Temas variados e tempo configurável de 45, 60 ou 90 segundos por pessoa.
- A palavra aparece somente para o participante que vai atuar.
- Depois, a tela mostra apenas o cronômetro para o grupo.
- O grupo marca quando acertar; também é possível pular a palavra.
- Placar por participante e ranking temporário da visita.

## Privacidade e dados
- Sem cadastro, login ou backend.
- Nomes e pontuação ficam somente na memória da página.
- Recarregar a página reinicia a visita e o ranking.
- O celular é compartilhado: cada jogador deve visualizar suas informações privadas somente quando estiver sozinho com a tela.

## Executar
Abra `index.html` em um navegador. O projeto não exige dependências nem etapa de build.

## Publicar com GitHub Pages
1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde a publicação.

## Arquivos
- `index.html` — estrutura da aplicação e carregamento dos modos.
- `styles.css` — identidade visual e responsividade.
- `app.js` — fluxo geral e telas-base.
- `impostor.js` — lógica do Impostor e associações semânticas.
- `sync.js` — lógica de Sincronia.
- `detective.js` — casos, pistas e votação do Detetive.
- `mime.js` — palavras, cronômetro e pontuação da Mímica.
- `README.md` — documentação do projeto.
