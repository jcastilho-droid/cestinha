# Regra automática de artes do Cestinha

## Objetivo
**Nenhuma notícia sem arte relacionada ao assunto.** As capas não podem trazer outro jogo, jogadores de times desatualizados ou placares nas imagens.

## Como selecionar
O carrossel e os cards menores alternam a preferência pela posição da notícia: **arte dos times → arte dos jogadores → arte dos times → arte dos jogadores**.

As capas e os cards são exibidos sem plaquinhas sobrepostas. O escudo oficial pode ocupar o painel como arte de reserva quando faltar uma colagem para o time.

**Arte dos times:** carrega as colagens premium salvas na pasta `site/assets/identidade/times-editoriais/`, pelo nome `<SIGLA>.webp`. Se as duas artes individuais estiverem prontas, monta um duelo com ambas. Se faltar alguma, usa a capa específica do confronto quando disponível, no carrossel e nos cards menores. Na falta dela, monta um visual com os escudos oficiais.

**Arte de jogadores:** somente usa colagens de atleta previamente aprovadas em `config/artes-editoriais-aprovadas.json`. Além de existir o arquivo, a rotina valida equipe, ID, nome e número de camisa contra o elenco atual em `data/times`. O jogador deve ser citado na notícia. Se não houver jogador adequado, o site mostra os times, **sem inventar protagonista**.

A decisão usa `scripts/lib/capas-home.js`. Os IDs dos jogos vêm da ESPN e impedem reutilizar a capa de outra partida.

## Como sou avisado
Em cada publicação, o robô gera `.cache/artes-home.json` contendo as notícias e os cards menores e executa `scripts/avisar-artes-pendentes.js`. Ele identifica:
- Franquias presentes nas notícias que ainda não possuem colagem individual premium;
- Notícias cuja posição preferia **arte de jogador**, mas não há imagem de atleta aprovada e relevante;
- Confrontos sem capa específica e com acervo individual insuficiente.

O GitHub Actions abre **um GitHub Issue por rodada**, atribuído a `@jcastilho-droid`, com a lista de artes a solicitar. Quando a lista muda, o Issue é atualizado; quando todas as pendências se resolvem, é fechado. O GitHub pode enviar notificações conforme as preferências da conta (ver *Settings → Notifications*); não é uma notificação automática dentro do ChatGPT.

Para solicitar a arte, abra o Issue e compartilhe aqui o pedido. A imagem só será criada após essa solicitação, e não haverá geração de imagem por API em segundo plano.

Os arquivos novos devem ser verificados e salvos no diretório correspondente do GitHub, depois publicados. Este processo não apaga nem reaproveita artes antigas com uniformes incorretos.

## Arquivos
- `site/assets/identidade/times-editoriais/BOS.webp`: Celtics — colagem de Boston
- `site/assets/identidade/times-editoriais/LAC.webp`: Clippers — colagem de Los Angeles
- `site/assets/identidade/atletas-editoriais/`: jogadores aprovados
- `site/assets/capas-editoriais/`: confrontos específicos já ilustrados
- `.github/workflows/atualizar.yml`: revisão, avisos e publicação

## Testar
Dentro da pasta `cestinha/`:

```sh
CESTINHA_ART_MANIFEST=.cache/artes-home.json node scripts/build.js
node scripts/testar-capas-editoriais.js
node scripts/test-home-carousel.js
node scripts/avisar-artes-pendentes.js
```

O relatório em `.cache/pedidos-artes.json` é temporário e não é incorporado ao repositório.
