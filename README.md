# Project Aether — Web Demo

Protótipo independente e experimental para feedback de jogadores. O projeto principal continua em Godot 4/GDScript para Android; esta demonstração Canvas 2D não substitui a arquitetura nem a qualidade final do jogo.

## Field Test 0.5 — combate e apresentação

- Inimigos agora usam spritesheets de **FLARE: Empyrean Campaign** (esqueletos, goblins e magos esqueléticos), em vez das silhuetas geométricas anteriores. Os arquivos são carregados do repositório público do FLARE por HTTPS; se a origem externa estiver indisponível, a demo mantém desenhos de fallback.
- A apresentação do jogador permanece uma composição original em Canvas nesta versão; não é um sprite final nem a animação definitiva do personagem de Aether.
- **Arco:** flechas visíveis voam na direção apontada e causam dano ao colidir.
- **Cajado:** projéteis arcanos visíveis voam e atingem inimigos.
- **Espada e escudo:** mantém ataque corpo a corpo com arco de impacto.
- Inimigos derrotados podem deixar moedas, poções e pergaminhos. Os itens ficam no chão, têm animação/ícone, podem ser recolhidos por aproximação; poções recuperam vida, moedas somam ao contador interno da sessão e pergaminhos registram coleta visual.
- Tipos de inimigos incluem saqueadores, sentinelas e arcanistas. Efeitos de Ígnea, Glacial e Elétrica continuam experimentais.
- Ambiente destrutível, ondas, XP e domínio pelo uso continuam como protótipos. Não há inventário persistente, salvamento, economia ou balanceamento final.

## Licenças e créditos dos recursos visuais

Os sprites de inimigos e ícones de loot desta build vêm de **FLARE: Empyrean Campaign**, projeto de RPG de ação livre. A arte do FLARE é distribuída sob **Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0)**, com versões posteriores também permitidas pelo projeto. Os direitos dos trabalhos individuais permanecem com seus respectivos autores.

- Projeto e repositório: https://github.com/flareteam/flare-game
- Créditos de arte e autores: https://github.com/flareteam/flare-game/wiki/Credits
- Licença CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/
- Arquivos usados nesta prévia: `mods/fantasycore/images/enemies/skeleton.png`, `goblin.png`, `skeleton_mage.png`, `mods/fantasycore/images/loot/coins25.png`, `hp_potion.png` e `scroll.png`.

Os recursos são usados como referência/protótipo e não representam a arte final de Aether. Alterações de enquadramento/tamanho para exibição na demo não alteram os arquivos-fonte. Consulte os créditos originais para a atribuição individual completa.

## Controles

- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual inferior esquerdo; botão de ataque inferior direito.
- Escolha a arma e até três Auras passivas antes de iniciar.

## Publicação

GitHub Pages: **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Limitações e validação

Esta é uma prévia Canvas 2D, não uma exportação Godot nem a versão visual final 3D. Os sprites do FLARE são recursos 2D licenciados e não sprites de jogos comerciais proprietários. A build foi publicada no GitHub; não foi executada/validada em navegador real nem no Galaxy A15 nesta etapa. Peça aos testadores para atualizar a página e reportar falhas de carregamento dos sprites, controles, projéteis, drops e desempenho.
