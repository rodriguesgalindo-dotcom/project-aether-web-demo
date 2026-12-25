# Project Aether — Web Demo

Protótipo independente e experimental, executado diretamente no navegador. O projeto principal continua sendo desenvolvido em Godot 4/GDScript para Android; esta demonstração web não substitui sua arquitetura.

## Executar
Abra `index.html` em um navegador moderno. Não há dependências externas, processo de build ou GitHub Actions.

## Controles
- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual no canto inferior esquerdo; botão de ataque no canto inferior direito. Os três espaços de Aura ficam centralizados no rodapé, sem ocupar a área do joystick.
- A direção do personagem fica mais evidente pela postura, lâmina e indicador de direção; o arco de ataque acompanha a orientação.
- Antes da luta, escolha até três Auras passivas e inicie a expedição.
- Derrotar inimigos concede XP; ondas sucessivas aumentam os encontros.

## Auras experimentais
- **Brasa:** aumenta o dano e aplica queimadura breve.
- **Rocha:** reduz o dano recebido.
- **Vendaval:** aumenta a velocidade e a chance de esquiva automática.
- **Maré:** aumenta a vida máxima e cura ao derrotar inimigos.
- **Tormenta:** parte do dano salta para outro inimigo próximo.
- **Sombra:** chance de acerto crítico com dano dobrado.

As Auras são protótipos funcionais de demonstração, com números provisórios; não são ainda o sistema final de Auras do jogo principal.

## Publicação
GitHub Pages deve apontar para **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Escopo e limitações
Esta é uma prévia experimental em Canvas 2D com cenário isométrico desenhado proceduralmente. Não é uma exportação do jogo Godot nem representa a qualidade final da arte 3D. Não há salvamento, multiplayer, inventário ou persistência da seleção. Valores de combate, XP e Auras são provisórios e precisam de testes e balanceamento.
