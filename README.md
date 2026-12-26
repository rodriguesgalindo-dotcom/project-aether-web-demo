# Project Aether — Web Demo

Protótipo independente para feedback de jogadores. O projeto principal continua em Godot 4/GDScript; esta demonstração Canvas 2D não substitui a arquitetura nem a qualidade final do jogo.

## Field Test 0.10 — identidade visual do patrulheiro

- Revisada a silhueta do personagem jogável a partir da referência de Saelen mantida no repositório principal (`docs/referencias/saelen/1798218846104.jpg`).
- A leitura visual agora enfatiza capuz, manto verde-musgo, roupas de viagem, peças de couro, aljava e arco.
- Esta é uma interpretação vetorial temporária desenhada no Canvas; ainda não é um spritesheet artístico animado. Os monstros permanecem em arte procedural provisória.
- Nenhum asset pago ou pacote externo foi adicionado nesta atualização.

## Field Test 0.9 — ecologia territorial, arma inicial e saque

- Removidos os spritesheets e dependências visuais externas usados nas versões anteriores.
- Jogador, esqueleto, goblin, orc e lobo são desenhados localmente pelo código da demo, com silhuetas, equipamento, paleta e animação próprias.
- Monstros inspirados nas descrições gerais de criaturas do SRD 5.1; nenhuma ilustração oficial ou arte de terceiros é reproduzida.
- Refeito o ponto de apoio: sombras de contato ficam imediatamente sob os pés/patas, e os desenhos terminam na linha do solo.
- Movimento com ciclo de passos e oscilação vertical mínima; ataques e telegráficos preservam a ancoragem no plano.
- Créditos da interface agora descrevem somente a arte original de prototipagem, sem listar pacotes externos antigos.
- Corrigido o isolamento da transformação de câmera durante o desenho para evitar deslocamento acumulado do Canvas entre quadros.
- O personagem inicia automaticamente, sem seleção de Auras, equipado apenas com um graveto improvisado.
- Monstros ocupam pontos territoriais distribuídos pelo mapa; não são mais gerados em ondas ao redor do jogador. A população pode se recompor gradualmente em locais desocupados.
- Monstros têm rotinas simples de patrulha, aproximação, caça a animais e confronto com criaturas de facções rivais.
- Animais silvestres percorrem o mapa e fogem de predadores próximos.
- Monstros derrotados deixam uma arma para recolha; o equipamento recolhido substitui o graveto.
- Colisões básicas com obstáculos e separação entre criaturas da mesma facção foram adicionadas.
- Animais silvestres e monstros têm reposição gradual simplificada, para evitar que o mapa fique permanentemente vazio.

## Referências de design e licença

As formas das criaturas usam descrições de alto nível e categorias de monstros do **System Reference Document 5.1** como referência textual (esqueleto, goblin, orc e lobo). Consulte https://www.dndbeyond.com/srd para o SRD e seus termos de atribuição. Os desenhos, cores, silhuetas e animações desta demo foram criados proceduralmente para Project Aether; não são sprites oficiais de D&D.

## Controles

- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual inferior esquerdo; botão de ataque inferior direito.
- Comece com um graveto; aproxime-se de armas derrubadas para recolhê-las.

## Publicação

GitHub Pages: **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Limitações e validação

Esta é uma prévia Canvas 2D, não uma exportação Godot nem a versão visual final. Personagens e monstros são desenhos procedurais no Canvas em tempo real, não arquivos de spritesheets. A IA, as colisões e as rotinas de caça são protótipos simplificados e ainda precisam de testes de equilíbrio. A build 0.9 recebeu uma atualização de ecologia territorial. A lógica ainda precisa de testes de equilíbrio e validação em navegador real e no Galaxy A15. Ainda precisa de validação em navegador real e no Galaxy A15.


## Sprites artísticos — integração inicial

- assets/sprites/monsters/monsters_sheet.png: atlas de 1536×1024, grade de 6 colunas × 4 linhas, células de 256×256. Linhas: patrulheiro/Saelen, goblin, esqueleto e lobo. A demo usa quadros de idle/movimento/ataque/reação conforme a disponibilidade da folha.
- assets/sprites/characters/saelen_sheet.png: prancha de referência de personagem/equipamento/expressões (640×800); não é uma sequência uniforme de animação e por isso permanece como referência visual, sem recorte automático como atlas.
- Os PNGs originais são mantidos intactos. A transparência indexada (tRNS) é preservada pelo navegador; não aplicar chroma key nem reprocessar os arquivos.
- O desenho vetorial anterior permanece como fallback caso o atlas não carregue. Os quadros disponíveis não incluem uma pose de morte dedicada; a demo não inventa esse quadro.
- A integração atual é para o protótipo Canvas 2D da demo web; não substitui a importação e configuração dos recursos no projeto Godot.


## Mochila e organização de sprites

- A mochila da demo possui 12 espaços e registra moedas, poções e pergaminhos coletados durante a expedição. O inventário é temporário por sessão de teste; persistência entre sessões ainda não está implementada.
- Pastas de arte: `characters/`, `monsters/`, `weapons/`, `armor/`, `equipment/`, `ores/`, `animals/` e `companions/`.
- A pasta `companions/` recebe a futura clériga/freira aliada, desbloqueada narrativamente após resgate em um covil de monstros de baixo nível.
- Para melhorar a fluidez, a próxima folha de animação deve trazer mais quadros dedicados de locomoção (idealmente 8–12 por ciclo, com sequência contínua e pés/pivô consistentes). O atlas atual reserva quatro quadros para movimento e não deve ser artificialmente interpolado ou duplicado como se fossem novas poses.
- Preferir PNG com transparência real, células uniformes, margens de segurança e alinhamento consistente entre ações. Manter originais intactos.


## Convenção de envio dos próximos sprites

Use `assets/sprites/` e escolha a subpasta por categoria. Envie cada PNG individualmente com estes nomes-base: `characters/saelen_sheet.png` (substitui a arte temporária do jogador quando trouxer animações completas), `monsters/goblin_sheet.png`, `monsters/skeleton_sheet.png`, `monsters/wolf_sheet.png`, `weapons/sword_iron.png`, `weapons/bow_hunter.png`, `weapons/arrows_basic.png`, `armor/armor_leather.png`, `armor/helmet_iron.png`, `equipment/backpack_leather.png`, `equipment/potion_health.png`, `ores/ore_iron.png`, `animals/deer_sheet.png`, `animals/rabbit_sheet.png` e `companions/cleric_nun_sheet.png`. Para o humanoide inimigo da primeira linha do atlas atual, use `characters/bandit_mercenary_sheet.png` em futuras substituições; ele é inimigo humanoide, não monstro e não é o jogador.

Envie uma imagem por arquivo/commit, ou agrupe somente arquivos da mesma categoria. Não substitua os PNGs atuais até confirmar comigo se o novo arquivo é versão nova ou variação.
