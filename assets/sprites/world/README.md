# Mundo e ecossistema

Destino principal para sprites do mapa, terreno, vegetacao, estruturas, objetos e elementos ambientais da demo.

## Organizacao recomendada

- `terrain/` — grama, terra, pedra, areia, neve, caminhos e transicoes de terreno.
- `vegetation/` — arvores, arbustos, plantas, flores e cogumelos.
- `structures/` — casas, ruinas, pontes, muros, cercas, portoes e torres.
- `props/` — rochas, troncos, barris, caixas, placas, fogueiras e objetos interativos.
- `water/` — rios, lagos, margens, quedas d'agua e efeitos de agua.
- `environment/` — sombras, neblina, particulas, clima e efeitos de ambiente.
- `tilesets/` — conjuntos de tiles e atlas organizados por bioma ou regiao.

## Padrao dos arquivos

Usar nomes descritivos em minusculas, sem espacos ou acentos. Preferir PNG com transparencia RGBA real para elementos isolados; tiles de terreno podem ser opacos quando fizerem parte da arte do tile. Manter escala, perspectiva isometrica, ponto de apoio e resolucao consistentes dentro de cada conjunto.

Nao aplicar chroma key nem alterar os originais enviados. Antes da integracao, conferir dimensoes, canal alfa, limites dos quadros, encaixe em tiles e memoria de textura para dispositivos moveis.
