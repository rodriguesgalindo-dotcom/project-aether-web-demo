# Project Aether — Three.js NPC (arquivo histórico)

> **Status: fora do pipeline de produção.** Esta demonstração foi construída com folhas antigas de NPCs e não pode ser usada como fonte visual, runtime, preview de aparência canônica, teste de integração ou referência de aprovação.

As únicas fontes visuais canônicas dos 13 NPCs são as skins em `assets/sprites/skins/humanoids/npcs/`. As imagens antigas referenciadas pelos módulos desta pasta pertencem exclusivamente ao álbum histórico.

## Preservação

- Os arquivos antigos e os módulos de demonstração são preservados para consulta técnica/histórica.
- Não carregar `npcSprites.js`, `NpcBillboard.js` ou `main.js` no jogo ou em fluxos de produção.
- Não copiar quadros, pivôs, paletas ou acessórios dessas imagens para as skins atuais.
- Toda animação futura deve ser produzida a partir das skins canônicas, com revisão de identidade, recortes, pivôs e estados antes da integração no HumanoidRig.

A migração correta exige um adaptador para as pranchas estáticas 4×2; elas não são o atlas animado 8×6 do HumanoidRig. Até essa etapa ser validada, não há NPCs liberados por esta demonstração.
