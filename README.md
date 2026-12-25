# Project Aether — Web Demo

Protótipo independente para feedback de jogadores. O projeto principal continua em Godot 4/GDScript; esta demonstração Canvas 2D não substitui a arquitetura nem a qualidade final do jogo.

## Field Test 0.6 — reconstrução visual e animação direcional

- Substituída a composição procedural do jogador por uma spritesheet completa do **Ninja Adventure** (Pixel-Boy + AAA, CC0 1.0).
- Corrigida a orientação do personagem: o sprite não é mais rotacionado continuamente pelo ângulo do movimento. A direção é quantizada para quatro orientações discretas e a animação troca entre idle, caminhada e ataque.
- Substituídos os sprites FLARE anteriores por folhas de animação **Liberated Pixel Cup (LPC)** para esqueleto e orc, usando células de 64×64, quatro linhas direcionais e frames de caminhada/ataque. Isso elimina o recorte arbitrário de imagens em células de 128×128.
- Inimigos agora acompanham a direção do jogador com orientação discreta e animação apropriada ao estado; as imagens não são mais interpretadas como fotografias/quadros aleatórios.
- Drops redesenhados em Canvas como moedas, poções e pergaminhos vetoriais coerentes com a interface, sem recorte de spritesheets não verificadas.
- Mantidos controles, armas experimentais, Auras, ondas, XP, efeitos de impacto, itens e créditos dentro da demo.

## Licenças e créditos

**Jogador — Ninja Adventure**
- Autores: Pixel-Boy e AAA.
- Licença: CC0 1.0 Universal.
- Repositório: https://github.com/pixel-boy/NinjaAdventure
- Página oficial do pacote e licença: https://pixel-boy.itch.io/ninja-adventure-asset-pack
- Arquivo usado: `content/character/ninja_blue/sprite.png`.

**Inimigos — Liberated Pixel Cup (LPC)**
- Repositório: https://github.com/OpenGameArt/LiberatedPixelCup
- Licenças do projeto: CC BY-SA 3.0 e/ou GPL 3.0, conforme o recurso.
- Arquivos usados: `sprite/character/Body/Base/Skeleton/{walk,swing}.png` e `sprite/character/Body/Base/Orc_male/{walk,swing}.png`.
- O LPC é um esforço colaborativo. Os créditos gerais incluem Stephen Challener (Redshrike), Johannes Sjölund (wulax), Benjamin K. Smith, bluecarrot16, Eliza Wyatt, Jaidyn Reiman, TheraHedwig, MuffinElZangano e Durrani, entre outros. Consulte o repositório e as fontes originais para a atribuição individual completa.

A atribuição também está disponível no botão **CRÉDITOS DA ARTE** durante a demo. Esses recursos são temporários para testes de animação e leitura, não constituem a identidade visual final de Aether e não implicam endosso dos autores originais.

## Controles

- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual inferior esquerdo; botão de ataque inferior direito.
- Escolha a arma e até três Auras passivas antes de iniciar.

## Publicação

GitHub Pages: **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Limitações e validação

Esta é uma prévia Canvas 2D, não uma exportação Godot nem a versão visual final 3D. Os sprites são carregados de repositórios externos por HTTPS; disponibilidade da origem e cache do navegador podem afetar o carregamento. A atualização foi publicada no GitHub, mas ainda não foi executada em navegador real nem validada no Galaxy A15 nesta etapa. Os frames são selecionados conforme os layouts conhecidos das folhas de sprites; a validação visual e de desempenho deve ser feita por testadores.
