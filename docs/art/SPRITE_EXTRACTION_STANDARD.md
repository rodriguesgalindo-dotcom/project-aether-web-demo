# Padrão global de limpeza e extração de sprites

Este padrão vale retroativamente para **todos os sprites já enviados** a este repositório e para todos os novos assets: personagens, NPCs, companheiros, inimigos humanoides, monstros, animais, armas, armaduras, equipamentos, efeitos, cenário e interface.

## Regra obrigatória

Textos, títulos, nomes, legendas, números de quadros, nomes de ações, setas, grades, divisórias, molduras e guias impressos nas folhas são **referências de leitura**, nunca parte da arte do jogo. Use-os para identificar sequência e função, mas exclua-os dos recortes, animações, retratos, ícones, tilesets e cenas finais.

## Preservar

- Silhueta e detalhes reais da arte: roupas, cabelo, armadura, armas e acessórios.
- Partículas, brilhos, fumaça, fogo e sombras intencionais que pertençam ao próprio sprite ou efeito.
- Bordas antialias, pixels semitransparentes, proporção, alinhamento e pivôs consistentes.

## Excluir

- Qualquer texto, título, nome, legenda, número, seta, grade, moldura, linha divisória ou marcação.
- Fundos de apresentação, cenários de prévia, sombras de chão decorativas e halos que não pertençam à arte.
- Fragmentos de sprites vizinhos e resíduos de recorte.

## Fluxo de trabalho

1. Preservar os arquivos originais em `source/`; nunca sobrescrever.
2. Inspecionar dimensões, modo de cor e canal alfa; confirmar transparência pelos valores reais de alfa, não apenas pela presença do canal.
3. Medir os limites de cada quadro individualmente. Não presumir grade uniforme nem quantidade fixa de quadros.
4. Usar rótulos apenas como guia para identificar conteúdo e ordem.
5. Recortar somente a arte destinada ao jogo e remover fundos/resíduos sem destruir bordas semitransparentes.
6. Exportar PNG RGBA transparente quando apropriado; assets de terreno podem ser opacos, mas sem rótulos.
7. Registrar retângulos de recorte, ordem da animação, pivôs/âncoras, escala e direções.
8. Validar em fundos claros e escuros, conferir cortes, halos, jitter, saltos e resíduos de texto.
9. Aprovar a integração somente após validar animação, legibilidade em escala de jogo e desempenho no Galaxy A15.

## Estado atual

Este documento estabelece a regra global, inclusive retroativamente. **Não significa que todas as folhas antigas já foram fisicamente limpas.** Os originais permanecem preservados; cada folha ainda precisa passar por inspeção, recorte, exportação e validação antes de ser considerada pronta para o jogo.
