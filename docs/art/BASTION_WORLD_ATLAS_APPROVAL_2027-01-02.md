# Bastião — primeira aprovação de recortes RGBA

Data da revisão: 2027-01-02

A prancha de revisão gerada pelo CI foi inspecionada visualmente. Foram aprovadas **11 regiões individuais para extração**, mantendo intactos os oito atlas-fonte. As caixas são coordenadas de pixel com limite direito/inferior exclusivo.

## Terreno

| Asset | Região do atlas | Uso visual |
|---|---:|---|
| `bastion_ground_compacted_dirt_a` | terrain #78 | Terra batida |
| `bastion_ground_gravel_a` | terrain #79 | Cascalho e caminho |
| `bastion_ground_stone_pavers_a` | terrain #49 | Ruas de pedra |
| `bastion_ground_irregular_slab_a` | terrain #50 | Praça de pedra gasta |
| `bastion_ground_pebble_earth_a` | terrain #17 | Transição de terra pedregosa |

## Paliçada, torres e construções

| Asset | Região do atlas | Uso visual |
|---|---:|---|
| `bastion_wooden_palisade_segment_a` | structures #85 | Segmento de estacas de madeira |
| `bastion_watchtower_wooden_a` | scenery #4 | Torre de vigia de madeira |
| `bastion_house_timber_a` | structures #20 | Construção baixa de madeira |
| `bastion_house_thatch_a` | structures #19 | Construção de telhado de palha |
| `bastion_storage_shed_a` | structures #25 | Depósito pequeno |
| `bastion_refugee_tent_camp_a` | scenery #5 | Conjunto de tendas e suprimentos |

## Regras da extração

- Preservar RGBA e os pixels originais; não aplicar chroma key, remoção de fundo, recoloração ou reamostragem.
- Os pivôs iniciais são bottom-center, relativos ao recorte. A escala em metros e os footprints de colisão ainda serão calibrados na cena Three.js.
- As regiões aprovadas para extração não equivalem a aprovação de posicionamento, escala final, colisões ou composição.
- O CI extrai os PNGs para uma pasta de trabalho e compara cada byte com o recorte da fonte. O artefato é uma revisão técnica, não uma substituição dos PNGs originais.
- A cena não deve usar essas imagens até que o próximo estágio valide a projeção isométrica, escala e montagem em Three.js.
