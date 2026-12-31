# Contratos comuns de rigs de criaturas

Implementação compartilhada em `src/engine/creatures/rigCommon.js`.

- Eixos: frente +Z, cima +Y, direita +X.
- `addBone`: nomes únicos e hierarquia Bone → Bone.
- `attachSocket`: sockets Object3D filhos do osso de referência.
- `finalizeRig`: ordena ossos por inserção hierárquica, valida pais e calcula inversas do Skeleton.
- `sanitizeClipForRig`: filtra tracks por nomes diretos ou paths Three.js `.bones[Nome]`.
- `filterClipToBones` e `buildPartialAdditiveClip`: recortam ataques e convertem a faixa permitida para blend aditivo.

O contrato de nomes dos ossos precisa ser respeitado por modelos e clips exportados.