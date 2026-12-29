# Adventurer — extração RGBA e prévia Three.js

## Estado desta etapa

As quatro pranchas originais permanecem intactas em `assets/sprites/characters/adventurer/source/`. A extração derivada é reproduzível pelo script `tools/asset_pipeline/extract_adventurer.py`, executado pelo workflow `.github/workflows/extract-adventurer.yml`.

A extração gera:

- 8 atlas direcionais (4 grupos de direção para cada aparência);
- 4 atlas de idle/alongamento/descanso;
- 4 atlas de arma/corrida;
- 12 retratos transparentes (6 expressões por aparência);
- manifesto com dimensões, ordem, FPS, loop, retângulos e pivôs.

Total: 16 sequências, 192 quadros animados e 12 retratos. Os arquivos originais não são sobrescritos.

## Regras de extração

- As folhas originais são 756×1344 RGBA.
- A extração mede os componentes de alpha sólido e usa bandas/colunas de sequência verificadas; não aplica uma grade 4×3 genérica.
- Cada atlas de animação contém 12 quadros horizontais.
- Os quadros são alinhados a um pivô estável no centro dos pés, usando a linha-base da sequência.
- A máscara preserva os pixels RGBA originais próximos à arte sólida e remove a sombra neutra de apresentação e os rótulos externos.
- A primeira prancha fornece os 12 retratos. As duas figuras de corpo inteiro impressas nessa prancha permanecem referências na origem; não são usadas como sprites de jogo porque o fundo/sombra exigem uma máscara própria.

## Renderer

- `src/three/adventurerSprites.js`: carrega o manifesto, atlas e retratos; mantém cache de texturas e material de remapeamento de paleta.
- `src/three/AdventurerBillboard.js`: billboard vertical com pivô no chão, altura física uniforme, recorte UV com meia texel de margem, animação e sombra de contato gerada no runtime.
- `three-adventurer-preview.html`: prévia isolada em Three.js com seleção de aparência, animação e paleta. Lê e persiste `localStorage:aether.playerProfile`.

A paleta remapeia pele, cabelo, roupa e olhos no shader. Como as pranchas não fornecem máscaras semânticas separadas, a classificação de cores é heurística e precisa de validação visual no navegador antes de uso de produção. Os campos de corte de cabelo e acessório ficam desativados: não há variações artísticas desses elementos nas quatro pranchas e o projeto não deve simular conteúdo inexistente.

## Limite de integração

Esta prévia demonstra os sprites reais e as opções de paleta num renderer Three.js independente. Ela ainda não substitui o renderer da cena jogável atual nem integra o personagem ao mundo da campanha. A página antiga continua fora desta etapa; a migração do mundo para Three.js é necessária antes de declarar a aparência aplicada ao personagem em jogo.

## Validação pendente

- Confirmar a compilação do shader e a leitura dos atlas no navegador.
- Conferir as máscaras de pele/cabelo/olhos/roupa com várias cores.
- Validar pivô, escala, animações e desempenho no Samsung Galaxy A15.
- Só depois integrar o billboard ao mundo Three.js jogável.
