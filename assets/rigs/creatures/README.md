# Esqueletos-base de movimento para criaturas

A arquitetura funcional está em `src/engine/creatures/` e é dividida em quatro módulos:

- `rigCommon.js`: convenções +Y/+Z, criação de ossos e sockets, validação da hierarquia e filtragem de AnimationClip por nome de osso.
- `rigFactory.js`: onze famílias anatômicas: TERRESTRE, ALADO, AMORFO, CUBO_GELATINOSO, HIDRA, MIMICO, SERPENTINO, ARACNIDEO, CEFALOPODE, AQUATICO e COLOSSAL_BIPEDE.
- `creatureController.js`: bind de SkinnedMesh, AnimationMixer, locomoção normal, ataques aditivos parciais, look-at suavizado e solvers especializados.
- `rigPresets.js`: catálogo de 20 variantes sem duplicar as fábricas.

## Famílias adicionadas

- SERPENTINO: cadeia axial contínua, sem pelvis obrigatória; suporta extensões de pernas para centopeias.
- ARACNIDEO: cefalotórax, abdômen, pernas radiais, quelíceras e ferrão opcional.
- CEFALOPODE: manto e cadeias independentes por braço, com socket em cada ponta.
- AQUATICO: cadeia corporal da cabeça à cauda, nadadeiras peitorais/pélvicas e dorsal.
- COLOSSAL_BIPEDE: tronco pesado, braços longos e sockets de pontos fracos.

Solvers complementares: `AxialWaveSolver` anima cadeias segmentadas/aquáticas; `TentacleMotionSolver` aplica movimento independente por braço e aceita alvos por braço.

## Convenções

- Frente em +Z, cima em +Y e direita em +X.
- Escalas dos ossos permanecem positivas; deformação é feita por poses, pesos e solvers.
- A raiz lógica, a hierarquia esquelética e o mesh deformável são objetos distintos, mas ligados pelo bind.
- Os nomes dos ossos são o contrato de compatibilidade dos clips.
- Os presets definem proporções, não criam geometria, textura ou animação visual automaticamente.

## Limites desta etapa

Os rigs criam hierarquias ósseas e sockets reais. Para deformar um modelo visível, cada criatura ainda precisa de uma malha com atributos `skinIndex`/`skinWeight` preparados para a hierarquia correspondente e ser conectada pelo `CreatureRigController`. Os presets não são modelos prontos e ainda não estão conectados a fauna, montarias, monstros ou combate do jogo. Enxames (morcegos, insetos pequenos, wisps) ficam fora das famílias ósseas: devem usar uma camada de agentes e `InstancedMesh`/GPU instancing, com atualização agrupada, sem um `THREE.Skeleton` por indivíduo.