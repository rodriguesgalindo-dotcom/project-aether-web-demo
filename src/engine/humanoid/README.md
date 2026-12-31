# HumanoidRig — arquitetura e estado da implementação

Este diretório é a implementação canônica compartilhada do rig humanoide para o jogador e NPCs humanoides. Os caminhos legados em `src/core` e `src/entities` devem permanecer apenas como reexportações de compatibilidade; novas alterações pertencem aqui.

## Invariantes arquiteturais

- A raiz mundial do rig permanece no plano do chão: `root.position.y = 0`.
- O pivô visual é Bottom-Center; a geometria da skin é deslocada para que a origem do mesh corresponda aos pés.
- `heightScale` é aplicado uma única vez no contêiner visual compartilhado do rig. Não escala deslocamento mundial, colisões ou lógica de estado.
- `headAnchor` é um ponto visual filho da raiz e acompanha a altura visual da skin.
- O rig controla estado, temporização e seleção do quadro; a skin controla textura, UVs e apresentação.
- Geometria do plano é compartilhada; material e textura clonada pertencem à instância da skin e são descartados por ela.
- Morte é terminal. Ataque e dano retornam a idle ao terminar o clip.

## Estados previstos

`idle`, `walk`, `run`, `attack`, `hurt` e `death`.

Os valores de linha, quantidade de quadros, FPS e loop em `animationContract.ts` ainda são **provisórios**. Não são uma aprovação do mapeamento das folhas recém-carregadas. O mapeamento definitivo depende da auditoria visual e técnica de cada atlas, inclusive da folha idle/rest e da comparação entre as bases masculina e feminina.

## Integração do esqueleto 3D — estado real

- `HumanoidRig` instancia e mantém um `HumanoidSkeleton` por personagem.
- `HumanoidSkin` agora é um `THREE.SkinnedMesh` subdividido, com `skinIndex`/`skinWeight` e bind explícito ao mesmo `THREE.Skeleton` que recebe as poses.
- A superfície provisória usa quatro influências por vértice calculadas pela distância aos segmentos pai→filho; pesos são normalizados e a geometria ponderada é compartilhada entre instâncias; textura/material continuam individuais.
- A hierarquia de ossos está organizada sob uma raiz Bottom-Center; `update()` e `setState()` atualizam a pose para idle/walk/run/attack/hurt/death.
- A cena da fogueira instancia Saelen pela skin canônica e pelo módulo `progresso/humanoid-skeleton.js`, que cria um `SkinnedMesh` com pesos e animação por ossos. É uma superfície frontal deformável, não um modelo volumétrico 3D final.
- O esqueleto tipado é exportado pelo barrel `src/engine/humanoid/index.ts`; o adaptador de compatibilidade `src/entities/HumanoidRig.ts` continua apontando para a implementação central.
- O contrato 8×6 permanece provisório e não corresponde às folhas canônicas 4×2 em revisão. Não conectar essas folhas ao recorte 8×6, nem inferir direção, animação ou pivôs.

## Limites atuais — não considerar concluído

1. O rig implementa temporização e seleção de quadros, mas ainda não implementa um controlador central de movimento/deslocamento.
2. Não há sistema de hitboxes/hurtboxes ligado aos estados.
3. A superfície skinned provisória tem testes automatizados de quatro pesos normalizados, escala visual única e deformação dos vértices durante caminhada; a validação visual em dispositivo ainda é necessária.
4. O exemplo de integração em `src/main.ts` é isolado e não comprova integração no runtime principal.
5. O contrato de atlas e os clips só podem ser finalizados depois da validação das folhas correspondentes. Não assumir que todas as linhas representam ciclos temporais sem validar a semântica das colunas.

## Sequência segura para concluir

1. Auditar todas as folhas base e comparar âncoras e proporções.
2. Definir mapas explícitos de quadros por clip/direção, sem presumir grade temporal uniforme.
3. Fechar o contrato e validar o recorte UV com os atlas reais.
4. Implementar movimento e hitboxes/hurtboxes sob responsabilidade central do rig, com testes.
5. Integrar no runtime principal e validar renderização, escala, colisão e descarte.
6. Só então substituir caminhos antigos ou remover camadas auxiliares.

Até a conclusão dessa sequência, preservar o runtime atual e não remover o Canvas 2D.


## Revisão anatômica v2 — referência visual recebida em 2026-12-31

A referência de anatomia/mecânica foi incorporada ao contrato do esqueleto sem alterar PNGs canônicos, pivôs, atlas ou os seis estados legados do HumanoidRig.

- Cadeia axial mantida: root → pelvis → spine → chest → neck → head.
- Cintura escapular refinada com clavículas independentes antes dos ombros.
- Cadeias de membros preservadas e ampliadas: ombro → braço superior → antebraço → mão; quadril → coxa → canela → pé → dedos.
- Controles faciais independentes adicionados para mandíbula, olhos e sobrancelhas. setExpression() oferece neutral, focused, pain, sleepy, joy e sad.
- Biblioteca procedural de poses agora reconhece idle, walk, run, attack, hurt, death, cast, sit, sleep, eat, evolve, victory e defeat.
- O catálogo de ações não declara que existem clips finais nos GLBs: animações autoradas continuam dependentes dos modelos e clips reais. Ações adicionais estão em supportedActions; os seis clips obrigatórios de exportação permanecem inalterados.
- O atlas provisório 8×6 e as folhas canônicas 4×2 não foram remapeados. A nova mecânica esquelética não presume que as imagens enviadas sejam sprites de produção.
- Testes dedicados verificam articulações, hierarquia, poses, controles faciais e preservação do contrato de origem.

Limite importante: o HumanoidSkin atual continua sendo uma superfície skinned 2D subdividida. A nova anatomia fornece o contrato e a mecânica para os futuros modelos 3D volumétricos; não transforma automaticamente uma folha PNG em um corpo 3D.


## Entrada estrita de modelos 3D autorados

- `loadHumanoidGLB(url)` só aceita um GLB com um único esqueleto contendo o contrato completo de 29 ossos, um `SkinnedMesh` real, quatro canais de influência com índices válidos e pesos normalizados, além dos clips Idle/Walk/Run/Attack/Hurt/Death.
- `validateRigScene(scene)` permite auditar um modelo antes de registrá-lo no runtime.
- O exportador Blender também rejeita vértices sem peso, somas fora de 1,0 ± 0,01 e grupos que não correspondem aos ossos do armature.
- A escala visual é aplicada no grupo externo do personagem, mantendo malha e armature em escala local unitária.

Essas verificações preparam a integração dos modelos volumétricos reais. Ainda não há GLB canônico fornecido para validar visualmente as deformações.
