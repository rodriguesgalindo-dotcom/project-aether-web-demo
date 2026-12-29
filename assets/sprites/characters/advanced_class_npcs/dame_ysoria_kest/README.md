# Dame Ysoria Kest — Cavaleira de Guerra

**Estado:** folha PNG recebida e registrada no repositório.  
**Arquivo-fonte preservado:** `1798510019932.png`  
**Dimensão conferida:** 864×1152 pixels, PNG RGBA.  
**Organização visual conferida:** atlas 4×3, com células de 216×384 pixels.

## Organização da folha

- Linha 1 (quadros 0–3): retratos e expressões.
- Linha 2 (quadros 4–7): poses de corpo inteiro.
- Linha 3 (quadros 8–11): poses de ação.

A folha original permanece preservada neste diretório. O runtime Three.js utiliza uma cópia de textura por instância e recorta as células por UV, sem modificar o PNG-fonte.

## Validação pendente

- Auditoria quantitativa dos valores alfa por pixel e dos limites visíveis.
- Verificação final do pivô dos pés em renderização de cena.
- Revisão individual dos quadros de ação antes de classificá-los como sequências animadas.

Não tratar as quatro poses de corpo inteiro ou as quatro poses de ação como ciclos contínuos sem validação. A folha não implementa, por si só, classe, quest, spawn ou localização narrativa.
