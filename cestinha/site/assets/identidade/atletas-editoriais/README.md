# Artes editoriais de jogadores — Cestinha

Esta pasta recebe as colagens ilustradas aprovadas individualmente para cada atleta.
O build da home prioriza esses arquivos sobre os SVGs simples de jogadores, sem custo de API.

## Convenção
- `BOS-4065648.webp`: Jayson Tatum — Boston Celtics
- `DEN-3112335.webp`: Nikola Jokić — Denver Nuggets
- `OKC-4278073.webp`: Shai Gilgeous-Alexander — Oklahoma City Thunder
- `ORL-4432573.webp`: Paolo Banchero — Orlando Magic

Os números nos nomes são **IDs do atleta na ESPN**, não números do uniforme nem da temporada.
Não incluir pontuação, datas ou resultados na imagem.

## Como publicar
O pacote `cestinha_artes_jogadores_editoriais.zip` disponibilizado nesta conversa
contém os quatro arquivos em `site/assets/identidade/atletas-editoriais/`.
Abra esta pasta no GitHub, use **Add file > Upload files**, envie os quatro arquivos
WebP (sem criar uma subpasta extra) e confirme o commit em `main`.
O GitHub Actions recompilará o site e usará os WebPs nos slides dos jogadores
correspondentes, preservando o SVG antigo como reserva.

## Regras de escolha
- Mostrar somente jogadores cuja identidade coincide com o elenco atualizado.
- Não usar a arte de um jogador se a manchete nomeia outro atleta da mesma equipe.
- Caso falte uma arte editorial, reutilizar o SVG existente da mesma pessoa.
- Não usar a arte de um time ou atleta em notícia de outra equipe.
- Nunca gerar automaticamente imagens pagas por notícia.

**Importante:** são ilustrações editoriais, não fotografias dos jogos. A publicação
e reutilização de logos e imagens de atletas deve respeitar as licenças aplicáveis.
