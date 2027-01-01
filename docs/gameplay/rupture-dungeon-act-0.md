# Masmorra da Ruptura — Ato 0

**Status:** contrato de geração procedural versionado; não declarar geração runtime concluída até existir gerador, integração com navegação/spawn e validação em jogo.

## Contrato de geração

A configuração executável de design está em `assets/data/rupture-dungeon.v1.json`. O gerador deve receber seed determinística, `zone_tier=0`, nível do jogador e gênero do irmão/irmã (`sibling_gender`) para resolver set-pieces narrativos.

Pipeline obrigatório, nesta ordem:

1. Seed e parâmetros regionais.
2. Grafo conectado de 7–10 salas, com estrutura principal em árvore e 1–2 atalhos curtos.
3. Stamp de prefabs numa grade isométrica de 2m.
4. Corredores em L/S com largura livre mínima de 6m e portas de 4–6m.
5. Colliders e navmesh com clearance antes de qualquer spawn.
6. Orçamento de pacing por papel e profundidade da sala.
7. População de criaturas, monstros, props e fontes de loot.

Arquétipos: ENTRY, COMBAT_PACK, SHRINE_OR_CACHE opcional, OSSUARY opcional, ARENA_BOSS e EXIT_PORTAL. A sala de entrada contém a pista do irmão/irmã e um baú comum, sem inimigos. As salas de aquecimento ensinam dash, kiting e frascos com goblins. O ossuário ensina linha de tiro e flanco com 1–2 esqueletos. O pico pré-chefe contém um encontro misto e um inimigo acima de Comum, em geral Incomum; um Raro pode ser reservado a set-piece/roll baixo. A arena contém um Hobgoblin com telegraphs largos e adds finitos.

## Mobilidade e legibilidade

- Nenhum corredor abaixo de 6m; não reduzir a largura para acomodar decoração.
- Portas entre 4 e 6m, sem gargalos ocultos por props, portas ou colliders.
- Cada sala de combate mantém uma zona morta/bolsão seguro e uma fonte de respiro para frascos.
- Nunca combinar crowd control pesado, pack de elite e corredor estreito no mesmo nó.
- Navmesh e colliders precisam ser construídos e validados antes de posicionar inimigos.

## Raridade e progressão

Hierarquia imutável: Comum, Incomum, Raro, Excepcional, Ultra raro, Lendário e Épico.

No tier regional 0:
- Comum é a base.
- Incomum é a variação frequente.
- Raro é pouco frequente e reservado a encontros memoráveis/set-pieces ou rolagem baixa controlada.
- Excepcional só pode existir em cache secreto específico, com peso inferior a 0,5%.
- Ultra raro, Lendário e Épico têm peso zero no pool padrão.

A raridade visual identifica o tier, mas não é um multiplicador linear de todos os atributos. O perfil de combate pode mudar comportamento, mobilidade, resistências e afixos, incluindo trade-offs. Um monstro Raro não precisa ter mais vida base que um Comum. O mesmo princípio vale para equipamentos: identidade e afixos podem criar escolhas, não uma escada automática de números.

Fontes de loot compartilham a mesma enumeração de raridade, com pesos próprios. Destrutíveis favorecem Comum/Incomum e consumíveis; caches de ossuário podem favorecer ligeiramente Incomum/Raro. Drops devem continuar respeitando nível de jogador e região.

## Validação

`tests/rupture-dungeon-config.test.mjs` verifica parâmetros de grade, ordem de construção, hierarquia, bloqueios, pesos, desacoplamento visual/atributos e regras de respiro. Esses testes validam o contrato de dados, não comprovam ainda geração procedural, navmesh, combate ou desempenho no Galaxy A15.


## Contrato compartilhado de entidades

O schema canônico Draft 2020-12 está em `assets/schemas/project_aether_entities.schema.json`. Ele é compartilhado por armas, armaduras, acessórios, monstros e criaturas e fixa o enum oficial em português: `comum`, `incomum`, `raro`, `excepcional`, `ultra_raro`, `lendario`, `epico`.

Cada entidade mantém três eixos distintos:
- `presentation.visual_rarity`: identidade visual, shader, aura/trim e som de drop.
- `stat_profile.stat_tier_reference`: atributos numéricos e trade-offs.
- `effects_profile.mechanics_tier_reference`: afixos, comportamentos, gatilhos e efeitos.

Os exemplos versionados em `assets/data/entities/rupture-act-0-examples.v1.json` demonstram uma adaga Incomum e um goblin com visual Raro, perfil numérico Incomum e mecânica Rara. O teste CI compila o schema com Ajv Draft 2020-12, valida os exemplos e audita a faixa de zona e a exigência de trade-off quando a raridade visual supera o tier numérico. Isso é validação de contrato em CI, não uma alegação de que todos os spawns runtime já consultam o schema.
