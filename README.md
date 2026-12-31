# Party Hub

Plataforma web mobile-first de party games presenciais, feita para um grupo compartilhar um único celular.

## Versão 0.4.0 — eventos surpresa e temas expandidos

### Impostor
- Configuração de 3 a 20 participantes.
- Temas: variada, comida, animais, lugares, objetos, personagens, profissões, tecnologia, transportes, esportes, filmes e séries, jogos, música, natureza, marcas, roupas, escola ou lista personalizada.
- Sorteio aleatório da palavra secreta e dos papéis.
- Configuração de um ou mais impostores.
- Opção para os impostores saberem ou não quem são seus aliados.
- Quando os impostores não se conhecem, o grupo precisa eliminar todos.
- Quando os impostores se conhecem, eles vencem quando sua quantidade alcança a de jogadores normais restantes.
- Revelação privada dos papéis, com passagem do celular.
- Dicas e votação em cada rodada, apenas entre jogadores ainda ativos.
- A dica não pode ser a palavra secreta nem o tema/categoria escolhido antes da rodada.
- Opção de pular voto (abstenção).
- Se as abstenções superarem os votos recebidos pelo mais votado, ninguém é eliminado. Empate também não elimina.
- Jogadores eliminados não participam das rodadas seguintes.
- Histórico de rodadas, resultado final e ranking temporário da visita.

### Eventos surpresa
Com eventos ativados, há 30% de chance por partida de um modificador secreto. O jogo aplica o efeito sem anunciar o evento:
- Todos são impostores: ninguém recebe a palavra; todos improvisam dicas e o mais votado perde a rodada especial.
- Impostores sem categoria: impostores não recebem a pista da categoria.
- Palavra diferente: um participante que não é impostor recebe uma palavra alternativa da mesma categoria.
- Impostor extra: um impostor adicional é incluído na distribuição, respeitando a condição de vitória por paridade quando os aliados se conhecem.

Os eventos podem ser desativados na configuração. Para lista personalizada, são necessárias ao menos duas palavras quando os eventos estão ativados.

### Outros modos
- Sincronia, Detetive e Mímica ainda estão na etapa de estrutura inicial. As regras completas serão adicionadas individualmente.

## Privacidade e dados
- Sem cadastro, login ou backend.
- Nomes e pontuação ficam somente na memória da página.
- Recarregar a página reinicia a visita e o ranking.
- A palavra e os papéis são mostrados individualmente durante a etapa de revelação. Cada participante deve tocar em revelar somente quando estiver sozinho com a tela.
- O evento surpresa não é anunciado na abertura da partida; seus efeitos podem ser percebidos durante a distribuição de papéis e a rodada.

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
- `impostor.js` — lógica do jogo Impostor, temas e eventos surpresa.
- `README.md` — documentação do projeto.
