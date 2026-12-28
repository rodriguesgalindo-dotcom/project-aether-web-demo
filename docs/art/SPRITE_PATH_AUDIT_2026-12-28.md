# Auditoria de caminhos e manifestos de sprites — 2026-12-28

## Escopo e resultado

Repositório: `rodriguesgalindo-dotcom/project-aether-web-demo`  
Árvore auditada: `f445172d13efcbc2c99532ed97218066b08969c3` (branch padrão no início da auditoria).

- 36 arquivos de imagem versionados no repositório, incluindo o ícone SVG.
- 10 referências diretas de imagem no HTML/boot/UI, mais 6 folhas carregadas pelo runtime.
- Manifestos JSON: `characters/saelen_atlas.json`, `companions/animation_map.json`, `enemies/humanoids/animation_map.json`, `world/atlas_manifest.json`.
- Manifesto PWA: `manifest.webmanifest`.
- Todos os caminhos locais de imagem encontrados no HTML, no service worker e nos manifestos foram comparados com os caminhos exatos da árvore Git. Nenhum caminho de sprite referenciado nesses arquivos ficou sem correspondência. Não foi identificada divergência de maiúsculas/minúsculas, acentos, espaço, hífen/underscore ou extensão nos caminhos locais verificados.
- Resultado de 404 por divergência de caminho: **nenhum encontrado na auditoria estática**. Isso não equivale a um teste HTTP em produção nem prova que a CDN/Pages já publicou cada commit.
- Nenhum arquivo foi renomeado: a auditoria não encontrou uma razão segura para renomear assets válidos.

## Inventário de imagens

```
assets/aether-icon.svg
assets/sprites/characters/saelen/animations/saelen_combat_movement_atlas.png
assets/sprites/characters/saelen/animations/saelen_directional_movement_atlas.png
assets/sprites/characters/saelen/animations/saelen_idle_actions_atlas.png
assets/sprites/characters/saelen/reference/saelen_character_reference.png
assets/sprites/characters/saelen_bow_moviment.png
assets/sprites/characters/saelen_check_idle.png
assets/sprites/characters/saelen_dagger_moviment.png
assets/sprites/characters/saelen_equipment.png
assets/sprites/characters/saelen_idle.png
assets/sprites/characters/saelen_portrait.png
assets/sprites/characters/saelen_sheet.png
assets/sprites/characters/saelen_sheet_v2.png
assets/sprites/companions/cleric_nun_combat.png
assets/sprites/companions/cleric_nun_healing_casting.png
assets/sprites/companions/cleric_nun_portrait.png
assets/sprites/companions/cleric_nun_sheet.png
assets/sprites/enemies/humanoids/bandit_archer/bandit_archer_equipment.png
assets/sprites/enemies/humanoids/bandit_archer/bandit_archer_portrait.png
assets/sprites/enemies/humanoids/bandit_archer/bandit_archer_sheet.png
assets/sprites/enemies/humanoids/bandit_mage/bandit_mage_equipment.png
assets/sprites/enemies/humanoids/bandit_mage/bandit_mage_portrait.png
assets/sprites/enemies/humanoids/bandit_mage/bandit_mage_sheet.png
assets/sprites/enemies/humanoids/bandit_mercenary/bandit_mercenary_equipment.png
assets/sprites/enemies/humanoids/bandit_mercenary/bandit_mercenary_portrait.png
assets/sprites/enemies/humanoids/bandit_mercenary/bandit_mercenary_sheet.png
assets/sprites/monsters/monsters_sheet.png
assets/sprites/title_screen/1798422238288.jpg
assets/sprites/world/environment/environment_atlas_fog_weather_lighting_biomes.png
assets/sprites/world/environment/scenery_atlas_camps_shrines_landscapes.png
assets/sprites/world/props/props_atlas_barrels_crates_rocks_camp_gear.png
assets/sprites/world/props/props_atlas_traps_targets_and_forest_debris.png
assets/sprites/world/structures/structures_atlas_houses_ruins_bridges_fortifications.png
assets/sprites/world/terrain/terrain_atlas_dark_forest_stone_sand_snow.png
assets/sprites/world/vegetation/vegetation_atlas_trees_bushes_flora.png
assets/sprites/world/water/water_atlas_rivers_lakes_waterfalls_shoreline.png
```

## Runtime e dimensões

O runtime carrega estas seis folhas em `bootAssets`:

| Recurso | Caminho | Dimensão esperada |
|---|---|---:|
| Criaturas | `assets/sprites/monsters/monsters_sheet.png` | 1536×1024 |
| Mercenário | `assets/sprites/enemies/humanoids/bandit_mercenary/bandit_mercenary_sheet.png` | 756×1344 |
| Arqueiro | `assets/sprites/enemies/humanoids/bandit_archer/bandit_archer_sheet.png` | 756×1344 |
| Mago | `assets/sprites/enemies/humanoids/bandit_mage/bandit_mage_sheet.png` | 756×1344 |
| Celene | `assets/sprites/companions/cleric_nun_sheet.png` | 756×1344 |
| Saelen | `assets/sprites/characters/saelen_sheet_v2.png` | 756×1344 |

As dimensões acima são os contratos documentados pelo código/manifestos existentes e agora são verificadas no carregamento em runtime. A auditoria via API GitHub não transferiu os binários PNG para uma inspeção pixel a pixel; portanto não declara validada a transparência real, os bounds de cada quadro ou o pivô.

O HTML também referencia os retratos de Saelen e Celene e a imagem de título. Os caminhos existem na árvore versionada. O atlas de Saelen tem metadados em `saelen_atlas.json`; os ciclos da clériga e dos três humanoides têm mapas próprios.

## Problemas e pendências encontrados

1. **Fauna sem arquivos de imagem na demo:** `assets/sprites/animals/` contém somente `README.md`. Nenhum PNG/WebP de veado, coelho, raposa, corvo, cavalo, coruja ou rato está versionado nessa branch. Os assets ZIP de animais citados em contexto pertencem à Library do usuário e não são automaticamente arquivos servidos pelo GitHub Pages.
2. **Adventurer jogável:** o README da demo registra que os PNGs-fonte do Adventurer estão no repositório principal, não neste repositório web. A auditoria desta demo não pode validar nem integrar arquivos que não existem nesta árvore.
3. **Atlas de cenário:** os atlas de mundo existem e o manifesto lista os caminhos, mas `regions` está vazio e o status é `source_audit_complete_region_mapping_pending`. Eles não são sprites recortados prontos para uso individual.
4. **Saelen metadata:** `saelen_atlas.json` declara origem 756×1344 e frame widths específicos; há duas entradas `lower_reference_poses` sobrepostas (y=1005/h=339 e y=815/h=529). O runtime atual não usa essas duas entradas para os ciclos principais. Exige revisão visual antes de redefinir os limites.
5. **Versão exibida:** o título HTML dizia 0.28 enquanto o service worker usava cache v045. O título foi alinhado para Build 0.46.
6. **Cache:** o service worker mantém cache dinâmico para PNG/SVG/manifest/JS após primeiro carregamento, limitado a 8 MiB por recurso no caminho de cache dinâmico. O APP_SHELL não pré-carrega todas as folhas, evitando baixar dezenas de megabytes durante instalação. JPG/MP3 não entram na regra dinâmica, embora a imagem de título esteja no APP_SHELL.

## Correções feitas nesta etapa

- `index.html`: cada uma das seis folhas principais declara dimensão esperada; após decode, verifica `naturalWidth` e `naturalHeight`. Erros registram nome, URL, dimensões observadas e erro. A conclusão do carregamento lista separadamente os recursos com `naturalWidth === 0`.
- `index.html`: título atualizado para Build 0.46.
- `sw.js`: cache atualizado para `aether-web-v046`.
- `README.md`: resumo e referência a este relatório.
- Nenhum asset foi renomeado e nenhum fallback foi removido: a auditoria não encontrou caminhos quebrados e o runtime ainda precisa de fallback caso a rede ou a imagem falhe.

## Validação ainda necessária

- Conferir no Chrome após publicação o console `[Aether] Atlas carregados e dimensões verificadas` e a lista `[Aether] Sprites com naturalWidth === 0`.
- Testar respostas HTTP reais (200/404) no domínio GitHub Pages; esta etapa verificou correspondência no Git, não fez varredura HTTP da CDN.
- Inspecionar os PNGs originais em nível de pixels para alpha, bounds, contagem real de frames e pivôs antes de alterar os recortes.
- Integrar os spritesheets animais reais quando estiverem versionados no repositório da demo; não há arquivos animais disponíveis nesta branch.
- Integrar o Adventurer a partir dos arquivos do repositório principal, após copiar/extração validada para este runtime.
