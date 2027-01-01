# Modelos 3D do jogador e fauna/monstros da masmorra

## Base compatível reaproveitada

- Jogadores: `HumanoidRig_3D` e biblioteca de ações `Idle/Walk/Run/Attack/Hurt/Death`.
- Goblins e Hobgoblin: `MonsterRig_3D`, com malha deformável própria.
- Rato de masmorra: `AnimalRig_3D`, com malha quadrúpede deformável.
- As skins PNG de aventureiros continuam sendo referência de identidade/paleta e retratos; não são projetadas em planos nem usadas como malha 3D.

## Modelos gerados

O workflow `Build player and dungeon creature models` constrói fontes Blender e GLBs validados:
- jogador masculino e feminino, com materiais separados para pele, cabelo, olhos, roupa, metal e couro;
- goblin e Hobgoblin, com escala de jogo distinta;
- rato, morcego e aranha de masmorra como fauna ambiente; os morcegos têm asas articuladas no runtime e os demais animais fogem/rastejam conforme a proximidade do jogador.
- baús de madeira e restos de aventureiros como objetos 3D de exploração com saque de raridade comum/incomum.

As duas aparências de jogador compartilham o mesmo contrato ósseo. A customização altera materiais nomeados; futuras peças de equipamento são camadas separadas, não alterações destrutivas do corpo-base.

## Limites e aprovação

Esta é a primeira família de modelos 3D de jogo, não a conclusão de todos os NPCs canônicos. O pipeline precisa passar pela validação do Blender/GLB e por inspeção visual no runtime. Não declarar um modelo aprovado só porque o arquivo foi gerado. O rato é a primeira espécie ambiente; morcegos, aranhas e outros animais devem entrar como modelos próprios, com anatomia/rig adequado, não ser cópias do rato.
