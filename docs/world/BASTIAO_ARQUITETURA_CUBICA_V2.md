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

## Estado honesto

A planta JSON v2 e o gerador do esqueleto Blender estão no repositório. Isso **não** significa que a cena visual Three.js já foi reconstruída: assets finais, montagem modular renderizada, navegação/colliders no jogo, cutaway, HUD e validação no Galaxy A15 ainda precisam ser implementados e testados.
