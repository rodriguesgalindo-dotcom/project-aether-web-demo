# Project Aether — Web Demo

Protótipo independente para feedback de jogadores. O projeto principal continua em Godot 4/GDScript; esta demonstração Canvas 2D não substitui a arquitetura nem a qualidade final do jogo.

## Field Test 0.8 — estabilidade de renderização e progressão de ondas

- Removidos os spritesheets e dependências visuais externas usados nas versões anteriores.
- Jogador, esqueleto, goblin, orc e lobo são desenhados localmente pelo código da demo, com silhuetas, equipamento, paleta e animação próprias.
- Monstros inspirados nas descrições gerais de criaturas do SRD 5.1; nenhuma ilustração oficial ou arte de terceiros é reproduzida.
- Refeito o ponto de apoio: sombras de contato ficam imediatamente sob os pés/patas, e os desenhos terminam na linha do solo.
- Movimento com ciclo de passos e oscilação vertical mínima; ataques e telegráficos preservam a ancoragem no plano.
- Créditos da interface agora descrevem somente a arte original de prototipagem, sem listar pacotes externos antigos.
- Corrigido o isolamento da transformação de câmera durante o desenho para evitar deslocamento acumulado do Canvas entre quadros.
- A próxima onda também é iniciada quando o último inimigo é derrotado por dano contínuo, como queimadura.

## Referências de design e licença

As formas das criaturas usam descrições de alto nível e categorias de monstros do **System Reference Document 5.1** como referência textual (esqueleto, goblin, orc e lobo). Consulte https://www.dndbeyond.com/srd para o SRD e seus termos de atribuição. Os desenhos, cores, silhuetas e animações desta demo foram criados proceduralmente para Project Aether; não são sprites oficiais de D&D.

## Controles

- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual inferior esquerdo; botão de ataque inferior direito.
- Escolha a arma e até três Auras passivas antes de iniciar.

## Publicação

GitHub Pages: **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Limitações e validação

Esta é uma prévia Canvas 2D, não uma exportação Godot nem a versão visual final. Personagens e monstros são vetores desenhados no Canvas em tempo real, não arquivos de spritesheets. A build 0.8 foi atualizada no GitHub. Ainda precisa de validação em navegador real e no Galaxy A15.
