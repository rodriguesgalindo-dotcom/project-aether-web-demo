# Project Aether — Web Demo

Protótipo independente e experimental, executado diretamente no navegador. O projeto principal continua sendo desenvolvido em Godot 4/GDScript para Android; esta demonstração web não substitui sua arquitetura.

## Executar
Abra `index.html` em um navegador moderno. Não há dependências externas, processo de build ou GitHub Actions.

## Controles
- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual à esquerda e botão de ataque à direita.
- **Esquiva e aparagem são passivas:** o personagem pode reagir automaticamente a ataques telegráficos. As probabilidades dependem da diferença de nível entre personagem e inimigo.
- Derrotar inimigos concede experiência. Ao subir de nível, a vitalidade máxima aumenta e a defesa tende a ser mais confiável contra inimigos de nível igual ou inferior.
- Quando todos os inimigos de uma onda são derrotados, uma nova onda aparece.

## Publicação
GitHub Pages deve apontar para **main** e **/(root)**, em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Escopo e limitações
Esta é uma prévia experimental em Canvas 2D, com câmera e cenário isométricos desenhados proceduralmente. Não é uma exportação do jogo Godot nem representa a qualidade final da arte 3D. Os três espaços de Aura são apenas marcadores visuais passivos; o sistema real de Auras, salvamento, multiplayer, inventário e progressão definitiva ainda não estão implementados. Valores de combate e XP são provisórios e precisam de testes e balanceamento.
