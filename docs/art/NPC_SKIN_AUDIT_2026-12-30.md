# Auditoria das skins de NPCs — 2026-12-30

## Escopo e método

Auditoria dos 13 PNGs canônicos definidos no repositório em `assets/sprites/skins/humanoids/npcs/`, realizada pelo workflow de CI com decodificação integral usando Pillow, contagem do canal alfa por pixel, análise de limites visíveis e geração de contact sheets 4×2. As imagens de revisão usam quadriculado composto apenas no preview; os arquivos originais não foram alterados.

**Execução:** workflow `52850702091`, conclusão `success`, commit `649d476604159cee7359f4f2ed784f106c6b91df`. Artefato: `npc-frame-review` (inclui `humanoid-skins/npc-humanoid-skin-audit.json` e 13 contact sheets).

## Resultado técnico

- Inventário esperado: **13/13 encontrados**, nenhum ausente ou extra.
- Decodificação PNG: **13/13**.
- Modo RGBA com canal alfa: **13/13**.
- Intervalo alfa: **0–255 em todos os arquivos**.
- Quatro cantos totalmente transparentes: **13/13**.
- Candidatas a grade uniforme 4×2: **13/13**.
- Originais modificados: **não**.

**Status de cânone:** estes 13 PNGs são a fonte visual oficial dos respectivos NPCs. Sprites antigas que apresentem diferenças de aparência não podem substituir, complementar ou ser misturadas a estas skins no jogo; devem permanecer exclusivamente na galeria histórica. Derivados de ajuste e animação devem preservar a identidade visual destas fontes.

Todos os 13 arquivos possuem transparência real por pixel; o quadriculado visto nos contact sheets é apenas fundo de inspeção. A grade 4×2 é uma hipótese estrutural fortemente sustentada pelos recortes e previews, mas ainda não representa aprovação de pivôs ou integração no HumanoidRig.

| NPC | Arquivo | Dimensões | Alfa transparente | Observação visual |
|---|---|---:|---:|---|
| Camile | `camile_skin_humanoidrig.png` | 1344×756 | 75,06% | Oito vistas legíveis; roupa e capuz preservados. |
| Celene | `celene_skin_humanoidrig.png` | 1344×756 | 77,98% | Oito vistas legíveis; vestimenta clerical preservada. |
| Ysoria | `ysoria_kest_skin_humanoidrig.png` | 1344×756 | 81,90% | Oito vistas legíveis; armadura e silhueta consistentes. |
| Eryndor | `eryndor_veylith_skin.png` | 1344×756 | 73,63% | Oito vistas legíveis; cajado exige atenção especial à oclusão. Na etapa de ajuste, priorizar uma skin-base sem cajado equipado; integrar o cajado como adereço separado na versão animada final. |
| Faelen | `faelen_skin_humanoidrig.png` | 1344×756 | 78,83% | Oito vistas legíveis; armadura pesada preservada. |
| Ilyria | `ilyria_skin_humanoidrig.png` | 1344×756 | 78,41% | Oito vistas legíveis; espada e escudo aproximam-se dos limites de algumas células. Na etapa de ajuste, priorizar uma skin-base sem armas equipadas; integrar espada e escudo como adereços separados na versão animada final. |
| Maelis | `maelis_dorn_skin_humanoidrig.png` | 1344×756 | 75,57% | Oito vistas legíveis; vestes e cabelo preservados. |
| Maerith | `maerith_thalvyr_skin.png` | 1344×756 | 81,48% | Chifres claramente visíveis. Maerith não possui cauda por definição canônica; ausência de cauda está correta e não é defeito. |
| Nym | `nym_ardel_skin_humanoidrig.png` | 1344×756 | 80,51% | Oito vistas legíveis; capa e equipamento de caça preservados. |
| Othmar | `othmar_vale_skin_humanoidrig.png` | 1408×704 | 80,93% | Oito vistas legíveis; grade própria de 352×352, não reutilizar dimensões das demais skins. |
| Rurik | `rurik_vhal_skin_humanoidrig.png` | 1344×756 | 74,95% | Oito vistas legíveis; porte e equipamento preservados. |
| Saelen | `saelen_skin_humanoidrig.png` | 1344×756 | 80,32% | Cabelo branco confirmado; corresponde ao Saelen canônico. Versões antigas de cabelo escuro continuam excluídas. |
| Taren | `taren_voss_skin_humanoidrig.png` | 1344×756 | 79,50% | Oito vistas legíveis; arco e equipamento lateral exigem pivôs/oclusão próprios. |

## Pontos que continuam bloqueando a integração

1. **Pivôs:** medir Bottom-Center no contato real dos pés em cada vista; não usar automaticamente o limite inferior do bounding box quando adereços ou efeitos tocarem a borda.
2. **Maerith:** chifres presentes e sem cauda, conforme o cânone. Nenhuma correção de cauda é necessária.
3. **Armas e adereços por etapa:** as skins atuais continuam sendo a referência canônica de identidade visual. Durante ajustes de aparência, pivôs e limites de célula, preparar derivados-base sem armas equipadas quando necessário, sem alterar nem substituir a fonte canônica. Eryndor: retirar o cajado da composição-base e tratá-lo como adereço separado, com atenção especial à oclusão. Ilyria: retirar espada e escudo da composição-base; integrar ambos como adereços separados na versão animada final, validando bounds, pivôs e oclusão. Para Taren e demais NPCs, aplicar a mesma separação sempre que a arma comprometer leitura, recorte ou pivô.
4. **Escala:** normalizar altura visual sem modificar root, colisão ou plano do chão.
5. **Runtime:** testar as oito vistas com HumanoidRig, alpha, textura, ordenação, pivô e sombra; estas pranchas são skins estáticas, não folhas de animação.

## Status

- Inventário e decodificação: **concluídos — 13/13**.
- Alfa/transparência por pixel: **concluído — 13/13**.
- Revisão visual dos contact sheets: **concluída — 13/13**.
- Candidatas de células 4×2: **identificadas — 13/13**.
- Pivôs Bottom-Center: **pendentes — 0/13 aprovadas nesta auditoria**.
- Compatibilidade/runtime HumanoidRig: **pendente**.
- Maerith: **característica visual confirmada — chifres, sem cauda; sem bloqueio de conteúdo**.

Nenhum NPC novo deve ser introduzido na fogueira ou no runtime apenas com base nesta auditoria estática. Saelen continua sendo o único NPC autorizado na cena por possuir uma folha de animação com pivôs já validados.
