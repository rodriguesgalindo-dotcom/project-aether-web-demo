# Project Aether — Web Demo

Protótipo independente e experimental, executado diretamente no navegador. O projeto principal continua sendo desenvolvido em Godot 4/GDScript para Android; esta demonstração web não substitui sua arquitetura.

## Executar localmente
Abra `index.html` em um navegador moderno. Não há dependências, bibliotecas externas, processo de build ou GitHub Actions.

## Controles
- **Desktop:** WASD ou setas para mover, Espaço para atacar, Shift para esquivar.
- **Celular:** joystick virtual à esquerda; botões de golpe e esquiva à direita.
- O brilho vermelho do Guardião Errante telegráfica seu ataque.
- Ao ser derrotado, toque na arena para reiniciar.

## Publicar com GitHub Pages
No repositório, abra **Settings → Pages**. Em **Build and deployment**, escolha **Deploy from a branch**, selecione **main** e **/(root)**, depois clique em **Save**. Isso publica os arquivos estáticos sem configurar GitHub Actions.

URL esperada: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Escopo e limitações
Esta é uma primeira fatia visual jogável, não uma exportação do jogo Godot. Arte, arena e personagens são formas provisórias desenhadas em Canvas 2D. Ainda não representa o visual 3D final, não possui salvamento, multiplayer ou sistema real de Auras: os três espaços exibidos são marcadores visuais passivos. O balanceamento é provisório e precisa de testes.
