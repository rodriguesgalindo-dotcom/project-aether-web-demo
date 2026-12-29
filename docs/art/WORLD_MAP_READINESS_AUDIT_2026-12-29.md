# Auditoria de prontidão dos atlas de mundo — 2026-12-29

## Resultado executivo

A árvore do repositório contém **oito PNGs de cenário**, organizados em seis fontes temáticas e duas pranchas adicionais. As oito imagens foram abertas e inspecionadas visualmente. Todas se apresentam como pranchas ilustradas de apresentação: fundo cinza/texturizado, títulos de seção e objetos organizados em grupos. Portanto, **nenhuma delas deve ser ligada diretamente ao renderer como se fosse um spritesheet RGBA limpo**.

A inspeção visual não substitui a contagem de pixels alfa. O workflow de validação agora inclui as oito fontes na auditoria PNG de canal alfa; o resultado quantitativo deve ser consultado nos logs do GitHub Actions deste commit.

## Inventário completo das oito fontes

| Categoria | Arquivo | Conteúdo visível | Situação |
|---|---|---|---|
| Terreno | `terrain/terrain_atlas_dark_forest_stone_sand_snow.png` | Solo de floresta, pedra, areia, neve, bordas rochosas e transições | Prancha de apresentação; não integrar diretamente |
| Vegetação | `vegetation/vegetation_atlas_trees_bushes_flora.png` | Árvores, troncos, arbustos, flores, cogumelos e plantas | Prancha de apresentação; não integrar diretamente |
| Estruturas | `structures/structures_atlas_houses_ruins_bridges_fortifications.png` | Casas, ruínas, pontes, muralhas, paliçadas e fortificações | Prancha de apresentação; não integrar diretamente |
| Objetos | `props/props_atlas_barrels_crates_rocks_camp_gear.png` | Barris, caixas, rochas, acampamento, lanternas, carroças e placas | Prancha de apresentação; não integrar diretamente |
| Armadilhas e detritos | `props/props_atlas_traps_targets_and_forest_debris.png` | Armadilhas, alvos, troncos, tocos, vegetação e ruínas | Prancha de apresentação; não integrar diretamente |
| Água | `water/water_atlas_rivers_lakes_waterfalls_shoreline.png` | Rios, lagos, cachoeiras, margens, docas, barcos e efeitos | Prancha de apresentação; não integrar diretamente |
| Ambiente | `environment/environment_atlas_fog_weather_lighting_biomes.png` | Névoa, chuva, partículas, luz/sombra e painéis de biomas | Prancha de apresentação; não integrar diretamente |
| Paisagens | `environment/scenery_atlas_camps_shrines_landscapes.png` | Torres, acampamentos, santuários, marcos, trilhas e paisagens | Prancha de apresentação; não integrar diretamente |

Os oito arquivos-fonte permanecem preservados. Os dois arquivos ZIP em `source_archives/` também permanecem intactos e não foram extraídos nem alterados nesta etapa.

## Correção de inventário aplicada

O manifesto `assets/sprites/world/atlas_manifest.json` listava seis fontes, embora o repositório contivesse oito PNGs. Foram acrescentadas as fontes `scenery` e `props_traps`, com caminhos, dimensões e identificadores de blob do GitHub. O manifesto agora registra oito fontes e mantém `regions: []): nenhum retângulo de extração foi inventado.

## Bloqueios visuais reais

1. Os atlas não são assets individuais prontos para o mapa; incluem títulos e fundo de apresentação.
2. A extração automática por grade não é segura: objetos têm dimensões irregulares, sombras e partes compostas.
3. Remoção de fundo/chroma key não está autorizada e poderia danificar contornos, transparências suaves, névoa, brilho e sombras.
4. Ainda não há recortes de cenário aprovados com bounds, pivôs, escala e colisões medidos.
5. O renderer de campanha continua no runtime legado; as páginas Three.js existentes são prévias isoladas, não a cidade jogável.

## Direção de mapa preservada

A cidade inicial continua sendo o **Bastião de Aether**, com praça central, árvore, caminhos e as áreas já definidas: Forja, Peixaria, Loja de Armas e Equipamentos, Tenda dos Mercenários e Casa da Praça.

A documentação antiga menciona **Ruínas do Crepúsculo** como região exibida no atlas da demo. Nesta auditoria ela é tratada apenas como referência já existente, não como confirmação de que seja o nome/escopo definitivo do primeiro mapa desafiador.

## Próximas etapas técnicas

1. Consultar a auditoria de pixels alfa do GitHub Actions para todas as oito fontes.
2. Se o fundo estiver realmente opaco, não fazer recorte automático nem chroma key: será necessário obter versões individuais RGBA limpas ou arte nova compatível.
3. Se alguma região tiver transparência real, marcar manualmente seus limites e validar cada recorte antes de exportar.
4. Montar tilesets semânticos com origem, pivô, escala, colisão e papel (solo, borda, decoração, estrutura, overlay).
5. Construir o Bastião de Aether e o primeiro mapa de desafio como cenas Three.js jogáveis, com câmera isométrica, profundidade/oclusão e carregamento sob demanda.
6. Migrar a entrada principal do jogo para o runtime Three.js apenas quando a cena puder substituir de fato o runtime antigo; não publicar uma página de prévia como se fosse a campanha.

## Arquivos alterados nesta auditoria

- `assets/sprites/world/atlas_manifest.json`: inventário completo de oito fontes.
- `tools/asset_pipeline/audit-png-alpha.mjs`: inclui os oito atlas de mundo na medição de transparência por pixel.
- `.github/workflows/validate-demo.yml`: executa a auditoria alfa em cada validação de CI.
