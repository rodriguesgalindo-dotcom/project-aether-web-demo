# Monstros

Folhas de animação de monstros e inimigos.

## Requisitos para animação

Para ciclos de caminhada/corrida mais fluidos, enviar 8–12 quadros distintos por ciclo, em ordem temporal, com pivô dos pés consistente e transparência real. Reservar sequências separadas para idle, walk/run, attack, hit e death. Não reutilizar quadros de ataque ou reação como movimento.


## Classificação importante do atlas atual

A primeira linha de `monsters_sheet.png` representa um humanoide inimigo — bandit/mercenary — e não um monstro. Ele usa anatomia humanoide semelhante à do jogador, mas pertence à categoria de inimigos humanos. As linhas seguintes representam goblin, esqueleto e lobo. Não reutilizar a linha do bandit para o jogador.
