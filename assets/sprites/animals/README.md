# Fauna comum — assets originais do Project Aether

Os sprites de fauna foram enviados pelo usuário no pacote original `PROJECT_AETHER_SPRITES-20261227T161350Z-1-001.zip`. Não substituir por desenhos geométricos, placeholders ou animais gerados proceduralmente.

## Arquivos identificados no pacote

Todos os spritesheets abaixo têm 756 × 1344 px. A descrição inicial indica três faixas de animação e cerca de 12 quadros aparentes por faixa; os limites reais dos quadros, transparência útil, pivôs e sequência precisam ser validados individualmente antes da extração.

| Arquivo original | Animal | Faixas preliminares |
|---|---|---|
| `1798256784977.png` | Veado | repouso, corrida, morte |
| `1798256791317.png` | Coelho | repouso, salto/movimento, morte |
| `1798256803400.png` | Raposa | repouso, corrida, morte |
| `1798256810887.png` | Corvo | repouso, voo/movimento, morte |
| `1798256818420.png` | Cavalo | repouso, caminhada/corrida, morte |
| `1798256834579.png` | Coruja | repouso, voo, morte |
| `1798256847498.png` | Rato | repouso, corrida, morte |

## Integração

- Recuperar os arquivos do ZIP original da Library e preservar os originais sem alterações.
- Medir cada quadro por conteúdo visível; não presumir uma grade uniforme apenas pela dimensão 756 × 1344.
- Preservar canal alfa, bordas antialias, proporção, escala, pivô dos pés/base e ritmo de animação.
- Extrair ciclos de repouso e movimento/fuga para a fauna ambiental. A faixa de morte não deve ser usada automaticamente.
- Distribuir fauna no mapa externo seguro, antes das pontes de fronteira hostil. A cidade intramuros permanece sem fauna selvagem.
- Pets e animais adotáveis continuam invulneráveis a dano, efeitos nocivos e morte; não podem entrar em tabelas de abate ou loot.

## Estado

**Assets encontrados no pacote original e identificados no catálogo técnico.** As sete folhas têm fundos/textos de apresentação visíveis; extração de quadros, remoção de fundo com preservação de contornos e validação de animações continuam pendentes. Não estão integradas como sprites transparentes reais.
