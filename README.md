# Project Aether — Web Demo

Protótipo independente e experimental, executado diretamente no navegador. O projeto principal continua em Godot 4/GDScript para Android; esta demonstração Canvas 2D não substitui a arquitetura nem a qualidade final do jogo.

## Field Test 0.4
- Antes do encontro, escolha uma arma inicial: **espada e escudo**, **cajado** ou **arco**. Cada opção altera dano, alcance e/ou defesa do protótipo.
- Equipe até três Auras passivas. A seleção experimental agora apresenta **Ígnea**, **Glacial** e **Elétrica**, referências elementais documentadas para prototipagem — não representam o catálogo final nem têm balanceamento aprovado.
- Ígnea aplica queimadura; Glacial reduz temporariamente a velocidade de inimigos; Elétrica encadeia parte do dano a um alvo próximo.
- Golpes podem destruir árvores, rochas e pilares. Os impactos e a destruição geram fragmentos, folhas e partículas. O cenário não encerra as ondas: novos inimigos surgem após a limpeza da área.
- Acertos efetivos desenvolvem domínio da arma/ataque; contribuições reais de Auras desenvolvem trilhas próprias. Os marcos usam os nomes Iniciado, Praticante, Adepto, Especialista e Mestre. A curva e as escolhas ainda são parâmetros experimentais, sem persistência nesta demo.
- Ondas, inimigos, XP e nível continuam ativos.

## Controles
- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual inferior esquerdo; botão de ataque inferior direito. Os três slots passivos ficam centralizados no rodapé.
- A direção do personagem é indicada pela postura, lâmina e chevron; o arco do golpe acompanha a orientação.

## Publicação
GitHub Pages: **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Limitações e validação
Esta é uma prévia Canvas 2D procedural, não uma exportação Godot nem a versão visual final 3D. Não há salvamento, persistência de domínio, inventário ou multiplayer. A documentação do jogo deixa curvas numéricas, fichas definitivas de armas e efeitos completos de Auras em aberto. A implementação foi publicada e inspecionada estruturalmente; não foi executada/validada em navegador real nem no Galaxy A15 nesta etapa.
