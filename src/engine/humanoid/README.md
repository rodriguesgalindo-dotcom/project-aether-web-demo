# HumanoidRig — arquitetura e estado da implementação

Este diretório é a implementação canônica compartilhada do rig humanoide para o jogador e NPCs humanoides. Os caminhos legados em `src/core` e `src/entities` devem permanecer apenas como reexportações de compatibilidade; novas alterações pertencem aqui.

## Invariantes arquiteturais

- A raiz mundial do rig permanece no plano do chão: `root.position.y = 0`.
- O pivô visual é Bottom-Center; a geometria da skin é deslocada para que a origem do mesh corresponda aos pés.
- `heightScale` altera somente a escala visual da skin. Não deve escalar raiz, deslocamento mundial, colisões ou lógica de estado.
- `headAnchor` é um ponto visual filho da raiz e acompanha a altura visual da skin.
- O rig controla estado, temporização e seleção do quadro; a skin controla textura, UVs e apresentação.
- Geometria do plano é compartilhada; material e textura clonada pertencem à instância da skin e são descartados por ela.
- Morte é terminal. Ataque e dano retornam a idle ao terminar o clip.

## Estados previstos

`idle`, `walk`, `run`, `attack`, `hurt` e `death`.

Os valores de linha, quantidade de quadros, FPS e loop em `animationContract.ts` ainda são **provisórios**. Não são uma aprovação do mapeamento das folhas recém-carregadas. O mapeamento definitivo depende da auditoria visual e técnica de cada atlas, inclusive da folha idle/rest e da comparação entre as bases masculina e feminina.

## Integração do esqueleto 3D — estado real

- `HumanoidRig` instancia e mantém um `HumanoidSkeleton` por personagem.
- A hierarquia de ossos está organizada sob uma raiz Bottom-Center; `update()` e `setState()` atualizam a pose para idle/walk/run/attack/hurt/death.
- O esqueleto é exportado pelo barrel `src/engine/humanoid/index.ts` e o adaptador de compatibilidade `src/entities/HumanoidRig.ts` continua apontando para a implementação central.
- **Ainda não existe deformação visível:** nenhum `THREE.SkinnedMesh`, pesos de vértice ou bind entre a malha corporal e os ossos foi criado. A skin atual continua sendo um plano 2D e não é articulada pelo esqueleto.
- A cena `progresso/campfire.js` ainda instancia Saelen por um caminho independente; não declarar essa cena integrada ao HumanoidRig.
- O contrato 8×6 permanece provisório e não corresponde às folhas canônicas 4×2 em revisão. Não conectar essas folhas ao recorte 8×6, nem inferir direção, animação ou pivôs.

## Limites atuais — não considerar concluído

1. O rig implementa temporização e seleção de quadros, mas ainda não implementa um controlador central de movimento/deslocamento.
2. Não há sistema de hitboxes/hurtboxes ligado aos estados.
3. Não há teste automatizado de execução TypeScript/Three.js para estas classes no workflow atual.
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
