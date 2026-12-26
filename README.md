# Project Aether — Web Demo

Protótipo independente para feedback de jogadores. O projeto principal continua em Godot 4/GDScript; esta demonstração Canvas 2D não substitui a arquitetura nem a qualidade final do jogo.

## Field Test 0.10 — identidade visual do patrulheiro

- Revisada a silhueta do personagem jogável a partir da referência de Saelen mantida no repositório principal (`docs/referencias/saelen/1798218846104.jpg`).
- A leitura visual enfatiza capuz, manto verde-musgo, roupas de viagem, peças de couro, aljava e arco.
- A arte vetorial é um fallback temporário; os novos sprites artísticos de Saelen estão organizados em `assets/sprites/characters/`.
- Nenhum asset pago ou pacote externo foi adicionado nesta atualização.

## Sprites artísticos e organização

- `assets/sprites/characters/`: arquivos de Saelen (`saelen_sheet_v2.png`, `saelen_portrait.png`, `saelen_equipment.png`), além dos arquivos anteriores preservados.
- `assets/sprites/monsters/`: criaturas não humanas; o atlas legado mantém uma linha de humanoide bandido apenas por compatibilidade.
- `assets/sprites/enemies/humanoids/`: inimigos humanos separados dos monstros e do personagem jogável.
  - `bandit_mercenary/`: `bandit_mercenary_sheet.png`, `bandit_mercenary_portrait.png`, `bandit_mercenary_equipment.png`.
  - `bandit_archer/`: `bandit_archer_sheet.png`, `bandit_archer_portrait.png`, `bandit_archer_equipment.png`.
  - `bandit_mage/`: `bandit_mage_sheet.png`, `bandit_mage_portrait.png`, `bandit_mage_equipment.png`.
- Cada variante de inimigo humanoide tem sua própria pasta e exatamente três recursos: folha de sprites, retrato e equipamentos.
- Os PNGs originais devem ser mantidos intactos. Preservar transparência real; não aplicar chroma key.
- Para locomoção fluida, preferir 8–12 quadros distintos por ciclo, com sequência contínua, escala e pivô dos pés consistentes. Não duplicar ou interpolar quadros como se fossem novas poses.
- A organização dos arquivos não significa que as três variantes já estejam implementadas no combate. A integração e o mapeamento das animações serão feitos após o envio e a inspeção dos PNGs.

## Mochila e organização de sprites

- A mochila da demo possui 12 espaços e registra moedas, poções e pergaminhos coletados durante a expedição. O inventário é temporário por sessão de teste; persistência entre sessões ainda não está implementada.
- Pastas de arte: `characters/`, `monsters/`, `enemies/humanoids/`, `weapons/`, `armor/`, `equipment/`, `ores/`, `animals/` e `companions/`.
- A pasta `companions/` recebe a futura clériga/freira aliada, desbloqueada narrativamente após resgate em um covil de monstros de baixo nível.

## Referências de design e licença

As formas de criaturas podem usar descrições de alto nível e categorias do System Reference Document 5.1 como referência textual. Os desenhos e animações da demo devem respeitar as licenças dos respectivos autores; não incorporar arte proprietária sem autorização.

## Controles

- **Desktop:** WASD ou setas para mover; Espaço para atacar.
- **Celular:** joystick virtual inferior esquerdo; botão de ataque inferior direito.

## Publicação

GitHub Pages: **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Limitações e validação

Esta é uma prévia Canvas 2D, não uma exportação Godot nem a versão visual final. A organização das pastas e os arquivos de referência não comprovam, por si só, a integração funcional. A lógica, o equilíbrio e a renderização ainda precisam de validação em navegador real e no Galaxy A15.
