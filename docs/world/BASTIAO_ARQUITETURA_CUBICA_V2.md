# Bastião de Aether — arquitetura cúbica escalonada v2

Esta é a autoridade arquitetônica vigente para o hub inicial. Substitui a composição de acampamento irregular como planta de referência; preserva o conteúdo canônico de NPCs, serviços, segurança e progressão.

## Leitura espacial

O Bastião é um hub quase quadrado, com silhueta de cubo escalonado, câmera ortográfica isométrica fixa e quatro anéis de uso. A geometria deve comunicar a evolução econômica e narrativa antes do diálogo. O mapa jogável não pode depender de zoom para parecer maior.

- **Camada 0 — Praça do Braseiro:** octógono de lajes gastas, campfire médio, raio livre de 14–16 m, stash, portal de retorno, respawn e marco da Ruptura. É o pivô de navegação.
- **Camada 1 — Tijolo Assentado:** ruas de tijolo/pedra lavrada, argamassa escura, drenagem e postes de ferro. Abriga forja, alquimista, mercador de relíquias, quadro de contratos e capela.
- **Camada 2 — Pedra e Madeira:** pedra bruta, vigas de carvalho, quartel leve, depósito, estábulo de cargas e acessos laterais.
- **Camada 3 — Terra Batida:** terra compactada, cascalho, paliçada em degraus, fogueiras de guarda, cercados, barracas de refugiados e entrada da Ruptura.

A grade modular é de 2 m. As alturas escalonadas e os limites de cada camada estão declarados em `assets/sprites/world/maps/bastion_of_aether.json`.

## Blender

O gerador `tools/blender/build_bastion_layout.py` lê o JSON canônico e cria:

- `00_PRACA_ANCHORS`
- `01_TIJOLO_MODULAR`
- `02_TERRA_MODULAR`
- `03_PROPS_CAMPFIRE`
- `04_COLLIDERS`

Cria anchors de praça/camada/serviços, sockets de encaixe, pontos de torre/portão e proxies simples de colisão para as paredes e torres. Não gera malhas visuais provisórias: a arte final deve vir dos assets RGBA aprovados e dos módulos autorais no Blender.

Executar a partir da raiz do repositório:

```bash
blender --background --python tools/blender/build_bastion_layout.py
```

O resultado é `assets/models/blender/Bastiao_Aether_layout_scaffold.blend`.

## Regras de produção

- A praça mantém 12–16 m livres para circulação, combate e dash.
- Paredes externas têm cursos escalonados, contrafortes chanfrados e ameias baixas.
- Telhados e parapeitos são submalhas separáveis para cutaway/fade; não bloquear serviços nem o frustum jogável.
- Trim sheets e vertex paint controlam desgaste, umidade, fuligem e lama; bevel real fica reservado a hero edges.
- Colisores são caixas/cápsulas simplificadas; navmesh mantém margem de 1,25 m junto ao braseiro.
- Assets-fonte permanecem intactos. Recortes precisam de bounds, pivô, footprint e revisão visual manual.
- Não usar Canvas 2D, geometrias procedurais de placeholder ou textura achatada como cena final.

## Masmorra da Ruptura — Ato 0

Geração procedural por rooms & corridors, com set-pieces fixos, duração-alvo de 10–15 minutos: antecâmara tutorial, corredores/pátios goblins, pack raro, ossário lateral opcional e arena do Hobgoblin com pilares destrutíveis. O Hobgoblin tem cleave frontal, investida telegrafada que pode atordoar na parede e convocação de dois goblins a 50% de vida.

O Aventureiro desce em busca do irmão ou irmã, conforme o gênero escolhido na criação. O texto-base evita pronomes fixos. Após o resgate e o confronto, Saelen, Ilyria, Celene e Camile levam o Aventureiro ao Bastião; o despertar acontece na enfermaria.


## Fontes de arte existentes

O repositório já contém oito atlas ilustrados PNG RGBA 756×1344; não vou substituí-los por arte gerada nem tratá-los como grids regulares:

- `terrain/terrain_atlas_dark_forest_stone_sand_snow.png` — pisos, rochas e transições.
- `vegetation/vegetation_atlas_trees_bushes_flora.png` — árvores, arbustos e flora.
- `structures/structures_atlas_houses_ruins_bridges_fortifications.png` — casas, ruínas, pontes, paliçadas, portões e torres.
- `props/props_atlas_barrels_crates_rocks_camp_gear.png` — barris, caixas, equipamento de acampamento, fogueiras e carroças.
- `props/props_atlas_traps_targets_and_forest_debris.png` — armadilhas, alvos e detritos.
- `water/water_atlas_rivers_lakes_waterfalls_shoreline.png` — água, margens e barcos.
- `environment/environment_atlas_fog_weather_lighting_biomes.png` — clima, névoa e overlays.
- `environment/scenery_atlas_camps_shrines_landscapes.png` — acampamentos, santuários, torres e caminhos.

O manifesto atual declara que as oito pranchas são fontes compostas com objetos de tamanhos irregulares. Os recortes semânticos, pivôs, footprints, colisões e tilesets ainda precisam de medição e revisão manual; por isso, nenhuma prancha inteira será carregada como sprite individual.


## Auditoria dos oito atlas de mundo

O inventário em `assets/sprites/world/atlas_manifest.json` contém oito fontes PNG RGBA originais (756×1344). Foi adicionado `tools/asset_pipeline/analyze_world_atlas_regions.py`, executado pelo workflow de validação, para gerar o artefato `world-atlas-region-review`.

A análise mede ilhas conectadas de alpha (8-conectividade), cria pranchas anotadas com caixas e IDs e registra os limites candidatos em pixels. **Esses componentes não são automaticamente sprites:** sombras pintadas, elementos encostados, títulos e texturas ambientais podem se conectar. Nenhum recorte é aprovado nem copiado para o runtime por esse processo. A extração continua bloqueada até a revisão visual de cada objeto e a aprovação explícita de bbox, pivô, footprint e categoria.

O gerador Blender também foi refinado: serviços da praça ficam na coleção de âncoras, sockets N/S/E/W têm offsets distintos na grade de 2 m e os sockets de porta/telhado registram seus metadados. O portão sudoeste agora tem vão de 12 m, coincidente com a abertura dos dois segmentos da paliçada.

## Estado honesto

A planta JSON v2 e o gerador do esqueleto Blender estão no repositório. Isso **não** significa que a cena visual Three.js já foi reconstruída: assets finais, montagem modular renderizada, navegação/colliders no jogo, cutaway, HUD e validação no Galaxy A15 ainda precisam ser implementados e testados.
