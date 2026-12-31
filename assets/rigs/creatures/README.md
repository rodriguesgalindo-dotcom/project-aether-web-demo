# Esqueletos-base de movimento para criaturas

A arquitetura funcional está em `src/engine/creatures/` e é dividida em quatro módulos:

- `rigCommon.js`: convenções +Y/+Z, criação de ossos e sockets, validação da hierarquia e filtragem de AnimationClip por nome de osso.
- `rigFactory.js`: seis famílias anatômicas: TERRESTRE, ALADO, AMORFO, CUBO_GELATINOSO, HIDRA e MIMICO.
- `creatureController.js`: bind de SkinnedMesh, AnimationMixer, locomoção normal, ataques aditivos parciais, look-at suavizado e solvers especializados.
- `rigPresets.js`: catálogo de variantes sem duplicar as fábricas.

## Convenções

- Frente em +Z, cima em +Y e direita em +X.
- Escalas dos ossos permanecem positivas; deformação é feita por poses, pesos e solvers.
- A raiz lógica, a hierarquia esquelética e o mesh deformável são objetos distintos, mas ligados pelo bind.
- Os nomes dos ossos são o contrato de compatibilidade dos clips.
- Os presets definem proporções, não criam geometria, textura ou animação visual automaticamente.

## Limites desta etapa

Os rigs criam hierarquias ósseas e sockets reais. Para deformar um modelo visível, cada criatura ainda precisa de uma malha com atributos `skinIndex`/`skinWeight` preparados para a hierarquia correspondente e ser conectada pelo `CreatureRigController`. Os presets não são modelos prontos e ainda não estão conectados a fauna, montarias, monstros ou combate do jogo.