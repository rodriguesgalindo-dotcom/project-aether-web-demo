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

## Camadas de aparência, raridade e conjuntos

O contrato de aparência e progressão fica em `assets/specs/equipment-appearance-sets.v1.json`. Cada item combina a malha-base com camadas independentes, nesta ordem:

1. Malha e silhueta originais.
2. Perfil visual compatível com a classe (patrulheiro, guerreiro, clérigo ou arcanista).
3. Acabamento e ornamentos da raridade.
4. Encantamentos e efeitos (runas, brilho, partículas, rastros e impactos).
5. Identidade visual de conjunto (emblema, motivos e detalhes coordenados).
6. Cosmético opcional do jogador, se compatível.

Essas camadas não devem substituir a malha autoral nem mudar a identidade visual canônica do personagem. Compatibilidade de classe é visual e não troca a classe do jogador.

## Bônus de conjunto, Auras e títulos

Todos os itens do conjunto compartilham um `setId`. Os limiares definidos no conjunto ativam bônus parciais; completar o conjunto pode conceder bônus especial, Aura passiva, título desbloqueável e acabamento visual de conjunto. O título é desbloqueado separadamente de sua seleção/equipamento.

As Auras são passivas e não possuem botão de ativação. Não existe limite fixo de espaços ou quantidade de Auras. A ficha lista todas as Auras ativas; efeitos vindos de equipamento e conjunto são adicionados automaticamente. A definição de cada Aura declara sinergias e regras de conflito/empilhamento. Ao equipar ou remover qualquer peça, o jogo recalcula imediatamente bônus parciais, bônus completos, Auras disponíveis e títulos desbloqueados.

A loja, o inventário, o saque e a ficha consultam a mesma definição por `itemId`; não manter versões divergentes de um item. Os valores numéricos de atributos, preços e requisitos devem ser definidos nos dados de cada item/conjunto, nunca deduzidos automaticamente apenas pela cor ou raridade visual.
