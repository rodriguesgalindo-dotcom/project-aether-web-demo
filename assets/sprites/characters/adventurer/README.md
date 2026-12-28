# Adventurer — personagens jogáveis

Esta pasta recebe as quatro páginas-fonte compartilhadas do personagem controlado pelo jogador. **Cada página contém as versões masculina e feminina juntas.** Os originais ficam uma única vez em `source/`; não duplicar folhas por gênero.

A criação de personagem deverá oferecer duas aparências selecionáveis:
- `adventurer_male` — variante masculina.
- `adventurer_female` — variante feminina.

## Fontes recebidas

| Arquivo | Conteúdo |
|---|---|
| `1798334710551.png` | Referências de corpo inteiro e seis retratos/expressões por variante. |
| `1798334714929.png` | Idle/toque no cabelo e alongamento/descanso sentado; sequências de 12 quadros. |
| `1798334718085.png` | Poses armadas/desarmadas, manuseio de arma e corrida; quatro linhas de 12 quadros. |
| `1798334722265.png` | Movimento em oito direções; quatro linhas direcionais por variante, 12 quadros por linha. |

**Os textos, títulos, nomes de ações, rótulos de direção e números impressos nas folhas são apenas guias de referência. Não são parte dos sprites.** Durante o recorte, descarte integralmente textos, números, títulos, molduras, linhas de separação, fundo de apresentação e sombras projetadas no cenário. Não inclua nenhum desses elementos em quadros, animações, portraits ou atlas finais.

Use os guias para identificar a ação, direção e ordem dos quadros, mas recorte somente o personagem e os elementos visuais que pertencem a ele (roupas, cabelo, armas e acessórios que estiver usando). Preserve contornos e detalhes sem deixar halos do fundo. O resultado derivado deve ter fundo RGBA realmente transparente.

## Padrão global

Estas regras também seguem [`docs/art/SPRITE_EXTRACTION_STANDARD.md`](../../../../docs/art/SPRITE_EXTRACTION_STANDARD.md), que se aplica retroativamente a todas as folhas já carregadas no Project Aether.

## Regras de extração

1. Medir os limites reais de cada personagem/quadro; não assumir uma grade uniforme apenas por causa da numeração.
2. Separar os quadros masculinos e femininos em recursos derivados próprios, sem duplicar os PNGs originais.
3. Remover totalmente os elementos instrucionais e de layout descritos acima.
4. Remover o fundo e a sombra de chão da arte de apresentação, mantendo antialiasing e bordas limpas.
5. Registrar caixas de recorte, sequência temporal, direção, pivô/feet anchor e escala.
6. Validar animações sem cortes, saltos de posição ou repetição acidental de quadros.
7. Manter os originais intactos em `source/`; salvar derivados em `male/` e `female/`.

## Integração

A seleção de aparência deverá persistir entre mapas e reinicializações. Aparência não altera classe, atributos ou progressão. As variantes devem compartilhar controles e interface de animação quando compatíveis. Não substituir o personagem provisório até os quadros transparentes estarem validados e a integração Sprite3D testada.
