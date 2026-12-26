# Monstros

Folhas de animação de criaturas não humanas.

## Requisitos para animação

Para ciclos de caminhada/corrida mais fluidos, enviar 8–12 quadros distintos por ciclo, em ordem temporal, com pivô dos pés consistente e transparência real. Reservar sequências separadas para idle, walk/run, attack, hit e death. Não reutilizar quadros de ataque ou reação como movimento.

## Classificação importante do atlas atual

A primeira linha de `monsters_sheet.png` representa um humanoide inimigo — bandit/mercenary — e não um monstro. Ela é apenas um recurso legado do atlas atual. As linhas seguintes representam goblin, esqueleto e lobo. Não reutilizar a linha do bandit para o jogador.

## Novas variantes de inimigos humanoides

As três versões de Bandit / Mercenary ficam separadas da pasta de monstros em `assets/sprites/enemies/humanoids/`:
- `bandit_mercenary/` — Mercenário/Bandido.
- `bandit_archer/` — Arqueiro Bandido.
- `bandit_mage/` — Mago Bandido.

Cada pasta recebe exatamente três PNGs: `*_sheet.png`, `*_portrait.png` e `*_equipment.png`. Consulte os README de cada variante para os nomes completos.
