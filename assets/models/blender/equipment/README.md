# Equipamentos 3D e pontos de encaixe

## Contrato geral

- Armaduras flexíveis e peças que acompanham articulações usam o **HumanoidRig_3D** do personagem. Não criar um esqueleto separado para cada peitoral, calça ou luva: isso evita desalinhamento e permite compatibilidade entre aventureiro masculino, feminino e NPCs humanoides.
- Armas rígidas, escudos, arcos, cajados e acessórios usam o **EquipmentAttachmentRig_3D** reutilizável ou sockets nomeados do personagem. Itens articulados podem animar ossos próprios (ex.: corda e braços de arco).
- Acessórios rígidos são anexados a sockets do HumanoidRig_3D; acessórios flexíveis (capas, bolsas articuladas) podem usar armature própria apenas quando a deformação justificar.
- Nunca exportar cubos, cápsulas, malhas de teste ou itens genéricos como se fossem equipamento final.

## Slots da ficha

O contrato completo está em `assets/specs/equipment-rigs.v1.json`. Inclui cabeça, rosto, pescoço, ombros, peitoral, costas, mãos, cintura, pernas, pés, mão principal, mão secundária e montaria.

Cada item da loja deve declarar: `itemId`, categoria, slot, malha GLB, perfil de rig/socket, materiais, ícone de inventário, raridade, requisitos, atributos e valor. A loja e a ficha usam o mesmo itemId; a ficha não deve manter uma definição visual paralela.

## Pontos de encaixe

Sockets devem ser empties ou bones nomeados no espaço local do personagem. O item deve guardar offset de posição/rotação/escala calibrado, não deslocamento arbitrário em runtime. Para mãos, a orientação de `grip` deve manter a palma e o eixo da arma consistentes. Mão principal pode ser esquerda ou direita conforme configuração de personagem/classe.

## Exportação e validação

A armature de equipamento é uma estrutura de encaixe/animação, não contém geometria. A malha final do item é autoral, separada e preservada. Validar nomes de bones, origem, orientação do grip, escala em metros, materiais, sockets obrigatórios e compatibilidade de slots antes de exportar GLB.

## Separação de dados

Inventário, loja, atributos, raridade, requisitos e preço pertencem aos dados do item. Rig e mesh pertencem à camada visual. Trocar um item atualiza o mesmo slot no inventário/equipamento, sem alterar a ficha ou os atributos do personagem por efeitos colaterais.
