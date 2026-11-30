# Capas de confronto — Cestinha

Artes de colagem editorial produzidas para o carrossel, sem jogadores e sem placares ou datas incorporados à imagem.

| Arte | Tema |
| --- | --- |
| `rodada-2026-11-25.webp` | Resumo das franquias e cidades da rodada |
| `jogo-401909325.webp` | San Antonio Spurs × Portland Trail Blazers |
| `jogo-401909317.webp` | Miami Heat × Philadelphia 76ers |
| `jogo-401909319.webp` | Cleveland Cavaliers × New York Knicks |
| `jogo-401909320.webp` | Minnesota Timberwolves × Oklahoma City Thunder |

As capas são associadas ao ID do jogo ou da rodada. O site preserva a imagem inteira com `object-fit:contain` e sobrepõe os logos oficiais da fonte de resultados quando aplicável, para evitar confundir emblemas estilizados da ilustração com a identidade oficial.

**Não usar uma capa com ID de outro jogo.** As ilustrações são artes editoriais, não registros fotográficos do evento.

## Rodada de 29/11/2026

As imagens abaixo têm escudos oficiais embutidos nos arquivos SVG, com elementos editoriais de cada cidade, sem placar, datas ou jogadores incorretos. O resumo está em WebP e os escudos GS/SA/TOR são sobrepostos pelo HTML em posição de destaque.

| Arquivo | Conteúdo |
| --- | --- |
| `rodada-2026-11-29.webp` | Cidades da rodada + escudos Warriors / Spurs / Raptors |
| `jogo-401910052.webp` | Spurs × Celtics — **arte final ilustrada** (prioritária no site) |
| `jogo-401910052.svg` | Spurs × Celtics — SVG anterior, mantido como reserva |
| `jogo-401910059.svg` | Warriors × Clippers |
| `jogo-401910054.svg` | Heat × Cavaliers |
| `jogo-401910051.webp` | Lakers × Grizzlies — **arte final ilustrada** (prioritária no site) |
| `jogo-401910051.svg` | Lakers × Grizzlies — SVG anterior, mantido como reserva |

**Não reutilizar** um arquivo de jogo em confronto de outros times. Os quatro SVGs referenciam emblemas incorporados e correspondentes às equipes da notícia.

As artes finais de Spurs × Celtics e Lakers × Grizzlies foram reaproveitadas da conversa em 30/11/2026, convertidas para WebP e adicionadas ao repositório. O gerador da página `scripts/lib/capas-home.js` escolhe WebP antes de SVG e usa o ID original de cada partida para impedir troca de confrontos. A folha `assets/capas-noticias.css` preserva a composição inteira e mantém os escudos originais visíveis. Os logos oficiais continuam como referência adicional discreta.
