# Party Hub

Plataforma web mobile-first de party games presenciais, feita para um grupo compartilhar um único celular.

## Versão 0.2.0 — primeiro jogo jogável

### Impostor — implementado
- Configuração de 3 a 20 participantes.
- Escolha de categoria: variada, comida, animais, lugares, objetos, personagens, profissões ou lista personalizada.
- Sorteio aleatório da palavra secreta.
- Configuração de um ou mais impostores, mantendo pelo menos uma pessoa fora do time dos impostores.
- Distribuição privada dos papéis, com passagem do celular entre participantes.
- Rodada de dicas, com ordem aleatória.
- Votação secreta individual: cada pessoa vota uma vez e não pode votar em si mesma.
- Resultado automático: grupo vence quando um impostor é o único mais votado; empate na maior quantidade de votos resulta em empate; nos demais casos, vence o time dos impostores.
- Ranking temporário da visita, sem persistência.

### Outros modos
- Sincronia, Detetive e Mímica ainda estão na etapa de estrutura inicial. As regras completas serão adicionadas individualmente.

## Privacidade e dados
- Sem cadastro, login ou backend.
- Nomes e pontuação ficam somente na memória da página.
- Recarregar a página reinicia a visita e o ranking.
- A palavra e os papéis são mostrados individualmente durante a etapa de revelação. Como o aparelho é compartilhado, cada participante deve tocar em revelar somente quando estiver sozinho com a tela.

## Executar
Abra `index.html` em um navegador. O projeto não exige dependências nem etapa de build.

## Publicar com GitHub Pages
1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde a publicação.

## Arquivos
- `index.html` — estrutura da aplicação.
- `styles.css` — identidade visual e responsividade.
- `app.js` — fluxo geral e carregamento dos modos.
- `impostor.js` — lógica completa do jogo Impostor.
- `README.md` — documentação do projeto.
