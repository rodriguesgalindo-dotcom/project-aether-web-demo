# Masmorra da Ruptura — primeiro tutorial

**Cânone:** a Masmorra da Ruptura é a introdução linear, única e não repetível do personagem. Ela termina quando o aventureiro desperta na tenda médica do Bastião de Aether. A partir desse momento, o primeiro tutorial está encerrado e começa a aventura no mundo aberto.

## Identidade da instância

- `instance_mode: tutorial_linear`
- `is_tutorial_only: true`
- `replayable: false`
- Região: `tutorial_dungeon`, tier 0.
- A conclusão ocorre no evento `wake_up`, na localização `bastion_medical_tent`.
- Ao concluir, a instância é selada permanentemente para aquele personagem.
- Não existe portal ou sala de saída após o chefe. A conclusão narrativa é a extração para o Bastião.

## História canônica

1. O personagem entra na Ruptura e pode explorar livremente as salas acessíveis.
2. Encontra e liberta seu irmão ou irmã; o gênero do familiar é o oposto da aparência do personagem jogável.
3. O aventureiro enfrenta o Hobgoblin e é derrotado. A vitória do jogador não é requisito narrativo.
4. Saelen, Ilyria, Celene e Camile chegam, enfrentam e derrotam o Hobgoblin.
5. Celene estabiliza os irmãos. O grupo organiza a extração e os escolta para fora da Ruptura.
6. Os irmãos retornam vivos ao Bastião e despertam na tenda médica.
7. O tutorial é marcado como concluído e a Ruptura é selada para o personagem.

A derrota do jogador conduz à intervenção dos NPCs; não deve provocar um ciclo de tentativa e erro que exija derrotar o chefe. A sequência de extração deve ser persistente e idempotente para não repetir resgate, diálogo ou conclusão após interrupção do aplicativo.

## Recompensa e loot

O retorno com vida e o resgate do familiar são a recompensa narrativa. Os NPCs não entregam item, equipamento ou recompensa especial ao concluir o tutorial.

**O Hobgoblin não possui loot.** Não existe tabela de chefe para a Ruptura, nem drop, baú, fragmento, relíquia, moeda ou recompensa de equipamento associada a ele. A política é aplicada pelo runtime tanto na geração de loot quanto na restauração de snapshots salvos.

A proibição é específica à fonte chefe. Ela não desativa o loot legítimo de exploração: criaturas, monstros comuns, baús, caches, coleta e objetos destrutíveis continuam podendo oferecer recursos adequados ao nível e à raridade permitida no tier 0.

A Adaga da Fenda não faz parte do primeiro tutorial e não pode ser obtida nele. Não deve aparecer em tabelas, exemplos de equipamento, baús, recompensas ou conteúdo do Hobgoblin.

## Geração procedural

A configuração executável de design está em `assets/data/rupture-dungeon.v1.json`. A geração recebe seed determinística, nível do jogador e gênero do irmão/irmã.

- Grafo conectado com 7–10 salas.
- Estrutura principal em árvore e 1–2 atalhos curtos.
- Grade isométrica de 2 metros.
- Corredores em L/S com largura livre mínima de 6 metros.
- Portas de 4–6 metros.
- Colliders e navmesh construídos antes de qualquer spawn.
- Salas de combate com bolsão seguro e oportunidade de recuperar recursos.
- Adds do Hobgoblin finitos, sem reaparecimento.
- O encontro do Hobgoblin é um set-piece narrativo seguido pela intervenção do grupo de resgate; não é um desafio de vitória do jogador.

Arquétipos de sala: ENTRY, COMBAT_PACK, SHRINE_OR_CACHE opcional, OSSUARY opcional e ARENA_BOSS. Não há sala de saída.

## Raridade e progressão

Hierarquia oficial: Comum, Incomum, Raro, Excepcional, Ultra raro, Lendário e Épico.

No tier regional 0, Ultra raro, Lendário e Épico têm peso zero. Excepcional só pode existir em cache secreto específico, com peso inferior a 0,5%. A raridade visual permanece separada de atributos e mecânicas. Drops devem respeitar os limites de nível da região e da fonte.

## Validação

Os testes de contrato verificam parâmetros de geração, raridades, bloqueios, desacoplamento visual/atributos, fim do tutorial na tenda médica, ausência de tabela de chefe e proibição de loot do Hobgoblin na geração e na restauração de snapshots. Eles não comprovam, por si só, que a sequência completa já está integrada ao runtime de jogo ou testada no Galaxy A15.
