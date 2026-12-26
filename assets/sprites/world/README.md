# Mundo e ecossistema

Sprites do mapa e do ecossistema da demo. Os seis arquivos abaixo foram identificados pelo conteúdo visual e movidos para suas categorias principais. Os PNGs originais foram preservados byte a byte; apenas os caminhos e nomes foram organizados.

## Atlas recebidos

- `terrain/terrain_atlas_dark_forest_stone_sand_snow.png` — grama e terra de floresta, rochas, chão de pedra, areia, deserto, neve, sombras e transições.
- `vegetation/vegetation_atlas_trees_bushes_flora.png` — árvores de floresta e inverno, troncos, arbustos, flores, cogumelos, plantas e vegetação rasteira.
- `structures/structures_atlas_houses_ruins_bridges_fortifications.png` — casas e cabanas, ruínas, pontes, muros, paliçadas, portões e fortificações.
- `props/props_atlas_barrels_crates_rocks_camp_gear.png` — barris, caixas, sacos, rochas decorativas, fogueiras, equipamento de acampamento, alvos, carroças, placas e cordas.
- `water/water_atlas_rivers_lakes_waterfalls_shoreline.png` — rios, córregos, lagos, cachoeiras, margens, docas, barcos, reflexos e efeitos de água.
- `environment/environment_atlas_fog_weather_lighting_biomes.png` — neblina, névoa, chuva, folhas, neve, partículas, luzes, sombras, efeitos ambientais e painéis de tilesets de biomas.

## Organização recomendada

- `terrain/` — superfícies e transições de terreno.
- `vegetation/` — árvores, arbustos, plantas, flores e cogumelos.
- `structures/` — construções, ruínas e estruturas de travessia/defesa.
- `props/` — objetos de cenário, acampamento e interação.
- `water/` — superfícies, margens e efeitos aquáticos.
- `environment/` — clima, atmosfera, iluminação e sombras.
- `tilesets/` — tilesets extraídos e prontos para montagem por bioma.

## Estado de integração

Estes arquivos são pranchas/atlas compostos, não sprites individuais já recortados. A separação nesta etapa é por categoria predominante, preservando a prancha integral. A extração de tiles e sprites individuais, definição de células, pivôs, colisões e configuração de autotile deve ser feita em uma etapa própria, após análise de dimensões e canal alfa de cada PNG.

Não aplicar chroma key nem remover fundos automaticamente. Preservar os PNGs originais e validar a transparência RGBA diretamente nos arquivos antes da integração. Considerar limites de textura e memória do Galaxy A15.
