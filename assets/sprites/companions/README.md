# Ajudantes e companheiros

Personagens aliados que acompanham o jogador. Primeira personagem planejada: clériga/freira resgatável de um covil de monstros de baixo nível; só passa a acompanhar o jogador depois do resgate.

Esta pasta está preparada para receber **quatro arquivos PNG** da clériga/freira.

## Arquivos esperados

| Arquivo | Conteúdo |
|---|---|
| `cleric_nun_sheet.png` | Folha principal de movimento: ciclo de caminhada/corrida com 8 a 12 quadros distintos. |
| `cleric_nun_portrait.png` | Retrato individual, separado das folhas de animação. |
| `cleric_nun_healing_casting.png` | **Uma única folha** contendo as animações de Healing (cura) e Casting Blessing (conjuração da bênção), em sequências identificáveis e separadas. |
| `cleric_nun_combat.png` | Folha adicional de combate: personagem lutando com maça e escudo, com 8 a 12 quadros distintos por ciclo de ataque. |

> Os números 52, 53 e 54 que acompanharam os nomes no envio são numeração dos itens, não fazem parte dos nomes dos arquivos.

## Especificação visual e técnica

- Proporção das folhas de sprites: **9:16 (vertical)**.
- Fundo: **transparência real em PNG com canal alpha**; não usar fundo verde, chroma key, cenário ou cor sólida.
- Personagem em escala adulta, mantendo proporções e dimensões consistentes entre todas as folhas.
- Movimento e combate: ciclos com **8 a 12 quadros distintos**; não duplicar poses para preencher a sequência.
- Combate: usar maça e escudo, com poses legíveis e continuidade de movimento.
- Healing e Casting Blessing: a maça e o escudo devem estar **apoiados no chão**, visíveis ao lado da personagem durante as conjurações; ela não deve empunhar as armas nessas ações.
- Na folha combinada de Healing/Casting, manter as duas sequências claramente separadas e identificáveis.
- Preservar identidade visual, roupa, rosto, cabelo, escala, orientação e ponto de apoio dos pés entre os arquivos.
- Separar claramente os quadros, sem molduras, grade colorida ou elementos decorativos que possam ser confundidos com pixels do sprite.

## Integração no jogo

- O retrato é um recurso separado e não deve ser tratado como quadro de animação.
- Não presumir grade uniforme ou quantidade fixa de colunas/linhas sem inspecionar cada PNG recebido.
- Mapear os quadros reais de cada folha antes de implementar os ciclos.
- Preservar o canal alpha durante carregamento, recorte e renderização.
- A personagem só acompanha o jogador após ser resgatada no sinal de resgate das ruínas. A interação é feita por **E** no desktop ou pelo botão **INTERAGIR** no celular.
- A mecânica inicial já está ativa na demo: acompanhamento do jogador, cura automática de até 12 pontos quando a vida cai abaixo de 78% (recarga de 14 s) e Bênção (+15% de dano por 8 s; recarga de 30 s).
- O retrato é exibido no painel da companheira e no arquivo visual de personagens.
- A renderização de campo ainda usa um placeholder vetorial. As folhas `cleric_nun_sheet.png`, `cleric_nun_healing_casting.png` e `cleric_nun_combat.png` continuam aguardando inspeção e mapeamento dos quadros reais; não presumir grade uniforme nem reaproveitar o retrato como animação.
