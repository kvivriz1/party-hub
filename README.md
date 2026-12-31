# Party Hub

Plataforma web mobile-first de party games presenciais, feita para um grupo compartilhar um único celular.

## Versão 0.3.0 — Impostor com rodadas e eliminações

### Impostor
- Configuração de 3 a 20 participantes.
- Categorias: variada, comida, animais, lugares, objetos, personagens, profissões ou lista personalizada.
- Sorteio aleatório da palavra secreta e dos papéis.
- Configuração de um ou mais impostores.
- Opção para os impostores saberem ou não quem são seus aliados.
- Quando os impostores não se conhecem, a partida só termina quando todos forem eliminados.
- Quando os impostores se conhecem, eles vencem quando a quantidade de impostores restantes alcança a quantidade de jogadores normais restantes.
- Revelação privada dos papéis, com passagem do celular.
- Dicas e votação em cada rodada, apenas entre jogadores ainda ativos.
- Opção de pular voto (abstenção); votos pulados não contam como votos em jogadores.
- Empate ou ausência de votos não elimina ninguém: uma nova rodada começa.
- Cada votação pode eliminar apenas uma pessoa, e a partida continua enquanto nenhuma condição final for atingida.
- Histórico das rodadas, resultado final e pontuação temporária da visita.

### Outros modos
- Sincronia, Detetive e Mímica ainda estão na etapa de estrutura inicial. As regras completas serão adicionadas individualmente.

## Privacidade e dados
- Sem cadastro, login ou backend.
- Nomes e pontuação ficam somente na memória da página.
- Recarregar a página reinicia a visita e o ranking.
- A palavra e os papéis são mostrados individualmente durante a etapa de revelação. Cada participante deve tocar em revelar somente quando estiver sozinho com a tela.

## Executar
Abra `index.html` em um navegador. O projeto não exige dependências nem etapa de build.

## Publicar com GitHub Pages
1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde a publicação.

## Arquivos
- `index.html` — estrutura da aplicação e carregamento dos módulos.
- `styles.css` — identidade visual e responsividade.
- `app.js` — fluxo geral dos jogos e sala.
- `impostor.js` — lógica completa do jogo Impostor.
- `README.md` — documentação do projeto.
