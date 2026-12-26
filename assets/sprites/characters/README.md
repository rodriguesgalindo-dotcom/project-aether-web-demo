# Personagens

Sprites de personagens jogáveis e NPCs.

## Requisitos para animação

Saelen deve manter a identidade da referência oficial do projeto. Para movimento fluido, fornecer 8–12 quadros distintos por ciclo de walk/run, além de idle, ataques por arma, hit e death, mantendo escala, pivô, direção e transparência consistentes. A prancha de referência não é um atlas de animação.


## Arquivo de Saelen (jogador)

Destino: `assets/sprites/characters/saelen_sheet.png`. Este é o arquivo para substituir/atualizar a arte temporária do jogador. A folha atual é uma prancha de referência, não uma animação completa; para ativação como sprite jogável, envie uma folha de animação com transparência real e sequências distintas de idle, walk, run, attack, hit e death. Sugestão: 8–12 quadros para walk e run, células uniformes, pivô dos pés alinhado. A linha 0 de `monsters_sheet.png` é o bandit/mercenary humanoide inimigo e nunca deve ser usada como Saelen.

## Mapeamento inicial — Saelen (Build 0.13)

Arquivo de origem: `saelen_sheet_v2.png` (756 × 1344 px, PNG RGBA8).

O desenho da folha é uma prancha com faixas de animação de larguras/quantidades diferentes, não uma grade única. A demo usa os cinco primeiros grupos visuais com recortes por faixa:

| Sequência | Faixa Y | Quadros | Uso |
|---|---:|---:|---|
| Idle | 0–210 | 4 | Respiração/variação em repouso |
| Walk | 210–420 | 5 | Caminhada |
| Run | 420–610 | 6 | Locomoção principal |
| Attack | 610–815 | 6 | Ciclo de ataque |
| Hit | 815–1005 | 5 | Reação ao dano |

As colunas são divididas igualmente dentro de cada faixa. O campo usa Walk no deslocamento normal, Run ao segurar Shift no desktop (com velocidade 1,32×), Idle parado, Attack durante o golpe e Hit ao receber dano. O sprite é espelhado horizontalmente para a direção oposta; a arte original fornece uma orientação lateral principal.

As faixas inferiores (a partir de Y=1005) não foram conectadas nesta etapa: incluem poses distintas que ainda precisam ser identificadas antes de atribuir ações como queda, nocaute ou morte. A prancha não fornece uma sequência direcional completa em oito direções.

**Limite da validação:** as dimensões e o canal RGBA foram lidos do PNG; a execução no navegador e a conferência visual de cada recorte no dispositivo ainda precisam ser feitas. Se o fundo aparecer no jogo, será necessário corrigir a transparência da origem antes de ampliar o atlas. Não aplicar chroma key automaticamente.

### Integração no jogo

- `index.html` carrega `saelen_sheet_v2.png` como atlas do personagem jogável.
- O desenho vetorial continua apenas como fallback de carregamento caso o PNG falhe.
- A ficha de personagem, o atlas de mundo e a árvore passiva ficam no painel **SAELEN · FICHA**.
- Cada nível concede 1 ponto de skill; passivas escolhidas são aplicadas imediatamente.
- A progressão ainda é de sessão: uma nova expedição reinicia pontos e escolhas.


## Ajustes de animação — Build 0.14
- Reação a dano de Saelen não usa mais a faixa inferior não validada da folha; mantém a animação corrente e aplica um brilho discreto.
- Cadência de caminhada/corrida ajustada para evitar troca excessiva de quadros.
- Inimigos mantêm o mesmo quadro durante a reação a dano; o efeito é mostrado no círculo de contato, sem trocar para um quadro de ataque.
- Cadência dos quadros de movimento e ataque dos inimigos reduzida para evitar cintilação.
- Ancoragem vertical do atlas de inimigos ajustada para aproximar os pés do plano da sombra.
- Ainda é necessária validação visual no navegador e no Galaxy A15; estes ajustes passaram apenas por verificação estática de sintaxe.


## Build 0.15 — Saelen e inimigos
- `saelen_sheet_v2.png` foi retirado da renderização em campo: a imagem apresenta fundo cinza opaco e faixas com limites irregulares, que causavam recortes inadequados. Saelen usa temporariamente o sprite vetorial animado, desenhado uma única vez por quadro, sem transformação isométrica duplicada.
- Os inimigos humanoides agora carregam suas próprias folhas transparentes: mercenário, arqueiro e mago. O mapa inicial das faixas está em `../enemies/humanoids/animation_map.json`.
- A ajudante clériga usa `cleric_nun_sheet.png` com ciclos de repouso, caminhada e corrida. Cura e Bênção recebem efeitos de conjuração; o mapeamento detalhado das folhas de cura/combate permanece pendente.
- As passivas da árvore estão conectadas ao combate: dano, recarga de ataque, vida máxima, velocidade, eficácia de Aura e redução de dano recebido. A correção da eficácia Ígnea com Sintonização foi incluída.
- As faixas dos humanoides e da clériga ainda precisam de validação visual no navegador e no Galaxy A15; não declarar alinhamento perfeito antes desse teste.
