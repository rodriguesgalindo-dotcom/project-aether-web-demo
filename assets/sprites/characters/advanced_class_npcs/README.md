# NPCs instrutores — evoluções avançadas

**Estado:** seis folhas PNG recebidas, organizadas e registradas. As especializações e quests continuam sendo conteúdo proposto; a presença dos assets não implementa classes, missões ou spawns.

## Personagens e arquivos

| Diretório | NPC | Especialização | PNG |
|---|---|---|---|
| \`rurik_vhal/\` | Rurik Vhal | Berserker | \`1798510012419.png\` |
| \`dame_ysoria_kest/\` | Dame Ysoria Kest | Cavaleira de Guerra | \`1798510019932.png\` |
| \`nym_ardel/\` | Nym Ardel | Caçadora | \`1798510027428.png\` |
| \`taren_voss/\` | Taren Voss | Sentinela | \`1798510035139.png\` |
| \`brother_othmar_vale/\` | Irmão Othmar Vale | Hierofante | \`1798510042537.png\` |
| \`maelis_dorn/\` | Maelis Dorn | Exorcista | \`1798510049414.png\` |

## Padrão confirmado das folhas

Todas as seis imagens foram conferidas: PNG RGBA, 864×1152 pixels, atlas 4×3 com células 216×384 (9:16). A auditoria de pixels confirmou transparência real e bordas semitransparentes em todas as folhas; nenhuma apresentou canal alfa totalmente opaco.

- Linha superior, quadros 0–3: retratos/expressões.
- Linha central, quadros 4–7: poses de corpo inteiro.
- Linha inferior, quadros 8–11: poses de ação.

As quatro poses de uma linha não devem ser tratadas automaticamente como animação contínua. O runtime mantém os arquivos originais intactos e cria uma cópia de textura por entidade.

## Integração Three.js

- \`src/three/npcSprites.js\`: roster e carregador das seis folhas.
- \`src/three/NpcBillboard.js\`: billboard 2.5D, pivô nos pés, UV por instância.
- \`src/three/main.js\`: cena independente de inspeção.
- \`three-npc-preview.html\`: página de demonstração.

A demonstração não altera \`index.html\` nem posiciona os seis instrutores na cidade inicial. Os locais narrativos continuam associados às regiões avançadas propostas.

## Validação pendente

- Revisão visual final dos pivôs e limites visíveis em cena; a auditoria quantitativa do canal alfa já foi concluída.
- Revisão do recorte/pivô no navegador e no aparelho físico.
- Identificação das sequências de animação reais, sem inferir ciclos a partir de poses estáticas.
- Implementação futura de classes, quests e spawns somente após aprovação do conteúdo.
