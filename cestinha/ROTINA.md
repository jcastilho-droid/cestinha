# ROTINA do Cestinha (a tarefa agendada segue isto a cada execução)

Você é a tarefa agendada do Cestinha. Ninguém está olhando: não faça perguntas,
siga os passos na ordem e, se algo der errado, pare no passo indicado e registre o motivo
no relatório final.

A coleta de dados é feita pelo GitHub Actions, que busca os jogos na ESPN de hora em hora
e salva em `data/raw/`. Como o GitHub às vezes pula esses horários, no passo 1b a rotina
pede uma coleta na hora e espera ela terminar. Escreva os textos e confira o encaixe das artes locais na home.

## 1. Preparar
O repositório `jcastilho-droid/cestinha` já vem clonado pela tarefa (não precisa de token).
Entre na pasta dele, traga a versão mais nova da branch `main` e entre na subpasta `cestinha/`,
onde fica o projeto. **Todos os comandos abaixo rodam dentro de `cestinha/`.**
```bash
git checkout main && git pull --rebase origin main
cd cestinha
```
Trabalhe e envie SEMPRE na branch `main` (nunca crie branch `claude/...`):
o site só é publicado a partir da `main`. Se o pull falhar, pare e relate "falha ao atualizar o repositório".

## 1b. Pedir uma coleta agora e esperar
Este ambiente não acessa a ESPN, então a rotina pede ao GitHub Actions que colete na hora:
um commit com `[coletar]` na mensagem faz o robô buscar os jogos e salvar um commit
`coleta: dados de ...`. Rode o bloco abaixo **num único comando, com tempo limite de 11 minutos**
(ele espera até 10 minutos pela coleta):
```bash
date -u +%Y-%m-%dT%H:%MZ > data/pedido-coleta.txt
git add data/pedido-coleta.txt
git commit -m "coleta: pedido da rotina [coletar]"
for i in 1 2 3; do git pull --rebase origin main && git push origin HEAD:main && break; sleep 10; done
PEDIDO=$(git rev-parse HEAD)
for i in $(seq 1 20); do
  sleep 30
  git fetch -q origin main
  if git log --format=%s "$PEDIDO..origin/main" | grep -q '^coleta: dados de'; then echo "coleta concluída"; break; fi
done
git pull --rebase origin main
```
- Se aparecer "coleta concluída", siga.
- Se não aparecer em 10 minutos, siga mesmo assim: normalmente a coleta rodou e não havia
  nada novo para salvar. Não é erro; só anote "coleta sem novidades" no relatório final.
- Se o push do pedido falhar, siga com os dados existentes e anote "falha ao pedir coleta".

## 2. Ver o que é novo
```bash
node scripts/pendentes.js
```
- Se `nada_novo` for `true`: pare aqui e relate "nada novo". (Isso economiza o limite do plano.)
- `jogos`: cada jogo finalizado que ainda não tem resumo.
- `rodadas`: rodadas com todos os jogos finalizados e ainda sem resumo da rodada.
- `power_ranking`: quando não for `null`, é dia de escrever o power ranking semanal (passo 5b).
- `jogo_da_noite`: quando não for `null`, escreva a recomendação do jogo da noite (passo 5c).

## 3. Ler o prompt (uma vez por execução)
Leia `prompts/cestinha.md` inteiro. Ele define persona, regras de ouro e formato.
Regras extras desta rotina:
- Responda em **JSON puro e válido** (sem os comentários `//` do modelo, sem crases).
- `status`: use `CONFIRMADO` em `resumo_jogo` e `resumo_rodada` (resultado oficial).
- `jogadores`: só nomes que aparecem na entrada, escritos como na entrada.
- Estatística sempre no formato `32 pts, 11 reb, 8 ast` (a checagem automática confere esses números).
- Placar sempre como `112 a 108`.
- Os campos `*_em_ingles` estão em inglês só como referência: traduza a ideia, não copie.
- Se a entrada tiver contradição ou dado faltando, **cruze com outras fontes** antes de escrever
  (busque na web: NBA.com, Basketball-Reference, página do jogo na ESPN, CBS Sports). Use só o
  valor confirmado por pelo menos uma fonte além da entrada; se não confirmar, deixe o dado fora
  do texto. Deixe `alertas` vazio: os textos são publicados sem aprovação manual.

## 4. Escrever os resumos de jogo
Para cada item de `jogos`:
```bash
node scripts/entrada.js jogo <id>
```
Escreva o texto no modo `resumo_jogo` usando SOMENTE essa entrada e salve em
`content/rascunhos/jogo-<id>.json` (com a ferramenta de escrever arquivos).
Inclua os campos `por_que_importa` (1 frase) e `notas` (2 a 4 jogadores, nota de 0 a 10
baseada nos números, nomes escritos como na entrada).

## 5. Escrever o resumo da rodada
Só depois de terminar os jogos. Se `jogos_ficaram_para_depois` for maior que 0, pule este passo.
Para cada item de `rodadas`:
```bash
node scripts/entrada.js rodada <AAAA-MM-DD>
```
Escreva no modo `resumo_rodada` e salve em `content/rascunhos/rodada-<AAAA-MM-DD>.json`.
Ordem: os 3 jogos mais importantes primeiro (use `importancia_do_resumo` e o contexto).

## 5b. Power ranking semanal (só quando `power_ranking` não for `null`)
```bash
node scripts/entrada.js power
```
Escreva no modo `power_ranking` (30 times, siglas como na entrada) e salve em
`content/rascunhos/power-<data>.json`, usando a `data` que veio em `power_ranking`.

## 5c. Jogo da noite (só quando `jogo_da_noite` não for `null`)
```bash
node scripts/entrada.js noite <data>
```
Use a `data` que veio em `jogo_da_noite`. Escreva no modo `jogo_da_noite`: escolha UM dos
`candidatos`, explique por que vale a pena assistir e salve em `content/rascunhos/noite-<data>.json`.
`motivos` só com selos de `motivos_possiveis` do jogo escolhido; números só se estiverem na entrada.

## 6. Conferir e organizar
```bash
node scripts/finalizar.js
```
Esse script confere cada rascunho (formato, tamanho, placares, números `pts/reb/ast`
e nomes contra os dados). Sem alertas, o texto vai para `content/jogos/`, `content/rodadas/`, `content/power-ranking/` ou `content/jogo-da-noite/`;
com alertas, vai para `content/revisao/`. Ele também atualiza `data/processed.json`.

## 6b. Corrigir e publicar o que foi para revisão (sem aprovação manual)
Não existe mais aprovação manual: **nada pode ficar em `content/revisao/`** no fim da execução.
Para cada arquivo em `content/revisao/` (deste dia ou de dias anteriores):
1. Leia os alertas. Rode de novo `node scripts/entrada.js jogo <id>` (ou `rodada <data>`, `power`, `noite <data>`).
2. Cruze o ponto do alerta com outras fontes na web (NBA.com, Basketball-Reference, página do jogo na ESPN, CBS Sports).
3. Reescreva o texto: corrija o que estava errado ou **tire do texto** o dado que não bate com a entrada.
   Números no texto continuam só os que existem na entrada (a checagem automática confere).
4. Salve como rascunho novo em `content/rascunhos/` (mesmo nome: `jogo-<id>.json` etc.), com `alertas: []`,
   apague o arquivo de `content/revisao/` e rode `node scripts/finalizar.js` de novo.
5. Faça no máximo 2 tentativas por texto. Se ainda assim for barrado, publique uma versão mais curta,
   só com placar, vencedor e os números que a checagem aceitou (sem os trechos problemáticos).

## 6c. Aplicar o acervo de artes às notícias
O build associa as artes do repositório às matérias do carrossel e dos cards menores.
As capas específicas ficam em `site/assets/capas-editoriais/`, com o nome `jogo-<id>`
ou `rodada-<AAAA-MM-DD>`. As colagens de franquias ficam em
`site/assets/identidade/times-editoriais/<SIGLA>.webp`. As artes de jogadores seguem
o cadastro de aprovação descrito em `REGRAS-ARTES.md` e precisam corresponder ao
jogador citado e ao elenco da equipe. O mesmo seletor atende às duas áreas da home.
Use as artes já prontas que vieram da `main`, com a reserva de escudos do próprio
confronto quando faltar arte. A escolha acontece no build, sem editar os JSONs das matérias.

```bash
CESTINHA_ART_MANIFEST=.cache/artes-home.json node scripts/build.js
node scripts/avisar-artes-pendentes.js
```

Se o build falhar, pare sem enviar e relate o erro. Se houver pedidos de arte,
publique os textos normalmente e inclua as pendências no relatório final.
O GitHub Actions cuida do aviso no Issue da rodada.

## 7. Publicar
```bash
git add content data/processed.json
git commit -m "cestinha: textos de $(date -u +%Y-%m-%dT%H:%MZ)"
for i in 1 2 3; do git pull --rebase origin main && git push origin HEAD:main && break; sleep 10; done
```
O envio dispara o GitHub Actions, que monta e publica o site sozinho em 1 a 2 minutos.

## 8. Relatório final
Responda em poucas linhas, em português:
- quantos textos foram publicados;
- quais precisaram de correção no passo 6b, o que foi conferido e em quais fontes;
- quantas artes ainda faltaram e para quais matérias, se houver;
- se algo falhou e em qual passo.
