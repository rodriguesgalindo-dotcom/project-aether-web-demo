# Project Aether — Three.js NPC 2.5D

Módulos isolados para renderizar as seis folhas de NPCs avançados como entidades 2.5D com pivô nos pés. A demonstração não substitui nem modifica a cena legada do jogo.

## Arquivos

- \`npcSprites.js\`: roster canônico, caminhos GitHub reais, aliases, carregamento de PNG e cache por URL/grade.
- \`NpcBillboard.js\`: textura clonada por instância, recorte UV de quadro, geometria com base no chão, billboard somente no eixo Y, animação opcional e descarte.
- \`main.js\`: cena de inspeção dos seis NPCs.
- \`../../three-npc-preview.html\`: página independente para abrir a demonstração.

## Assets conferidos no GitHub

As seis folhas estão em \`assets/sprites/characters/advanced_class_npcs/\`:

| NPC | Arquivo | Dimensão |
|---|---|---:|
| Rurik Vhal | \`rurik_vhal/1798510012419.png\` | 864×1152 |
| Dame Ysoria Kest | \`dame_ysoria_kest/1798510019932.png\` | 864×1152 |
| Nym Ardel | \`nym_ardel/1798510027428.png\` | 864×1152 |
| Taren Voss | \`taren_voss/1798510035139.png\` | 864×1152 |
| Irmão Othmar Vale | \`brother_othmar_vale/1798510042537.png\` | 864×1152 |
| Maelis Dorn | \`maelis_dorn/1798510049414.png\` | 864×1152 |

As seis imagens foram visualmente conferidas e possuem a mesma organização 4×3: quatro retratos na primeira linha, quatro poses de corpo inteiro na segunda e quatro poses de ação na terceira. Cada célula mede 216×384 pixels (9:16). Os PNGs são RGBA (tipo de cor 6) e a auditoria quantitativa confirmou transparência real e pixels semitransparentes nas seis folhas; os detalhes constam no log do workflow de validação.

## Índices do atlas

- \`0–3\`: retratos/expressões.
- \`4–7\`: poses de corpo inteiro.
- \`8–11\`: poses de ação.

Os quadros de uma mesma linha são poses distintas, não uma sequência contínua de animação. Por isso, a cena de inspeção seleciona o quadro \`4\` como pose de corpo inteiro e não cicla automaticamente entre \`4–7\`. \`playSequence()\` fica disponível para sequências produzidas e identificadas como animações.

## Pivô e UV

A raiz \`npc.root\` representa o ponto no chão, centralizado entre os pés. A geometria é deslocada verticalmente em metade da altura; a textura original do manager não é alterada. Cada instância clona a textura e recebe seus próprios \`repeat\`/\`offset\`.

O recorte usa meio pixel de margem em cada borda para reduzir amostragem da célula vizinha. O material preserva transparência, não escreve profundidade e não usa chroma key.

## Abrir a demonstração

https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/three-npc-preview.html

A página é uma vitrine técnica isolada: seis NPCs em duas colunas, câmera ortográfica responsiva, escala física relativa e billboard Y-only. Ela não os coloca na cidade/campanha nem altera \`index.html\`.

## Limites

- Three.js 0.180.0 via jsDelivr, sem dependência paga.
- As alturas físicas são metadados visuais aproximados definidos no roster.
- Grade, quadros e transparência alfa foram conferidos por inspeção visual e auditoria de pixels. O teste em aparelho físico ainda precisa ser executado.
- A cena principal do jogo não foi migrada para Three.js: o runtime de campanha continua separado até a integração completa do mundo 2.5D.


## Aventureiro jogável — sprites RGBA

A extração das quatro pranchas e o renderer independente do aventureiro estão documentados em [adventurer-extraction-and-threejs-preview.md](../../docs/art/adventurer-extraction-and-threejs-preview.md).

- `adventurerSprites.js`: manifesto, cache de atlas e shader de remapeamento de paleta.
- `AdventurerBillboard.js`: sprite direcional com pivô nos pés, altura física uniforme, animação e billboard Y-only.
- `../../three-adventurer-preview.html`: prévia isolada com aparência masculina/feminina, animações e cores salvas em `localStorage:aether.playerProfile`.

Os grupos direcionais mantêm os rótulos originais das pranchas; não são tratados como oito ciclos independentes. Pele/cabelo/roupa/olhos usam máscaras heurísticas no shader e precisam de revisão visual. Corte de cabelo e acessórios não são oferecidos até existirem camadas artísticas próprias.

A prévia do aventureiro também é independente da cena de campanha. O runtime principal não foi substituído e a integração no mundo Three.js jogável continua pendente.
