# Personagens

Sprites de personagens jogáveis e NPCs.

## Requisitos para animação

Saelen deve manter a identidade da referência oficial do projeto. Para movimento fluido, fornecer 8–12 quadros distintos por ciclo de walk/run, além de idle, ataques por arma, hit e death, mantendo escala, pivô, direção e transparência consistentes. A prancha de referência não é um atlas de animação.


## Arquivo de Saelen (jogador)

Destino: `assets/sprites/characters/saelen_sheet.png`. Este é o arquivo para substituir/atualizar a arte temporária do jogador. A folha atual é uma prancha de referência, não uma animação completa; para ativação como sprite jogável, envie uma folha de animação com transparência real e sequências distintas de idle, walk, run, attack, hit e death. Sugestão: 8–12 quadros para walk e run, células uniformes, pivô dos pés alinhado. A linha 0 de `monsters_sheet.png` é o bandit/mercenary humanoide inimigo e nunca deve ser usada como Saelen.
