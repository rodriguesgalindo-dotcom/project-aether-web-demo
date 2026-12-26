# Ajudantes e companheiros

Personagens aliados que acompanham o jogador. Primeira personagem planejada: clériga/freira resgatável de um covil de monstros de baixo nível; só passa a acompanhar o jogador depois do resgate. Esta pasta recebe os quatro arquivos artísticos da personagem.

## Arquivos da clériga/freira

| Arquivo | Conteúdo |
|---|---|
| `cleric_nun_sheet.png` | Folha principal de sprites: movimento e ataque com maça e escudo. |
| `cleric_nun_portrait.png` | Retrato individual da personagem, separado das folhas de animação. |
| `cleric_nun_healing.png` | Animação de cura (Healing). |
| `cleric_nun_casting.png` | Animação de conjuração da bênção (Blessing). |

Os números 52, 53 e 54 usados na lista de envio são referências/numeração dos itens, não fazem parte dos nomes dos arquivos.

## Especificação visual e técnica

- Proporção de composição das folhas: **9:16 (vertical)**.
- Fundo: **transparência real em PNG com canal alpha**; não usar fundo verde, chroma key, cenário ou cor sólida.
- Personagem em escala adulta, com proporções e dimensões consistentes entre todas as folhas.
- Animações de movimento e ataque: **8 a 12 quadros distintos** por ciclo.
- Ataque: usar a **maça e o escudo**; preservar a leitura da ação e a continuidade entre quadros.
- Healing e Blessing: a personagem deve executar a ação com **maça e escudo apoiados no chão**, visíveis ao lado dela, sem permanecer empunhando as armas durante a animação.
- Manter identidade visual, roupa, rosto, cabelo, escala, orientação e ponto de apoio dos pés consistentes entre os arquivos.
- Separar claramente os quadros, sem molduras, grade colorida ou elementos decorativos que possam ser confundidos com pixels do sprite.

## Integração no jogo

- O retrato é um recurso separado e não deve ser tratado como quadro de animação.
- Não presumir uma grade uniforme ou quantidade fixa de colunas/linhas sem inspecionar cada PNG recebido.
- Mapear os quadros reais de cada folha antes de implementar os ciclos; não duplicar quadros para simular 8–12 poses.
- Preservar o canal alpha durante carregamento, recorte e renderização.
- A personagem só acompanha o jogador após ser resgatada no covil de monstros de baixo nível.
- Ainda é necessário implementar a lógica funcional de resgate, acompanhamento e comportamento de companheira; a documentação e os arquivos visuais, por si só, não significam que esse sistema já esteja ativo.
